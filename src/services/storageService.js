// ============================================================================
// CAMADA DE DADOS DESACOPLADA — STORAGE SERVICE (LOCAL-FIRST)
// [LÓGICA]: Interface única de dados do aplicativo. Para conectar nuvem no
// futuro (ex: Supabase/Firebase), basta adaptar somente este serviço.
// ============================================================================

import { APP_CONTENT } from '../config/content.js';
import { DEFAULT_FEATURES } from '../config/features.js';
import { CATALOG_SCHEMA_VERSION, DEFAULT_TOOLS } from '../config/defaultTools.js';
import { idbDriver } from './idbDriver.js';
import { validateAndSanitizeBackup } from './backupValidator.js';
import { logger } from './loggerService.js';

const PREFS_KEY = 'doosan_prefs_v1';
const SYNC_CHANNEL_NAME = 'doosan-data-sync';

let syncChannel = null;
let isPersistedStorage = false;

function notifyOtherTabs() {
  try {
    syncChannel?.postMessage({ type: 'data-changed', at: Date.now() });
  } catch {
    // Ignora caso BroadcastChannel não esteja disponível
  }
}

export function createDefaultTurret(id) {
  return {
    id,
    code: `${APP_CONTENT.turretPrefix}${id}`,
    toolId: null,
    customSpec: '',
    offsetInfo: `H${String(id).padStart(2, '0')} / D${String(id).padStart(2, '0')}`,
    status: 'empty',
    notes: '',
    updatedAt: null
  };
}

