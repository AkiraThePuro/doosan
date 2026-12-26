// ============================================================================
// DRIVER RESILIENTE DE INDEXEDDB + FALLBACK SEGURO LOCALSTORAGE
// [CUIDADO]: Trata reconexão automática (iOS/Android em background),
// onabort, onblocked, onversionchange e transações atômicas multi-store.
// ============================================================================

import { logger } from './loggerService.js';

const DB_NAME = 'doosan_tool_manager_db';
const DB_VERSION = 2;
const STORES = ['turrets', 'tools', 'history', 'presets'];
const FALLBACK_KEY = 'doosan_fallback_db_v1';

let dbInstance = null;
let fallbackMode = false;

function readFallback() {
  try {
    const raw = localStorage.getItem(FALLBACK_KEY);
    return raw ? JSON.parse(raw) : { turrets: [], tools: [], history: [], presets: [] };
  } catch {
    return { turrets: [], tools: [], history: [], presets: [] };
  }
}

function writeFallback(data) {
  try {
    localStorage.setItem(FALLBACK_KEY, JSON.stringify(data));
  } catch (err) {
    logger.error('Falha ao gravar no LocalStorage reserva', err.message);
    throw new Error('Armazenamento local cheio ou bloqueado.');
  }
}

function openDatabase() {
  return new Promise((resolve, reject) => {
    if (!('indexedDB' in window)) {
      reject(new Error('IndexedDB indisponível neste navegador'));
      return;
    }

    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = (event) => {
      const db = event.target.result;
      STORES.forEach((name) => {
        if (!db.objectStoreNames.contains(name)) {
          db.createObjectStore(name, { keyPath: 'id' });
        }
      });
    };

    request.onblocked = () => {
      logger.warn('Conexão IndexedDB bloqueada por outra aba aberta.');
      reject(new Error('Banco local bloqueado por outra aba.'));
    };

    request.onsuccess = () => {
      const db = request.result;
      // [LÓGICA]: Reconecta automaticamente se o SO fechar o banco em background
      db.onclose = () => {
        dbInstance = null;
      };
      db.onversionchange = () => {
        db.close();
        dbInstance = null;
      };
      resolve(db);
    };

    request.onerror = () => {
      reject(request.error || new Error('Falha ao abrir IndexedDB'));
    };
  });
}

async function ensureDb() {
  if (fallbackMode) return null;
  if (dbInstance) return dbInstance;
  try {
    dbInstance = await openDatabase();
    return dbInstance;
  } catch (err) {
    fallbackMode = true;
    logger.warn('Ativando LocalStorage reserva', err.message);
    return null;
  }
}

export const idbDriver = {
  async init() {
    await ensureDb();
  },

  isFallback() {
    return fallbackMode;
  },

  async getAll(storeName) {
    const db = await ensureDb();
    if (!db) return [...(readFallback()[storeName] || [])];

    return new Promise((resolve, reject) => {
      const tx = db.transaction(storeName, 'readonly');
      const req = tx.objectStore(storeName).getAll();
      req.onsuccess = () => resolve(req.result || []);
      tx.onerror = () => reject(tx.error || new Error(`Erro ao ler ${storeName}`));
      tx.onabort = () => reject(tx.error || new Error(`Leitura abortada em ${storeName}`));
    });
  },

  async putMany(storeName, items) {
    const db = await ensureDb();
    if (!db) {
      const data = readFallback();
      const map = new Map((data[storeName] || []).map((item) => [item.id, item]));
      items.forEach((item) => map.set(item.id, item));
      data[storeName] = Array.from(map.values());
      writeFallback(data);
      return;
    }

    return new Promise((resolve, reject) => {
      const tx = db.transaction(storeName, 'readwrite');
      const store = tx.objectStore(storeName);
      items.forEach((item) => store.put(item));
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error || new Error(`Erro ao gravar ${storeName}`));
      tx.onabort = () => reject(tx.error || new Error(`Gravação abortada em ${storeName}`));
    });
  },

  async deleteKey(storeName, key) {
    const db = await ensureDb();
    if (!db) {
      const data = readFallback();
      data[storeName] = (data[storeName] || []).filter((item) => item.id !== key);
      writeFallback(data);
      return;
    }

    return new Promise((resolve, reject) => {
      const tx = db.transaction(storeName, 'readwrite');
      tx.objectStore(storeName).delete(key);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error || new Error(`Erro ao excluir de ${storeName}`));
      tx.onabort = () => reject(tx.error || new Error(`Exclusão abortada em ${storeName}`));
    });
  },

  async clearStore(storeName) {
    const db = await ensureDb();
    if (!db) {
      const data = readFallback();
      data[storeName] = [];
      writeFallback(data);
      return;
    }

    return new Promise((resolve, reject) => {
      const tx = db.transaction(storeName, 'readwrite');
      tx.objectStore(storeName).clear();
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error || new Error(`Erro ao limpar ${storeName}`));
      tx.onabort = () => reject(tx.error || new Error(`Limpeza abortada em ${storeName}`));
    });
  },

  // [LÓGICA]: Insere registro no histórico e apara excedentes em uma única transação
  async putAndTrimHistory(record, maxItems) {
    const db = await ensureDb();
    if (!db) {
      const data = readFallback();
      const next = [record, ...(data.history || [])]
        .sort((a, b) => String(b.timestamp || '').localeCompare(String(a.timestamp || '')))
        .slice(0, maxItems);
      data.history = next;
      writeFallback(data);
      return;
    }

    return new Promise((resolve, reject) => {
      const tx = db.transaction('history', 'readwrite');
      const store = tx.objectStore('history');
      store.put(record);
      const req = store.getAll();
      req.onsuccess = () => {
        const sorted = (req.result || []).sort((a, b) =>
          String(b.timestamp || '').localeCompare(String(a.timestamp || ''))
        );
        sorted.slice(maxItems).forEach((old) => store.delete(old.id));
      };
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error || new Error('Erro ao gravar histórico'));
      tx.onabort = () => reject(tx.error || new Error('Gravação do histórico abortada'));
    });
  },

  // [CUIDADO]: Transação multi-store ATÔMICA — ou grava tudo, ou faz rollback completo
  async replaceAllAtomic({ turrets, tools, history, presets = [] }) {
    const db = await ensureDb();
    if (!db) {
      writeFallback({
        turrets: [...turrets],
        tools: [...tools],
        history: [...history],
        presets: [...presets]
      });
      return;
    }

    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORES, 'readwrite');
      const map = { turrets, tools, history, presets };

      STORES.forEach((storeName) => {
        const store = tx.objectStore(storeName);
        store.clear();
        (map[storeName] || []).forEach((item) => store.put(item));
      });

      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error || new Error('Erro na restauração atômica'));
      tx.onabort = () => reject(tx.error || new Error('Restauração abortada com rollback'));
    });
  }
};
