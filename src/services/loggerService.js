// ============================================================================
// SERVIÇO DE LOGS E DIAGNÓSTICO LOCAL
// [LÓGICA]: Captura erros e eventos do app para diagnóstico direto no celular.
// ============================================================================

const LOGS_KEY = 'doosan_logs_v1';
const MAX_LOGS = 80; // [EDITE AQUI]: Quantidade máxima de entradas salvas
const ALLOWED_LEVELS = new Set(['info', 'warn', 'error']);

let memoryLogs = [];

function loadLogs() {
  try {
    const raw = localStorage.getItem(LOGS_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    memoryLogs = Array.isArray(parsed) ? parsed.slice(0, MAX_LOGS) : [];
  } catch {
    memoryLogs = [];
  }
}

function persistLogs() {
  try {
    localStorage.setItem(LOGS_KEY, JSON.stringify(memoryLogs));
  } catch {
    // Ignora silenciosamente em caso de quota cheia
  }
}

loadLogs();

export const logger = {
  add(level, message, details = '') {
    const safeLevel = ALLOWED_LEVELS.has(level) ? level : 'info';
    const entry = {
      id: `${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      level: safeLevel,
      message: String(message ?? '').slice(0, 300),
      details: details ? String(details).slice(0, 300) : '',
      timestamp: new Date().toISOString()
    };
    memoryLogs.unshift(entry);
    if (memoryLogs.length > MAX_LOGS) {
      memoryLogs = memoryLogs.slice(0, MAX_LOGS);
    }
    persistLogs();
    return entry;
  },

  info(message, details = '') {
    return this.add('info', message, details);
  },

  warn(message, details = '') {
    return this.add('warn', message, details);
  },

  error(message, details = '') {
    return this.add('error', message, details);
  },

  getAll() {
    return [...memoryLogs];
  },

  clear() {
    memoryLogs = [];
    persistLogs();
  },

  // [CUIDADO]: Captura erros globais inesperados do navegador automaticamente
  attachGlobalHandlers() {
    window.addEventListener('error', (event) => {
      this.error(event.message || 'Erro de execução', `${event.filename}:${event.lineno}`);
    });
    window.addEventListener('unhandledrejection', (event) => {
      const reason = event.reason?.message || String(event.reason || 'Promise rejeitada');
      this.error('Erro assíncrono não tratado', reason);
    });
  }
};
