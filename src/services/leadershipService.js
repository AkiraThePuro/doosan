// ============================================================================
// SERVIÇO DE AUTENTICAÇÃO E SESSÃO DO MODO LIDERANÇA
// [LÓGICA]: Valida logins dos líderes configurados em src/config/leadership.js
// sem salvar senhas na sessão e identifica o responsável em cada evento.
// ============================================================================

import { LEADERSHIP_ACCOUNTS } from '../config/leadership.js';

const SESSION_KEY = 'perto_doosan_leader_session_v1';

export const leadershipService = {
  getSession() {
    try {
      const raw = sessionStorage.getItem(SESSION_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      const valid = LEADERSHIP_ACCOUNTS.find((acc) => acc.id === parsed?.id);
      if (!valid) return null;
      return {
        id: valid.id,
        username: valid.username,
        displayName: valid.displayName,
        role: valid.role,
        unit: valid.unit,
        initials: valid.initials,
        accent: valid.accent,
        loggedInAt: parsed.loggedInAt || new Date().toISOString()
      };
    } catch {
      return null;
    }
  },

  isLeader() {
    return Boolean(this.getSession());
  },

  getActorName() {
    const session = this.getSession();
    return session ? session.displayName : 'Operador';
  },

  login(username, password) {
    const cleanUser = String(username ?? '').trim().toLowerCase();
    const cleanPin = String(password ?? '').trim();

    const matched = LEADERSHIP_ACCOUNTS.find(
      (acc) => acc.username.toLowerCase() === cleanUser && acc.pin === cleanPin
    );

    if (!matched) return null;

    const session = {
      id: matched.id,
      username: matched.username,
      displayName: matched.displayName,
      role: matched.role,
      unit: matched.unit,
      initials: matched.initials,
      accent: matched.accent,
      loggedInAt: new Date().toISOString()
    };

    try {
      sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
    } catch {
      // Ignora erro caso sessionStorage esteja indisponível
    }
    return session;
  },

  logout() {
    const prev = this.getSession();
    try {
      sessionStorage.removeItem(SESSION_KEY);
    } catch {
      // Ignora
    }
    return prev;
  }
};
