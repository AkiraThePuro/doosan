// ============================================================================
// ABA EXCLUSIVA DO MODO LIDERANÇA — PERTO S.A. (SELETOR NETFLIX + PAINEL RBAC)
// [LÓGICA]: Quando bloqueada, exibe a tela estilo Netflix "Quem está acessando?"
// com Douglas, Henrique, Manutenção, TI e qualquer perfil criado no M&M.
// Quando desbloqueada, exibe o painel executivo adaptado às permissões do perfil!
// ============================================================================

import {
  AUDIT_CATEGORY_LABELS,
  AUDIT_FILTERS,
  DEFAULT_OPERATOR_TAGS,
  PERMISSION_LABELS
} from '../config/leadership.js';
import { leadershipService } from '../services/leadershipService.js';
import { getTurretWear } from '../services/toolWearService.js';
import { escapeHtml, normalizeText, sanitizeCssColor } from '../utils/helpers.js';
import { iconSvg } from './icons.js';

let pickedNetflixProfileId = null;

export function resetLeadershipPicker() {
  pickedNetflixProfileId = null;
}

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

function renderNetflixProfilePicker(container, state, handlers) {
  const profiles = leadershipService.getAvailableProfiles();
  const picked = pickedNetflixProfileId ? profiles.find((p) => p.id === pickedNetflixProfileId) : null;
  const mm = state.mmSync || {};
  const mmConnected = Boolean(mm.connected);
  const isLight = state.preferences.themeMode === 'light';
  const wordmarkSrc = isLight ? './icons/perto-wordmark.png' : './icons/perto-wordmark-white.png';

  container.innerHTML = `
    <section class="netflix-screen">
      <div class="netflix-screen__head">
        <img src="${wordmarkSrc}" alt="Perto S.A." style="height:26px;width:auto;margin-bottom:4px;" />
        <div class="swap-row" style="justify-content:center;flex-wrap:wrap;">
          <span class="mm-sync-pill ${mmConnected ? 'mm-sync-pill--on' : 'mm-sync-pill--off'}">
            ${mmConnected ? `● Conectado ao M&M (${escapeHtml(mm.serverUrl || '')})` : '○ Desconectado do M&M (Perfis Locais)'}
          </span>
          ${
            mmConnected
              ? `<button type="button" class="btn btn--secondary btn--sm" data-action="sync-mm-now">Atualizar</button>`
              : ''
          }
        </div>
        ${
          !mmConnected
            ? `<div class="swap-row" style="width:min(100%, 440px);margin-top:4px;">
                <input
                  type="text"
                  id="quick-mm-url"
                  placeholder="IP do M&M (ex: 192.168.0.107:3840)"
                  value="${escapeHtml(mm.serverUrl || '')}"
                  autocomplete="off"
                />
                <button type="button" class="btn btn--leader btn--sm btn--nowrap" data-action="quick-connect-mm">Conectar</button>
                <button type="button" class="btn btn--secondary btn--sm btn--nowrap" data-action="quick-discover-mm">Detectar</button>
              </div>`
            : ''
        }
        <h2 class="netflix-screen__title">
          ${picked ? `Digite o PIN de ${escapeHtml(picked.name)}` : 'Perfis de Sistema'}
        </h2>
        <p class="netflix-screen__sub">
          ${
            picked
              ? 'Perfis de Sistema e permissões gerenciados pela Central MetalMaker (M&M) da Perto S.A.'
              : 'Selecione seu perfil de Liderança, Manutenção ou TI para abrir o painel exclusivo.'
          }
        </p>
      </div>

      ${
        !picked
          ? `
            <div class="netflix-grid">
              ${profiles
                .map((p) => {
                  const safeColor = sanitizeCssColor(p.color, '#005ca9');
                  return `
                    <button type="button" class="netflix-card" data-netflix-pick="${escapeHtml(p.id)}">
                      <div class="netflix-card__avatar" style="background:${escapeHtml(safeColor)}">
                        ${escapeHtml(p.initials)}
                      </div>
                      <span class="netflix-card__name">${escapeHtml(p.name)}</span>
                      <span class="netflix-card__role">${escapeHtml(p.role)}</span>
                    </button>
                  `;
                })
                .join('')}
            </div>
          `
          : `
            <form class="netflix-pin-box" id="netflix-pin-form">
              <div class="netflix-card__avatar" style="background:${escapeHtml(sanitizeCssColor(picked.color, '#005ca9'))};width:84px;height:84px;font-size:28px;">
                ${escapeHtml(picked.initials)}
              </div>
              <div>
                <strong style="font-size:17px;">${escapeHtml(picked.displayName)}</strong>
                <div style="font-size:12px;color:var(--color-text-muted);">${escapeHtml(picked.role)}</div>
              </div>
              <div class="tag-row" style="justify-content:center;">
                ${Object.entries(PERMISSION_LABELS)
                  .filter(([k]) => picked.isMaster || picked.permissions?.[k])
                  .map(([, label]) => `<span class="badge badge--leader">${escapeHtml(label)}</span>`)
                  .join('')}
              </div>
              <input
                type="password"
                id="netflix-pin-input"
                class="netflix-pin-input"
                name="pin"
                inputmode="numeric"
                autocomplete="current-password"
                placeholder="PIN"
                required
              />
              <div id="netflix-pin-error" class="leader-login-error" hidden></div>
              <div class="swap-row" style="width:100%;">
                <button type="button" class="btn btn--secondary" data-action="netflix-back">Voltar</button>
                <button type="submit" class="btn btn--leader btn--flex">Entrar</button>
              </div>
            </form>
          `
      }
    </section>
  `;

  container.querySelector('[data-action="sync-mm-now"]')?.addEventListener('click', () => {
    handlers.onForceSyncMm();
  });

  container.querySelector('[data-action="quick-connect-mm"]')?.addEventListener('click', () => {
    const val = container.querySelector('#quick-mm-url')?.value || '';
    handlers.onConnectMmServer(val);
  });

  container.querySelector('[data-action="quick-discover-mm"]')?.addEventListener('click', () => {
    handlers.onAutoDiscoverMm();
  });

  container.querySelectorAll('[data-netflix-pick]').forEach((btn) => {
    btn.addEventListener('click', () => {
      pickedNetflixProfileId = btn.dataset.netflixPick;
      renderNetflixProfilePicker(container, state, handlers);
      container.querySelector('#netflix-pin-input')?.focus();
    });
  });

  container.querySelector('[data-action="netflix-back"]')?.addEventListener('click', () => {
    pickedNetflixProfileId = null;
    renderNetflixProfilePicker(container, state, handlers);
  });

  container.querySelector('#netflix-pin-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const pin = container.querySelector('#netflix-pin-input')?.value || '';
    const errEl = container.querySelector('#netflix-pin-error');
    const ok = await handlers.onLeaderLoginByProfile(picked.id, pin);
    if (ok) {
      pickedNetflixProfileId = null;
    } else if (errEl) {
      errEl.textContent = 'PIN incorreto para este perfil.';
      errEl.hidden = false;
      container.querySelector('#netflix-pin-input')?.select();
    }
  });
}

