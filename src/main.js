// ============================================================================
// PONTO DE ENTRADA PRINCIPAL — PERTO S.A. / DOOSAN CNC v2.1
// [LÓGICA]: Intro Perto S.A. (aguarda toque) → Portão obrigatório de Matrícula
// → Desgaste realista por ferramenta → Modo Virada (1h laranja) → Liderança.
// ============================================================================

import './config/theme.css';
import './styles/base.css';
import './styles/layout.css';
import './styles/turrets.css';
import './styles/forms-panels.css';
import './styles/owner-panel.css';
import './styles/animations.css';
import './styles/leadership.css';
import './styles/virada.css';

import { APP_CONTENT } from './config/content.js';
import { storageService } from './services/storageService.js';
import { pwaService } from './services/pwaService.js';
import { leadershipService } from './services/leadershipService.js';
import { mmSyncService } from './services/mmSyncService.js';
import { eventsService } from './services/eventsService.js';
import { getTurretWear } from './services/toolWearService.js';
import { operatorService } from './services/operatorService.js';
import { formatDuration, viradaService } from './services/viradaService.js';
import { logger } from './services/loggerService.js';
import { applyThemePreferences } from './services/themeService.js';
import { escapeHtml } from './utils/helpers.js';
import { createAppHandlers } from './controllers/appHandlers.js';
import { playIntroSplash } from './components/introSplash.js';
import { renderOperatorGate } from './components/operatorGate.js';
import { openConfirmModal } from './components/confirmModal.js';
import { renderHeader } from './components/header.js';
import { renderBottomNav } from './components/bottomNav.js';
import { renderTurretGrid } from './components/turretGrid.js';
import { renderPresetsView } from './components/presetsView.js';
import { renderCatalogView } from './components/catalogView.js';
import { renderEventsView } from './components/eventsView.js';
import { renderLeadershipView } from './components/leadershipView.js';
import { renderOwnerPanel } from './components/ownerPanel.js';
import { openMessageAlertModal } from './components/messageAlertModal.js';

const headerEl = document.getElementById('app-header');
const viradaBannerEl = document.getElementById('virada-banner');
const bannerEl = document.getElementById('status-banner');
const mainEl = document.getElementById('app-main');
const navEl = document.getElementById('app-nav');
const modalRootEl = document.getElementById('modal-root');

const state = {
  activeTab: 'turrets',
  operator: operatorService.getSession(),
  leader: leadershipService.getSession(),
  virada: viradaService.getState(),
  activeExit: eventsService.getActiveExit(),
  exitHistory: eventsService.getExitHistory(),
  leaderMessages: eventsService.getMessages(),
  eventsSubTab: 'exits',
  mmSync: mmSyncService.getStatus(),
  turrets: [],
  tools: [],
  presets: [],
  operators: [],
  history: [],
  auditLog: [],
  logs: logger.getAll(),
  preferences: storageService.getPreferences(),
  storageStats: null,
  pwa: pwaService.getState(),
  turretSearch: '',
  turretFilter: 'all',
  catalogSearch: '',
  presetSearch: '',
  auditFilter: 'all',
  auditSearch: '',
  lastUpdatedTurretIds: [],
  animateNextTab: true
};

let viradaModalShowing = false;

function renderViradaBanner(handlers) {
  if (!viradaBannerEl) return;
  const v = state.virada;
  if (!v?.active) {
    document.documentElement.removeAttribute('data-virada');
    viradaBannerEl.className = 'virada-banner';
    viradaBannerEl.innerHTML = '';
    return;
  }

  document.documentElement.setAttribute('data-virada', 'active');
  const metrics = viradaService.getTimerMetrics(v);
  const subLabel = v.substituteName
    ? `${v.substituteName} (Mat. ${v.substituteMatricula})`
    : `Mat. ${v.substituteMatricula}`;

  viradaBannerEl.className = `virada-banner virada-banner--visible ${
    metrics.exceeded ? 'virada-banner--exceeded' : ''
  }`;
  viradaBannerEl.innerHTML = `
    <div>
      <span>${metrics.exceeded ? '⚠ TEMPO DE VIRADA EXCEDIDO!' : 'MODO VIRADA ATIVO'}</span>
      <span> • Cobrindo: ${escapeHtml(subLabel)}</span>
    </div>
    <div class="swap-row">
      <span class="virada-banner__clock">
        ${metrics.exceeded ? `+${metrics.formattedRemainingOrOver}` : metrics.formattedRemainingOrOver}
      </span>
      <button type="button" class="btn btn--secondary btn--sm" data-action="stop-virada-banner">
        Encerrar
      </button>
    </div>
  `;
  viradaBannerEl.querySelector('[data-action="stop-virada-banner"]')?.addEventListener('click', () => {
    handlers.onStopVirada();
  });

  // [LÓGICA]: Avisa exatamente quando ultrapassar 1 hora (mas permite continuar rodando!)
  if (metrics.exceeded && !v.exceededAlertShown && !viradaModalShowing) {
    viradaModalShowing = true;
    state.virada = viradaService.markExceededShown(false);
    storageService
      .addAuditEntry({
        category: 'security',
        action: 'Tempo de Virada excedeu 1 hora',
        target: `Virada Mat. ${v.substituteMatricula}`,
        details: `Cobertura ultrapassou 60 minutos (Principal: Mat. ${v.principalMatricula || '—'}).`,
        actor: `Virada Mat. ${v.substituteMatricula}`
      })
      .then(() => storageService.getAuditLog())
      .then((logs) => { state.auditLog = logs; })
      .catch(() => {});

    openConfirmModal(modalRootEl, {
      title: '⚠ Tempo de Virada Excedido (1h)',
      message: `A virada da Matrícula ${v.substituteMatricula} ultrapassou o limite previsto de 1 hora para retorno do operador principal.`,
      details: [
        'Você pode encerrar a virada agora ou continuar contando o tempo excedido.',
        'Este alerta foi registrado automaticamente na Auditoria da Liderança.'
      ],
      confirmLabel: 'Encerrar Virada Agora',
      cancelLabel: 'Continuar em Virada'
    }).then((shouldStop) => {
      viradaModalShowing = false;
      state.virada = viradaService.markExceededShown(true);
      if (shouldStop) handlers.onStopVirada();
    });
  }
}

