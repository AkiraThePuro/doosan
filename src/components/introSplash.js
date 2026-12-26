// ============================================================================
// INTRO CORPORATIVA ANIMADA — PERTO S.A. (ABERTURA DO APLICATIVO)
// [LÓGICA]: Exibe a abertura profissional com a logo PNG em alta definição
// da Perto S.A. (~1,9s) com toque em qualquer ponto para pular imediatamente.
// ============================================================================

import { APP_CONTENT } from '../config/content.js';
import { escapeHtml } from '../utils/helpers.js';

export function playIntroSplash() {
  const existing = document.getElementById('intro-splash');
  if (existing) existing.remove();

  const splash = document.createElement('div');
  splash.id = 'intro-splash';
  splash.className = 'intro-splash';
  splash.setAttribute('role', 'presentation');
  splash.innerHTML = `
    <div class="intro-splash__glow" aria-hidden="true"></div>
    <div class="intro-splash__card">
      <span class="intro-splash__eyebrow">PERTO S.A. • PLANTA GRAVATAÍ / RS</span>
      <div class="intro-splash__logos">
        <img
          src="./icons/perto-icon.png"
          alt="Perto S.A."
          class="intro-splash__emblem"
        />
        <img
          src="./icons/perto-logo-white.png"
          alt="${escapeHtml(APP_CONTENT.companyName)} — ${escapeHtml(APP_CONTENT.companyTagline)}"
          class="intro-splash__wordmark"
        />
      </div>
      <div class="intro-splash__divider" aria-hidden="true"></div>
      <h2 class="intro-splash__title">Gestão de Ferramental CNC</h2>
      <p class="intro-splash__sub">Centro de Usinagem Doosan • Operação Offline Segura</p>
      <div class="intro-splash__bar" aria-hidden="true">
        <div class="intro-splash__bar-fill"></div>
      </div>
      <span class="intro-splash__skip">Toque na tela para iniciar</span>
    </div>
  `;

  document.body.appendChild(splash);

  let dismissed = false;
  function dismiss() {
    if (dismissed) return;
    dismissed = true;
    splash.classList.add('intro-splash--out');
    setTimeout(() => splash.remove(), 420);
  }

  splash.addEventListener('click', dismiss);
  setTimeout(dismiss, 2100);
}
