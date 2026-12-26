// ============================================================================
// ABA DE PRESETS DE PEÇAS (RECEITAS DE SETUP DA DOOSAN)
// [LÓGICA]: Permite cadastrar peças com ferramentas do catálogo OU digitadas
// manualmente, e verifica ao vivo quais já estão montadas nas torres da máquina!
// ============================================================================

import { leadershipService } from '../services/leadershipService.js';
import { escapeHtml, normalizeText } from '../utils/helpers.js';
import { iconSvg } from './icons.js';

let draft = {
  editingId: null,
  partName: '',
  partCode: '',
  notes: '',
  tools: []
};

export function resetPresetDraft() {
  draft = { editingId: null, partName: '', partCode: '', notes: '', tools: [] };
}

export function loadPresetIntoDraft(preset) {
  draft = {
    editingId: preset.id,
    partName: preset.partName || '',
    partCode: preset.partCode || '',
    notes: preset.notes || '',
    tools: (preset.tools || []).map((item) => ({ ...item }))
  };
}

function buildCatalogSelectOptions(tools) {
  const grouped = new Map();
  tools.forEach((tool) => {
    const cat = tool.category || 'Outras';
    if (!grouped.has(cat)) grouped.set(cat, []);
    grouped.get(cat).push(tool);
  });

  let html = `<option value="">— Escolher ferramenta do catálogo —</option>`;
  for (const [cat, items] of grouped.entries()) {
    html += `<optgroup label="${escapeHtml(cat)}">`;
    items.forEach((tool) => {
      html += `<option value="${escapeHtml(tool.id)}">${escapeHtml(tool.name)}</option>`;
    });
    html += `</optgroup>`;
  }
  return html;
}

// [LÓGICA]: Procura em qual torre da Doosan a ferramenta do preset já está montada
function findMountedTurret(reqTool, turrets, toolsById) {
  const reqNorm = normalizeText(reqTool.name);
  for (const turret of turrets) {
    if (!turret.toolId) continue;
    if (reqTool.toolId && turret.toolId === reqTool.toolId) return turret;
    const mountedTool = toolsById.get(turret.toolId);
    if (mountedTool && reqNorm && normalizeText(mountedTool.name) === reqNorm) return turret;
  }
  return null;
}

function renderDraftToolsList(container) {
  const listEl = container.querySelector('#preset-draft-tools');
  if (!listEl) return;

  if (draft.tools.length === 0) {
    listEl.innerHTML = `<div class="form-hint">Nenhuma ferramenta adicionada à peça ainda. Use as opções abaixo (Catálogo ou Manual).</div>`;
    return;
  }

  listEl.innerHTML = `
    <div class="list-stack">
      ${draft.tools
        .map(
          (item, idx) => `
          <div class="list-item">
            <div class="list-item__info">
              <div class="list-item__title">
                ${item.turretHint ? `<span class="turret-code">${escapeHtml(item.turretHint)}</span>` : ''}
                <span>${escapeHtml(item.name)}</span>
                <span class="badge ${item.isManual ? 'badge--warn' : 'badge--ok'}">${item.isManual ? 'Manual' : 'Catálogo'}</span>
              </div>
              ${item.spec ? `<div class="list-item__sub">${escapeHtml(item.spec)}</div>` : ''}
            </div>
            <button
              type="button"
              class="btn btn--danger btn--sm"
              data-remove-draft-idx="${idx}"
              aria-label="Remover ferramenta da peça"
            >${iconSvg('close')}</button>
          </div>`
        )
        .join('')}
    </div>
  `;
}