function renderStatusBanner(handlers) {
  if (!bannerEl) return;

  if (state.pwa.hasUpdateReady) {
    bannerEl.className = 'status-banner status-banner--visible status-banner--update';
    bannerEl.innerHTML = `
      <span>${escapeHtml(APP_CONTENT.labels.updateNotice)}</span>
      <button type="button" class="btn btn--primary btn--sm" data-action="apply-update">
        ${escapeHtml(APP_CONTENT.labels.updateAction)}
      </button>
    `;
    bannerEl.querySelector('[data-action="apply-update"]')?.addEventListener('click', () => {
      handlers.onApplyPwaUpdate();
    });
    return;
  }

  if (!state.pwa.isOnline) {
    bannerEl.className = 'status-banner status-banner--visible status-banner--offline';
    bannerEl.textContent = APP_CONTENT.labels.offlineNotice;
    return;
  }

  bannerEl.className = 'status-banner';
  bannerEl.textContent = '';
}

async function refreshStorageStats() {
  state.storageStats = await storageService.getStorageStats();
}

let handlers;

function renderAll() {
  renderHeader(headerEl, state, handlers);
  renderViradaBanner(handlers);
  renderStatusBanner(handlers);
  renderBottomNav(navEl, state, handlers);

  if (state.activeTab === 'turrets') {
    renderTurretGrid(mainEl, state, handlers);
  } else if (state.activeTab === 'presets') {
    renderPresetsView(mainEl, state, handlers);
  } else if (state.activeTab === 'catalog') {
    renderCatalogView(mainEl, state, handlers);
  } else if (state.activeTab === 'events' || state.activeTab === 'history') {
    renderEventsView(mainEl, state, handlers);
  } else if (state.activeTab === 'leadership') {
    renderLeadershipView(mainEl, state, handlers);
  } else if (state.activeTab === 'owner') {
    renderOwnerPanel(mainEl, state, handlers);
  }

  if (state.animateNextTab) {
    mainEl.classList.remove('view-enter');
    void mainEl.offsetWidth;
    mainEl.classList.add('view-enter');
    state.animateNextTab = false;
  }
}

handlers = createAppHandlers({ state, modalRootEl, renderAll, refreshStorageStats });

async function reloadFromStorage() {
  state.turrets = await storageService.getTurrets();
  state.tools = await storageService.getTools();
  state.presets = await storageService.getPresets();
  state.operators = await storageService.getOperators();
  state.history = await storageService.getHistory();
  state.auditLog = await storageService.getAuditLog();
  state.preferences = storageService.getPreferences();
  state.logs = logger.getAll();
  await refreshStorageStats();
  applyThemePreferences(state.preferences);
  renderAll();
}

function showNextUnreadPopupIfReady() {
  if (document.getElementById('mm-popup-overlay')) return;
  if (document.getElementById('intro-splash') || document.getElementById('operator-gate')) return;
  const unread = eventsService.getUnreadMessages()[0];
  if (unread) {
    openMessageAlertModal(modalRootEl, unread, handlers);
  }
}

