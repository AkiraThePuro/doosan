// ============================================================================
// MODAL DE SELEÇÃO DE FERRAMENTA DA TORRE (T1–T50)
// [LÓGICA]: Preserva seleção mesmo ao filtrar, exibe ferramenta destino no
// Swap, trava double-tap durante gravação e só fecha após salvar com sucesso.
// ============================================================================

import { APP_CONTENT } from '../config/content.js';
import { TOOL_CATEGORIES } from '../config/defaultTools.js';
import { leadershipService } from '../services/leadershipService.js';
import { getTurretWear } from '../services/toolWearService.js';
import { escapeHtml, normalizeText } from '../utils/helpers.js';
import { iconSvg } from './icons.js';

export function openTurretModal(modalRoot, turret, state, handlers) {
  const previousFocus = document.activeElement;
  const { features } = state.preferences;
  const toolsById = new Map(state.tools.map((t) => [t.id, t]));

  let filterCategory = 'Todas';
  let filterText = '';
  let selectedToolId = turret.toolId || '';
  let lastAutoSpec = turret.toolId ? toolsById.get(turret.toolId)?.defaultSpec || '' : '';
  let busy = false;

  let closing = false;
  function close() {
    if (closing) return;
    closing = true;
    document.removeEventListener('keydown', onKeyDown);
    const backdrop = modalRoot.querySelector('.modal-backdrop');
    const cleanup = () => {
      modalRoot.innerHTML = '';
      document.body.style.overflow = '';
      if (previousFocus && typeof previousFocus.focus === 'function') {
        previousFocus.focus();
      }
    };
    if (backdrop) {
      backdrop.classList.add('modal-backdrop--closing');
      setTimeout(cleanup, 190);
    } else {
      cleanup();
    }
  }

  function onKeyDown(event) {
    if (event.key === 'Escape' && !busy) {
      event.preventDefault();
      close();
    }
  }

  function getFilteredTools() {
    const q = normalizeText(filterText);
    return state.tools.filter((tool) => {
      if (filterCategory !== 'Todas' && tool.category !== filterCategory) return false;
      if (!q) return true;
      return normalizeText(`${tool.name} ${tool.category} ${tool.defaultSpec}`).includes(q);
    });
  }

  // [CUIDADO]: Mantém a ferramenta atualmente selecionada no <select> mesmo se
  // sair do filtro, evitando esvaziar a torre por engano ao salvar!
  function buildToolSelectOptions(filteredTools) {
    const grouped = new Map();
    const list = [...filteredTools];
    if (selectedToolId && !list.some((t) => t.id === selectedToolId)) {
      const currentTool = toolsById.get(selectedToolId);
      if (currentTool) list.unshift(currentTool);
    }

    list.forEach((tool) => {
      const cat = tool.category || 'Outras';
      if (!grouped.has(cat)) grouped.set(cat, []);
      grouped.get(cat).push(tool);
    });

    let html = `<option value="">— Torre Vazia (sem ferramenta) —</option>`;
    for (const [category, items] of grouped.entries()) {
      html += `<optgroup label="${escapeHtml(category)}">`;
      items.forEach((tool) => {
        const selected = tool.id === selectedToolId ? 'selected' : '';
        html += `<option value="${escapeHtml(tool.id)}" ${selected}>${escapeHtml(tool.name)}</option>`;
      });
      html += `</optgroup>`;
    }
    return html;
  }

  function setBusyState(nextBusy) {
    busy = nextBusy;
    modalRoot.querySelectorAll('button').forEach((btn) => {
      btn.disabled = nextBusy;
    });
  }

  const filteredTools = getFilteredTools();
  const otherTurrets = state.turrets.filter((t) => t.id !== turret.id);
  const categories = ['Todas', ...TOOL_CATEGORIES];
  const currentStatus = turret.toolId ? turret.status || 'ok' : 'ok';
  const currentTool = turret.toolId ? toolsById.get(turret.toolId) : null;
  const wear = currentTool ? getTurretWear(turret, currentTool) : null;
  const canManageWear = leadershipService.hasPermission('manageWear');
  const canManageTurrets = leadershipService.hasPermission('manageTurrets');

  modalRoot.innerHTML = `
    <div class="modal-backdrop" data-action="backdrop">
      <div class="modal-sheet" role="dialog" aria-modal="true" aria-labelledby="modal-turret-title">
        <div class="modal-header">
          <h2 id="modal-turret-title" class="modal-title">
            <span class="turret-code">${escapeHtml(turret.code)}</span>
            <span>Configurar Ferramenta</span>
          </h2>
          <button type="button" class="btn btn--ghost btn--sm" data-action="close" aria-label="Fechar">
            ${iconSvg('close')}
          </button>
        </div>

        <div class="modal-body">
          <form id="turret-form">
            <div class="form-group">
              <label class="form-label" for="modal-tool-filter">Filtrar opções de ferramentas</label>
              <input
                type="search"
                id="modal-tool-filter"
                placeholder="Digite para filtrar (ex: broca, fresa, M8, faceador)..."
                autocomplete="off"
              />
            </div>

            <div class="chip-scroll chip-scroll--spaced" role="group" aria-label="Filtrar por categoria">
              ${categories
                .map(
                  (cat) => `
                  <button
                    type="button"
                    class="chip ${filterCategory === cat ? 'chip--active' : ''}"
                    data-cat="${escapeHtml(cat)}"
                    aria-pressed="${filterCategory === cat ? 'true' : 'false'}"
                  >${escapeHtml(cat)}</button>`
                )
                .join('')}
            </div>

            <div class="form-group">
              <label class="form-label" for="modal-tool-select">
                Ferramenta na ${escapeHtml(turret.code)} (${filteredTools.length} opções)
              </label>
              <select id="modal-tool-select" name="toolId">
                ${buildToolSelectOptions(filteredTools)}
              </select>
            </div>

            <div class="form-group">
              <label class="form-label" for="modal-spec">Diâmetro / Especificação (opcional)</label>
              <input
                type="text"
                id="modal-spec"
                name="customSpec"
                placeholder="Ex: Ø10mm 4 cortes Metal Duro"
                value="${escapeHtml(turret.customSpec || '')}"
              />
            </div>

            ${
              features.enableWearStatus || features.enableOffsetFields
                ? `<div class="form-row">
                    ${
                      features.enableWearStatus
                        ? `<div class="form-group">
                            <label class="form-label" for="modal-status">Estado da Ferramenta</label>
                            <select id="modal-status" name="status">
                              <option value="ok" ${currentStatus === 'ok' ? 'selected' : ''}>${escapeHtml(APP_CONTENT.statuses.ok.label)}</option>
                              <option value="warn" ${currentStatus === 'warn' ? 'selected' : ''}>${escapeHtml(APP_CONTENT.statuses.warn.label)}</option>
                              <option value="danger" ${currentStatus === 'danger' ? 'selected' : ''}>${escapeHtml(APP_CONTENT.statuses.danger.label)}</option>
                            </select>
                          </div>`
                        : ''
                    }
                    ${
                      features.enableOffsetFields
                        ? `<div class="form-group">
                            <label class="form-label" for="modal-offset">Corretor (H / D)</label>
                            <input
                              type="text"
                              id="modal-offset"
                              name="offsetInfo"
                              placeholder="Ex: H01 / D01"
                              value="${escapeHtml(turret.offsetInfo || '')}"
                            />
                          </div>`
                        : ''
                    }
                  </div>`
                : ''
            }

            ${
              features.enableOffsetFields
                ? `<div class="form-group">
                    <label class="form-label" for="modal-notes">Observações da Oficina</label>
                    <textarea id="modal-notes" name="notes" placeholder="Ex: Usada no bloco alumínio, revisar ponta...">${escapeHtml(turret.notes || '')}</textarea>
                  </div>`
                : ''
            }
          </form>

          ${
            wear
              ? `<div class="panel-card panel-card--compact">
                  <div class="panel-card__title panel-card__title--sm">
                    <span>Contagem de Desgaste</span>
                    <span class="badge ${wear.isExpired ? 'badge--danger' : wear.isNearLimit ? 'badge--warn' : 'badge--ok'}">
                      ${wear.usedCycles}/${wear.maxCycles} ciclos (${wear.pctRemaining}% restante)
                    </span>
                  </div>
                  <div class="wear-bar" style="height:8px; margin-bottom:10px;">
                    <div class="wear-bar__fill ${wear.isExpired ? 'wear-bar__fill--danger' : wear.isNearLimit ? 'wear-bar__fill--warn' : ''}" style="width:${wear.pctUsed}%"></div>
                  </div>
                  ${
                    wear.isExpired
                      ? `<div class="wear-alert-banner" style="margin-bottom:10px;">
                          <div class="wear-alert-banner__title">⚠ Vida útil atingida — Recomenda-se trocar a ferramenta!</div>
                          ${
                            wear.alertIgnored
                              ? `<span class="form-hint" style="margin:0;">Aviso ignorado por ${escapeHtml(wear.alertIgnoredBy || 'Operador')}.</span>`
                              : `<button type="button" class="btn btn--secondary btn--sm" data-action="ignore-this-wear">Ignorar Aviso</button>`
                          }
                        </div>`
                      : ''
                  }
                  <div class="swap-row" style="margin-bottom:10px;">
                    <button type="button" class="btn btn--secondary btn--sm btn--flex" data-add-cycles="1">+1 Ciclo</button>
                    <button type="button" class="btn btn--secondary btn--sm btn--flex" data-add-cycles="10">+10 Ciclos</button>
                    <button type="button" class="btn btn--secondary btn--sm btn--flex" data-add-cycles="50">+50 Ciclos</button>
                  </div>
                  ${
                    canManageWear
                      ? `<div class="form-row">
                          <div class="form-group" style="margin-bottom:8px;">
                            <label class="form-label" for="wear-used-input">Usados (Liderança/Manut.)</label>
                            <input type="number" id="wear-used-input" min="0" max="99999" value="${wear.usedCycles}" />
                          </div>
                          <div class="form-group" style="margin-bottom:8px;">
                            <label class="form-label" for="wear-max-input">Limite de Ciclos</label>
                            <input type="number" id="wear-max-input" min="1" max="99999" value="${wear.maxCycles}" />
                          </div>
                        </div>
                        <div class="swap-row">
                          <button type="button" class="btn btn--leader btn--sm btn--flex" data-action="save-leader-wear">Aplicar Limite</button>
                          <button type="button" class="btn btn--secondary btn--sm btn--flex" data-action="reset-leader-wear">Zerar (Nova)</button>
                        </div>`
                      : `<p class="form-hint" style="margin:0;">🔒 Somente perfis autorizados (Liderança / Manutenção) podem alterar o limite ou zerar o desgaste.</p>`
                  }
                </div>`
              : ''
          }

          ${
            features.enableTurretSwap && otherTurrets.length > 0
              ? `<div class="panel-card panel-card--compact">
                  <div class="panel-card__title panel-card__title--sm">
                    <span class="panel-card__title-group">${iconSvg('swap')} Trocar posição com outra torre</span>
                  </div>
                  <div class="swap-row">
                    <select id="modal-swap-target" aria-label="Escolher torre de destino">
                      ${otherTurrets
                        .map((t) => {
                          const targetTool = t.toolId ? toolsById.get(t.toolId) : null;
                          const label = `${t.code} — ${targetTool ? targetTool.name : 'Vazia'}`;
                          return `<option value="${Number(t.id)}">${escapeHtml(label)}</option>`;
                        })
                        .join('')}
                    </select>
                    <button type="button" class="btn btn--secondary btn--nowrap" data-action="swap-turret">
                      ${escapeHtml(APP_CONTENT.labels.swapBtn)}
                    </button>
                  </div>
                  <p class="form-hint">${escapeHtml(APP_CONTENT.labels.swapOffsetNote)}</p>
                </div>`
              : ''
          }

          ${
            canManageTurrets
              ? `<div class="panel-card panel-card--compact">
                  <div class="panel-card__title panel-card__title--sm">Gerenciar Posição no Magazine</div>
                  <button type="button" class="btn btn--danger btn--block btn--sm" data-action="delete-turret">
                    ${iconSvg('trash')}
                    <span>Excluir Torre ${escapeHtml(turret.code)} do App</span>
                  </button>
                </div>`
              : ''
          }
        </div>

        <div class="modal-footer">
          <button type="submit" form="turret-form" class="btn btn--primary btn--block">
            ${escapeHtml(APP_CONTENT.labels.saveBtn)}
          </button>
          <button type="button" class="btn btn--danger btn--flex" data-action="clear-turret">
            ${iconSvg('trash')}
            <span>${escapeHtml(APP_CONTENT.labels.clearTurretBtn)}</span>
          </button>
          <button type="button" class="btn btn--secondary btn--flex" data-action="close">
            ${escapeHtml(APP_CONTENT.labels.cancelBtn)}
          </button>
        </div>
      </div>
    </div>
  `;

  function refreshSelectOnly() {
    const select = modalRoot.querySelector('#modal-tool-select');
    const label = modalRoot.querySelector('label[for="modal-tool-select"]');
    const filtered = getFilteredTools();
    if (select) select.innerHTML = buildToolSelectOptions(filtered);
    if (label) label.textContent = `Ferramenta na ${turret.code} (${filtered.length} opções)`;
  }

  document.body.style.overflow = 'hidden';
  document.addEventListener('keydown', onKeyDown);

  modalRoot.querySelector('[data-action="backdrop"]')?.addEventListener('click', (e) => {
    if (e.target === e.currentTarget && !busy) close();
  });
  modalRoot.querySelectorAll('[data-action="close"]').forEach((btn) => {
    btn.addEventListener('click', () => !busy && close());
  });

  modalRoot.querySelector('#modal-tool-filter')?.addEventListener('input', (e) => {
    filterText = e.target.value;
    refreshSelectOnly();
  });

  modalRoot.querySelectorAll('[data-cat]').forEach((btn) => {
    btn.addEventListener('click', () => {
      filterCategory = btn.dataset.cat;
      modalRoot.querySelectorAll('[data-cat]').forEach((b) => {
        const active = b.dataset.cat === filterCategory;
        b.classList.toggle('chip--active', active);
        b.setAttribute('aria-pressed', active ? 'true' : 'false');
      });
      refreshSelectOnly();
    });
  });

  const selectEl = modalRoot.querySelector('#modal-tool-select');
  const specEl = modalRoot.querySelector('#modal-spec');
  selectEl?.addEventListener('change', (e) => {
    selectedToolId = e.target.value;
    const picked = toolsById.get(selectedToolId);
    // [LÓGICA]: Só autopreenche especificação se estiver vazia ou igual ao padrão anterior
    if (specEl && (!specEl.value.trim() || specEl.value.trim() === lastAutoSpec)) {
      const nextSpec = picked?.defaultSpec || '';
      specEl.value = nextSpec;
      lastAutoSpec = nextSpec;
    }
  });

  modalRoot.querySelector('#turret-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (busy) return;
    setBusyState(true);
    try {
      const formData = new FormData(e.target);
      const toolId = String(formData.get('toolId') || '').trim() || null;
      const ok = await handlers.onSaveTurret(turret.id, {
        toolId,
        customSpec: String(formData.get('customSpec') || '').trim(),
        status: toolId ? String(formData.get('status') || 'ok') : 'empty',
        offsetInfo: String(formData.get('offsetInfo') ?? turret.offsetInfo).trim(),
        notes: String(formData.get('notes') ?? turret.notes).trim()
      });
      if (ok) close();
    } finally {
      if (modalRoot.innerHTML) setBusyState(false);
    }
  });

  modalRoot.querySelector('[data-action="clear-turret"]')?.addEventListener('click', async () => {
    if (busy) return;
    setBusyState(true);
    try {
      const ok = await handlers.onClearTurretWithUndo(turret.id);
      if (ok) close();
    } finally {
      if (modalRoot.innerHTML) setBusyState(false);
    }
  });

  modalRoot.querySelector('[data-action="swap-turret"]')?.addEventListener('click', async () => {
    if (busy) return;
    const targetId = Number(modalRoot.querySelector('#modal-swap-target')?.value);
    if (!targetId || targetId === turret.id) return;
    setBusyState(true);
    try {
      const ok = await handlers.onSwapTurrets(turret.id, targetId);
      if (ok) close();
    } finally {
      if (modalRoot.innerHTML) setBusyState(false);
    }
  });

  modalRoot.querySelector('[data-action="delete-turret"]')?.addEventListener('click', async () => {
    if (busy) return;
    close();
    setTimeout(() => {
      handlers.onDeleteTurret(turret.id);
    }, 200);
  });

  modalRoot.querySelectorAll('[data-add-cycles]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      if (busy) return;
      setBusyState(true);
      try {
        const ok = await handlers.onIncrementTurretWear(turret.id, Number(btn.dataset.addCycles));
        if (ok) {
          const updatedTurret = state.turrets.find((t) => t.id === turret.id);
          if (updatedTurret) {
            document.removeEventListener('keydown', onKeyDown);
            openTurretModal(modalRoot, updatedTurret, state, handlers);
          }
        }
      } finally {
        if (modalRoot.innerHTML) setBusyState(false);
      }
    });
  });

  modalRoot.querySelector('[data-action="ignore-this-wear"]')?.addEventListener('click', async () => {
    if (busy) return;
    setBusyState(true);
    try {
      await handlers.onIgnoreWearAlert([turret.id]);
      close();
    } finally {
      if (modalRoot.innerHTML) setBusyState(false);
    }
  });

  modalRoot.querySelector('[data-action="save-leader-wear"]')?.addEventListener('click', async () => {
    if (busy) return;
    const used = Number(modalRoot.querySelector('#wear-used-input')?.value);
    const max = Number(modalRoot.querySelector('#wear-max-input')?.value);
    setBusyState(true);
    try {
      const ok = await handlers.onLeaderUpdateWear(turret.id, { usedCycles: used, maxCycles: max });
      if (ok) close();
    } finally {
      if (modalRoot.innerHTML) setBusyState(false);
    }
  });

  modalRoot.querySelector('[data-action="reset-leader-wear"]')?.addEventListener('click', async () => {
    if (busy) return;
    const max = Number(modalRoot.querySelector('#wear-max-input')?.value) || wear?.maxCycles || 250;
    setBusyState(true);
    try {
      const ok = await handlers.onLeaderUpdateWear(turret.id, { usedCycles: 0, maxCycles: max, reset: true });
      if (ok) close();
    } finally {
      if (modalRoot.innerHTML) setBusyState(false);
    }
  });
}
