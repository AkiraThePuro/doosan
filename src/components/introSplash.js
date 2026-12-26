// ============================================================================
// INTRO CORPORATIVA ANIMADA — PERTO S.A. (AGUARDA TOQUE PARA INICIAR)
// [LÓGICA]: Exibe a logo oficial PNG da Perto S.A. em alta definição e
// permanece na tela até o operador tocar para iniciar o aplicativo.
// ============================================================================

import { APP_CONTENT } from '../config/content.js';
import { escapeHtml } from '../utils/helpers.js';

export function playIntroSplash(onComplete) {
  const existing = document.getElementById('intro-splash');
  if (existing) existing.remove();

  const splash = document.createElement('div');
  splash.id = 'intro-splash';
  splash.className = 'intro-splash';
  splash.setAttribute('role', 'button');
  splash.setAttribute('tabindex', '0');
  splash.setAttribute('aria-label', 'Toque na tela para iniciar o aplicativo Doosan');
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
      <p class="intro-splash__sub">Centro de Usinagem Doosan</p>
      <div class="intro-splash__cta">Toque na tela para iniciar</div>
    </div>
  `;

  document.body.appendChild(splash);

  let dismissed = false;
  function dismiss() {
    if (dismissed) return;
    dismissed = true;
    splash.classList.add('intro-splash--out');
    setTimeout(() => {
      splash.remove();
      if (typeof onComplete === 'function') onComplete();
    }, 380);
  }

  splash.addEventListener('click', dismiss);
  splash.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      dismiss();
    }
  });
}
