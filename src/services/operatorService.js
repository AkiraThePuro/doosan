// ============================================================================
// SERVIÇO DE MATRÍCULA E SESSÃO DO OPERADOR (ENTRADA OBRIGATÓRIA)
// [LÓGICA]: Sem matrícula informada na sessão, o usuário não entra no app.
// Identifica corretamente o autor na Auditoria (Líder > Virada > Operador).
// ============================================================================

import { leadershipService } from './leadershipService.js';
import { viradaService } from './viradaService.js';

const OP_SESSION_KEY = 'perto_doosan_operator_session_v1';

export const operatorService = {
  getSession() {
    try {
      const raw = sessionStorage.getItem(OP_SESSION_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (!parsed?.matricula) return null;
      return parsed;
    } catch {
      return null;
    }
  },

  setSession(profile) {
    const clean = {
      matricula: String(profile.matricula).trim(),
      name: String(profile.name || '').trim(),
      loggedInAt: profile.loggedInAt || new Date().toISOString()
    };
    try {
      sessionStorage.setItem(OP_SESSION_KEY, JSON.stringify(clean));
    } catch {
      // Ignora
    }
    return clean;
  },

  clearSession() {
    try {
      sessionStorage.removeItem(OP_SESSION_KEY);
    } catch {
      // Ignora
    }
  },

  // [LÓGICA]: Identifica quem executou cada ação na trilha de auditoria
  getActiveActorLabel() {
    const leader = leadershipService.getSession();
    if (leader) return leader.displayName;

    const virada = viradaService.getState();
    if (virada?.active) {
      const vName = virada.substituteName ? ` (${virada.substituteName})` : '';
      return `Virada Mat. ${virada.substituteMatricula}${vName}`;
    }

    const op = this.getSession();
    if (op) {
      return op.name ? `${op.name} (Mat. ${op.matricula})` : `Operador Mat. ${op.matricula}`;
    }
    return 'Operador';
  }
};
