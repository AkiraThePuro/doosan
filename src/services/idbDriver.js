// ============================================================================
// DRIVER RESILIENTE DE INDEXEDDB + FALLBACK SEGURO LOCALSTORAGE
// [CUIDADO]: Trata reconexão automática (iOS/Android em background),
// onabort, onblocked, onversionchange e transações atômicas multi-store.
// ============================================================================

import { logger } from './loggerService.js';

const DB_NAME = 'doosan_tool_manager_db';
const DB_VERSION = 4;
const STORES = ['turrets', 'tools', 'history', 'presets', 'audit', 'operators'];
const FALLBACK_KEY = 'doosan_fallback_db_v1';

let dbInstance = null;
let openingPromise = null;
let fallbackMode = false;

function readFallback() {
  try {
    const raw = localStorage.getItem(FALLBACK_KEY);
    return raw
      ? JSON.parse(raw)
      : { turrets: [], tools: [], history: [], presets: [], audit: [], operators: [] };
  } catch {
    return { turrets: [], tools: [], history: [], presets: [], audit: [], operators: [] };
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
          const keyPath = name === 'operators' ? 'matricula' : 'id';
          db.createObjectStore(name, { keyPath });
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
  if (openingPromise) return openingPromise;
  openingPromise = openDatabase()
    .then((db) => {
      dbInstance = db;
      return db;
    })
    .catch((err) => {
      fallbackMode = true;
      logger.warn('Ativando LocalStorage reserva', err.message);
      return null;
    })
    .finally(() => {
      openingPromise = null;
    });
  return openingPromise;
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
      const keyName = storeName === 'operators' ? 'matricula' : 'id';
      const data = readFallback();
      const map = new Map((data[storeName] || []).map((item) => [item[keyName], item]));
      items.forEach((item) => map.set(item[keyName], item));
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

  // [LÓGICA]: Insere registro em store cronológica (history ou audit) e apara excedentes
  async putAndTrimStore(storeName, record, maxItems) {
    const db = await ensureDb();
    if (!db) {
      const data = readFallback();
      const next = [record, ...(data[storeName] || [])]
        .sort((a, b) => String(b.timestamp || '').localeCompare(String(a.timestamp || '')))
        .slice(0, maxItems);
      data[storeName] = next;
      writeFallback(data);
      return;
    }

    return new Promise((resolve, reject) => {
      const tx = db.transaction(storeName, 'readwrite');
      const store = tx.objectStore(storeName);
      store.put(record);
      const req = store.getAll();
      req.onsuccess = () => {
        const sorted = (req.result || []).sort((a, b) =>
          String(b.timestamp || '').localeCompare(String(a.timestamp || ''))
        );
        sorted.slice(maxItems).forEach((old) => store.delete(old.id));
      };
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error || new Error(`Erro ao gravar em ${storeName}`));
      tx.onabort = () => reject(tx.error || new Error(`Gravação abortada em ${storeName}`));
    });
  },

  async putAndTrimHistory(record, maxItems) {
    return this.putAndTrimStore('history', record, maxItems);
  },

  // [CUIDADO]: Transação multi-store ATÔMICA — ou grava tudo, ou faz rollback completo
  async replaceAllAtomic({ turrets, tools, history, presets = [], audit = [], operators = [] }) {
    const db = await ensureDb();
    if (!db) {
      writeFallback({
        turrets: [...turrets],
        tools: [...tools],
        history: [...history],
        presets: [...presets],
        audit: [...audit],
        operators: [...operators]
      });
      return;
    }

    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORES, 'readwrite');
      const map = { turrets, tools, history, presets, audit, operators };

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
