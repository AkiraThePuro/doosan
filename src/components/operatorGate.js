// ============================================================================
// PORTÃO OBRIGATÓRIO DE MATRÍCULA DO OPERADOR (SEM MATRÍCULA NÃO ENTRA)
// [CUIDADO]: Bloqueia o acesso ao aplicativo até informar uma matrícula válida.
// Reconhece automaticamente perfis já salvos (foto, nome e tags da liderança).
// ============================================================================

import { escapeHtml } from '../utils/helpers.js';
import { iconSvg } from './icons.js';

export function renderOperatorGate(state, handlers) {
  const existing = document.getElementById('operator-gate');
  if (state.operator) {
    existing?.remove();
    return;
  }
  if (existing) return;

  const gate = document.createElement('div');
  gate.id = 'operator-gate';
  gate.className = 'operator-gate';
  gate.setAttribute('role', 'dialog');
  gate.setAttribute('aria-modal', 'true');
  gate.setAttribute('aria-labelledby', 'gate-title');

  gate.innerHTML = `
    <div class="operator-gate__card">
      <div class="operator-gate__brand">
        <img src="./icons/perto-icon.png" alt="Perto S.A." class="operator-gate__icon" />
        <img src="./icons/perto-wordmark-white.png" alt="Perto S.A." class="operator-gate__wordmark" />
      </div>

      <h2 id="gate-title" class="operator-gate__title">Identificação do Operador</h2>
      <p class="operator-gate__sub">Informe sua matrícula corporativa para liberar o acesso à máquina Doosan.</p>

      <div id="gate-recognized" class="gate-recognized" hidden></div>

      <form id="operator-gate-form">
        <div class="form-group">
          <label class="form-label" for="gate-matricula">Número da Matrícula *</label>
          <input
            type="text"
            id="gate-matricula"
            name="matricula"
            required
            minlength="3"
            maxlength="24"
            inputmode="numeric"
            autocomplete="off"
            placeholder="Ex: 14820"
          />
        </div>

        <div class="form-group">
          <label class="form-label" for="gate-name">Nome do Operador *</label>
          <input
            type="text"
            id="gate-name"
            name="name"
            required
            maxlength="80"
            placeholder="Ex: Carlos Silva"
          />
        </div>

        <p id="gate-error" class="leader-login-error" role="alert" hidden></p>

        <button type="submit" class="btn btn--leader btn--block" style="margin-top: 12px;">
          ${iconSvg('user')}
          <span>Entrar no Aplicativo</span>
        </button>
      </form>
    </div>
  `;

  document.body.appendChild(gate);

  const matInput = gate.querySelector('#gate-matricula');
  const nameInput = gate.querySelector('#gate-name');
  const recBox = gate.querySelector('#gate-recognized');
  const errEl = gate.querySelector('#gate-error');

  matInput?.addEventListener('input', () => {
    const val = matInput.value.trim();
    const found = (state.operators || []).find((o) => o.matricula === val);
    if (found) {
      if (nameInput && (!nameInput.value.trim() || nameInput.dataset.auto === '1')) {
        nameInput.value = found.name || '';
        nameInput.dataset.auto = '1';
      }
      const tagsHtml = (found.tags || [])
        .map((tag) => `<span class="badge badge--leader">${escapeHtml(tag)}</span>`)
        .join('');
      recBox.innerHTML = `
        <div class="gate-recognized__row">
          ${
            found.photoDataUrl
              ? `<img src="${escapeHtml(found.photoDataUrl)}" alt="${escapeHtml(found.name)}" class="op-avatar-img" />`
              : `<div class="op-avatar-fallback">${escapeHtml((found.name || 'OP').slice(0, 2).toUpperCase())}</div>`
          }
          <div>
            <strong>${escapeHtml(found.name || `Mat. ${found.matricula}`)}</strong>
            <div class="form-hint" style="margin:0;">${escapeHtml(found.shift || 'Perfil reconhecido')}</div>
            ${tagsHtml ? `<div class="tag-row" style="margin-top:4px;">${tagsHtml}</div>` : ''}
          </div>
        </div>
      `;
      recBox.hidden = false;
    } else {
      recBox.hidden = true;
      recBox.innerHTML = '';
    }
  });

  nameInput?.addEventListener('input', () => {
    nameInput.dataset.auto = '0';
  });

  gate.querySelector('#operator-gate-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const matricula = String(matInput?.value || '').trim();
    const name = String(nameInput?.value || '').trim();
    if (matricula.length < 3) {
      errEl.textContent = 'Digite uma matrícula válida (mínimo 3 caracteres).';
      errEl.hidden = false;
      matInput?.focus();
      return;
    }
    if (!name) {
      errEl.textContent = 'Informe o nome do operador.';
      errEl.hidden = false;
      nameInput?.focus();
      return;
    }
    const ok = await handlers.onOperatorLogin({ matricula, name });
    if (ok) gate.remove();
  });
}
