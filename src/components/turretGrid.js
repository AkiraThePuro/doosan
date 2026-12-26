// ============================================================================
// PAINEL PRINCIPAL DAS 50 TORRES (T1 A T50) — DOOSAN
// [LÓGICA]: Atualização granular na busca (não destrói o input nem teclado
// mobile), prioriza match exato (T1 antes de T10–T19) e usa event delegation.
// ============================================================================

import { APP_CONTENT } from '../config/content.js';
import { escapeHtml, normalizeText, sanitizeCssColor } from '../utils/helpers.js';
import { iconSvg } from './icons.js';

function getFilteredTurrets(state, toolsById) {
  const query = normalizeText(state.turretSearch);
  const filtered = state.turrets.filter((turret) => {
    const tool = turret.toolId ? toolsById.get(turret.toolId) : null;

    if (state.turretFilter === 'occupied' && !tool) return false;
    if (state.turretFilter === 'empty' && tool) return false;
    if (state.turretFilter === 'alert' && !['warn', 'danger'].includes(turret.status)) {
      return false;
    }

    if (!query) return true;
    const haystack = normalizeText(
      `${turret.code} ${tool?.name || ''} ${tool?.category || ''} ${turret.customSpec} ${turret.offsetInfo} ${turret.notes}`
    );
    return haystack.includes(query);
  });

  // [LÓGICA]: Quando busca por código exato (ex: "T1"), coloca T1 no topo antes de T10..T19
  if (query) {
    filtered.sort((a, b) => {
      const aExact = normalizeText(a.code) === query ? 0 : 1;
      const bExact = normalizeText(b.code) === query ? 0 : 1;
      if (aExact !== bExact) return aExact - bExact;
      return a.id - b.id;
    });
  }

  return filtered;
}

function buildTurretCard(turret, toolsById, features, index, pulseSet, shouldAnimate) {
  const tool = turret.toolId ? toolsById.get(turret.toolId) : null;
  const isEmpty = !tool;
  const statusKey = isEmpty ? 'empty' : turret.status || 'ok';
  const statusInfo = APP_CONTENT.statuses[statusKey] || APP_CONTENT.statuses.ok;
  const accentColor = isEmpty
    ? 'var(--color-status-empty)'
    : sanitizeCssColor(tool.color, APP_CONTENT.defaultAccentColor);
  const subtitle = isEmpty
    ? APP_CONTENT.labels.emptyTurretHint
    : turret.customSpec || tool.defaultSpec || tool.category;
  const isPulsing = pulseSet.has(turret.id);
  const animClass = isPulsing
    ? 'turret-card--pulse'
    : shouldAnimate
      ? 'turret-card--animate'
      : '';

  return `
    <button
      type="button"
      class="turret-card ${isEmpty ? 'turret-card--empty' : ''} ${animClass}"
      style="--turret-accent: ${escapeHtml(accentColor)}; --card-idx: ${index}"
      data-turret-id="${Number(turret.id)}"
    >
      <div class="turret-card__top">
        <span class="turret-code">${escapeHtml(turret.code)}</span>
        ${
          features.enableWearStatus || isEmpty
            ? `<span class="badge badge--${escapeHtml(statusKey)}">${escapeHtml(statusInfo.short)}</span>`
            : ''
        }
      </div>
      <div class="turret-card__body">
        <span class="turret-card__tool">${escapeHtml(isEmpty ? APP_CONTENT.labels.emptyTurretText : tool.name)}</span>
        <span class="turret-card__meta">${escapeHtml(subtitle)}</span>
        ${
          !isEmpty && features.enableOffsetFields && turret.offsetInfo
            ? `<span class="turret-card__meta">${escapeHtml(turret.offsetInfo)}</span>`
            : ''
        }
      </div>
    </button>
  `;
}

// [LÓGICA]: Atualiza apenas o container de cards (mantém foco e teclado mobile intactos)
export function updateTurretResults(container, state, { animate = false } = {}) {
  const resultsEl = container.querySelector('#turret-results');
  const clearBtn = container.querySelector('[data-action="clear-search"]');
  if (!resultsEl) return;

  if (clearBtn) {
    clearBtn.hidden = !state.turretSearch;
  }

  const toolsById = new Map(state.tools.map((tool) => [tool.id, tool]));
  const { features, viewMode } = state.preferences;
  const filtered = getFilteredTurrets(state, toolsById);
  const pulseSet = new Set(state.lastUpdatedTurretIds || []);

  if (filtered.length === 0) {
    resultsEl.innerHTML = `<div class="empty-state">Nenhuma torre encontrada para "${escapeHtml(state.turretSearch)}".</div>`;
    return;
  }

  resultsEl.innerHTML = `
    <section class="turret-grid ${viewMode === 'list' ? 'turret-grid--list' : ''}" aria-label="Lista de torres">
      ${filtered.map((turret, idx) => buildTurretCard(turret, toolsById, features, idx, pulseSet, animate)).join('')}
    </section>
  `;

  if (pulseSet.size > 0) {
    state.lastUpdatedTurretIds = [];
  }
}

