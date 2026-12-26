// ============================================================================
// SERVIÇO DO MODO DE VIRADA (COBERTURA TEMPORÁRIA DE 1 HORA — TEMA LARANJA)
// [LÓGICA]: Persiste início em localStorage, conta 1 hora regressivamente e
// alerta quando o tempo exceder 1h sem encerrar automaticamente.
// ============================================================================

const VIRADA_KEY = 'perto_doosan_virada_v1';
export const VIRADA_LIMIT_MS = 60 * 60 * 1000; // 1 hora exata (3600s)

export const viradaService = {
  getState() {
    try {
      const raw = localStorage.getItem(VIRADA_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (!parsed?.active || !parsed?.startedAt) return null;
      return parsed;
    } catch {
      return null;
    }
  },

  start({ substituteMatricula, substituteName = '', principalMatricula, principalName = '' }) {
    const payload = {
      active: true,
      substituteMatricula: String(substituteMatricula).trim(),
      substituteName: String(substituteName).trim(),
      principalMatricula: String(principalMatricula || '').trim(),
      principalName: String(principalName || '').trim(),
      startedAt: Date.now(),
      exceededAlertShown: false,
      exceededAcknowledged: false
    };
    localStorage.setItem(VIRADA_KEY, JSON.stringify(payload));
    return payload;
  },

  markExceededShown(acknowledged = false) {
    const current = this.getState();
    if (!current) return null;
    const next = {
      ...current,
      exceededAlertShown: true,
      exceededAcknowledged: acknowledged ? true : current.exceededAcknowledged
    };
    localStorage.setItem(VIRADA_KEY, JSON.stringify(next));
    return next;
  },

  stop() {
    const prev = this.getState();
    localStorage.removeItem(VIRADA_KEY);
    return prev;
  },

  getTimerMetrics(state = this.getState()) {
    if (!state?.active) return null;
    const elapsedMs = Math.max(0, Date.now() - Number(state.startedAt));
    const exceeded = elapsedMs >= VIRADA_LIMIT_MS;
    const diffMs = exceeded ? elapsedMs - VIRADA_LIMIT_MS : VIRADA_LIMIT_MS - elapsedMs;
    return {
      elapsedMs,
      exceeded,
      formattedRemainingOrOver: formatDuration(diffMs),
      formattedElapsed: formatDuration(elapsedMs)
    };
  }
};

export function formatDuration(ms) {
  const totalSec = Math.floor(Math.max(0, ms) / 1000);
  const h = Math.floor(totalSec / 3600);
  const m = Math.floor((totalSec % 3600) / 60);
  const s = totalSec % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}