async function bootstrap() {
  logger.attachGlobalHandlers();

  const initialHash = window.location.hash.replace('#', '');
  if (['turrets', 'presets', 'catalog', 'history', 'owner'].includes(initialHash)) {
    state.activeTab = initialHash;
  }

  applyThemePreferences(state.preferences);
  pwaService.init();

  pwaService.subscribe((nextPwa) => {
    state.pwa = nextPwa;
    renderHeader(headerEl, state, handlers);
    renderStatusBanner(handlers);
    const activeTag = document.activeElement?.tagName;
    const isTyping = activeTag === 'INPUT' || activeTag === 'TEXTAREA' || activeTag === 'SELECT';
    if (state.activeTab === 'owner' && !isTyping) renderOwnerPanel(mainEl, state, handlers);
  });

  await storageService.init();
  storageService.onExternalSync(() => {
    reloadFromStorage().catch(() => {});
  });

  await reloadFromStorage();

  // [LÓGICA]: Inicia sincronização 24h em segundo plano com o MetalMaker (M&M) na LAN
  mmSyncService.subscribe((nextSync) => {
    const prevConnected = state.mmSync?.connected;
    const prevProfilesV = state.mmSync?.profilesVersion;
    const prevProfilesSig = state.mmSync?.profilesSignature || '';
    const prevCncSig = JSON.stringify(state.mmSync?.cncLive || {});
    const nextCncSig = JSON.stringify(nextSync?.cncLive || {});
    const prevErr = state.mmSync?.lastError || '';
    const prevLeader = state.leader;
    state.mmSync = nextSync;
    const nextLeader = leadershipService.getSession();
    if (prevLeader && !nextLeader) {
      leadershipService.logout();
    }
    state.leader = nextLeader;

    const profilesChanged =
      prevProfilesV !== nextSync.profilesVersion ||
      prevProfilesSig !== (nextSync.profilesSignature || '');

    const activeTag = document.activeElement?.tagName;
    const isTyping = activeTag === 'INPUT' || activeTag === 'TEXTAREA' || activeTag === 'SELECT';
    if (prevConnected !== nextSync.connected || (prevLeader && !nextLeader)) {
      renderHeader(headerEl, state, handlers);
    }
    if (isTyping && !(prevLeader && !nextLeader)) return;
    if (
      (prevLeader && !nextLeader) ||
      (state.activeTab === 'turrets' && prevCncSig !== nextCncSig) ||
      (state.activeTab === 'owner' && (prevConnected !== nextSync.connected || prevErr !== (nextSync.lastError || '') || profilesChanged)) ||
      (state.activeTab === 'leadership' && (prevConnected !== nextSync.connected || profilesChanged))
    ) {
      renderAll();
    }
  });

  mmSyncService.start({
    getPayload: () => {
      const toolsById = new Map(state.tools.map((t) => [t.id, t]));
      let occupiedTurrets = 0;
      let expiredCount = 0;
      let alertCount = 0;
      const turretsSnapshot = state.turrets.map((t) => {
        const tool = t.toolId ? toolsById.get(t.toolId) : null;
        if (tool) occupiedTurrets += 1;
        const w = tool ? getTurretWear(t, tool) : null;
        if (w?.isExpired) expiredCount += 1;
        if (['warn', 'danger'].includes(t.status) || w?.isExpired || w?.isNearLimit) alertCount += 1;
        return {
          code: t.code,
          toolName: tool?.name || null,
          status: t.status,
          usedCycles: w?.usedCycles || 0,
          maxCycles: w?.maxCycles || 0
        };
      });
      return {
        machineId: 'doosan',
        operator: state.operator,
        virada: state.virada,
        occupiedTurrets,
        totalTurrets: state.turrets.length,
        expiredCount,
        alertCount,
        turretsSnapshot,
        activeExit: state.activeExit,
        recentExits: state.exitHistory,
        messageReceipts: eventsService.getPendingReceipts(),
        onReceiptsSent: (ids) => eventsService.clearPendingReceipts(ids),
        auditLog: state.auditLog
      };
    },
    onCommand: (cmd) => handlers.onApplyRemoteCncCommand(cmd),
    onUnread: (unreadList) => {
      let added = false;
      for (const msg of unreadList) {
        if (eventsService.addIncomingMessage(msg)) added = true;
      }
      state.leaderMessages = eventsService.getMessages();
      if (added) renderBottomNav(navEl, state, handlers);
      showNextUnreadPopupIfReady();
    }
  });

  // [LÓGICA]: Intro aguarda o toque do usuário e em seguida exige matrícula de operador
  playIntroSplash(() => {
    renderOperatorGate(state, handlers);
    showNextUnreadPopupIfReady();
  });

  // [LÓGICA]: Cronômetro ao vivo de 1 segundo para Modo Virada, Saída Ativa e verificação de Pop-up pendente
  setInterval(() => {
    if (state.virada?.active) {
      renderViradaBanner(handlers);
    }
    if (state.activeExit?.startedAt) {
      const clockEl = document.getElementById('active-exit-clock');
      if (clockEl) {
        clockEl.textContent = formatDuration(Math.max(0, Date.now() - Date.parse(state.activeExit.startedAt)));
      }
    }
    showNextUnreadPopupIfReady();
  }, 1000);

  logger.info('Aplicativo Doosan (Perto S.A.) v3.0 pronto para uso.');
}

bootstrap().catch((err) => {
  logger.error('Erro crítico na inicialização', err?.message || 'Erro desconhecido');
  mainEl.textContent = '';
  const box = document.createElement('div');
  box.className = 'empty-state';
  box.textContent = `Erro ao iniciar o aplicativo: ${err?.message || 'Erro desconhecido'}`;
  mainEl.appendChild(box);
});
