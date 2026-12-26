// ============================================================================
// MODAL DE ADICIONAR NOVA TORRE (EX: T51, T52 OU NÚMERO PERSONALIZADO)
// [LÓGICA]: Sugere automaticamente o próximo número livre e impede duplicatas.
// ============================================================================

import { APP_CONTENT } from '../config/content.js';
import { escapeHtml } from '../utils/helpers.js';
import { iconSvg } from './icons.js';

export function openAddTurretModal(modalRoot, state, handlers) {
  const previousFocus = document.activeElement;
  const existingIds = new Set(state.turrets.map((t) => t.id));
  const maxId = state.turrets.reduce((max, t) => Math.max(max, t.id), 0);
  const suggestedId = maxId + 1;
  let closing = false;

  function close() {
    if (closing) return;
    closing = true;
    document.removeEventListener('keydown', onKeyDown);
    const backdrop = modalRoot.querySelector('.modal-backdrop');
    const cleanup = () => {
      modalRoot.innerHTML = '';
      document.body.style.overflow = '';
      if (previousFocus && typeof previousFocus.focus === 'function') previousFocus.focus();
    };
    if (backdrop) {
      backdrop.classList.add('modal-backdrop--closing');
      setTimeout(cleanup, 180);
    } else {
      cleanup();
    }
  }

  function onKeyDown(e) {
    if (e.key === 'Escape') {
      e.preventDefault();
      close();
    }
  }

  modalRoot.innerHTML = `
    <div class="modal-backdrop" data-action="backdrop">
      <div class="modal-sheet" role="dialog" aria-modal="true" aria-labelledby="add-turret-title">
        <div class="modal-header">
          <h2 id="add-turret-title" class="modal-title">
            ${iconSvg('plus')}
            <span>Adicionar Nova Torre</span>
          </h2>
          <button type="button" class="btn btn--ghost btn--sm" data-action="close" aria-label="Fechar">
            ${iconSvg('close')}
          </button>
        </div>

        <div class="modal-body">
          <form id="add-turret-form">
            <div class="form-group">
              <label class="form-label" for="new-turret-number">
                Número da Torre (${escapeHtml(APP_CONTENT.turretPrefix)}1 até ${escapeHtml(APP_CONTENT.turretPrefix)}999)
              </label>
              <input
                type="number"
                id="new-turret-number"
                name="turretNumber"
                min="1"
                max="999"
                required
                value="${suggestedId}"
              />
              <p class="form-hint" id="add-turret-preview">
                Será criada a torre <strong>${escapeHtml(APP_CONTENT.turretPrefix)}${suggestedId}</strong> (Corretor H${String(suggestedId).padStart(2, '0')} / D${String(suggestedId).padStart(2, '0')}).
              </p>
            </div>
          </form>
        </div>

        <div class="modal-footer">
          <button type="button" class="btn btn--secondary btn--flex" data-action="close">Cancelar</button>
          <button type="submit" form="add-turret-form" class="btn btn--primary btn--flex">
            ${iconSvg('plus')}
            <span>Criar Torre</span>
          </button>
        </div>
      </div>
    </div>
  `;

  document.body.style.overflow = 'hidden';
  document.addEventListener('keydown', onKeyDown);

  modalRoot.querySelector('[data-action="backdrop"]')?.addEventListener('click', (e) => {
    if (e.target === e.currentTarget) close();
  });
  modalRoot.querySelectorAll('[data-action="close"]').forEach((btn) => {
    btn.addEventListener('click', close);
  });

  const numInput = modalRoot.querySelector('#new-turret-number');
  const previewEl = modalRoot.querySelector('#add-turret-preview');
  numInput?.addEventListener('input', () => {
    const val = Number(numInput.value);
    if (!Number.isInteger(val) || val < 1 || val > 999) {
      previewEl.textContent = 'Digite um número inteiro entre 1 e 999.';
      return;
    }
    if (existingIds.has(val)) {
      previewEl.textContent = `A torre ${APP_CONTENT.turretPrefix}${val} já existe no magazine.`;
      return;
    }
    const pad = String(val).padStart(2, '0');
    previewEl.textContent = `Será criada a torre ${APP_CONTENT.turretPrefix}${val} (Corretor H${pad} / D${pad}).`;
  });

  modalRoot.querySelector('#add-turret-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const val = Number(numInput?.value);
    const ok = await handlers.onCreateTurret(val);
    if (ok) close();
  });
}
