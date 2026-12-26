// ============================================================================
// MODAL DO MODO DE VIRADA (COBERTURA TEMPORÁRIA DE 1 HORA — TEMA LARANJA)
// [LÓGICA]: Exige o número de matrícula do novo operador que vai fazer a virada
// e inicia a contagem de 1 hora para o retorno do operador principal.
// ============================================================================

import { escapeHtml } from '../utils/helpers.js';
import { iconSvg } from './icons.js';

export function openViradaModal(modalRoot, state, handlers) {
  const previousFocus = document.activeElement;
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

  const principalLabel = state.operator
    ? `${state.operator.name || 'Operador'} (Mat. ${state.operator.matricula})`
    : 'Operador Principal';

  modalRoot.innerHTML = `
    <div class="modal-backdrop" data-action="backdrop">
      <div class="modal-sheet" role="dialog" aria-modal="true" aria-labelledby="virada-modal-title">
        <div class="modal-header">
          <h2 id="virada-modal-title" class="modal-title">
            <span class="virada-pill-icon">${iconSvg('clock')}</span>
            <span>Ativar Modo Virada (1h)</span>
          </h2>
          <button type="button" class="btn btn--ghost btn--sm" data-action="close" aria-label="Fechar">
            ${iconSvg('close')}
          </button>
        </div>

        <div class="modal-body">
          <div class="virada-info-box">
            <strong>Operador Principal:</strong> ${escapeHtml(principalLabel)}
            <p class="form-hint" style="margin:6px 0 0;">
              Ao confirmar, a interface muda para <strong>laranja</strong> e inicia a contagem de <strong>1 hora</strong> para o retorno do operador principal (com aviso caso exceda 1h).
            </p>
          </div>

          <form id="virada-form">
            <div class="form-group">
              <label class="form-label" for="virada-matricula">Matrícula do Operador da Virada *</label>
              <input
                type="text"
                id="virada-matricula"
                name="matricula"
                required
                minlength="3"
                maxlength="24"
                inputmode="numeric"
                autocomplete="off"
                placeholder="Digite a matrícula de quem vai cobrir..."
              />
            </div>

            <div class="form-group">
              <label class="form-label" for="virada-name">Nome do Operador (opcional)</label>
              <input
                type="text"
                id="virada-name"
                name="name"
                maxlength="80"
                placeholder="Reconhecido automaticamente se já cadastrado"
              />
            </div>
          </form>
        </div>

        <div class="modal-footer">
          <button type="button" class="btn btn--secondary btn--flex" data-action="close">Cancelar</button>
          <button type="submit" form="virada-form" class="btn btn--virada btn--flex">
            ${iconSvg('clock')}
            <span>Iniciar Virada</span>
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

  const matInput = modalRoot.querySelector('#virada-matricula');
  const nameInput = modalRoot.querySelector('#virada-name');
  setTimeout(() => matInput?.focus(), 60);

  matInput?.addEventListener('input', () => {
    const found = (state.operators || []).find((o) => o.matricula === matInput.value.trim());
    if (found && nameInput) {
      nameInput.value = found.name || '';
    }
  });

  modalRoot.querySelector('#virada-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const matricula = String(matInput?.value || '').trim();
    const name = String(nameInput?.value || '').trim();
    if (matricula.length < 3) return;
    await handlers.onStartVirada({ matricula, name });
    close();
  });
}
