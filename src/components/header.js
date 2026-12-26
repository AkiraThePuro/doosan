// ============================================================================
// COMPONENTE DE CABEÇALHO (HEADER)
// [LÓGICA]: Mostra nome da máquina Doosan, contagem real de torres montadas,
// alternador de tema e botão único "Instalar" (Android PWA ou guia iOS Safari).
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
  const logoBadge = `${APP_CONTENT.turretPrefix}${APP_CONTENT.totalTurrets}`;

  container.innerHTML = `
    <div class="brand">
      <div class="brand__logo" aria-hidden="true">${escapeHtml(logoBadge)}</div>
      <div class="brand__text">
        <div class="brand__title-row">
          <h1 class="brand__name">${escapeHtml(APP_CONTENT.appName)}</h1>
          <span class="brand__badge">${escapeHtml(APP_CONTENT.appBadge)}</span>
        </div>
        <p class="brand__sub">${occupiedCount}/${totalCount} torres montadas</p>
      </div>
    </div>

    <div class="header-actions">
      ${
        showInstall
          ? `<button type="button" class="btn btn--primary btn--sm" data-action="install-pwa" title="Instalar aplicativo no celular">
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
