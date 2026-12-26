// ============================================================================
// TELA DE CATÁLOGO DE FERRAMENTAS
// [LÓGICA]: Atualização granular da lista na busca (não apaga o formulário
// "Nova Ferramenta" enquanto o operador filtra) + cores sanitizadas.
// ============================================================================

import { APP_CONTENT } from '../config/content.js';
import { TOOL_CATEGORIES } from '../config/defaultTools.js';
import { escapeHtml, generateToolId, normalizeText, sanitizeCssColor } from '../utils/helpers.js';
import { iconSvg } from './icons.js';

const INITIAL_RENDER_LIMIT = 80;
let showAllCatalogItems = false;

export function updateCatalogResults(container, state) {
  const resultsEl = container.querySelector('#catalog-results');
  const countEl = container.querySelector('#catalog-count');
  const clearBtn = container.querySelector('[data-action="clear-catalog-search"]');
  if (!resultsEl) return;

  if (clearBtn) clearBtn.hidden = !state.catalogSearch;

  const query = normalizeText(state.catalogSearch);
  const usageMap = new Map();
  state.turrets.forEach((t) => {
    if (t.toolId) {
      if (!usageMap.has(t.toolId)) usageMap.set(t.toolId, []);
      usageMap.get(t.toolId).push(t.code);
    }
  });

  const filteredTools = state.tools.filter((tool) => {
    if (!query) return true;
    return normalizeText(`${tool.name} ${tool.category} ${tool.defaultSpec}`).includes(query);
  });

  if (countEl) countEl.textContent = String(filteredTools.length);

  if (filteredTools.length === 0) {
    resultsEl.innerHTML = `<div class="empty-state">Nenhuma ferramenta encontrada.</div>`;
    return;
  }

  const visibleTools =
    query || showAllCatalogItems ? filteredTools : filteredTools.slice(0, INITIAL_RENDER_LIMIT);
  const hiddenCount = filteredTools.length - visibleTools.length;

  resultsEl.innerHTML = `
    <div class="list-stack">
      ${visibleTools
        .map((tool) => {
          const usedIn = usageMap.get(tool.id) || [];
          const safeColor = sanitizeCssColor(tool.color, APP_CONTENT.defaultAccentColor);
          return `
            <div class="list-item">
              <div class="list-item__info">
                <div class="list-item__title">
                  <span class="color-dot" style="background:${escapeHtml(safeColor)}"></span>
                  <span>${escapeHtml(tool.name)}</span>
                </div>
                <div class="list-item__sub">
                  ${escapeHtml(tool.category)}
                  ${tool.defaultSpec ? ` • ${escapeHtml(tool.defaultSpec)}` : ''}
                  ${usedIn.length ? ` • Em: <strong>${escapeHtml(usedIn.join(', '))}</strong>` : ''}
                </div>
              </div>
              <button
                type="button"
                class="btn btn--danger btn--sm"
                data-delete-tool="${escapeHtml(tool.id)}"
                aria-label="Excluir ${escapeHtml(tool.name)}"
                title="Remover do catálogo"
              >${iconSvg('trash')}</button>
            </div>
          `;
        })
        .join('')}
      ${
        hiddenCount > 0
          ? `<button type="button" class="btn btn--secondary btn--block" data-action="show-all-catalog">
              Mostrar todas as ${filteredTools.length} ferramentas (+${hiddenCount})
            </button>`
          : ''
      }
    </div>
  `;
}

export function renderCatalogView(container, state, handlers) {
  container.innerHTML = `
    <div class="tablet-split tablet-split--catalog">
    <section class="panel-card">
      <h2 class="panel-card__title">
        <span class="panel-card__title-group">${iconSvg('plus')} Cadastrar Nova Ferramenta</span>
      </h2>
      <form id="new-tool-form">
        <div class="form-group">
          <label class="form-label" for="tool-name">Nome da Ferramenta</label>
          <input
            type="text"
            id="tool-name"
            name="name"
            required
            maxlength="120"
            placeholder="Ex: Fresa de Topo Ø14mm Metal Duro"
          />
        </div>

        <div class="form-row">
          <div class="form-group">
            <label class="form-label" for="tool-category">Categoria</label>
            <select id="tool-category" name="category">
              ${TOOL_CATEGORIES.map((c) => `<option value="${escapeHtml(c)}">${escapeHtml(c)}</option>`).join('')}
            </select>
          </div>
          <div class="form-group">
            <label class="form-label" for="tool-color">Cor de Identificação</label>
            <input
              type="color"
              id="tool-color"
              name="color"
              class="color-input"
              value="${escapeHtml(APP_CONTENT.defaultAccentColor)}"
            />
          </div>
        </div>

        <div class="form-group">
          <label class="form-label" for="tool-spec">Medida / Especificação Padrão</label>
          <input
            type="text"
            id="tool-spec"
            name="defaultSpec"
            maxlength="140"
            placeholder="Ex: Ø14mm — 4 cortes revestida"
          />
        </div>

        <button type="submit" class="btn btn--primary btn--block">
          ${iconSvg('plus')}
          <span>${escapeHtml(APP_CONTENT.labels.addToolBtn)}</span>
        </button>
      </form>
    </section>

    <section class="panel-card">
      <h2 class="panel-card__title">
        <span>Catálogo Disponível (<span id="catalog-count">${state.tools.length}</span>)</span>
      </h2>

      <div class="search-box search-box--spaced">
        <span class="search-box__icon">${iconSvg('search')}</span>
        <input
          type="search"
          id="catalog-search-input"
          placeholder="${escapeHtml(APP_CONTENT.labels.catalogSearchPlaceholder)}"
          value="${escapeHtml(state.catalogSearch)}"
          autocomplete="off"
        />
        <button
          type="button"
          class="search-box__clear"
          data-action="clear-catalog-search"
          aria-label="Limpar filtro do catálogo"
          ${state.catalogSearch ? '' : 'hidden'}
        >${iconSvg('close')}</button>
      </div>

      <div id="catalog-results"></div>
    </section>
    </div>
  `;

  updateCatalogResults(container, state);

  container.querySelector('#new-tool-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const name = String(formData.get('name') || '').trim();
    if (!name) return;

    const ok = await handlers.onAddTool({
      id: generateToolId(name),
      name,
      category: String(formData.get('category') || TOOL_CATEGORIES[0]),
      defaultSpec: String(formData.get('defaultSpec') || '').trim(),
      color: sanitizeCssColor(formData.get('color'), APP_CONTENT.defaultAccentColor),
      isDefault: false
    });
    if (ok) e.target.reset();
  });

  const searchInput = container.querySelector('#catalog-search-input');
  let searchTimer = null;
  searchInput?.addEventListener('input', (e) => {
    const val = e.target.value;
    clearTimeout(searchTimer);
    searchTimer = setTimeout(() => handlers.onSearchCatalog(val, container), 110);
  });

  container.querySelector('[data-action="clear-catalog-search"]')?.addEventListener('click', () => {
    clearTimeout(searchTimer);
    if (searchInput) searchInput.value = '';
    handlers.onSearchCatalog('', container);
    searchInput?.focus();
  });

  container.querySelector('#catalog-results')?.addEventListener('click', (event) => {
    if (event.target.closest('[data-action="show-all-catalog"]')) {
      showAllCatalogItems = true;
      updateCatalogResults(container, state);
      return;
    }
    const btn = event.target.closest('[data-delete-tool]');
    if (btn) handlers.onDeleteTool(btn.dataset.deleteTool);
  });
}