export const storageService = {
  // [LÓGICA]: Inicializa banco, completa torres faltantes (1..totalTurrets) e limpa órfãos
  async init() {
    await idbDriver.init();

    // Garante catálogo completo na 1ª abertura e adiciona novas ferramentas ao atualizar versão
    let tools = await this.getTools();
    const prefs = this.getPreferences();
    if (tools.length === 0) {
      const seededTools = DEFAULT_TOOLS.map((tool) => ({ ...tool, isDefault: true }));
      await idbDriver.putMany('tools', seededTools);
      tools = seededTools;
      this.savePreferences({ ...prefs, catalogVersion: CATALOG_SCHEMA_VERSION });
      logger.info(`Catálogo padrão carregado (${seededTools.length} ferramentas).`);
    } else if ((prefs.catalogVersion || 1) < CATALOG_SCHEMA_VERSION) {
      // [LÓGICA]: Atualiza catálogo padrão removendo itens antigos não montados e mantendo customizados
      const currentTurrets = await this.getTurrets();
      const mountedIds = new Set(currentTurrets.map((t) => t.toolId).filter(Boolean));
      const newDefaultIds = new Set(DEFAULT_TOOLS.map((t) => t.id));

      for (const oldTool of tools) {
        if (oldTool.isDefault && !newDefaultIds.has(oldTool.id) && !mountedIds.has(oldTool.id)) {
          await idbDriver.deleteKey('tools', oldTool.id);
        }
      }

      const seededDefaults = DEFAULT_TOOLS.map((t) => ({ ...t, isDefault: true }));
      await idbDriver.putMany('tools', seededDefaults);
      tools = await this.getTools();
      this.savePreferences({ ...prefs, catalogVersion: CATALOG_SCHEMA_VERSION });
      logger.info(`Catálogo atualizado para versão ${CATALOG_SCHEMA_VERSION} (${tools.length} ferramentas).`);
    }

    // Cria torres iniciais apenas no 1º acesso (respeita torres adicionadas ou excluídas pelo operador)
    const toolIds = new Set(tools.map((t) => t.id));
    const existingTurrets = await this.getTurrets();
    if (existingTurrets.length === 0) {
      const initial = [];
      for (let i = 1; i <= APP_CONTENT.totalTurrets; i += 1) {
        initial.push(createDefaultTurret(i));
      }
      await idbDriver.putMany('turrets', initial);
      logger.info(`Torres iniciais T1–T${APP_CONTENT.totalTurrets} criadas.`);
    } else {
      const orphans = existingTurrets
        .filter((t) => t.toolId && !toolIds.has(t.toolId))
        .map((t) => ({ ...t, toolId: null, status: 'empty' }));
      if (orphans.length > 0) {
        await idbDriver.putMany('turrets', orphans);
        logger.info('Referências órfãs limpas.', `${orphans.length} torre(s)`);
      }
    }

    // Solicita armazenamento persistente (sem bloquear boot)
    if (navigator.storage?.persisted) {
      try {
        const already = await navigator.storage.persisted();
        isPersistedStorage = already || (await navigator.storage.persist?.()) || false;
      } catch {
        isPersistedStorage = false;
      }
    }
  },

  // [LÓGICA]: Sincronismo leve entre múltiplas abas abertas no mesmo dispositivo
  onExternalSync(callback) {
    if (!('BroadcastChannel' in window)) return;
    syncChannel = new BroadcastChannel(SYNC_CHANNEL_NAME);
    syncChannel.onmessage = (event) => {
      if (event.data?.type === 'data-changed') callback();
    };
  },

  async getTurrets() {
    const items = await idbDriver.getAll('turrets');
    return items.sort((a, b) => a.id - b.id);
  },

  async saveTurret(turret) {
    await idbDriver.putMany('turrets', [turret]);
    notifyOtherTabs();
  },

  async saveTurrets(turrets) {
    await idbDriver.putMany('turrets', turrets);
    notifyOtherTabs();
  },

  async deleteTurret(turretId) {
    await idbDriver.deleteKey('turrets', Number(turretId));
    notifyOtherTabs();
  },

  async getPresets() {
    const items = await idbDriver.getAll('presets');
    return items.sort((a, b) => String(a.partName || '').localeCompare(String(b.partName || ''), 'pt-BR'));
  },

  async savePreset(preset) {
    await idbDriver.putMany('presets', [preset]);
    notifyOtherTabs();
  },

  async deletePreset(presetId) {
    await idbDriver.deleteKey('presets', presetId);
    notifyOtherTabs();
  },

  // [LÓGICA]: Perfis de Operadores (matrícula, nome, foto, turno, infos e tags da liderança)
  async getOperators() {
    const items = await idbDriver.getAll('operators');
    return items.sort((a, b) => String(a.matricula || '').localeCompare(String(b.matricula || ''), 'pt-BR'));
  },

  async saveOperator(profile) {
    await idbDriver.putMany('operators', [profile]);
    notifyOtherTabs();
  },

  // [LÓGICA]: Trilha de Auditoria Completa da Liderança (nunca desligável, até 1000 eventos)
  async getAuditLog() {
    const items = await idbDriver.getAll('audit');
    return items.sort((a, b) => String(b.timestamp || '').localeCompare(String(a.timestamp || '')));
  },

  async addAuditEntry(entry) {
    const record = {
      id: `aud_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      timestamp: new Date().toISOString(),
      category: entry.category || 'turret',
      action: String(entry.action || 'Alteração'),
      target: String(entry.target || ''),
      details: String(entry.details || ''),
      actor: String(entry.actor || 'Operador'),
      isDeletion: Boolean(entry.isDeletion)
    };
    await idbDriver.putAndTrimStore('audit', record, 1000);
    notifyOtherTabs();
    return record;
  },

  async getTools() {
    const items = await idbDriver.getAll('tools');
    return items.sort((a, b) => String(a.name || '').localeCompare(String(b.name || ''), 'pt-BR'));
  },

  async saveTool(tool) {
    await idbDriver.putMany('tools', [tool]);
    notifyOtherTabs();
  },

  async deleteTool(toolId) {
    await idbDriver.deleteKey('tools', toolId);
    notifyOtherTabs();
  },

  // [LÓGICA]: Re-insere ferramentas padrão ausentes preservando todas as customizadas
  async restoreDefaultTools() {
    const existing = await this.getTools();
    const existingIds = new Set(existing.map((t) => t.id));
    const missing = DEFAULT_TOOLS.filter((t) => !existingIds.has(t.id)).map((t) => ({
      ...t,
      isDefault: true
    }));
    if (missing.length > 0) {
      await idbDriver.putMany('tools', missing);
      notifyOtherTabs();
      logger.info('Catálogo padrão restaurado.', `${missing.length} ferramenta(s) adicionada(s)`);
    }
    return missing.length;
  },

  async getHistory() {
    const items = await idbDriver.getAll('history');
    return items.sort((a, b) => String(b.timestamp || '').localeCompare(String(a.timestamp || '')));
  },

  async addHistory(entry) {
    const record = {
      id: `evt_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      timestamp: new Date().toISOString(),
      ...entry
    };
    await idbDriver.putAndTrimHistory(record, APP_CONTENT.maxHistoryItems);
    return record;
  },

  async deleteHistoryEntry(id) {
    if (!id) return;
    await idbDriver.deleteKey('history', id);
  },

  async clearHistory() {
    await idbDriver.clearStore('history');
    notifyOtherTabs();
  },

  getPreferences() {
    const defaults = {
      themeMode: 'dark',
      viewMode: 'grid',
      customTheme: {},
      features: { ...DEFAULT_FEATURES }
    };
    try {
      const raw = localStorage.getItem(PREFS_KEY);
      if (!raw) return defaults;
      const parsed = JSON.parse(raw);
      return {
        ...defaults,
        ...parsed,
        features: { ...DEFAULT_FEATURES, ...(parsed.features || {}) },
        customTheme: { ...(parsed.customTheme || {}) }
      };
    } catch {
      return defaults;
    }
  },

  savePreferences(prefs) {
    try {
      localStorage.setItem(PREFS_KEY, JSON.stringify(prefs));
    } catch (err) {
      logger.error('Erro ao salvar preferências locais', err.message);
      throw new Error('Não foi possível salvar preferências no navegador.');
    }
  },

  async exportBackup() {
    const [turrets, toolsCatalog, history, presets, auditLog, operators] = await Promise.all([
      this.getTurrets(),
      this.getTools(),
      this.getHistory(),
      this.getPresets(),
      this.getAuditLog(),
      this.getOperators()
    ]);
    return {
      schemaVersion: 4,
      app: 'doosan-tool-manager',
      totalTurrets: turrets.length,
      exportedAt: new Date().toISOString(),
      turrets,
      toolsCatalog,
      presets,
      operators,
      history,
      auditLog,
      preferences: this.getPreferences()
    };
  },

  previewBackup(rawPayload) {
    return validateAndSanitizeBackup(rawPayload);
  },

  // [CUIDADO]: Nunca apaga a trilha de auditoria local ao restaurar backup — faz merge deduplicado
  async applyValidatedBackup(sanitized) {
    const existingAudit = await this.getAuditLog();
    const auditMap = new Map();
    [...existingAudit, ...(sanitized.audit || [])].forEach((entry) => {
      if (entry?.id) auditMap.set(entry.id, entry);
    });
    const mergedAudit = Array.from(auditMap.values())
      .sort((a, b) => String(b.timestamp || '').localeCompare(String(a.timestamp || '')))
      .slice(0, 1000);

    await idbDriver.replaceAllAtomic({ ...sanitized, audit: mergedAudit });
    this.savePreferences(sanitized.preferences);
    notifyOtherTabs();
    logger.info('Backup JSON restaurado com segurança.', `${sanitized.turrets.length} torres`);
  },

  async getStorageStats() {
    const [turrets, tools, history, presets] = await Promise.all([
      this.getTurrets(),
      this.getTools(),
      this.getHistory(),
      this.getPresets()
    ]);
    const toolIds = new Set(tools.map((t) => t.id));

    let usageBytes = 0;
    let quotaBytes = 0;
    if (navigator.storage?.estimate) {
      try {
        const estimate = await navigator.storage.estimate();
        usageBytes = estimate.usage || 0;
        quotaBytes = estimate.quota || 0;
      } catch {
        // Ignora se navegador não informar estimativa
      }
    }

    return {
      engine: idbDriver.isFallback() ? 'LocalStorage (Reserva)' : 'IndexedDB (Local-First)',
      isPersisted: isPersistedStorage,
      occupiedTurrets: turrets.filter((t) => Boolean(t.toolId && toolIds.has(t.toolId))).length,
      totalTurrets: turrets.length,
      totalTools: tools.length,
      totalPresets: presets.length,
      totalHistory: history.length,
      usageBytes,
      quotaBytes
    };
  }
};
