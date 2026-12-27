// ============================================================================
// COMPONENTE DE CABEÇALHO CORPORATIVO (PERTO S.A. + DOOSAN + VIRADA + LIDERANÇA)
// [LÓGICA]: Exibe marca Perto S.A., perfil do operador logado, botão Modo
// Virada (1h laranja), botão Modo Liderança e alternador de tema.
// ============================================================================

import { APP_CONTENT } from '../config/content.js';
import { escapeHtml } from '../utils/helpers.js';
import { iconSvg } from './icons.js';

export function renderHeader(container, state, handlers) {
  const toolIds = new Set(state.tools.map((t) => t.id));
  const occupiedCount = state.turrets.filter((t) => Boolean(t.toolId && toolIds.has(t.toolId))).length;
  const totalCount = state.turrets.length;
  const isDark = state.preferences.themeMode === 'dark';
  const leader = state.leader;
  const op = state.operator;
  const opProfile = op ? (state.operators || []).find((o) => o.matricula === op.matricula) : null;
  const viradaActive = Boolean(state.virada?.active);

  const minId = state.turrets[0]?.id ?? 1;
  const maxId = state.turrets[state.turrets.length - 1]?.id ?? 0;
  const dynamicBadge =
    totalCount > 0 ? `${APP_CONTENT.turretPrefix}${minId}–${APP_CONTENT.turretPrefix}${maxId}` : '0 torres';
  const wordmarkSrc = isDark ? './icons/perto-wordmark-white.png' : './icons/perto-wordmark.png';

  container.innerHTML = `
    <div class="brand">
      <img
        src="./icons/perto-icon.png"
        alt="Perto S.A."
        class="brand__icon-img"
        width="42"
        height="42"
      />
      <div class="brand__text">
        <div class="brand__title-row">
          <h1 class="brand__name">${escapeHtml(APP_CONTENT.appName)}</h1>
          <span class="brand__badge">${escapeHtml(dynamicBadge)}</span>
        </div>
        <p class="brand__sub">${occupiedCount}/${totalCount} montadas${op ? ` • Mat. ${escapeHtml(op.matricula)}` : ''}${state.mmSync?.connected ? ' • M&M Online' : ''}</p>
      </div>
    </div>

    <div class="header-actions">
      <div class="header-perto-pill header-perto-pill--desktop" title="${escapeHtml(APP_CONTENT.companyName)}">
        <img
          src="${wordmarkSrc}"
          alt="${escapeHtml(APP_CONTENT.companyName)}"
          class="header-company-logo"
        />
      </div>

      ${
        op
          ? `<button type="button" class="btn btn--secondary btn--sm" data-action="open-profile" title="Meu Perfil (Matrícula ${escapeHtml(op.matricula)})">
              ${
                opProfile?.photoDataUrl
                  ? `<img src="${escapeHtml(opProfile.photoDataUrl)}" alt="Perfil" class="op-avatar-img op-avatar-img--sm" />`
                  : iconSvg('user')
              }
              <span class="header-perto-pill--desktop">${escapeHtml((opProfile?.name || op.name || op.matricula).split(' ')[0])}</span>
            </button>
            <button type="button" class="btn btn--secondary btn--sm" data-action="operator-logoff" title="Fazer Logoff / Trocar Operador">
              <span>Logoff</span>
            </button>`
          : ''
      }

      <button
        type="button"
        class="btn ${viradaActive ? 'btn--virada' : 'btn--secondary'} btn--sm"
        data-action="toggle-virada"
        title="${viradaActive ? 'Encerrar Modo Virada' : 'Ativar Modo Virada (1 hora)'}"
      >
        ${iconSvg('repeat')}
        <span>${viradaActive ? 'Em Virada' : 'Virada'}</span>
      </button>

      ${
        leader
          ? `<button type="button" class="btn btn--leader btn--sm" data-action="goto-leadership" title="Abrir Painel Exclusivo de Liderança">
              ${iconSvg('shield')}
              <span>${escapeHtml(leader.name || leader.username)}</span>
            </button>`
          : `<button type="button" class="btn btn--secondary btn--sm" data-action="goto-leadership" aria-label="Abrir Perfis de Liderança" title="Selecionar Perfil (Liderança / Manutenção / TI)">
              ${iconSvg('shield')}
              <span class="header-perto-pill--desktop">Liderança</span>
            </button>`
      }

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

  container.querySelector('[data-action="open-profile"]')?.addEventListener('click', () => {
    handlers.onOpenProfile();
  });

  container.querySelector('[data-action="operator-logoff"]')?.addEventListener('click', () => {
    handlers.onOperatorLogout();
  });

  container.querySelector('[data-action="toggle-virada"]')?.addEventListener('click', () => {
    if (viradaActive) {
      handlers.onStopVirada();
    } else {
      handlers.onOpenVirada();
    }
  });

  container.querySelector('[data-action="goto-leadership"]')?.addEventListener('click', () => {
    handlers.onChangeTab('leadership');
  });

  container.querySelector('[data-action="toggle-theme"]')?.addEventListener('click', () => {
    handlers.onToggleTheme();
  });
}