export function renderTurretGrid(container, state, handlers) {
  const toolsById = new Map(state.tools.map((tool) => [tool.id, tool]));
  const { features, viewMode } = state.preferences;
  const occupiedCount = state.turrets.filter((t) => Boolean(t.toolId && toolsById.has(t.toolId))).length;
  const emptyCount = state.turrets.length - occupiedCount;
  const alertCount = state.turrets.filter((t) => ['warn', 'danger'].includes(t.status)).length;

  const filterItems = [
    { id: 'all', label: `${APP_CONTENT.filters.all} (${state.turrets.length})` },
    { id: 'occupied', label: `${APP_CONTENT.filters.occupied} (${occupiedCount})` },
    { id: 'empty', label: `${APP_CONTENT.filters.empty} (${emptyCount})` }
  ];

  if (features.enableWearStatus) {
    filterItems.push({ id: 'alert', label: `${APP_CONTENT.filters.alert} (${alertCount})` });
  }

  container.innerHTML = `
    <section class="toolbar" aria-label="Busca e filtros das torres">
      <div class="search-box">
        <span class="search-box__icon">${iconSvg('search')}</span>
        <input
          type="search"
          id="turret-search-input"
          placeholder="${escapeHtml(APP_CONTENT.labels.searchPlaceholder)}"
          value="${escapeHtml(state.turretSearch)}"
          autocomplete="off"
        />
        <button
          type="button"
          class="search-box__clear"
          data-action="clear-search"
          aria-label="Limpar busca"
          ${state.turretSearch ? '' : 'hidden'}
        >${iconSvg('close')}</button>
      </div>

      <div class="filter-row">
        <div class="chip-scroll" role="group" aria-label="Filtrar torres">
          ${filterItems
            .map((f) => {
              const active = state.turretFilter === f.id;
              return `
                <button
                  type="button"
                  class="chip ${active ? 'chip--active' : ''}"
                  data-filter="${escapeHtml(f.id)}"
                  aria-pressed="${active ? 'true' : 'false'}"
                >${escapeHtml(f.label)}</button>`;
            })
            .join('')}
        </div>

        <div class="toolbar-actions">
          <button
            type="button"
            class="btn btn--primary btn--sm btn--nowrap"
            data-action="add-turret"
            title="Adicionar nova torre ao magazine"
          >${iconSvg('plus')}<span>Torre</span></button>
          ${
            features.enableViewModeToggle
              ? `<button
                  type="button"
                  class="btn btn--secondary btn--sm"
                  data-action="toggle-view"
                  aria-label="Alternar visualização entre grade e lista"
                  title="${viewMode === 'grid' ? 'Ver em Lista' : 'Ver em Grade'}"
                >${iconSvg(viewMode === 'grid' ? 'list' : 'grid')}</button>`
              : ''
          }
        </div>
      </div>
    </section>

    <div id="turret-results"></div>
  `;

  updateTurretResults(container, state, { animate: Boolean(state.animateNextTab) });

  const searchInput = container.querySelector('#turret-search-input');
  searchInput?.addEventListener('input', (event) => {
    handlers.onSearchTurrets(event.target.value, container);
  });

  container.querySelector('[data-action="clear-search"]')?.addEventListener('click', () => {
    if (searchInput) searchInput.value = '';
    handlers.onSearchTurrets('', container);
    searchInput?.focus();
  });

  container.querySelectorAll('[data-filter]').forEach((btn) => {
    btn.addEventListener('click', () => handlers.onFilterTurrets(btn.dataset.filter));
  });

  container.querySelector('[data-action="add-turret"]')?.addEventListener('click', () => {
    handlers.onOpenAddTurret();
  });

  container.querySelector('[data-action="toggle-view"]')?.addEventListener('click', () => {
    handlers.onToggleViewMode();
  });

  // [LÓGICA]: Event delegation único para os 50 cards (melhor performance)
  container.querySelector('#turret-results')?.addEventListener('click', (event) => {
    const card = event.target.closest('[data-turret-id]');
    if (card) handlers.onOpenTurret(Number(card.dataset.turretId));
  });
}
