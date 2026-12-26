// ============================================================================
// PAINEL DE CONTROLE DO DONO (CONFIGURAÇÕES EM TEMPO REAL)
// [LÓGICA]: Editor de tema/cores, Backup JSON 1-clique com confirmação prévia,
// restaurar catálogo padrão, status PWA/Offline, feature flags e logs.
// ============================================================================

import { APP_CONTENT } from '../config/content.js';
import { FEATURE_METADATA } from '../config/features.js';
import { leadershipService } from '../services/leadershipService.js';
import { escapeHtml, formatBytes, formatDateTime, sanitizeCssColor } from '../utils/helpers.js';
import { iconSvg } from './icons.js';

const ALLOWED_LOG_LEVELS = new Set(['info', 'warn', 'error']);

export function renderOwnerPanel(container, state, handlers) {
  const { themeMode, customTheme, features } = state.preferences;
  const stats = state.storageStats || {
    engine: 'IndexedDB',
    isPersisted: false,
    occupiedTurrets: 0,
    totalTurrets: APP_CONTENT.totalTurrets,
    totalTools: state.tools.length,
    totalHistory: state.history.length,
    usageBytes: 0
  };
  const pwa = state.pwa || { isOnline: true, isStandalone: false, swActive: false };
  const currentPrimary = sanitizeCssColor(
    customTheme.primary,
    themeMode === 'light' ? '#ea580c' : APP_CONTENT.defaultAccentColor
  );
  const logs = state.logs || [];
  const openSource = APP_CONTENT.openSource;
  const hasRepoUrl = typeof openSource.repoUrl === 'string' && /^https:\/\//i.test(openSource.repoUrl);
  const companyLogoSrc = themeMode === 'light' ? './icons/perto-logo.png' : './icons/perto-logo-white.png';
  const mm = state.mmSync || { configured: false, connected: false, serverUrl: '', lastSyncAt: null, lastError: '' };
  const canManageBackup = leadershipService.hasPermission('manageBackup');

  container.innerHTML = `
    <div class="tablet-split tablet-split--dashboard">
    <section class="panel-card panel-card--wide">
      <div class="panel-card__title">
        <span>0. Conexão 24h com MetalMaker (M&amp;M Desktop)</span>
        <span class="mm-sync-pill ${mm.connected ? 'mm-sync-pill--on' : 'mm-sync-pill--off'}">
          ${mm.connected ? '● CONECTADO 24H' : mm.configured ? '● RECONECTANDO...' : '○ OFFLINE (LOCAL)'}
        </span>
      </div>
      <p class="form-hint" style="margin-top:0;">
        Digite o endereço IP exibido no topo do programa <strong>M&amp;M</strong> no computador do Líder (ex: <code>http://192.168.0.107:3840</code>) para sincronizar Perfis de Sistema, auditoria, Tempo Ativo e desgaste CNC ao vivo na rede Wi-Fi da fábrica.
      </p>
      <div class="swap-row" style="margin-bottom:8px;">
        <input
          type="text"
          id="mm-server-url-input"
          placeholder="http://192.168.0.107:3840"
          value="${escapeHtml(mm.serverUrl || '')}"
          autocomplete="off"
        />
        <button type="button" class="btn btn--leader btn--nowrap" data-action="connect-mm">
          Conectar
        </button>
        <button type="button" class="btn btn--secondary btn--nowrap" data-action="discover-mm">
          Detectar
        </button>
        ${
          mm.configured
            ? `<button type="button" class="btn btn--secondary btn--nowrap" data-action="disconnect-mm">Desconectar</button>`
            : ''
        }
      </div>
      <div class="form-hint" style="margin:0;">
        ${
          mm.connected
            ? `Última sincronização: <strong>${escapeHtml(formatDateTime(mm.lastSyncAt))}</strong> • Perfis v${Number(mm.profilesVersion || 1)} sincronizados.`
            : mm.lastError
              ? `Status: ${escapeHtml(mm.lastError)} (o app segue operando normalmente offline).`
              : 'Sem servidor configurado — operando 100% autônomo no dispositivo.'
        }
      </div>
    </section>

    <section class="panel-card">
      <h2 class="panel-card__title">1. Aparência e Cores</h2>
      <div class="form-row form-row--spaced">
        <button
          type="button"
          class="btn ${themeMode === 'dark' ? 'btn--primary' : 'btn--secondary'}"
          data-theme-mode="dark"
        >${iconSvg('moon')} Escuro</button>
        <button
          type="button"
          class="btn ${themeMode === 'light' ? 'btn--primary' : 'btn--secondary'}"
          data-theme-mode="light"
        >${iconSvg('sun')} Claro</button>
      </div>

      <div class="form-label form-label--spaced">Cor de Destaque Rápida</div>
      <div class="preset-row">
        ${APP_CONTENT.accentPresets
          .map((preset) => {
            const safePrimary = sanitizeCssColor(preset.primary, APP_CONTENT.defaultAccentColor);
            const safeHover = sanitizeCssColor(preset.hover, safePrimary);
            return `
              <button
                type="button"
                class="preset-swatch"
                style="background:${escapeHtml(safePrimary)}"
                data-accent-primary="${escapeHtml(safePrimary)}"
                data-accent-hover="${escapeHtml(safeHover)}"
                title="${escapeHtml(preset.name)}"
                aria-label="${escapeHtml(preset.name)}"
              ></button>`;
          })
          .join('')}
        <label class="preset-swatch preset-swatch--picker" title="Escolher cor livre">
          <input
            type="color"
            id="custom-primary-picker"
            class="preset-swatch__input"
            value="${escapeHtml(currentPrimary)}"
            aria-label="Escolher cor de destaque personalizada"
          />
        </label>
      </div>

      <button type="button" class="btn btn--secondary btn--block" data-action="reset-theme">
        ${escapeHtml(APP_CONTENT.labels.resetThemeBtn)}
      </button>
    </section>

    <section class="panel-card">
      <h2 class="panel-card__title">2. Dados, Backup 1-Clique e PWA</h2>
      <div class="stat-grid">
        <div class="stat-box">
          <div class="stat-box__label">Motor Local</div>
          <div class="stat-box__value stat-box__value--sm">${escapeHtml(stats.engine)}</div>
        </div>
        <div class="stat-box">
          <div class="stat-box__label">Uso / Proteção</div>
          <div class="stat-box__value stat-box__value--sm">${escapeHtml(formatBytes(stats.usageBytes))} • ${stats.isPersisted ? 'Persistente' : 'Padrão'}</div>
        </div>
        <div class="stat-box">
          <div class="stat-box__label">Torres / Presets</div>
          <div class="stat-box__value">${stats.occupiedTurrets}/${stats.totalTurrets} • ${stats.totalPresets ?? (state.presets?.length || 0)}p</div>
        </div>
        <div class="stat-box">
          <div class="stat-box__label">PWA / Offline</div>
          <div class="stat-box__value stat-box__value--sm">${pwa.isOnline ? 'Online' : 'Offline'} • ${pwa.isStandalone ? 'Instalado' : pwa.swActive ? 'Cache Ativo' : 'Navegador'}</div>
        </div>
      </div>

      <div class="list-stack">
        <button type="button" class="btn btn--primary btn--block" data-action="export-backup">
          ${iconSvg('download')}
          <span>${escapeHtml(APP_CONTENT.labels.exportBackupBtn)}</span>
        </button>

        ${
          canManageBackup
            ? `<label class="btn btn--secondary btn--block">
                ${iconSvg('upload')}
                <span>${escapeHtml(APP_CONTENT.labels.importBackupBtn)}</span>
                <input type="file" id="import-backup-input" accept="application/json,.json" class="sr-only" />
              </label>`
            : `<button type="button" class="btn btn--secondary btn--block" disabled title="Requer permissão de Backups (Liderança / TI)">
                ${iconSvg('lock')}
                <span>Importar Backup (Liderança / TI)</span>
              </button>`
        }

        <button type="button" class="btn btn--secondary btn--block" data-action="restore-default-tools">
          ${iconSvg('wrench')}
          <span>${escapeHtml(APP_CONTENT.labels.restoreDefaultToolsBtn)}</span>
        </button>

        <button
          type="button"
          class="btn btn--secondary btn--block"
          data-action="clear-cache"
          ${pwa.isOnline ? '' : 'disabled'}
        >
          ${escapeHtml(APP_CONTENT.labels.clearCacheBtn)}${pwa.isOnline ? '' : ' (Requer Internet)'}
        </button>
      </div>
    </section>

    <section class="panel-card">
      <h2 class="panel-card__title">3. Funcionalidades (Liga / Desliga)</h2>
      <div class="list-stack">
        ${FEATURE_METADATA.map(
          (feat) => `
          <div class="list-item">
            <div class="list-item__info">
              <div class="list-item__title">${escapeHtml(feat.title)}</div>
              <div class="list-item__sub">${escapeHtml(feat.description)}</div>
            </div>
            <label class="switch-wrap" aria-label="${escapeHtml(feat.title)}">
              <span class="switch">
                <input
                  type="checkbox"
                  data-feature-key="${escapeHtml(feat.key)}"
                  ${features[feat.key] ? 'checked' : ''}
                />
                <span class="switch__slider"></span>
              </span>
            </label>
          </div>`
        ).join('')}
      </div>
    </section>

    ${
      features.enableDiagnosticsLogs
        ? `<section class="panel-card">
            <div class="panel-card__title">
              <span>4. Logs e Diagnóstico (${logs.length})</span>
              <div class="log-actions">
                <button type="button" class="btn btn--secondary btn--sm" data-action="export-logs">
                  ${escapeHtml(APP_CONTENT.labels.exportLogsBtn)}
                </button>
                <button type="button" class="btn btn--secondary btn--sm" data-action="clear-logs">Limpar</button>
              </div>
            </div>
            <div class="log-box">
              ${
                logs.length === 0
                  ? '<div>Sem eventos registrados.</div>'
                  : logs
                      .map((entry) => {
                        const safeLevel = ALLOWED_LOG_LEVELS.has(entry.level) ? entry.level : 'info';
                        return `
                          <div class="log-line log-line--${safeLevel}">
                            [${escapeHtml(formatDateTime(entry.timestamp))}] <strong>${safeLevel.toUpperCase()}</strong>: ${escapeHtml(entry.message)}
                            ${entry.details ? ` — ${escapeHtml(entry.details)}` : ''}
                          </div>`;
                      })
                      .join('')
              }
            </div>
          </section>`
        : ''
    }

    <section class="panel-card panel-card--wide">
      <h2 class="panel-card__title">5. ${escapeHtml(APP_CONTENT.companyName)} • Código Aberto e Segurança</h2>
      <div class="company-banner">
        <div class="company-banner__brand">
          <img
            src="./icons/perto-icon.png"
            alt="Perto"
            class="company-banner__icon"
          />
          <img
            src="${companyLogoSrc}"
            alt="${escapeHtml(APP_CONTENT.companyName)} — ${escapeHtml(APP_CONTENT.companyTagline)}"
            class="company-banner__logo"
          />
        </div>
        <span class="company-banner__meta">Uso Corporativo Interno • Centro de Usinagem Doosan</span>
      </div>
      <div class="security-badge-row">
        <span class="badge badge--ok">${escapeHtml(openSource.license)}</span>
        <span class="badge badge--ok">Zero Dependências</span>
        <span class="badge badge--ok">100% Offline</span>
        <span class="badge badge--ok">Celular &amp; Tablet</span>
      </div>
      <ul class="security-list">
        ${openSource.securityFacts.map((fact) => `<li>${escapeHtml(fact)}</li>`).join('')}
      </ul>
      <div class="list-stack">
        ${
          hasRepoUrl
            ? `<a class="btn btn--secondary btn--block" href="${escapeHtml(openSource.repoUrl)}" target="_blank" rel="noopener noreferrer">
                Ver Código-Fonte Público (Auditoria Open Source)
              </a>`
            : `<p class="form-hint">Para exibir o botão direto do GitHub aqui, cole o link do repositório em <strong>src/config/content.js</strong> (campo <code>openSource.repoUrl</code>).</p>`
        }
      </div>
    </section>
    </div>
  `;

  container.querySelector('[data-action="connect-mm"]')?.addEventListener('click', () => {
    const val = container.querySelector('#mm-server-url-input')?.value || '';
    handlers.onConnectMmServer(val);
  });

  container.querySelector('[data-action="discover-mm"]')?.addEventListener('click', () => {
    handlers.onAutoDiscoverMm();
  });

  container.querySelector('[data-action="disconnect-mm"]')?.addEventListener('click', () => {
    handlers.onDisconnectMmServer();
  });

  container.querySelectorAll('[data-theme-mode]').forEach((btn) => {
    btn.addEventListener('click', () => handlers.onSetThemeMode(btn.dataset.themeMode));
  });

  container.querySelectorAll('[data-accent-primary]').forEach((btn) => {
    btn.addEventListener('click', () => {
      handlers.onSetCustomAccent(btn.dataset.accentPrimary, btn.dataset.accentHover);
    });
  });

  container.querySelector('#custom-primary-picker')?.addEventListener('change', (e) => {
    handlers.onSetCustomAccent(e.target.value, '');
  });

  container.querySelector('[data-action="reset-theme"]')?.addEventListener('click', () => {
    handlers.onResetTheme();
  });

  container.querySelector('[data-action="export-backup"]')?.addEventListener('click', () => {
    handlers.onExportBackup();
  });

  container.querySelector('#import-backup-input')?.addEventListener('change', async (e) => {
    const file = e.target.files?.[0];
    if (file) {
      await handlers.onImportBackup(file);
      e.target.value = '';
    }
  });

  container.querySelector('[data-action="restore-default-tools"]')?.addEventListener('click', () => {
    handlers.onRestoreDefaultTools();
  });

  container.querySelector('[data-action="clear-cache"]')?.addEventListener('click', () => {
    handlers.onClearCache();
  });

  container.querySelectorAll('[data-feature-key]').forEach((input) => {
    input.addEventListener('change', () => {
      handlers.onToggleFeature(input.dataset.featureKey, input.checked);
    });
  });

  container.querySelector('[data-action="export-logs"]')?.addEventListener('click', () => {
    handlers.onExportLogs();
  });

  container.querySelector('[data-action="clear-logs"]')?.addEventListener('click', () => {
    handlers.onClearLogs();
  });
}
