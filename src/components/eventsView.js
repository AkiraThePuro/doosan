// ============================================================================
// ABA DE EVENTOS — MOTIVOS DE SAÍDA, RECADOS/ADVERTÊNCIAS M&M E HISTÓRICO
// [LÓGICA]: Permite ao operador registrar rapidamente motivos de saída da
// máquina (pessoal, manutenção, setup, material, etc.) com cronômetro ao vivo,
// consultar recados/advertências do M&M e ver o histórico de trocas de torres.
// ============================================================================

import { EXIT_REASONS } from '../services/eventsService.js';
import { formatDuration } from '../services/viradaService.js';
import { escapeHtml, formatDateTime, sanitizeCssColor } from '../utils/helpers.js';
import { iconSvg } from './icons.js';
import { renderHistoryView } from './historyView.js';

let selectedReasonId = 'pessoal';

export function renderEventsView(container, state, handlers) {
  const subTab = state.eventsSubTab || 'exits';
  const activeExit = state.activeExit;
  const exitHistory = state.exitHistory || [];
  const messages = state.leaderMessages || [];
  const unreadCount = messages.filter((m) => !m.readAt).length;

  container.innerHTML = `
    <div class="chip-scroll" role="tablist" aria-label="Seções de Eventos" style="margin-bottom: 14px;">
      <button type="button" class="chip ${subTab === 'exits' ? 'chip--active' : ''}" data-events-sub="exits">
        Saídas / Paradas ${activeExit ? '●' : ''}
      </button>
      <button type="button" class="chip ${subTab === 'messages' ? 'chip--active' : ''}" data-events-sub="messages">
        Recados &amp; Advertências ${unreadCount > 0 ? `(${unreadCount})` : ''}
      </button>
      <button type="button" class="chip ${subTab === 'history' ? 'chip--active' : ''}" data-events-sub="history">
        Histórico de Torres (${(state.history || []).length})
      </button>
    </div>

    <div id="events-sub-content"></div>
  `;

  container.querySelectorAll('[data-events-sub]').forEach((btn) => {
    btn.addEventListener('click', () => {
      handlers.onChangeEventsSubTab(btn.dataset.eventsSub);
    });
  });

  const subEl = container.querySelector('#events-sub-content');
  if (!subEl) return;

  if (subTab === 'history') {
    renderHistoryView(subEl, state, handlers);
    return;
  }

  if (subTab === 'messages') {
    subEl.innerHTML = `
      <section class="panel-card">
        <h2 class="panel-card__title">
          <span>Recados &amp; Advertências da Liderança (${messages.length})</span>
        </h2>
        ${
          messages.length === 0
            ? '<div class="empty-state">Nenhum recado ou advertência recebido do M&amp;M ainda.</div>'
            : `<div class="list-stack">
                ${messages
                  .map((msg) => {
                    const isWarn = msg.type === 'warning';
                    const unread = !msg.readAt;
                    return `
                      <article class="preset-card ${isWarn ? 'event-msg--warning' : 'event-msg--notice'}">
                        <div class="preset-card__head">
                          <div>
                            <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
                              <span class="badge ${isWarn ? 'badge--danger' : 'badge--leader'}">${isWarn ? 'ADVERTÊNCIA' : 'RECADO'}</span>
                              <strong>${escapeHtml(msg.title)}</strong>
                            </div>
                            <div class="list-item__sub">
                              Por ${escapeHtml(msg.senderName)} • ${escapeHtml(formatDateTime(msg.createdAt))}
                              ${msg.targetOperator ? ` • Para: ${escapeHtml(msg.targetOperator)}` : ''}
                            </div>
                          </div>
                          <span class="badge ${unread ? 'badge--warn' : 'badge--ok'}">
                            ${unread ? 'Não lido' : 'Ciente'}
                          </span>
                        </div>
                        <div class="msg-alert-body" style="margin:8px 0;">${escapeHtml(msg.body)}</div>
                        ${
                          unread
                            ? `<button type="button" class="btn ${isWarn ? 'btn--danger' : 'btn--leader'} btn--sm btn--block" data-ack-msg="${escapeHtml(msg.id)}">
                                Confirmar Leitura (Ciente)
                              </button>`
                            : `<div class="form-hint" style="margin:0;">Confirmado por ${escapeHtml(msg.readBy || 'Operador')} em ${escapeHtml(formatDateTime(msg.readAt))}.</div>`
                        }
                      </article>
                    `;
                  })
                  .join('')}
              </div>`
        }
      </section>
    `;

    subEl.querySelectorAll('[data-ack-msg]').forEach((btn) => {
      btn.addEventListener('click', () => handlers.onAcknowledgeMessage(btn.dataset.ackMsg));
    });
    return;
  }

  // Sub-aba padrão: Saídas / Paradas do Operador
  const elapsedMs = activeExit ? Math.max(0, Date.now() - Date.parse(activeExit.startedAt)) : 0;

  subEl.innerHTML = `
    <div class="tablet-split tablet-split--catalog">
      <section class="panel-card">
        ${
          activeExit
            ? `<div class="active-exit-card">
                <div class="active-exit-card__eyebrow">SAÍDA DA MÁQUINA EM ANDAMENTO</div>
                <h2 style="margin:4px 0 6px;font-size:19px;">${escapeHtml(activeExit.reasonLabel)}</h2>
                <div class="active-exit-card__clock" id="active-exit-clock">${formatDuration(elapsedMs)}</div>
                <p class="form-hint" style="margin:4px 0 12px;">
                  Operador: <strong>${escapeHtml(activeExit.operatorLabel)}</strong> • Início: ${escapeHtml(formatDateTime(activeExit.startedAt))}
                  ${activeExit.notes ? `<br/>Obs: ${escapeHtml(activeExit.notes)}` : ''}
                </p>
                <button type="button" class="btn btn--primary btn--block" data-action="end-exit">
                  ${iconSvg('clock')}
                  <span>Registrar Retorno à Máquina</span>
                </button>
              </div>`
            : `<h2 class="panel-card__title">Registrar Motivo de Saída</h2>
               <p class="form-hint" style="margin-top:0;">
                 Selecione o motivo pelo qual está se ausentando da máquina. A Liderança acompanha ao vivo no M&amp;M.
               </p>

               <form id="exit-reason-form">
                 <div class="exit-reason-grid">
                   ${EXIT_REASONS.map((r) => {
                     const active = selectedReasonId === r.id;
                     return `
                       <button
                         type="button"
                         class="exit-reason-btn ${active ? 'exit-reason-btn--active' : ''}"
                         style="--reason-color:${escapeHtml(sanitizeCssColor(r.color, '#3b82f6'))}"
                         data-pick-reason="${escapeHtml(r.id)}"
                         aria-pressed="${active ? 'true' : 'false'}"
                       >
                         <span class="exit-reason-btn__dot"></span>
                         <span>${escapeHtml(r.label)}</span>
                       </button>`;
                   }).join('')}
                 </div>

                 <div class="form-group" id="custom-reason-wrap" ${selectedReasonId === 'outro' ? '' : 'hidden'} style="margin-top:10px;">
                   <label class="form-label" for="exit-custom-reason">Qual motivo? *</label>
                   <input type="text" id="exit-custom-reason" name="customReason" maxlength="60" placeholder="Ex: Buscar desenho na engenharia" />
                 </div>

                 <div class="form-group" style="margin-top:10px;">
                   <label class="form-label" for="exit-notes">Observação (opcional)</label>
                   <input type="text" id="exit-notes" name="notes" maxlength="220" placeholder="Ex: Chamei manutenção para revisar bomba de refrigeração" />
                 </div>

                 <button type="submit" class="btn btn--primary btn--block">
                   Registrar Saída da Máquina
                 </button>
               </form>`
        }
      </section>

      <section class="panel-card">
        <h2 class="panel-card__title">Saídas &amp; Paradas Registradas (${exitHistory.length})</h2>
        ${
          exitHistory.length === 0
            ? '<div class="empty-state">Nenhuma saída registrada nesta máquina ainda.</div>'
            : `<div class="list-stack">
                ${exitHistory
                  .slice(0, 50)
                  .map(
                    (ev) => `
                    <article class="list-item" style="border-left: 4px solid ${escapeHtml(sanitizeCssColor(ev.color, '#3b82f6'))};">
                      <div class="list-item__info">
                        <div class="list-item__title">
                          <span>${escapeHtml(ev.reasonLabel)}</span>
                          <span class="badge badge--empty">${formatDuration(ev.durationMs)}</span>
                        </div>
                        <div class="list-item__sub">
                          ${escapeHtml(ev.operatorLabel)} • ${escapeHtml(formatDateTime(ev.startedAt))} → ${escapeHtml(formatDateTime(ev.endedAt))}
                        </div>
                        ${ev.notes ? `<div class="list-item__sub">Obs: ${escapeHtml(ev.notes)}</div>` : ''}
                      </div>
                    </article>`
                  )
                  .join('')}
              </div>`
        }
      </section>
    </div>
  `;

  subEl.querySelectorAll('[data-pick-reason]').forEach((btn) => {
    btn.addEventListener('click', () => {
      selectedReasonId = btn.dataset.pickReason;
      subEl.querySelectorAll('[data-pick-reason]').forEach((b) => {
        const active = b.dataset.pickReason === selectedReasonId;
        b.classList.toggle('exit-reason-btn--active', active);
        b.setAttribute('aria-pressed', active ? 'true' : 'false');
      });
      const wrap = subEl.querySelector('#custom-reason-wrap');
      if (wrap) wrap.hidden = selectedReasonId !== 'outro';
    });
  });

  subEl.querySelector('#exit-reason-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    handlers.onStartExit({
      reason: selectedReasonId,
      customReason: fd.get('customReason'),
      notes: fd.get('notes')
    });
  });

  subEl.querySelector('[data-action="end-exit"]')?.addEventListener('click', () => {
    handlers.onEndExit();
  });
}
