// ============================================================================
// MODAL INSTANTÂNEO DE RECADO / ADVERTÊNCIA ENVIADO PELO M&M (LIDERANÇA)
// [LÓGICA]: Exibe recados ou advertências urgentes recebidos em tempo real do
// PC do Líder e registra confirmação "Ciente" de volta na Central M&M.
// ============================================================================

import { escapeHtml, formatDateTime } from '../utils/helpers.js';
import { iconSvg } from './icons.js';

export function openMessageAlertModal(modalRoot, message, handlers) {
  if (!modalRoot || !message) return;
  const isWarn = message.type === 'warning';

  modalRoot.innerHTML = `
    <div class="modal-backdrop">
      <div class="modal-sheet ${isWarn ? 'msg-modal--warning' : 'msg-modal--notice'}" role="alertdialog" aria-modal="true" aria-labelledby="msg-alert-title">
        <div class="modal-header">
          <h2 id="msg-alert-title" class="modal-title">
            <span class="badge ${isWarn ? 'badge--danger' : 'badge--leader'}">
              ${isWarn ? '⚠ ADVERTÊNCIA DA LIDERANÇA' : 'RECADO DA LIDERANÇA'}
            </span>
          </h2>
        </div>

        <div class="modal-body">
          <h3 style="margin:0 0 8px;font-size:18px;">${escapeHtml(message.title)}</h3>
          <div class="msg-alert-body">${escapeHtml(message.body)}</div>
          <div class="form-hint" style="margin-top:12px;">
            Enviado por: <strong>${escapeHtml(message.senderName)}</strong> • ${escapeHtml(formatDateTime(message.createdAt))}
            ${message.targetOperator ? `<br/>Destinatário: <strong>${escapeHtml(message.targetOperator)}</strong>` : ''}
          </div>
        </div>

        <div class="modal-footer">
          <button type="button" class="btn ${isWarn ? 'btn--danger' : 'btn--leader'} btn--block" data-action="ack-leader-msg">
            ${iconSvg('shield')}
            <span>Ciente — Confirmar Leitura</span>
          </button>
        </div>
      </div>
    </div>
  `;

  document.body.style.overflow = 'hidden';

  modalRoot.querySelector('[data-action="ack-leader-msg"]')?.addEventListener('click', async () => {
    modalRoot.innerHTML = '';
    document.body.style.overflow = '';
    await handlers.onAcknowledgeMessage(message.id);
  });
}
