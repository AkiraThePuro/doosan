// ============================================================================
// ABA EXCLUSIVA DO MODO LIDERANÇA — PERTO S.A. (DOUGLAS & HENRIQUE)
// [LÓGICA]: Painel executivo com KPIs da Doosan, trilha de auditoria completa
// de TUDO (exclusões, alterações do programa, torres, presets e acessos) + exportação.
// ============================================================================

import { AUDIT_CATEGORY_LABELS, AUDIT_FILTERS, DEFAULT_OPERATOR_TAGS } from '../config/leadership.js';
import { escapeHtml, normalizeText } from '../utils/helpers.js';
import { iconSvg } from './icons.js';

function formatFullDateTime(iso) {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit'
  });
}

function getFilteredAudit(state) {
  const entries = state.auditLog || [];
  const q = normalizeText(state.auditSearch);
  const filter = state.auditFilter || 'all';

  return entries.filter((ev) => {
    if (filter === 'deletions' && !ev.isDeletion) return false;
    if (filter !== 'all' && filter !== 'deletions' && ev.category !== filter) return false;
    if (!q) return true;
    return normalizeText(
      `${ev.action} ${ev.target} ${ev.details} ${ev.actor} ${ev.category}`
    ).includes(q);
  });
}

export function updateLeadershipAuditList(container, state) {
  const listEl = container.querySelector('#leader-audit-list');
  const countEl = container.querySelector('#leader-audit-count');
  const clearBtn = container.querySelector('[data-action="clear-audit-search"]');
  if (!listEl) return;

  if (clearBtn) clearBtn.hidden = !state.auditSearch;

  const filtered = getFilteredAudit(state);
  if (countEl) countEl.textContent = String(filtered.length);

  if (filtered.length === 0) {
    listEl.innerHTML = `<div class="empty-state">Nenhum registro de auditoria encontrado para este filtro.</div>`;
    return;
  }

  listEl.innerHTML = `
    <div class="audit-timeline">
      ${filtered
        .map((ev) => {
          const catLabel = AUDIT_CATEGORY_LABELS[ev.category] || 'Sistema';
          const badgeClass = ev.isDeletion
            ? 'badge--danger'
            : ev.category === 'preset'
              ? 'badge--leader'
              : ev.category === 'program'
                ? 'badge--warn'
                : ev.category === 'security'
                  ? 'badge--ok'
                  : 'badge--empty';
          return `
            <article class="audit-item ${ev.isDeletion ? 'audit-item--deletion' : ''}">
              <div class="audit-item__top">
                <div class="audit-item__badges">
                  <span class="badge ${badgeClass}">${escapeHtml(ev.isDeletion ? 'EXCLUSÃO' : catLabel)}</span>
                  ${ev.target ? `<span class="turret-code audit-target">${escapeHtml(ev.target)}</span>` : ''}
                </div>
                <span class="audit-item__time">${escapeHtml(formatFullDateTime(ev.timestamp))}</span>
              </div>
              <div class="audit-item__title">${escapeHtml(ev.action)}</div>
              ${ev.details ? `<div class="audit-item__details">${escapeHtml(ev.details)}</div>` : ''}
              <div class="audit-item__footer">
                <span>Responsável: <strong>${escapeHtml(ev.actor || 'Operador')}</strong></span>
                <span>Categoria: ${escapeHtml(catLabel)}</span>
              </div>
            </article>
          `;
        })
        .join('')}
    </div>
  `;
}

