// ============================================================================
// MODAL DE LOGIN DO MODO LIDERANÇA (PERTO S.A.)
// [LÓGICA]: Autentica líderes autorizados (Douglas e Henrique) para liberar a
// aba exclusiva de Auditoria e a criação/exclusão de receitas em Presets.
// ============================================================================

import { iconSvg } from './icons.js';

export function openLeadershipLoginModal(modalRoot, handlers) {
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

  modalRoot.innerHTML = `
    <div class="modal-backdrop" data-action="backdrop">
      <div class="modal-sheet" role="dialog" aria-modal="true" aria-labelledby="leader-login-title">
        <div class="modal-header">
          <h2 id="leader-login-title" class="modal-title">
            <span class="leader-shield-pill">${iconSvg('shield')}</span>
            <span>Modo Liderança</span>
          </h2>
          <button type="button" class="btn btn--ghost btn--sm" data-action="close" aria-label="Fechar">
            ${iconSvg('close')}
          </button>
        </div>

        <div class="modal-body">
          <div class="leader-login-brand">
            <img src="./icons/perto-icon.png" alt="Perto S.A." class="leader-login-brand__icon" />
            <div>
              <strong>Acesso Restrito — Supervisão CNC</strong>
              <p class="form-hint" style="margin:2px 0 0;">
                Libera a aba exclusiva de auditoria completa e o controle de receitas em Presets.
              </p>
            </div>
          </div>

          <form id="leader-login-form">
            <div class="form-group">
              <label class="form-label" for="leader-username">Login do Líder</label>
              <input
                type="text"
                id="leader-username"
                name="username"
                required
                autocomplete="username"
                placeholder="Digite seu nome de líder..."
              />
            </div>

            <div class="form-group">
              <label class="form-label" for="leader-password">Senha de Acesso</label>
              <input
                type="password"
                id="leader-password"
                name="password"
                required
                inputmode="numeric"
                autocomplete="current-password"
                placeholder="Digite sua senha..."
              />
            </div>

            <p id="leader-login-error" class="leader-login-error" role="alert" hidden></p>
          </form>
        </div>

        <div class="modal-footer">
          <button type="button" class="btn btn--secondary btn--flex" data-action="close">Cancelar</button>
          <button type="submit" form="leader-login-form" class="btn btn--leader btn--flex">
            ${iconSvg('shield')}
            <span>Entrar na Liderança</span>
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

  const userInput = modalRoot.querySelector('#leader-username');
  const passInput = modalRoot.querySelector('#leader-password');
  const errEl = modalRoot.querySelector('#leader-login-error');
  setTimeout(() => userInput?.focus(), 60);

  modalRoot.querySelector('#leader-login-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const ok = await handlers.onLeaderLogin(userInput?.value || '', passInput?.value || '');
    if (ok) {
      close();
    } else if (errEl) {
      errEl.textContent = 'Login ou senha inválidos. Tentativa registrada na auditoria.';
      errEl.hidden = false;
      passInput.value = '';
      passInput?.focus();
    }
  });
}
