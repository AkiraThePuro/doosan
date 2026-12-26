// ============================================================================
// SERVIÇO DE PERFIS NETFLIX, AUTENTICAÇÃO SHA-256 OFFLINE E RBAC GRANULAR
// [LÓGICA]: Valida PIN por hash SHA-256 salted (quando sincronizado com M&M)
// ou perfis padrão locais (antes da 1ª conexão). Fail-closed para máquinas.
// ============================================================================

import { DEFAULT_PROFILES, MACHINE_ID } from '../config/leadership.js';
import { sha256Hex } from '../utils/sha256.js';
import { mmSyncService } from './mmSyncService.js';

const SESSION_KEY = 'perto_doosan_leader_session_v2';

function normalizeProfile(p) {
  const name = String(p.name || p.username || 'Perfil').trim();
  const isMaster = Boolean(p.isMaster);
  const perms = p.permissions || {};
  return {
    id: String(p.id || name.toLowerCase()),
    name,
    username: String(p.username || name),
    displayName: String(p.displayName || name),
    role: String(p.role || 'Equipe Técnica'),
    unit: String(p.unit || 'Perto S.A. • Gravataí / RS'),
    pin: p.pin ? String(p.pin) : '',
    pinSalt: p.pinSalt ? String(p.pinSalt) : '',
    pinHash: p.pinHash ? String(p.pinHash) : '',
    initials: String(p.initials || name.slice(0, 2)).toUpperCase().slice(0, 3),
    color: String(p.color || p.accent || '#005ca9'),
    isMaster,
    // [CUIDADO]: Fail-closed — se machines ausente em perfil não-master, não concede acesso
    machines: isMaster ? [MACHINE_ID] : Array.isArray(p.machines) ? p.machines : [],
    permissions: isMaster
      ? {
          managePresets: true,
          manageWear: true,
          manageTurrets: true,
          manageTags: true,
          viewAudit: true,
          manageBackup: true,
          manageProfiles: true
        }
      : {
          managePresets: Boolean(perms.managePresets),
          manageWear: Boolean(perms.manageWear),
          manageTurrets: Boolean(perms.manageTurrets),
          manageTags: Boolean(perms.manageTags),
          viewAudit: Boolean(perms.viewAudit),
          manageBackup: Boolean(perms.manageBackup),
          manageProfiles: false
        }
  };
}

function verifyProfilePin(prof, cleanPin) {
  if (!cleanPin) return false;
  if (prof.pinHash && prof.pinSalt) {
    return sha256Hex(`${prof.pinSalt}:${cleanPin}`) === prof.pinHash;
  }
  return Boolean(prof.pin && prof.pin === cleanPin);
}

function getAllProfilesForMachine(machineId = MACHINE_ID) {
  const cached = mmSyncService.getCachedProfiles();
  const source = Array.isArray(cached) && cached.length > 0 ? cached : DEFAULT_PROFILES;
  return source
    .map(normalizeProfile)
    .filter((prof) => prof.isMaster || prof.machines.includes(machineId));
}

function toSafeSession(prof, loggedInAt) {
  return {
    id: prof.id,
    name: prof.name,
    username: prof.username,
    displayName: prof.displayName,
    role: prof.role,
    unit: prof.unit,
    initials: prof.initials,
    color: prof.color,
    isMaster: prof.isMaster,
    machines: prof.machines,
    permissions: prof.permissions,
    loggedInAt: loggedInAt || new Date().toISOString()
  };
}

export const leadershipService = {
  getAvailableProfiles(machineId = MACHINE_ID) {
    return getAllProfilesForMachine(machineId).map((prof) => toSafeSession(prof));
  },

  getSession(machineId = MACHINE_ID) {
    try {
      const raw = sessionStorage.getItem(SESSION_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      const valid = getAllProfilesForMachine(machineId).find((acc) => acc.id === parsed?.id);
      if (!valid) return null;
      return toSafeSession(valid, parsed.loggedInAt);
    } catch {
      return null;
    }
  },

  isLeader(machineId = MACHINE_ID) {
    return Boolean(this.getSession(machineId));
  },

  hasPermission(permissionKey, machineId = MACHINE_ID) {
    const session = this.getSession(machineId);
    if (!session) return false;
    if (session.isMaster) return true;
    return Boolean(session.permissions?.[permissionKey]);
  },

  getActorName(machineId = MACHINE_ID) {
    const session = this.getSession(machineId);
    return session ? session.displayName : 'Operador';
  },

  loginByProfile(profileId, pin, machineId = MACHINE_ID) {
    const cleanPin = String(pin ?? '').trim();
    const matched = getAllProfilesForMachine(machineId).find(
      (acc) => acc.id === profileId && verifyProfilePin(acc, cleanPin)
    );
    if (!matched) return null;

    const session = toSafeSession(matched);
    try {
      sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
    } catch {
      // Ignora
    }
    return session;
  },

  login(username, password, machineId = MACHINE_ID) {
    const cleanUser = String(username ?? '').trim().toLowerCase();
    const cleanPin = String(password ?? '').trim();

    const matched = getAllProfilesForMachine(machineId).find(
      (acc) =>
        (acc.username.toLowerCase() === cleanUser || acc.name.toLowerCase() === cleanUser) &&
        verifyProfilePin(acc, cleanPin)
    );
    if (!matched) return null;
    return this.loginByProfile(matched.id, cleanPin, machineId);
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
