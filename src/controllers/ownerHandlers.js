// ============================================================================
// CONTROLADOR DO PAINEL DO DONO, TEMA, BACKUP JSON, PWA E LOGS
// [LÓGICA]: Gerencia navegação, aparência, feature flags, Backup/Restore com
// confirmação prévia, cache offline seguro e instalação Android/iOS.
// ============================================================================

import { APP_CONTENT } from '../config/content.js';
import { storageService } from '../services/storageService.js';
import { pwaService } from '../services/pwaService.js';
import { logger } from '../services/loggerService.js';
import { applyThemePreferences } from '../services/themeService.js';
import { downloadJsonFile, formatDateTime, readJsonFile, showToast } from '../utils/helpers.js';
import { openConfirmModal } from '../components/confirmModal.js';

export function createOwnerHandlers({ state, modalRootEl, renderAll, refreshStorageStats, persistPrefs }) {
  return {
    onChangeTab: async (tabId) => {
      state.activeTab = tabId;
      state.animateNextTab = true;
      if (tabId === 'owner') {
        state.logs = logger.getAll();
        await refreshStorageStats();
      }
      renderAll();
      window.scrollTo(0, 0);
    },

    onToggleTheme: () => {
      const nextMode = state.preferences.themeMode === 'dark' ? 'light' : 'dark';
      if (!persistPrefs({ ...state.preferences, themeMode: nextMode })) return;
      applyThemePreferences(state.preferences);
      renderAll();
    },

    onSetThemeMode: (mode) => {
      if (!persistPrefs({ ...state.preferences, themeMode: mode })) return;
      applyThemePreferences(state.preferences);
      renderAll();
    },

    onSetCustomAccent: (primary, hover) => {
      const customTheme = hover ? { primary, hover } : { primary };
      if (!persistPrefs({ ...state.preferences, customTheme })) return;
      applyThemePreferences(state.preferences);
      renderAll();
      showToast('Cor de destaque atualizada!', 'success');
    },

    onResetTheme: () => {
      if (!persistPrefs({ ...state.preferences, themeMode: 'dark', customTheme: {} })) return;
      applyThemePreferences(state.preferences);
      renderAll();
      showToast('Cores restauradas para o padrão Doosan.', 'success');
    },

    onToggleFeature: (key, enabled) => {
      const nextFeatures = { ...state.preferences.features, [key]: Boolean(enabled) };
      let nextViewMode = state.preferences.viewMode;

      // [LÓGICA]: Evita deixar a interface presa em filtros/modos desativados
      if (key === 'enablePresets' && !enabled && state.activeTab === 'presets') {
        state.activeTab = 'turrets';
      }
      if (key === 'enableHistory' && !enabled && state.activeTab === 'history') {
        state.activeTab = 'turrets';
      }
      if (key === 'enableWearStatus' && !enabled && state.turretFilter === 'alert') {
        state.turretFilter = 'all';
      }
      if (key === 'enableViewModeToggle' && !enabled) {
        nextViewMode = 'grid';
      }

      if (!persistPrefs({ ...state.preferences, viewMode: nextViewMode, features: nextFeatures })) {
        return;
      }
      renderAll();
    },

    onRestoreDefaultTools: async () => {
      try {
        const added = await storageService.restoreDefaultTools();
        state.tools = await storageService.getTools();
        await refreshStorageStats();
        renderAll();
        showToast(
          added > 0
            ? `${added} ferramenta(s) padrão restaurada(s)!`
            : 'Todas as ferramentas padrão já estão no catálogo.',
          'success'
        );
      } catch (err) {
        logger.error('Erro ao restaurar catálogo padrão', err.message);
        showToast('Falha ao restaurar catálogo padrão.', 'error');
      }
    },

    onClearHistory: async () => {
      const confirmed = await openConfirmModal(modalRootEl, {
        title: 'Limpar Histórico',
        message: 'Deseja apagar todo o registro de trocas das torres?',
        confirmLabel: 'Apagar Histórico',
        danger: true
      });
      if (!confirmed) return;

      try {
        await storageService.clearHistory();
        state.history = [];
        renderAll();
        showToast('Histórico limpo.', 'info');
      } catch (err) {
        logger.error('Erro ao limpar histórico', err.message);
        showToast('Falha ao limpar histórico.', 'error');
      }
    },

    onExportBackup: async () => {
      try {
        const payload = await storageService.exportBackup();
        const stamp = new Date().toISOString().slice(0, 10);
        downloadJsonFile(payload, `${APP_CONTENT.backupFilePrefix}-${stamp}.json`);
        showToast('Backup JSON baixado!', 'success');
      } catch (err) {
        logger.error('Erro ao exportar backup', err.message);
        showToast('Não foi possível exportar o backup.', 'error');
      }
    },

    onImportBackup: async (file) => {
      try {
        const rawJson = await readJsonFile(file, APP_CONTENT.maxBackupBytes);
        const { sanitized, summary } = storageService.previewBackup(rawJson);

        const details = [
          `Data do backup: ${summary.exportedAt ? formatDateTime(summary.exportedAt) : 'Não informada'}`,
          `Torres ocupadas: ${summary.occupiedTurrets} de ${summary.totalTurrets}`,
          `Presets de peças: ${summary.totalPresets || 0}`,
          `Ferramentas no catálogo: ${summary.totalTools}`,
          `Registros de histórico: ${summary.totalHistory}`,
          ...summary.warnings
        ];

        const confirmed = await openConfirmModal(modalRootEl, {
          title: 'Confirmar Restauração de Backup',
          message: 'Os dados atuais deste aparelho serão substituídos por este arquivo:',
          details,
          confirmLabel: 'Restaurar Backup',
          danger: true
        });
        if (!confirmed) return;

        await storageService.applyValidatedBackup(sanitized);
        state.turrets = await storageService.getTurrets();
        state.tools = await storageService.getTools();
        state.presets = await storageService.getPresets();
        state.history = await storageService.getHistory();
        state.preferences = storageService.getPreferences();
        state.logs = logger.getAll();
        await refreshStorageStats();
        applyThemePreferences(state.preferences);
        renderAll();
        showToast('Backup restaurado com sucesso!', 'success');
      } catch (err) {
        logger.error('Falha ao importar backup', err.message);
        showToast(err.message || 'Erro ao importar backup.', 'error');
      }
    },

    onClearCache: async () => {
      const confirmed = await openConfirmModal(modalRootEl, {
        title: 'Limpar Cache Offline',
        message: 'Isso atualiza os arquivos do aplicativo mantendo todas as suas torres e ferramentas salvas.',
        confirmLabel: 'Limpar Cache'
      });
      if (!confirmed) return;

      try {
        const removed = await pwaService.clearOfflineCacheSafe();
        state.logs = logger.getAll();
        await refreshStorageStats();
        renderAll();
        showToast(`Cache limpo (${removed} item(ns)). Seus dados seguem intactos!`, 'success');
      } catch (err) {
        showToast(err.message || 'Não foi possível limpar o cache.', 'error');
      }
    },

    onInstallPwa: async () => {
      if (state.pwa?.canInstallAndroid) {
        const outcome = await pwaService.promptAndroidInstall();
        if (outcome === 'accepted') {
          showToast('Aplicativo instalado no dispositivo!', 'success');
        }
        return;
      }

      if (state.pwa?.isIosSafari) {
        await openConfirmModal(modalRootEl, {
          title: 'Instalar no iPhone / iPad',
          message: 'No Safari do iOS, a instalação é feita em 2 passos rápidos:',
          details: [
            '1. Toque no botão Compartilhar (quadrado com seta para cima) na barra inferior do Safari.',
            '2. Role a lista e toque em "Adicionar à Tela de Início".'
          ],
          confirmLabel: 'Entendi',
          infoOnly: true
        });
      }
    },

    onShowInstallHelp: async () => {
      await openConfirmModal(modalRootEl, {
        title: 'Instalar no Celular ou Tablet',
        message: 'Abra o link HTTPS do aplicativo (ex: GitHub Pages ou Cloudflare Pages):',
        details: [
          'Android / Tablet Android (Chrome): toque no menu ⋮ e escolha "Instalar aplicativo" ou "Adicionar à tela inicial".',
          'iPhone / iPad (Safari): toque em Compartilhar (↑) e escolha "Adicionar à Tela de Início".',
          'Depois de instalado, o app abre em tela cheia como aplicativo nativo e funciona 100% sem internet.'
        ],
        confirmLabel: 'Entendi',
        infoOnly: true
      });
    },

    onApplyPwaUpdate: () => pwaService.applyUpdate(),

    onExportLogs: () => {
      const stamp = new Date().toISOString().slice(0, 10);
      downloadJsonFile({ exportedAt: new Date().toISOString(), logs: logger.getAll() }, `doosan-logs-${stamp}.json`);
      showToast('Logs exportados em JSON!', 'success');
    },

    onClearLogs: () => {
      logger.clear();
      state.logs = [];
      renderAll();
      showToast('Logs limpos.', 'info');
    }
  };
}