export function renderLeadershipView(container, state, handlers) {
  const leader = state.leader;
  if (!leader) {
    renderNetflixProfilePicker(container, state, handlers);
    return;
  }

  const canAudit = leadershipService.hasPermission('viewAudit');
  const canTags = leadershipService.hasPermission('manageTags');
  const toolsById = new Map(state.tools.map((t) => [t.id, t]));
  const occupied = state.turrets.filter((t) => Boolean(t.toolId && toolsById.has(t.toolId)));
  const readyOk = occupied.filter((t) => {
    const w = getTurretWear(t, toolsById.get(t.toolId));
    return (t.status || 'ok') === 'ok' && !w?.isExpired;
  }).length;
  const availability = occupied.length > 0 ? Math.round((readyOk / occupied.length) * 100) : 100;
  const alertCount = state.turrets.filter((t) => {
    const tool = t.toolId ? toolsById.get(t.toolId) : null;
    const w = tool ? getTurretWear(t, tool) : null;
    return ['warn', 'danger'].includes(t.status) || Boolean(w?.isExpired || w?.isNearLimit);
  }).length;
  const auditAll = canAudit ? state.auditLog || [] : [];
  const deletionCount = auditAll.filter((e) => e.isDeletion).length;
  const isLight = state.preferences.themeMode === 'light';
  const wordmarkSrc = isLight ? './icons/perto-wordmark.png' : './icons/perto-wordmark-white.png';
  const avatarBg = sanitizeCssColor(leader.color, '#005ca9');
  const mmConnected = Boolean(state.mmSync?.connected);

  const grantedBadges = Object.entries(PERMISSION_LABELS)
    .filter(([k]) => leader.isMaster || leader.permissions?.[k])
    .map(([, label]) => `<span class="badge badge--leader">${escapeHtml(label)}</span>`)
    .join('');

  container.innerHTML = `
    <section class="leader-hero">
      <div class="leader-hero__top">
        <div class="leader-hero__profile">
          <div class="leader-avatar" style="background:${escapeHtml(avatarBg)}">${escapeHtml(leader.initials)}</div>
          <div>
            <div class="leader-hero__eyebrow">PERFIL ATIVO • PERTO S.A. ${mmConnected ? '• M&M ONLINE' : ''}</div>
            <h2 class="leader-hero__name">${escapeHtml(leader.displayName)}</h2>
            <p class="leader-hero__role">${escapeHtml(leader.role)} • Desde ${escapeHtml(formatFullDateTime(leader.loggedInAt))}</p>
            <div class="tag-row" style="margin-top:6px;">${grantedBadges}</div>
          </div>
        </div>
        <div class="leader-hero__right">
          <img src="${wordmarkSrc}" alt="Perto S.A." class="leader-hero__logo" />
          <button type="button" class="btn btn--danger btn--sm" data-action="leader-logout">
            <span>Trocar Perfil / Sair</span>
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
        ${
          canAudit
            ? `<button type="button" class="leader-kpi leader-kpi--clickable" data-action="filter-deletions">
                <span class="leader-kpi__label">Exclusões Auditadas</span>
                <strong class="leader-kpi__value ${deletionCount > 0 ? 'leader-kpi__value--danger' : ''}">${deletionCount}</strong>
                <span class="leader-kpi__sub">${auditAll.length} eventos totais</span>
              </button>`
            : `<div class="leader-kpi">
                <span class="leader-kpi__label">Auditoria</span>
                <strong class="leader-kpi__value">—</strong>
                <span class="leader-kpi__sub">Restrito pelo M&amp;M</span>
              </div>`
        }
      </div>
    </section>

    ${
      canAudit
        ? `<section class="panel-card">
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
                  placeholder="Filtrar por torre (T12), responsável, exclusão, preset..."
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
          </section>`
        : `<section class="panel-card"><p class="form-hint" style="margin:0;">🔒 Este perfil não possui permissão de Auditoria no M&M.</p></section>`
    }

    ${
      canTags
        ? `<section class="panel-card">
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
                                  ? `<img src="${escapeHtml(op.photoDataUrl)}" alt="${escapeHtml(op.name)}" class="op-avatar-img" />`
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
                                          data-remove-op-mat="${escapeHtml(op.matricula)}"
                                          data-remove-op-tag="${escapeHtml(tag)}"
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
                                    data-add-op-mat="${escapeHtml(op.matricula)}"
                                    data-add-preset-tag="${escapeHtml(presetTag)}"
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
          </section>`
        : ''
    }
  `;

  if (canAudit) updateLeadershipAuditList(container, state);

  container.querySelector('[data-action="leader-logout"]')?.addEventListener('click', () => {
    pickedNetflixProfileId = null;
    handlers.onLeaderLogout();
  });

  container.querySelector('[data-action="jump-alerts"]')?.addEventListener('click', () => {
    handlers.onJumpToAlerts();
  });

  container.querySelector('[data-action="filter-deletions"]')?.addEventListener('click', () => {
    if (canAudit) handlers.onFilterAudit('deletions');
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
      handlers.onAddOperatorTag(btn.dataset.addOpMat, btn.dataset.addPresetTag);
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
      handlers.onRemoveOperatorTag(btn.dataset.removeOpMat, btn.dataset.removeOpTag);
    });
  });
}
