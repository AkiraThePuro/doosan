// ============================================================================
// POP-UP CENTRALIZADO DE ALTA ATENÇÃO — RECADO / ADVERTÊNCIA DO M&M
// [LÓGICA]: Abre no centro da tela acima de tudo, emite sinal sonoro suave via
// Web Audio API (100% offline), destaca visualmente Advertência vs Recado e
// só fecha quando o operador toca em "Ciente — Confirmar Leitura".
// ============================================================================

import { escapeHtml, formatDateTime } from '../utils/helpers.js';

function playAttentionChime(isWarning) {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const notes = isWarning ? [880, 660, 880] : [660, 880];
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = isWarning ? 'triangle' : 'sine';
      osc.frequency.value = freq;
      const t0 = ctx.currentTime + i * 0.16;
      gain.gain.setValueAtTime(0.001, t0);
      gain.gain.exponentialRampToValueAtTime(0.18, t0 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, t0 + 0.14);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t0);
      osc.stop(t0 + 0.15);
    });
  } catch {
    // Silencioso caso o navegador bloqueie áudio antes de interação
  }
}

export function openMessageAlertModal(_modalRoot, message, handlers) {
  if (!message) return;
  document.getElementById('mm-popup-overlay')?.remove();

  const isWarn = message.type === 'warning';
  playAttentionChime(isWarn);

  const iconMarkup = isWarn
    ? `<svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>`
    : `<svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M3 11l18-5v12L3 13v-2z"/><path d="M11.6 16.8a3 3 0 1 1-5.8-1.6"/></svg>`;

  const overlay = document.createElement('div');
  overlay.id = 'mm-popup-overlay';
  overlay.className = 'popup-alert-backdrop';
  overlay.setAttribute('role', 'alertdialog');
  overlay.setAttribute('aria-modal', 'true');
  overlay.setAttribute('aria-labelledby', 'popup-alert-title');

  overlay.innerHTML = `
    <div class="popup-alert-card ${isWarn ? 'popup-alert-card--warning' : 'popup-alert-card--notice'}">
      <div class="popup-alert-icon ${isWarn ? 'popup-alert-icon--warning' : 'popup-alert-icon--notice'}">
        ${iconMarkup}
      </div>

      <span class="badge ${isWarn ? 'badge--danger' : 'badge--leader'}" style="font-size:12px;padding:5px 12px;">
        ${isWarn ? '⚠ ADVERTÊNCIA DA LIDERANÇA' : 'COMUNICADO / RECADO DA LIDERANÇA'}
      </span>

      <h2 id="popup-alert-title" class="popup-alert-title">${escapeHtml(message.title)}</h2>

      <div class="popup-alert-body">${escapeHtml(message.body)}</div>

      <div class="popup-alert-meta">
        <span>Enviado por: <strong>${escapeHtml(message.senderName)}</strong></span>
        <span>${escapeHtml(formatDateTime(message.createdAt))}</span>
        ${message.targetOperator ? `<span>Destinatário: <strong>${escapeHtml(message.targetOperator)}</strong></span>` : ''}
      </div>

      <button type="button" class="btn ${isWarn ? 'btn--danger' : 'btn--leader'} btn--block popup-alert-btn" data-action="ack-leader-msg">
        ✓ Ciente — Confirmar Leitura
      </button>
    </div>
  `;

  document.body.appendChild(overlay);
  document.body.style.overflow = 'hidden';

  overlay.querySelector('[data-action="ack-leader-msg"]')?.addEventListener('click', async () => {
    overlay.remove();
    document.body.style.overflow = '';
    await handlers.onAcknowledgeMessage(message.id);
  });
}
