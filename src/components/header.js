// ============================================================================
// COMPONENTE DE CABEÇALHO CORPORATIVO (PERTO + DOOSAN)
// [LÓGICA]: Exibe a identidade PNG da Perto em alta definição, contagem
// dinâmica de torres e alternador de tema (sem botão "Instalar", pois já é APK).
// ============================================================================

import { APP_CONTENT } from '../config/content.js';
import { escapeHtml } from '../utils/helpers.js';
import { iconSvg } from './icons.js';

export function renderHeader(container, state, handlers) {
  const toolIds = new Set(state.tools.map((t) => t.id));
  const occupiedCount = state.turrets.filter((t) => Boolean(t.toolId && toolIds.has(t.toolId))).length;
  const totalCount = state.turrets.length;
  const isDark = state.preferences.themeMode === 'dark';

  const minId = state.turrets[0]?.id ?? 1;
  const maxId = state.turrets[state.turrets.length - 1]?.id ?? 0;
  const dynamicBadge =
    totalCount > 0 ? `${APP_CONTENT.turretPrefix}${minId}–${APP_CONTENT.turretPrefix}${maxId}` : '0 torres';
  const wordmarkSrc = isDark ? './icons/perto-wordmark-white.png' : './icons/perto-wordmark.png';

  container.innerHTML = `
    <div class="brand">
      <img
        src="./icons/perto-icon.png"
        alt="Perto"
        class="brand__icon-img"
        width="42"
        height="42"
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
      <div class="header-perto-pill" title="${escapeHtml(APP_CONTENT.companyName)} — ${escapeHtml(APP_CONTENT.companyTagline)}">
        <img
          src="${wordmarkSrc}"
          alt="${escapeHtml(APP_CONTENT.companyName)}"
          class="header-company-logo"
        />
      </div>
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
}
