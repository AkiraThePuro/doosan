// ============================================================================
// COMPONENTE DE CABEÇALHO CORPORATIVO (PERTO + DOOSAN)
// [LÓGICA]: Exibe a marca oficial PNG da Perto em alta definição, contagem
// dinâmica de torres, alternador de tema e botão "Instalar".
// ============================================================================

import { APP_CONTENT } from '../config/content.js';
import { escapeHtml } from '../utils/helpers.js';
import { iconSvg } from './icons.js';

export function renderHeader(container, state, handlers) {
  const toolIds = new Set(state.tools.map((t) => t.id));
  const occupiedCount = state.turrets.filter((t) => Boolean(t.toolId && toolIds.has(t.toolId))).length;
  const totalCount = state.turrets.length;
  const isDark = state.preferences.themeMode === 'dark';
  const showInstall =
    Boolean(state.pwa?.canShowInstallButton) &&
    state.preferences.features.enableInstallPrompt;

  const minId = state.turrets[0]?.id ?? 1;
  const maxId = state.turrets[state.turrets.length - 1]?.id ?? 0;
  const dynamicBadge =
    totalCount > 0 ? `${APP_CONTENT.turretPrefix}${minId}–${APP_CONTENT.turretPrefix}${maxId}` : '0 torres';
  const wordmarkSrc = isDark ? './icons/perto-logo-white.png' : './icons/perto-logo.png';

  container.innerHTML = `
    <div class="brand">
      <img
        src="./icons/perto-icon.png"
        alt="Perto"
        class="brand__icon-img"
        width="40"
        height="40"
      />
      <div class="brand__text">
        <div class="brand__title-row">
          <h1 class="brand__name">${escapeHtml(APP_CONTENT.appName)}</h1>
          <span class="brand__badge">${escapeHtml(dynamicBadge)}</span>
        </div>
        <p class="brand__sub">${occupiedCount}/${totalCount} torres montadas</p>
      </div>
    </div>

    <div class="header-actions">
      <img
        src="${wordmarkSrc}"
        alt="${escapeHtml(APP_CONTENT.companyName)} — ${escapeHtml(APP_CONTENT.companyTagline)}"
        class="header-company-logo"
      />
      ${
        showInstall
          ? `<button type="button" class="btn btn--primary btn--sm" data-action="install-pwa" title="Instalar aplicativo no celular ou tablet">
              ${iconSvg('phone')}
              <span>${escapeHtml(APP_CONTENT.labels.installBtn)}</span>
            </button>`
          : ''
      }
      <button
        type="button"
        class="btn btn--secondary btn--sm"
        data-action="toggle-theme"
        aria-label="${isDark ? 'Mudar para tema claro' : 'Mudar para tema escuro'}"
        title="${isDark ? 'Tema Claro' : 'Tema Escuro'}"
      >
        ${iconSvg(isDark ? 'sun' : 'moon')}
      </button>
    </div>
  `;

  container.querySelector('[data-action="toggle-theme"]')?.addEventListener('click', () => {
    handlers.onToggleTheme();
  });

  container.querySelector('[data-action="install-pwa"]')?.addEventListener('click', () => {
    handlers.onInstallPwa();
  });
}
