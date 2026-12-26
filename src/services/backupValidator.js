// ============================================================================
// VALIDADOR E SANITIZADOR DE BACKUP JSON (TORRES DINÂMICAS + PRESETS)
// [CUIDADO]: Protege contra JSON malformado, referências órfãs, CSS Injection
// e Prototype Pollution antes de gravar no banco local.
// ============================================================================

import { APP_CONTENT } from '../config/content.js';
import { DEFAULT_FEATURES } from '../config/features.js';
import { CATALOG_SCHEMA_VERSION, TOOL_CATEGORIES } from '../config/defaultTools.js';
import { isValidHexColor, sanitizeCssColor } from '../utils/helpers.js';

const VALID_STATUSES = new Set(['ok', 'warn', 'danger', 'empty']);
const VALID_ACTIONS = new Set([
  'mounted',
  'updated',
  'cleared',
  'swapped',
  'turret_added',
  'turret_deleted'
]);

function safeStr(value, maxLen = 180) {
  return typeof value === 'string' ? value.trim().slice(0, maxLen) : '';
}

// [LÓGICA]: Valida e higieniza um backup JSON retornando dados prontos + resumo
export function validateAndSanitizeBackup(payload) {
  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
    throw new Error('Arquivo JSON inválido.');
  }

  if (payload.app && payload.app !== 'doosan-tool-manager') {
    throw new Error('Este arquivo não pertence ao aplicativo Doosan.');
  }

  if (!Array.isArray(payload.turrets) || payload.turrets.length === 0) {
    throw new Error('O backup não contém a lista de torres.');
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

  // 2) Higieniza torres preservando adições/exclusões dinâmicas (IDs 1..999)
  const turretMap = new Map();
  let orphanCleared = 0;
  for (const raw of payload.turrets) {
    const id = Number(raw?.id);
    if (!Number.isInteger(id) || id < 1 || id > 999) continue;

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

    const rawWear = raw.wear && typeof raw.wear === 'object' ? raw.wear : null;
    const wear =
      toolId && rawWear
        ? {
            usedCycles: Math.max(0, Math.round(Number(rawWear.usedCycles) || 0)),
            maxCycles: Math.max(1, Math.round(Number(rawWear.maxCycles) || 250)),
            alertIgnored: Boolean(rawWear.alertIgnored),
            alertIgnoredBy: safeStr(rawWear.alertIgnoredBy, 80) || null,
            alertIgnoredAt: safeStr(rawWear.alertIgnoredAt, 40) || null
          }
        : null;

    turretMap.set(id, {
      id,
      code: `${APP_CONTENT.turretPrefix}${id}`,
      toolId,
      customSpec: toolId ? safeStr(raw.customSpec, 140) : '',
      offsetInfo:
        safeStr(raw.offsetInfo, 40) || `H${String(id).padStart(2, '0')} / D${String(id).padStart(2, '0')}`,
      status,
      notes: safeStr(raw.notes, 300),
      wear,
      updatedAt: safeStr(raw.updatedAt, 40) || null
    });
  }

  const turrets = Array.from(turretMap.values()).sort((a, b) => a.id - b.id);
  if (turrets.length === 0) {
    throw new Error('Nenhuma torre válida encontrada no backup.');
  }

  if (orphanCleared > 0) {
    warnings.push(`${orphanCleared} torre(s) com ferramenta inexistente foram limpas.`);
  }

  // 3) Higieniza presets de peças (suporta ferramentas do catálogo e manuais)
  const rawPresets = Array.isArray(payload.presets) ? payload.presets : [];
  const presets = rawPresets
    .filter((p) => p && typeof p === 'object' && safeStr(p.partName, 120))
    .slice(0, 300)
    .map((p, idx) => {
      const reqTools = Array.isArray(p.tools) ? p.tools : [];
      const cleanTools = reqTools
        .filter((item) => item && typeof item === 'object' && safeStr(item.name, 140))
        .slice(0, 60)
        .map((item) => ({
          toolId: safeStr(item.toolId, 80) || null,
          name: safeStr(item.name, 140),
          spec: safeStr(item.spec, 140),
          turretHint: safeStr(item.turretHint, 20),
          isManual: Boolean(item.isManual || !item.toolId)
        }));

      return {
        id: safeStr(p.id, 60) || `preset_imp_${Date.now()}_${idx}`,
        partName: safeStr(p.partName, 120),
        partCode: safeStr(p.partCode, 60),
        notes: safeStr(p.notes, 300),
        tools: cleanTools,
        updatedAt: safeStr(p.updatedAt, 40) || new Date().toISOString()
      };
    });

  // 4) Higieniza histórico respeitando o limite configurado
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

  // 5) Higieniza trilha de auditoria da liderança
  const rawAudit = Array.isArray(payload.auditLog) ? payload.auditLog : [];
  const validCats = new Set(['turret', 'preset', 'catalog', 'program', 'security']);
  const audit = rawAudit
    .filter((item) => item && typeof item === 'object')
    .slice(0, 1000)
    .map((item, idx) => ({
      id: safeStr(item.id, 60) || `aud_imp_${Date.now()}_${idx}`,
      category: validCats.has(item.category) ? item.category : 'turret',
      action: safeStr(item.action, 140) || 'Evento importado',
      target: safeStr(item.target, 80),
      details: safeStr(item.details, 260),
      actor: safeStr(item.actor, 80) || 'Operador',
      isDeletion: Boolean(item.isDeletion),
      timestamp: safeStr(item.timestamp, 40) || new Date().toISOString()
    }));

  // 6) Higieniza perfis de operadores (matrícula, foto dataURL segura, infos e tags)
  const rawOps = Array.isArray(payload.operators) ? payload.operators : [];
  const operators = rawOps
    .filter((o) => o && typeof o === 'object' && safeStr(o.matricula, 30))
    .slice(0, 300)
    .map((o) => {
      const photo =
        typeof o.photoDataUrl === 'string' &&
        /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/]+=*$/i.test(o.photoDataUrl) &&
        o.photoDataUrl.length < 180000
          ? o.photoDataUrl
          : '';
      const tags = Array.isArray(o.tags)
        ? o.tags.map((tag) => safeStr(tag, 32)).filter(Boolean).slice(0, 10)
        : [];
      return {
        matricula: safeStr(o.matricula, 30),
        name: safeStr(o.name, 80),
        shift: safeStr(o.shift, 30),
        sector: safeStr(o.sector, 80),
        bio: safeStr(o.bio, 200),
        photoDataUrl: photo,
        tags,
        updatedAt: safeStr(o.updatedAt, 40) || new Date().toISOString()
      };
    });

  // 7) Whitelist estrita de preferências (anti-Prototype Pollution)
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
    catalogVersion: Number.isInteger(rawPrefs.catalogVersion)
      ? rawPrefs.catalogVersion
      : CATALOG_SCHEMA_VERSION,
    customTheme,
    features: cleanFeatures
  };

  return {
    sanitized: { turrets, tools, history, presets, audit, operators, preferences },
    summary: {
      exportedAt: safeStr(payload.exportedAt, 40) || null,
      occupiedTurrets: turrets.filter((t) => Boolean(t.toolId)).length,
      totalTurrets: turrets.length,
      totalTools: tools.length,
      totalPresets: presets.length,
      totalHistory: history.length,
      warnings
    }
  };
}
