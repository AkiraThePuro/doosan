// ============================================================================
// PONTO DE ENTRADA PRINCIPAL — DOOSAN T1–T50
// [LÓGICA]: Inicializa armazenamento local, tema WCAG, serviço PWA e conecta
// o controlador de ações com as telas modulares.
// ============================================================================

import './config/theme.css';
import './styles/base.css';
import './styles/layout.css';
import './styles/turrets.css';
import './styles/forms-panels.css';
import './styles/owner-panel.css';
import './styles/animations.css';

import { APP_CONTENT } from './config/content.js';
import { storageService } from './services/storageService.js';
import { pwaService } from './services/pwaService.js';
import { logger } from './services/loggerService.js';
import { applyThemePreferences } from './services/themeService.js';
import { escapeHtml } from './utils/helpers.js';
import { createAppHandlers } from './controllers/appHandlers.js';
import { renderHeader } from './components/header.js';
import { renderBottomNav } from './components/bottomNav.js';
import { renderTurretGrid } from './components/turretGrid.js';
import { renderPresetsView } from './components/presetsView.js';
import { renderCatalogView } from './components/catalogView.js';
import { renderHistoryView } from './components/historyView.js';
import { renderOwnerPanel } from './components/ownerPanel.js';

const headerEl = document.getElementById('app-header');
const bannerEl = document.getElementById('status-banner');
const mainEl = document.getElementById('app-main');
const navEl = document.getElementById('app-nav');
const modalRootEl = document.getElementById('modal-root');

const state = {
  activeTab: 'turrets',
  turrets: [],
  tools: [],
  presets: [],
  history: [],
  logs: logger.getAll(),
  preferences: storageService.getPreferences(),
  storageStats: null,
  pwa: pwaService.getState(),
  turretSearch: '',
  turretFilter: 'all',
  catalogSearch: '',
  presetSearch: '',
  lastUpdatedTurretIds: [],
  animateNextTab: true
};

// [LÓGICA]: Faixa discreta abaixo do header para atualização de versão ou modo offline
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
  renderStatusBanner(handlers);
  renderBottomNav(navEl, state, handlers);

  if (state.activeTab === 'turrets') {
    renderTurretGrid(mainEl, state, handlers);
  } else if (state.activeTab === 'presets') {
    renderPresetsView(mainEl, state, handlers);
  } else if (state.activeTab === 'catalog') {
    renderCatalogView(mainEl, state, handlers);
  } else if (state.activeTab === 'history') {
    renderHistoryView(mainEl, state, handlers);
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
  state.history = await storageService.getHistory();
  state.preferences = storageService.getPreferences();
  state.logs = logger.getAll();
  await refreshStorageStats();
  applyThemePreferences(state.preferences);
  renderAll();
}

async function bootstrap() {
  logger.attachGlobalHandlers();

  // [LÓGICA]: Respeita atalhos do ícone instalado no celular/tablet (#turrets, #presets, #catalog, #owner)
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
    if (state.activeTab === 'owner') renderOwnerPanel(mainEl, state, handlers);
  });

  await storageService.init();
  storageService.onExternalSync(() => {
    reloadFromStorage().catch(() => {});
  });

  await reloadFromStorage();
  logger.info('Aplicativo Doosan T1–T50 pronto para uso.');
}

bootstrap().catch((err) => {
  logger.error('Erro crítico na inicialização', err?.message || 'Erro desconhecido');
  // [CUIDADO]: Usa textContent para evitar XSS ao renderizar mensagens de erro
  mainEl.textContent = '';
  const box = document.createElement('div');
  box.className = 'empty-state';
  box.textContent = `Erro ao iniciar o aplicativo: ${err?.message || 'Erro desconhecido'}`;
  mainEl.appendChild(box);
});
