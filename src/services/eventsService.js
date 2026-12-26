// ============================================================================
// SERVIÇO DE EVENTOS DE SAÍDA DE MÁQUINA & RECADOS/ADVERTÊNCIAS DO M&M
// [LÓGICA]: Gerencia motivos de saída do operador (com cronômetro de ausência),
// histórico local e recados/advertências enviados pelo M&M com recibo Ciente.
// ============================================================================

import { MACHINE_ID } from '../config/leadership.js';

export const EXIT_REASONS = [
  { id: 'pessoal', label: 'Saída Pessoal / Banheiro', color: '#3b82f6' },
  { id: 'manutencao', label: 'Manutenção Mecânica / Elétrica', color: '#ef4444' },
  { id: 'ferramenta', label: 'Troca / Afiação de Ferramenta', color: '#f97316' },
  { id: 'setup', label: 'Setup / Preparação de Peça', color: '#8b5cf6' },
  { id: 'material', label: 'Falta de Material / MP', color: '#eab308' },
  { id: 'qualidade', label: 'Inspeção / Qualidade', color: '#06b6d4' },
  { id: 'intervalo', label: 'Almoço / Intervalo / Café', color: '#10b981' },
  { id: 'reuniao', label: 'Reunião / Treinamento', color: '#6366f1' },
  { id: 'limpeza', label: 'Limpeza 5S / Cavaco', color: '#14b8a6' },
  { id: 'outro', label: 'Outro Motivo', color: '#94a3b8' }
];

function key(suffix, machineId = MACHINE_ID) {
  return `perto_doosan_events_${machineId}_${suffix}_v1`;
}

function readJson(k, fallback) {
  try {
    const raw = localStorage.getItem(k);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function writeJson(k, val) {
  try {
    localStorage.setItem(k, JSON.stringify(val));
  } catch {
    // Ignora quota
  }
}

export const eventsService = {
  getActiveExit(machineId = MACHINE_ID) {
    const data = readJson(key('active_exit', machineId), null);
    return data && data.startedAt ? data : null;
  },

  startExit({ reason, customReason = '', notes = '', operatorLabel = 'Operador', matricula = '' }, machineId = MACHINE_ID) {
    const found = EXIT_REASONS.find((r) => r.id === reason) || EXIT_REASONS[EXIT_REASONS.length - 1];
    const cleanCustom = String(customReason || '').trim().slice(0, 60);
    const label = reason === 'outro' && cleanCustom ? cleanCustom : found.label;
    const record = {
      id: `exit_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      reason: found.id,
      reasonLabel: label,
      color: found.color,
      notes: String(notes || '').trim().slice(0, 220),
      operatorLabel: String(operatorLabel || 'Operador').slice(0, 80),
      matricula: String(matricula || '').slice(0, 30),
      startedAt: new Date().toISOString(),
      endedAt: null,
      durationMs: 0
    };
    writeJson(key('active_exit', machineId), record);
    return record;
  },

  endExit(machineId = MACHINE_ID) {
    const active = this.getActiveExit(machineId);
    if (!active) return null;
    const now = Date.now();
    const startMs = Date.parse(active.startedAt);
    const finished = {
      ...active,
      endedAt: new Date(now).toISOString(),
      durationMs: Number.isFinite(startMs) ? Math.max(0, now - startMs) : 0
    };
    localStorage.removeItem(key('active_exit', machineId));
    const list = [finished, ...this.getExitHistory(machineId)].slice(0, 150);
    writeJson(key('exit_history', machineId), list);
    return finished;
  },

  getExitHistory(machineId = MACHINE_ID) {
    const arr = readJson(key('exit_history', machineId), []);
    return Array.isArray(arr) ? arr : [];
  },

  getMessages(machineId = MACHINE_ID) {
    const arr = readJson(key('messages', machineId), []);
    return Array.isArray(arr) ? arr : [];
  },

  getUnreadMessages(machineId = MACHINE_ID) {
    return this.getMessages(machineId).filter((m) => !m.readAt);
  },

  addIncomingMessage(msg, machineId = MACHINE_ID) {
    if (!msg || !msg.id) return null;
    const list = this.getMessages(machineId);
    if (list.some((m) => m.id === msg.id)) return null;
    const saved = {
      id: String(msg.id),
      type: msg.type === 'warning' ? 'warning' : 'notice',
      title: String(msg.title || 'Recado da Liderança').slice(0, 100),
      body: String(msg.body || '').slice(0, 600),
      targetOperator: String(msg.targetOperator || '').slice(0, 60),
      senderName: String(msg.senderName || 'Liderança').slice(0, 60),
      createdAt: String(msg.createdAt || new Date().toISOString()),
      readAt: null,
      readBy: null
    };
    writeJson(key('messages', machineId), [saved, ...list].slice(0, 150));
    return saved;
  },

  acknowledgeMessage(messageId, { actor = 'Operador', matricula = '' }, machineId = MACHINE_ID) {
    const list = this.getMessages(machineId);
    const idx = list.findIndex((m) => m.id === messageId);
    if (idx < 0) return null;
    const readAt = new Date().toISOString();
    list[idx] = { ...list[idx], readAt, readBy: actor };
    writeJson(key('messages', machineId), list);

    const receipts = this.getPendingReceipts(machineId);
    if (!receipts.some((r) => r.messageId === messageId)) {
      receipts.push({ messageId, actor, matricula, readAt });
      writeJson(key('pending_receipts', machineId), receipts.slice(-100));
    }
    return list[idx];
  },

  getPendingReceipts(machineId = MACHINE_ID) {
    const arr = readJson(key('pending_receipts', machineId), []);
    return Array.isArray(arr) ? arr : [];
  },

  clearPendingReceipts(messageIds, machineId = MACHINE_ID) {
    if (!Array.isArray(messageIds) || messageIds.length === 0) return;
    const sentSet = new Set(messageIds);
    const remaining = this.getPendingReceipts(machineId).filter((r) => !sentSet.has(r.messageId));
    writeJson(key('pending_receipts', machineId), remaining);
  }
};
