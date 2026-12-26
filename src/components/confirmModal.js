// ============================================================================
// DIÁLOGO ACESSÍVEL DE CONFIRMAÇÃO E ORIENTAÇÃO (BOTTOM-SHEET)
// [LÓGICA]: Substitui window.confirm nativo por modal acessível com Escape,
// alvos >=44px e restauração automática de foco (usado em Backup, iOS, etc.).
// ============================================================================

import { escapeHtml } from '../utils/helpers.js';
import { iconSvg } from './icons.js';

export function openConfirmModal(modalRoot, options) {
  return new Promise((resolve) => {
    const previousFocus = document.activeElement;
    const {
      title = 'Confirmar ação',
      message = '',
      details = [],
      confirmLabel = 'Confirmar',
      cancelLabel = 'Cancelar',
      danger = false,
      infoOnly = false
    } = options || {};

    let settled = false;
    function finish(result) {
      if (settled) return;
      settled = true;
      document.removeEventListener('keydown', onKeyDown);
      const backdrop = modalRoot.querySelector('.modal-backdrop');
      const cleanup = () => {
        modalRoot.innerHTML = '';
        document.body.style.overflow = '';
        if (previousFocus && typeof previousFocus.focus === 'function') {
          previousFocus.focus();
        }
        resolve(result);
      };
      if (backdrop) {
        backdrop.classList.add('modal-backdrop--closing');
        setTimeout(cleanup, 180);
      } else {
        cleanup();
      }
    }

    function onKeyDown(event) {
      if (event.key === 'Escape') {
        event.preventDefault();
        finish(false);
      }
    }

    modalRoot.innerHTML = `
      <div class="modal-backdrop" data-action="backdrop">
        <div class="modal-sheet" role="dialog" aria-modal="true" aria-labelledby="confirm-modal-title">
          <div class="modal-header">
            <h2 id="confirm-modal-title" class="modal-title">${escapeHtml(title)}</h2>
            <button type="button" class="btn btn--ghost btn--sm" data-action="cancel" aria-label="Fechar">
              ${iconSvg('close')}
            </button>
          </div>
          <div class="modal-body">
            ${message ? `<p class="confirm-text">${escapeHtml(message)}</p>` : ''}
            ${
              details.length > 0
                ? `<ul class="confirm-list">${details
                    .map((line) => `<li>${escapeHtml(line)}</li>`)
                    .join('')}</ul>`
                : ''
            }
          </div>
          <div class="modal-footer">
            ${
              infoOnly
                ? `<button type="button" class="btn btn--primary btn--block" data-action="confirm">
                    ${escapeHtml(confirmLabel)}
                  </button>`
                : `<button type="button" class="btn btn--secondary btn--flex" data-action="cancel">
                    ${escapeHtml(cancelLabel)}
                  </button>
                  <button type="button" class="btn ${danger ? 'btn--danger' : 'btn--primary'} btn--flex" data-action="confirm">
                    ${escapeHtml(confirmLabel)}
                  </button>`
            }
          </div>
        </div>
      </div>
    `;

    document.body.style.overflow = 'hidden';
    document.addEventListener('keydown', onKeyDown);

    modalRoot.querySelector('[data-action="backdrop"]')?.addEventListener('click', (e) => {
      if (e.target === e.currentTarget) finish(false);
    });
    modalRoot.querySelectorAll('[data-action="cancel"]').forEach((btn) => {
      btn.addEventListener('click', () => finish(false));
    });
    modalRoot.querySelector('[data-action="confirm"]')?.addEventListener('click', () => {
      finish(true);
    });
  });
}
