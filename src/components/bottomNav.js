// ============================================================================
// BARRA DE NAVEGAÇÃO INFERIOR (BOTTOM NAVIGATION BAR — POLEGAR)
// [LÓGICA]: Renderiza as abas principais respeitando as feature flags ativas.
// ============================================================================

import { APP_CONTENT } from '../config/content.js';
import { escapeHtml } from '../utils/helpers.js';
import { iconSvg } from './icons.js';

export function renderBottomNav(container, state, handlers) {
  const visibleTabs = APP_CONTENT.tabs.filter((tab) => {
    if (tab.leaderOnly && !state.leader) {
      return false;
    }
    if (tab.id === 'presets' && !state.preferences.features.enablePresets) {
      return false;
    }
    if (tab.id === 'history' && !state.preferences.features.enableHistory) {
      return false;
    }
    return true;
  });

  const unreadMsgs = (state.leaderMessages || []).filter((m) => !m.readAt).length;
  const hasActiveExit = Boolean(state.activeExit);

  container.innerHTML = visibleTabs
    .map((tab) => {
      const isActive = state.activeTab === tab.id;
      const showAlertBadge = tab.id === 'events' && (unreadMsgs > 0 || hasActiveExit);
      return `
        <button
          type="button"
          class="nav-item ${isActive ? 'nav-item--active' : ''}"
          data-tab="${escapeHtml(tab.id)}"
          aria-current="${isActive ? 'page' : 'false'}"
        >
          ${iconSvg(tab.icon)}
          <span>${escapeHtml(tab.label)}${showAlertBadge ? (unreadMsgs > 0 ? ` (${unreadMsgs})` : ' •') : ''}</span>
        </button>
      `;
    })
    .join('');

  container.querySelectorAll('[data-tab]').forEach((btn) => {
    btn.addEventListener('click', () => {
      handlers.onChangeTab(btn.dataset.tab);
    });
  });
}
