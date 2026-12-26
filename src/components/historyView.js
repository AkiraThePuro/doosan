// ============================================================================
// TELA DE HISTÓRICO DE TROCAS NAS TORRES
// [LÓGICA]: Exibe em ordem cronológica reversa toda montagem, troca (swap)
// ou remoção de ferramenta nas torres usando textos centralizados em content.js.
// ============================================================================

import { APP_CONTENT } from '../config/content.js';
import { escapeHtml, formatDateTime } from '../utils/helpers.js';
import { iconSvg } from './icons.js';

export function renderHistoryView(container, state, handlers) {
  const entries = state.history || [];

  container.innerHTML = `
    <section class="panel-card">
      <div class="panel-card__title">
        <span>Histórico de Trocas (${entries.length})</span>
        ${
          entries.length > 0
            ? `<button type="button" class="btn btn--danger btn--sm" data-action="clear-history">
                ${iconSvg('trash')}
                <span>Limpar</span>
              </button>`
            : ''
        }
      </div>

      ${
        entries.length === 0
          ? `<div class="empty-state">Nenhuma troca registrada ainda. Altere qualquer torre (${escapeHtml(APP_CONTENT.appBadge)}) para ver o histórico aqui.</div>`
          : `<div class="list-stack">
              ${entries
                .map((item) => {
                  const actionLabel = APP_CONTENT.historyActions[item.action] || 'Alterada';
                  return `
                    <div class="list-item">
                      <div class="list-item__info">
                        <div class="list-item__title">
                          <span class="turret-code">${escapeHtml(item.turretCode)}</span>
                          <span>${escapeHtml(actionLabel)}</span>
                        </div>
                        <div class="list-item__sub">
                          ${
                            item.previousTool
                              ? `Antes: ${escapeHtml(item.previousTool)} → `
                              : ''
                          }
                          <strong>${escapeHtml(item.newTool || 'Torre Vazia')}</strong>
                        </div>
                        <div class="list-item__sub">${escapeHtml(formatDateTime(item.timestamp))}</div>
                      </div>
                    </div>
                  `;
                })
                .join('')}
            </div>`
      }
    </section>
  `;

  container.querySelector('[data-action="clear-history"]')?.addEventListener('click', () => {
    handlers.onClearHistory();
  });
}