export function updatePresetResults(container, state) {
  const resultsEl = container.querySelector('#preset-results');
  const countEl = container.querySelector('#presets-count');
  const clearBtn = container.querySelector('[data-action="clear-preset-search"]');
  if (!resultsEl) return;

  if (clearBtn) clearBtn.hidden = !state.presetSearch;

  const query = normalizeText(state.presetSearch);
  const toolsById = new Map(state.tools.map((t) => [t.id, t]));
  const filtered = (state.presets || []).filter((preset) => {
    if (!query) return true;
    const toolNames = (preset.tools || []).map((t) => `${t.name} ${t.turretHint}`).join(' ');
    return normalizeText(`${preset.partName} ${preset.partCode} ${preset.notes} ${toolNames}`).includes(query);
  });

  if (countEl) countEl.textContent = String(filtered.length);

  const canManagePresets = leadershipService.hasPermission('managePresets');

  if (filtered.length === 0) {
    const emptyMsg = state.presetSearch
      ? `Nenhum preset encontrado para "${escapeHtml(state.presetSearch)}".`
      : canManagePresets
        ? 'Nenhum preset de peça cadastrado ainda. Crie o primeiro ao lado!'
        : 'Nenhum preset de peça cadastrado pela Liderança ainda.';
    resultsEl.innerHTML = `<div class="empty-state">${emptyMsg}</div>`;
    return;
  }

  resultsEl.innerHTML = `
    <div class="list-stack">
      ${filtered
        .map((preset) => {
          const reqTools = preset.tools || [];
          let readyCount = 0;
          const rowsHtml = reqTools
            .map((req) => {
              const mounted = findMountedTurret(req, state.turrets, toolsById);
              if (mounted) readyCount += 1;
              return `
                <div class="preset-tool-row">
                  <div class="preset-tool-row__info">
                    <strong>${escapeHtml(req.name)}</strong>
                    ${req.turretHint ? `<span class="preset-hint">Sugestão: ${escapeHtml(req.turretHint)}</span>` : ''}
                    ${req.spec ? `<span class="preset-hint">• ${escapeHtml(req.spec)}</span>` : ''}
                  </div>
                  <span class="badge ${mounted ? 'badge--ok' : 'badge--warn'}">
                    ${mounted ? `Na ${escapeHtml(mounted.code)}` : 'Faltando'}
                  </span>
                </div>`;
            })
            .join('');

          const allReady = reqTools.length > 0 && readyCount === reqTools.length;
          return `
            <article class="preset-card">
              <div class="preset-card__head">
                <div>
                  <h3 class="preset-card__title">${escapeHtml(preset.partName)}</h3>
                  ${
                    preset.partCode || preset.notes
                      ? `<div class="list-item__sub">
                          ${preset.partCode ? `<strong>${escapeHtml(preset.partCode)}</strong>` : ''}
                          ${preset.partCode && preset.notes ? ' • ' : ''}
                          ${preset.notes ? escapeHtml(preset.notes) : ''}
                        </div>`
                      : ''
                  }
                </div>
                <span class="badge ${allReady ? 'badge--ok' : 'badge--warn'}">
                  ${allReady ? 'Pronta!' : `${readyCount}/${reqTools.length} na máquina`}
                </span>
              </div>

              <div class="preset-tool-list">${rowsHtml}</div>

              <div class="preset-card__actions">
                <button type="button" class="btn btn--primary btn--sm btn--flex" data-run-preset="${escapeHtml(preset.id)}">
                  +1 Peça Rodada
                </button>
                ${
                  canManagePresets
                    ? `<button type="button" class="btn btn--secondary btn--sm" data-edit-preset="${escapeHtml(preset.id)}">
                        Editar
                      </button>
                      <button type="button" class="btn btn--danger btn--sm" data-delete-preset="${escapeHtml(preset.id)}" aria-label="Excluir preset">
                        ${iconSvg('trash')}
                      </button>`
                    : ''
                }
              </div>
            </article>
          `;
        })
        .join('')}
    </div>
  `;
}