export function renderLeadershipView(container, state, handlers) {
  const leader = state.leader;
  if (!leader) {
    container.innerHTML = `
      <section class="panel-card leader-locked-card">
        <div class="leader-locked-card__icon">${iconSvg('shield')}</div>
        <h2>Área Exclusiva da Liderança</h2>
        <p class="form-hint">Faça login com a conta de Líder (Douglas ou Henrique) para acessar o painel completo de auditoria e gestão de Presets.</p>
        <button type="button" class="btn btn--leader" data-action="open-leader-login">
          ${iconSvg('shield')}
          <span>Entrar no Modo Liderança</span>
        </button>
      </section>
    `;
    container.querySelector('[data-action="open-leader-login"]')?.addEventListener('click', () => {
      handlers.onOpenLeaderLogin();
    });
    return;
  }

  const toolIds = new Set(state.tools.map((t) => t.id));
  const occupied = state.turrets.filter((t) => Boolean(t.toolId && toolIds.has(t.toolId)));
  const readyOk = occupied.filter((t) => (t.status || 'ok') === 'ok').length;
  const availability = occupied.length > 0 ? Math.round((readyOk / occupied.length) * 100) : 100;
  const alertCount = state.turrets.filter((t) => ['warn', 'danger'].includes(t.status)).length;
  const auditAll = state.auditLog || [];
  const deletionCount = auditAll.filter((e) => e.isDeletion).length;
  const isLight = state.preferences.themeMode === 'light';
  const wordmarkSrc = isLight ? './icons/perto-wordmark.png' : './icons/perto-wordmark-white.png';

  container.innerHTML = `
    <section class="leader-hero">
      <div class="leader-hero__top">
        <div class="leader-hero__profile">
          <div class="leader-avatar">${escapeHtml(leader.initials)}</div>
          <div>
            <div class="leader-hero__eyebrow">MODO LIDERANÇA ATIVO • PERTO S.A.</div>
            <h2 class="leader-hero__name">Bem-vindo, ${escapeHtml(leader.displayName)}</h2>
            <p class="leader-hero__role">${escapeHtml(leader.role)} • Sessão desde ${escapeHtml(formatFullDateTime(leader.loggedInAt))}</p>
          </div>
        </div>
        <div class="leader-hero__right">
          <img src="${wordmarkSrc}" alt="Perto S.A." class="leader-hero__logo" />
          <button type="button" class="btn btn--danger btn--sm" data-action="leader-logout">
            <span>Encerrar Sessão</span>
          </button>
        </div>
      </div>

      <div class="leader-kpi-grid">
        <div class="leader-kpi">
          <span class="leader-kpi__label">Disponibilidade OK</span>
          <strong class="leader-kpi__value leader-kpi__value--ok">${availability}%</strong>
          <span class="leader-kpi__sub">${readyOk}/${occupied.length} montadas prontas</span>
        </div>
        <button type="button" class="leader-kpi leader-kpi--clickable" data-action="jump-alerts">
          <span class="leader-kpi__label">Alertas na Máquina</span>
          <strong class="leader-kpi__value ${alertCount > 0 ? 'leader-kpi__value--warn' : ''}">${alertCount}</strong>
          <span class="leader-kpi__sub">Desgastadas ou p/ trocar</span>
        </button>
        <div class="leader-kpi">
          <span class="leader-kpi__label">Presets &amp; Torres</span>
          <strong class="leader-kpi__value">${(state.presets || []).length} / ${state.turrets.length}</strong>
          <span class="leader-kpi__sub">Receitas ativas • Posições</span>
        </div>
        <button type="button" class="leader-kpi leader-kpi--clickable" data-action="filter-deletions">
          <span class="leader-kpi__label">Exclusões Auditadas</span>
          <strong class="leader-kpi__value ${deletionCount > 0 ? 'leader-kpi__value--danger' : ''}">${deletionCount}</strong>
          <span class="leader-kpi__sub">${auditAll.length} eventos totais</span>
        </button>
      </div>
    </section>

    <section class="panel-card">
      <div class="panel-card__title">
        <span class="panel-card__title-group">
          ${iconSvg('shield')}
          <span>Auditoria Completa da Máquina (<span id="leader-audit-count">${auditAll.length}</span>)</span>
        </span>
        <div class="log-actions">
          <button type="button" class="btn btn--secondary btn--sm" data-action="export-audit-csv">
            ${iconSvg('download')} CSV
          </button>
          <button type="button" class="btn btn--leader btn--sm" data-action="export-audit-json">
            ${iconSvg('download')} JSON
          </button>
        </div>
      </div>

      <div class="toolbar">
        <div class="search-box">
          <span class="search-box__icon">${iconSvg('search')}</span>
          <input
            type="search"
            id="leader-audit-search"
            placeholder="Filtrar por torre (T12), responsável (Douglas), exclusão, preset..."
            value="${escapeHtml(state.auditSearch)}"
            autocomplete="off"
          />
          <button
            type="button"
            class="search-box__clear"
            data-action="clear-audit-search"
            aria-label="Limpar busca da auditoria"
            ${state.auditSearch ? '' : 'hidden'}
          >${iconSvg('close')}</button>
        </div>

        <div class="chip-scroll" role="group" aria-label="Filtrar eventos de auditoria">
          ${AUDIT_FILTERS.map((f) => {
            const active = (state.auditFilter || 'all') === f.id;
            return `
              <button
                type="button"
                class="chip ${active ? 'chip--active' : ''}"
                data-audit-filter="${escapeHtml(f.id)}"
                aria-pressed="${active ? 'true' : 'false'}"
              >${escapeHtml(f.label)}</button>`;
          }).join('')}
        </div>
      </div>

      <div id="leader-audit-list"></div>
    </section>

    <section class="panel-card">
      <h2 class="panel-card__title">
        <span class="panel-card__title-group">
          ${iconSvg('user')}
          <span>Operadores &amp; Tags Corporativas (${(state.operators || []).length})</span>
        </span>
      </h2>
      ${
        (state.operators || []).length === 0
          ? `<div class="empty-state">Nenhum operador cadastrado ainda.</div>`
          : `<div class="list-stack">
              ${(state.operators || [])
                .map((op) => {
                  const tags = op.tags || [];
                  const initials = (op.name || 'OP').slice(0, 2).toUpperCase();
                  return `
                    <article class="preset-card" style="border-left-color:#005ca9;">
                      <div class="gate-recognized__row">
                        ${
                          op.photoDataUrl
                            ? `<img src="${op.photoDataUrl}" alt="${escapeHtml(op.name)}" class="op-avatar-img" />`
                            : `<div class="op-avatar-fallback">${escapeHtml(initials)}</div>`
                        }
                        <div class="list-item__info">
                          <div class="list-item__title">
                            <span>${escapeHtml(op.name || 'Sem nome')}</span>
                            <span class="turret-code">Mat. ${escapeHtml(op.matricula)}</span>
                          </div>
                          <div class="list-item__sub">
                            ${escapeHtml(op.shift || 'Turno não informado')}${op.sector ? ` • ${escapeHtml(op.sector)}` : ''}${op.bio ? ` • ${escapeHtml(op.bio)}` : ''}
                          </div>
                        </div>
                      </div>

                      <div class="tag-row">
                        ${
                          tags.length > 0
                            ? tags
                                .map(
                                  (tag) => `
                                  <button
                                    type="button"
                                    class="tag-chip-remove"
                                    data-remove-op-tag="${escapeHtml(op.matricula)}|${escapeHtml(tag)}"
                                    title="Remover tag"
                                  >
                                    <span>${escapeHtml(tag)}</span>
                                    <span>×</span>
                                  </button>`
                                )
                                .join('')
                            : '<span class="form-hint" style="margin:0;">Sem tags atribuídas.</span>'
                        }
                      </div>

                      <div class="chip-scroll">
                        ${DEFAULT_OPERATOR_TAGS.filter((t) => !tags.includes(t))
                          .map(
                            (presetTag) => `
                            <button
                              type="button"
                              class="chip"
                              data-add-preset-tag="${escapeHtml(op.matricula)}|${escapeHtml(presetTag)}"
                            >+ ${escapeHtml(presetTag)}</button>`
                          )
                          .join('')}
                      </div>

                      <div class="swap-row">
                        <input
                          type="text"
                          maxlength="32"
                          data-custom-tag-input="${escapeHtml(op.matricula)}"
                          placeholder="Outra tag personalizada..."
                        />
                        <button
                          type="button"
                          class="btn btn--leader btn--sm btn--nowrap"
                          data-add-custom-tag="${escapeHtml(op.matricula)}"
                        >+ Tag</button>
                      </div>
                    </article>
                  `;
                })
                .join('')}
            </div>`
      }
    </section>
  `;

  updateLeadershipAuditList(container, state);

  container.querySelector('[data-action="leader-logout"]')?.addEventListener('click', () => {
    handlers.onLeaderLogout();
  });

  container.querySelector('[data-action="jump-alerts"]')?.addEventListener('click', () => {
    handlers.onJumpToAlerts();
  });

  container.querySelector('[data-action="filter-deletions"]')?.addEventListener('click', () => {
    handlers.onFilterAudit('deletions');
  });

  container.querySelectorAll('[data-audit-filter]').forEach((btn) => {
    btn.addEventListener('click', () => handlers.onFilterAudit(btn.dataset.auditFilter));
  });

  const searchInput = container.querySelector('#leader-audit-search');
  searchInput?.addEventListener('input', (e) => {
    handlers.onSearchAudit(e.target.value, container);
  });

  container.querySelector('[data-action="clear-audit-search"]')?.addEventListener('click', () => {
    if (searchInput) searchInput.value = '';
    handlers.onSearchAudit('', container);
    searchInput?.focus();
  });

  container.querySelector('[data-action="export-audit-json"]')?.addEventListener('click', () => {
    handlers.onExportAuditJson();
  });

  container.querySelector('[data-action="export-audit-csv"]')?.addEventListener('click', () => {
    handlers.onExportAuditCsv();
  });

  container.querySelectorAll('[data-add-preset-tag]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const [matricula, tag] = btn.dataset.addPresetTag.split('|');
      handlers.onAddOperatorTag(matricula, tag);
    });
  });

  container.querySelectorAll('[data-add-custom-tag]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const matricula = btn.dataset.addCustomTag;
      const input = container.querySelector(`[data-custom-tag-input="${CSS.escape(matricula)}"]`);
      const tag = String(input?.value || '').trim();
      if (tag) handlers.onAddOperatorTag(matricula, tag);
    });
  });

  container.querySelectorAll('[data-remove-op-tag]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const [matricula, tag] = btn.dataset.removeOpTag.split('|');
      handlers.onRemoveOperatorTag(matricula, tag);
    });
  });
}
