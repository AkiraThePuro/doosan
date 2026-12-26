// ============================================================================
// VALIDADOR E SANITIZADOR DE BACKUP JSON
// [CUIDADO]: Protege contra JSON malformado, referências órfãs, CSS Injection
// e Prototype Pollution antes de gravar no banco local.
// ============================================================================

import { APP_CONTENT } from '../config/content.js';
import { DEFAULT_FEATURES } from '../config/features.js';
import { TOOL_CATEGORIES } from '../config/defaultTools.js';
import { isValidHexColor, sanitizeCssColor } from '../utils/helpers.js';

const VALID_STATUSES = new Set(['ok', 'warn', 'danger', 'empty']);
const VALID_ACTIONS = new Set(['mounted', 'updated', 'cleared', 'swapped']);

function safeStr(value, maxLen = 180) {
  return typeof value === 'string' ? value.trim().slice(0, maxLen) : '';
}

function buildEmptyTurret(id) {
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

// [LÓGICA]: Valida e higieniza um backup JSON retornando dados prontos + resumo de confirmação
export function validateAndSanitizeBackup(payload) {
  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
    throw new Error('Arquivo JSON inválido.');
  }

  if (payload.app && payload.app !== 'doosan-tool-manager') {
    throw new Error('Este arquivo não pertence ao aplicativo Doosan T1–T50.');
  }

  if (!Array.isArray(payload.turrets) || payload.turrets.length === 0) {
    throw new Error('O backup não contém a lista de torres (T1–T50).');
  }

  if (!Array.isArray(payload.toolsCatalog)) {
    throw new Error('O backup não contém um catálogo de ferramentas válido.');
  }

  const warnings = [];

  // 1) Higieniza catálogo de ferramentas com IDs únicos
  const toolMap = new Map();
  for (const raw of payload.toolsCatalog) {
    if (!raw || typeof raw !== 'object') continue;
    const id = safeStr(raw.id, 80);
    const name = safeStr(raw.name, 120);
    if (!id || !name) continue;
    toolMap.set(id, {
      id,
      name,
      category: safeStr(raw.category, 60) || TOOL_CATEGORIES[0],
      defaultSpec: safeStr(raw.defaultSpec, 140),
      color: sanitizeCssColor(raw.color, APP_CONTENT.defaultAccentColor),
      isDefault: Boolean(raw.isDefault)
    });
  }
  const tools = Array.from(toolMap.values());

  // 2) Reconstrói todas as torres 1..totalTurrets sem lacunas e sem referências órfãs
  const incomingTurrets = new Map();
  for (const raw of payload.turrets) {
    const id = Number(raw?.id);
    if (Number.isInteger(id) && id >= 1 && id <= APP_CONTENT.totalTurrets) {
      incomingTurrets.set(id, raw);
    }
  }

  let orphanCleared = 0;
  const turrets = [];
  for (let i = 1; i <= APP_CONTENT.totalTurrets; i += 1) {
    const raw = incomingTurrets.get(i);
    if (!raw) {
      turrets.push(buildEmptyTurret(i));
      continue;
    }

    let toolId = safeStr(raw.toolId, 80) || null;
    if (toolId && !toolMap.has(toolId)) {
      toolId = null;
      orphanCleared += 1;
    }

    const rawStatus = safeStr(raw.status, 20);
    const status = toolId
      ? VALID_STATUSES.has(rawStatus) && rawStatus !== 'empty'
        ? rawStatus
        : 'ok'
      : 'empty';

    turrets.push({
      id: i,
      code: `${APP_CONTENT.turretPrefix}${i}`,
      toolId,
      customSpec: toolId ? safeStr(raw.customSpec, 140) : '',
      offsetInfo: safeStr(raw.offsetInfo, 40) || `H${String(i).padStart(2, '0')} / D${String(i).padStart(2, '0')}`,
      status,
      notes: safeStr(raw.notes, 300),
      updatedAt: safeStr(raw.updatedAt, 40) || null
    });
  }

  if (orphanCleared > 0) {
    warnings.push(`${orphanCleared} torre(s) com ferramenta inexistente foram limpas.`);
  }

  // 3) Higieniza histórico respeitando o limite configurado
  const rawHistory = Array.isArray(payload.history) ? payload.history : [];
  const history = rawHistory
    .filter((item) => item && typeof item === 'object')
    .slice(0, APP_CONTENT.maxHistoryItems)
    .map((item, idx) => ({
      id: safeStr(item.id, 60) || `evt_imp_${Date.now()}_${idx}`,
      turretCode: safeStr(item.turretCode, 30) || 'T?',
      action: VALID_ACTIONS.has(item.action) ? item.action : 'updated',
      previousTool: safeStr(item.previousTool, 120) || null,
      newTool: safeStr(item.newTool, 120) || null,
      timestamp: safeStr(item.timestamp, 40) || new Date().toISOString()
    }));

  // 4) Whitelist estrita de preferências (anti-Prototype Pollution)
  const rawPrefs = payload.preferences && typeof payload.preferences === 'object' ? payload.preferences : {};
  const cleanFeatures = { ...DEFAULT_FEATURES };
  if (rawPrefs.features && typeof rawPrefs.features === 'object') {
    for (const key of Object.keys(DEFAULT_FEATURES)) {
      if (Object.prototype.hasOwnProperty.call(rawPrefs.features, key)) {
        cleanFeatures[key] = Boolean(rawPrefs.features[key]);
      }
    }
  }

  const customTheme = {};
  if (isValidHexColor(rawPrefs.customTheme?.primary)) {
    customTheme.primary = rawPrefs.customTheme.primary.trim();
    if (isValidHexColor(rawPrefs.customTheme?.hover)) {
      customTheme.hover = rawPrefs.customTheme.hover.trim();
    }
  }

  const preferences = {
    themeMode: rawPrefs.themeMode === 'light' ? 'light' : 'dark',
    viewMode: rawPrefs.viewMode === 'list' ? 'list' : 'grid',
    customTheme,
    features: cleanFeatures
  };

  return {
    sanitized: { turrets, tools, history, preferences },
    summary: {
      exportedAt: safeStr(payload.exportedAt, 40) || null,
      occupiedTurrets: turrets.filter((t) => Boolean(t.toolId)).length,
      totalTurrets: turrets.length,
      totalTools: tools.length,
      totalHistory: history.length,
      warnings
    }
  };
}