export function renderPresetsView(container, state, handlers) {
  const toolsById = new Map(state.tools.map((t) => [t.id, t]));
  const canManagePresets = leadershipService.hasPermission('managePresets');

  const editorPanelHtml = canManagePresets
    ? `<section class="panel-card">
        <h2 class="panel-card__title">
          <span class="panel-card__title-group">
            ${iconSvg('layers')}
            <span>${draft.editingId ? 'Editar Preset de Peça' : 'Novo Preset de Peça'}</span>
          </span>
          <span class="badge badge--leader">${escapeHtml(state.leader.displayName)}</span>
        </h2>

        <form id="preset-form">
          <div class="form-group">
            <label class="form-label" for="preset-part-name">Nome da Peça *</label>
            <input
              type="text"
              id="preset-part-name"
              required
              maxlength="120"
              placeholder="Ex: Suporte Frontal Caixa ATM"
              value="${escapeHtml(draft.partName)}"
            />
          </div>

          <div class="form-row">
            <div class="form-group">
              <label class="form-label" for="preset-part-code">Código / Desenho</label>
              <input
                type="text"
                id="preset-part-code"
                maxlength="60"
                placeholder="Ex: PRT-2048"
                value="${escapeHtml(draft.partCode)}"
              />
            </div>
            <div class="form-group">
              <label class="form-label" for="preset-notes">Material / Fixação</label>
              <input
                type="text"
                id="preset-notes"
                maxlength="240"
                placeholder="Ex: Alumínio — Morsa 1"
                value="${escapeHtml(draft.notes)}"
              />
            </div>
          </div>

          <div class="panel-card panel-card--compact" style="margin-bottom: 14px;">
            <div class="panel-card__title panel-card__title--sm">1. Adicionar do Catálogo</div>
            <div class="form-group">
              <select id="preset-catalog-select" aria-label="Escolher ferramenta do catálogo">
                ${buildCatalogSelectOptions(state.tools)}
              </select>
            </div>
            <div class="swap-row">
              <input type="text" id="preset-catalog-turret" maxlength="12" placeholder="Torre (ex: T1) opcional" />
              <button type="button" class="btn btn--secondary btn--nowrap" data-action="add-catalog-tool">
                ${iconSvg('plus')} Catálogo
              </button>
            </div>
          </div>

          <div class="panel-card panel-card--compact" style="margin-bottom: 14px;">
            <div class="panel-card__title panel-card__title--sm">2. Adicionar Manualmente</div>
            <div class="form-group">
              <input
                type="text"
                id="preset-manual-name"
                maxlength="140"
                placeholder="Digite o nome da ferramenta (ex: Broca Especial Ø2,75mm)"
              />
            </div>
            <div class="form-row">
              <input type="text" id="preset-manual-spec" maxlength="120" placeholder="Medida / Detalhe (opcional)" />
              <input type="text" id="preset-manual-turret" maxlength="12" placeholder="Torre (ex: T12)" />
            </div>
            <button type="button" class="btn btn--secondary btn--block" style="margin-top: 8px;" data-action="add-manual-tool">
              ${iconSvg('plus')} Adicionar Ferramenta Manual
            </button>
          </div>

          <div class="form-group">
            <div class="form-label">Ferramentas Necessárias para esta Peça</div>
            <div id="preset-draft-tools"></div>
          </div>

          <div class="form-row">
            ${
              draft.editingId
                ? `<button type="button" class="btn btn--secondary" data-action="cancel-edit-preset">Cancelar</button>`
                : ''
            }
            <button type="submit" class="btn btn--leader btn--block">
              ${draft.editingId ? 'Atualizar Preset' : 'Salvar Preset da Peça'}
            </button>
          </div>
        </form>
      </section>`
    : `<section class="panel-card">
        <div class="preset-locked-box">
          <div class="panel-card__title" style="margin-bottom:0;">
            <span class="panel-card__title-group">${iconSvg('lock')} Controle Exclusivo da Liderança</span>
          </div>
          <p class="form-hint" style="margin:0;">
            ${
              state.leader
                ? `O perfil atual (<strong>${escapeHtml(state.leader.displayName)}</strong>) não possui permissão para criar, editar ou excluir Presets no M&amp;M. Você pode consultar e registrar peças rodadas.`
                : `Você pode consultar todas as receitas de peças e conferir ao vivo em quais torres as ferramentas estão montadas. Apenas o <strong>Modo Liderança</strong> pode criar, editar ou excluir receitas.`
            }
          </p>
          <button type="button" class="btn btn--leader btn--block" data-action="unlock-presets">
            ${iconSvg('shield')}
            <span>${state.leader ? 'Trocar Perfil na Aba Liderança' : 'Entrar no Modo Liderança'}</span>
          </button>
        </div>
      </section>`;

  container.innerHTML = `
    <div class="tablet-split tablet-split--catalog">
      ${editorPanelHtml}

      <section class="panel-card">
        <h2 class="panel-card__title">
          <span>Peças Salvas (<span id="presets-count">${(state.presets || []).length}</span>)</span>
        </h2>

        <div class="search-box search-box--spaced">
          <span class="search-box__icon">${iconSvg('search')}</span>
          <input
            type="search"
            id="preset-search-input"
            placeholder="Buscar peça, código ou ferramenta..."
            value="${escapeHtml(state.presetSearch)}"
            autocomplete="off"
          />
          <button
            type="button"
            class="search-box__clear"
            data-action="clear-preset-search"
            aria-label="Limpar busca de presets"
            ${state.presetSearch ? '' : 'hidden'}
          >${iconSvg('close')}</button>
        </div>

        <div id="preset-results"></div>
      </section>
    </div>
  `;

  renderDraftToolsList(container);
  updatePresetResults(container, state);

  container.querySelector('[data-action="unlock-presets"]')?.addEventListener('click', () => {
    handlers.onOpenLeaderLogin();
  });

  const nameEl = container.querySelector('#preset-part-name');
  const codeEl = container.querySelector('#preset-part-code');
  const notesEl = container.querySelector('#preset-notes');
  nameEl?.addEventListener('input', () => { draft.partName = nameEl.value; });
  codeEl?.addEventListener('input', () => { draft.partCode = codeEl.value; });
  notesEl?.addEventListener('input', () => { draft.notes = notesEl.value; });

  container.querySelector('[data-action="add-catalog-tool"]')?.addEventListener('click', () => {
    const sel = container.querySelector('#preset-catalog-select');
    const hint = container.querySelector('#preset-catalog-turret');
    const tool = toolsById.get(sel?.value);
    if (!tool) return;
    draft.tools.push({
      toolId: tool.id,
      name: tool.name,
      spec: tool.defaultSpec || '',
      turretHint: String(hint?.value || '').trim().toUpperCase(),
      isManual: false
    });
    if (sel) sel.value = '';
    if (hint) hint.value = '';
    renderDraftToolsList(container);
  });

  container.querySelector('[data-action="add-manual-tool"]')?.addEventListener('click', () => {
    const manualName = container.querySelector('#preset-manual-name');
    const manualSpec = container.querySelector('#preset-manual-spec');
    const manualTurret = container.querySelector('#preset-manual-turret');
    const name = String(manualName?.value || '').trim();
    if (!name) {
      manualName?.focus();
      return;
    }
    draft.tools.push({
      toolId: null,
      name,
      spec: String(manualSpec?.value || '').trim(),
      turretHint: String(manualTurret?.value || '').trim().toUpperCase(),
      isManual: true
    });
    manualName.value = '';
    if (manualSpec) manualSpec.value = '';
    if (manualTurret) manualTurret.value = '';
    renderDraftToolsList(container);
  });

  container.querySelector('#preset-draft-tools')?.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-remove-draft-idx]');
    if (!btn) return;
    const idx = Number(btn.dataset.removeDraftIdx);
    if (idx >= 0) {
      draft.tools.splice(idx, 1);
      renderDraftToolsList(container);
    }
  });

  container.querySelector('[data-action="cancel-edit-preset"]')?.addEventListener('click', () => {
    resetPresetDraft();
    renderPresetsView(container, state, handlers);
  });

  container.querySelector('#preset-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const partName = String(nameEl?.value || '').trim();
    if (!partName) return;

    const ok = await handlers.onSavePreset({
      id: draft.editingId || `preset_${Date.now().toString(36)}`,
      partName,
      partCode: String(codeEl?.value || '').trim(),
      notes: String(notesEl?.value || '').trim(),
      tools: draft.tools.map((item) => ({ ...item })),
      updatedAt: new Date().toISOString()
    });
    if (ok) resetPresetDraft();
  });

  const searchInput = container.querySelector('#preset-search-input');
  searchInput?.addEventListener('input', (e) => {
    handlers.onSearchPresets(e.target.value, container);
  });

  container.querySelector('[data-action="clear-preset-search"]')?.addEventListener('click', () => {
    if (searchInput) searchInput.value = '';
    handlers.onSearchPresets('', container);
    searchInput?.focus();
  });

  container.querySelector('#preset-results')?.addEventListener('click', (e) => {
    const runBtn = e.target.closest('[data-run-preset]');
    if (runBtn) {
      handlers.onRunPresetCycle(runBtn.dataset.runPreset);
      return;
    }
    const editBtn = e.target.closest('[data-edit-preset]');
    if (editBtn) {
      if (!leadershipService.hasPermission('managePresets')) return;
      const target = state.presets.find((p) => p.id === editBtn.dataset.editPreset);
      if (target) {
        loadPresetIntoDraft(target);
        renderPresetsView(container, state, handlers);
        window.scrollTo(0, 0);
      }
      return;
    }
    const delBtn = e.target.closest('[data-delete-preset]');
    if (delBtn) handlers.onDeletePreset(delBtn.dataset.deletePreset);
  });
}
