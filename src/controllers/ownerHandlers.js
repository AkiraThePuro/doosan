// ============================================================================
// CONTROLADOR DO PAINEL DO DONO, MODO LIDERANÇA, BACKUP JSON E AUDITORIA
// [LÓGICA]: Gerencia navegação, login/logout de líderes (Douglas e Henrique),
// alterações do programa (todas auditadas) e exportação de relatórios.
// ============================================================================

import { APP_CONTENT } from '../config/content.js';
import { storageService } from '../services/storageService.js';
import { pwaService } from '../services/pwaService.js';
import { leadershipService } from '../services/leadershipService.js';
import { mmSyncService } from '../services/mmSyncService.js';
import { eventsService } from '../services/eventsService.js';
import { operatorService } from '../services/operatorService.js';
import { formatDuration, viradaService } from '../services/viradaService.js';
import { logger } from '../services/loggerService.js';
import { applyThemePreferences } from '../services/themeService.js';
import {
  downloadJsonFile,
  downloadTextFile,
  formatDateTime,
  readJsonFile,
  showToast
} from '../utils/helpers.js';
import { openConfirmModal } from '../components/confirmModal.js';
import { openMessageAlertModal } from '../components/messageAlertModal.js';
import { openLeadershipLoginModal } from '../components/leadershipLoginModal.js';
import { openProfileModal } from '../components/profileModal.js';
import { openViradaModal } from '../components/viradaModal.js';
import { renderOperatorGate } from '../components/operatorGate.js';
import { updateLeadershipAuditList } from '../components/leadershipView.js';
import { resetPresetDraft } from '../components/presetsView.js';

export function createOwnerHandlers({
  state,
  modalRootEl,
  renderAll,
  refreshStorageStats,
  persistPrefs,
  recordAudit,
  getAllHandlers
}) {
  return {
    onChangeTab: async (tabId) => {
      state.activeTab = tabId;
      state.animateNextTab = true;
      if (tabId === 'owner') {
        state.logs = logger.getAll();
        await refreshStorageStats();
      } else if (tabId === 'leadership') {
        state.leader = leadershipService.getSession();
        state.auditLog = await storageService.getAuditLog();
      }
      renderAll();
      window.scrollTo(0, 0);
    },

    onOpenLeaderLogin: () => {
      state.activeTab = 'leadership';
      state.animateNextTab = true;
      renderAll();
      window.scrollTo(0, 0);
    },

    onLeaderLoginByProfile: async (profileId, pin) => {
      const session = leadershipService.loginByProfile(profileId, pin);
      if (!session) {
        await recordAudit({
          category: 'security',
          action: 'Tentativa de PIN falhou no perfil de Liderança',
          target: String(profileId || '(perfil)'),
          details: 'PIN incorreto informado no seletor de perfis.',
          actor: operatorService.getActiveActorLabel()
        });
        return false;
      }

      state.leader = session;
      state.activeTab = 'leadership';
      state.animateNextTab = true;
      state.auditLog = await storageService.getAuditLog();
      await recordAudit({
        category: 'security',
        action: 'Perfil desbloqueado no painel exclusivo',
        target: session.displayName,
        details: `${session.role} (${session.unit})`,
        actor: session.displayName
      });
      renderAll();
      showToast(`Perfil ativo: ${session.displayName}`, 'success');
      return true;
    },

    onConnectMmServer: async (rawUrl) => {
      // [LÓGICA]: Permite pareamento inicial em 1 clique; alterar servidor já pareado exige Liderança/TI
      const alreadyConfigured = Boolean(mmSyncService.getServerUrl());
      if (alreadyConfigured && !leadershipService.hasPermission('manageBackup')) {
        showToast('Requer perfil Liderança ou TI para alterar o servidor M&M já conectado.', 'error');
        return;
      }
      const res = await mmSyncService.testConnection(rawUrl);
      if (!res.ok) {
        showToast(`Não conectou ao M&M: ${res.error}`, 'error', { duration: 5000 });
        return;
      }
      mmSyncService.setServerUrl(res.url);
      await mmSyncService.syncNow();
      state.mmSync = mmSyncService.getStatus();
      state.leader = leadershipService.getSession();
      await recordAudit({
        category: 'program',
        action: 'Conexão 24h com M&M (MetalMaker) ativada',
        target: res.url,
        details: 'Sincronização de Perfis de Sistema, auditoria e CNC ativada.'
      });
      renderAll();
      showToast('Conectado ao MetalMaker (M&M) 24h com sucesso!', 'success');
    },

    onAutoDiscoverMm: async () => {
      const alreadyConfigured = Boolean(mmSyncService.getServerUrl());
      if (alreadyConfigured && !leadershipService.hasPermission('manageBackup')) {
        showToast('Requer perfil Liderança ou TI para alterar o servidor M&M.', 'error');
        return;
      }
      showToast('Procurando servidor MetalMaker (M&M) na rede...', 'info');
      const res = await mmSyncService.autoDiscover();
      state.mmSync = mmSyncService.getStatus();
      state.leader = leadershipService.getSession();
      renderAll();
      if (res.ok) {
        showToast(`Conectado automaticamente ao M&M (${res.url})!`, 'success');
      } else {
        showToast(res.error || 'M&M não encontrado automaticamente. Digite o IP exibido no M&M.', 'error', { duration: 5000 });
      }
    },

    onForceSyncMm: async () => {
      const ok = await mmSyncService.syncNow();
      state.mmSync = mmSyncService.getStatus();
      state.leader = leadershipService.getSession();
      renderAll();
      showToast(ok ? 'Perfis de Sistema sincronizados com o M&M!' : 'M&M sem resposta no momento.', ok ? 'success' : 'error');
    },

    onChangeEventsSubTab: (subTab) => {
      state.eventsSubTab = subTab;
      renderAll();
    },

    onStartExit: async ({ reason, customReason, notes }) => {
      const actor = operatorService.getActiveActorLabel();
      const mat = state.operator?.matricula || '';
      const active = eventsService.startExit({
        reason,
        customReason,
        notes,
        operatorLabel: actor,
        matricula: mat
      });
      state.activeExit = active;
      await recordAudit({
        category: 'security',
        action: `Saída de máquina registrada (${active.reasonLabel})`,
        target: active.reasonLabel,
        details: active.notes || `Operador saiu da máquina (${actor}).`,
        actor
      });
      renderAll();
      mmSyncService.syncNow();
      showToast(`Saída registrada: ${active.reasonLabel}`, 'info');
    },

    onEndExit: async () => {
      const finished = eventsService.endExit();
      if (!finished) return;
      state.activeExit = null;
      state.exitHistory = eventsService.getExitHistory();
      await recordAudit({
        category: 'security',
        action: `Retorno à máquina (${finished.reasonLabel})`,
        target: finished.reasonLabel,
        details: `Ausência encerrada após ${formatDuration(finished.durationMs)}${finished.notes ? ` • ${finished.notes}` : ''}`,
        actor: operatorService.getActiveActorLabel()
      });
      renderAll();
      mmSyncService.syncNow();
      showToast(`Retorno registrado (${formatDuration(finished.durationMs)})!`, 'success');
    },

    onAcknowledgeMessage: async (messageId) => {
      const actor = operatorService.getActiveActorLabel();
      const mat = state.operator?.matricula || '';
      const acked = eventsService.acknowledgeMessage(messageId, { actor, matricula: mat });
      state.leaderMessages = eventsService.getMessages();
      if (acked) {
        await recordAudit({
          category: 'security',
          action: acked.type === 'warning' ? 'Advertência confirmada (Ciente)' : 'Recado confirmado (Ciente)',
          target: acked.title,
          details: `Leitura confirmada por ${actor}.`,
          actor
        });
      }
      renderAll();
      mmSyncService.syncNow();
      showToast('Leitura confirmada e enviada ao M&M!', 'success');
      const nextUnread = eventsService.getUnreadMessages()[0];
      if (nextUnread) {
        setTimeout(() => openMessageAlertModal(modalRootEl, nextUnread, getAllHandlers()), 220);
      }
    },

    onDisconnectMmServer: async () => {
      if (!leadershipService.hasPermission('manageBackup')) {
        showToast('Requer perfil Liderança ou TI para desconectar o M&M.', 'error');
        return;
      }
      mmSyncService.setServerUrl('');
      state.mmSync = mmSyncService.getStatus();
      await recordAudit({
        category: 'program',
        action: 'Conexão com M&M desconectada',
        target: 'Modo Local',
        details: 'Aplicativo operando de forma autônoma offline.'
      });
      renderAll();
      showToast('Desconectado do M&M. Operando localmente.', 'info');
    },

    onOperatorLogin: async ({ matricula, name }) => {
      const cleanMat = String(matricula || '').trim();
      const cleanName = String(name || '').trim();
      if (cleanMat.length < 3 || !cleanName) return false;

      const existing = (state.operators || []).find((o) => o.matricula === cleanMat);
      const profile = existing
        ? { ...existing, name: cleanName || existing.name, updatedAt: new Date().toISOString() }
        : {
            matricula: cleanMat,
            name: cleanName,
            shift: '1º Turno',
            sector: 'Usinagem CNC — Doosan',
            bio: '',
            photoDataUrl: '',
            tags: [],
            updatedAt: new Date().toISOString()
          };

      await storageService.saveOperator(profile);
      state.operators = await storageService.getOperators();
      state.operator = operatorService.setSession(profile);

      await recordAudit({
        category: 'security',
        action: 'Operador iniciou turno no aplicativo',
        target: `Mat. ${profile.matricula}`,
        details: `${profile.name} (${profile.shift})`,
        actor: `${profile.name} (Mat. ${profile.matricula})`
      });
      renderAll();
      mmSyncService.syncNow();
      showToast(`Bem-vindo, ${profile.name}!`, 'success');
      return true;
    },

    onOperatorLogout: async () => {
      const prev = state.operator;
      operatorService.clearSession();
      state.operator = null;
      if (modalRootEl) modalRootEl.innerHTML = '';
      document.body.style.overflow = '';
      if (prev) {
        await recordAudit({
          category: 'security',
          action: 'Operador encerrou turno / trocou matrícula',
          target: `Mat. ${prev.matricula}`,
          details: prev.name || '',
          actor: `${prev.name || 'Operador'} (Mat. ${prev.matricula})`
        });
      }
      renderAll();
      mmSyncService.syncNow();
      renderOperatorGate(state, getAllHandlers());
    },

    onOpenProfile: () => {
      openProfileModal(modalRootEl, state, getAllHandlers());
    },

    onSaveOperatorProfile: async (profile) => {
      try {
        const safePhoto =
          typeof profile.photoDataUrl === 'string' &&
          /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/]+=*$/i.test(profile.photoDataUrl) &&
          profile.photoDataUrl.length < 180000
            ? profile.photoDataUrl
            : '';
        const cleanProfile = { ...profile, photoDataUrl: safePhoto };
        await storageService.saveOperator(cleanProfile);
        state.operators = await storageService.getOperators();
        state.operator = operatorService.setSession(cleanProfile);
        await recordAudit({
          category: 'program',
          action: 'Perfil de operador atualizado',
          target: `Mat. ${profile.matricula}`,
          details: `${profile.name} • ${profile.shift} • ${profile.sector}`
        });
        renderAll();
        showToast('Perfil atualizado com sucesso!', 'success');
        return true;
      } catch (err) {
        logger.error('Erro ao salvar perfil do operador', err.message);
        showToast('Falha ao salvar perfil.', 'error');
        return false;
      }
    },

    // [CUIDADO]: Atribuição e remoção de TAGS requer permissão manageTags!
    onAddOperatorTag: async (matricula, tag) => {
      if (!leadershipService.hasPermission('manageTags')) {
        showToast('Seu perfil não possui permissão para gerenciar tags.', 'error');
        return;
      }
      const cleanTag = String(tag || '').trim().slice(0, 32);
      if (!cleanTag) return;
      const op = (state.operators || []).find((o) => o.matricula === matricula);
      if (!op) return;
      const nextTags = Array.from(new Set([...(op.tags || []), cleanTag])).slice(0, 10);
      await storageService.saveOperator({ ...op, tags: nextTags, updatedAt: new Date().toISOString() });
      state.operators = await storageService.getOperators();
      await recordAudit({
        category: 'security',
        action: 'Tag corporativa adicionada ao operador',
        target: `Mat. ${op.matricula}`,
        details: `${op.name}: + "${cleanTag}"`
      });
      renderAll();
      showToast(`Tag "${cleanTag}" adicionada a ${op.name}!`, 'success');
    },

    onRemoveOperatorTag: async (matricula, tag) => {
      if (!leadershipService.hasPermission('manageTags')) {
        showToast('Seu perfil não possui permissão para remover tags.', 'error');
        return;
      }
      const op = (state.operators || []).find((o) => o.matricula === matricula);
      if (!op) return;
      const nextTags = (op.tags || []).filter((t) => t !== tag);
      await storageService.saveOperator({ ...op, tags: nextTags, updatedAt: new Date().toISOString() });
      state.operators = await storageService.getOperators();
      await recordAudit({
        category: 'security',
        action: 'Tag corporativa removida do operador',
        target: `Mat. ${op.matricula}`,
        details: `${op.name}: removida tag "${tag}"`,
        isDeletion: true
      });
      renderAll();
      showToast(`Tag "${tag}" removida.`, 'info');
    },

    onOpenVirada: () => {
      openViradaModal(modalRootEl, state, getAllHandlers());
    },

    onStartVirada: async ({ matricula, name }) => {
      const cleanMat = String(matricula || '').trim();
      const existing = (state.operators || []).find((o) => o.matricula === cleanMat);
      const subName = String(name || existing?.name || '').trim();
      if (!existing && cleanMat.length >= 3) {
        await storageService.saveOperator({
          matricula: cleanMat,
          name: subName || `Operador ${cleanMat}`,
          shift: 'Virada',
          sector: 'Usinagem CNC — Doosan',
          bio: '',
          photoDataUrl: '',
          tags: [],
          updatedAt: new Date().toISOString()
        });
        state.operators = await storageService.getOperators();
      }

      state.virada = viradaService.start({
        substituteMatricula: cleanMat,
        substituteName: subName,
        principalMatricula: state.operator?.matricula || '',
        principalName: state.operator?.name || ''
      });
      document.documentElement.setAttribute('data-virada', 'active');

      await recordAudit({
        category: 'security',
        action: 'Modo Virada (1h) iniciado',
        target: `Virada Mat. ${cleanMat}`,
        details: `Cobertura por ${subName || `Mat. ${cleanMat}`} no lugar de ${state.operator?.name || 'Principal'} (Mat. ${state.operator?.matricula || '—'})`
      });
      renderAll();
      mmSyncService.syncNow();
      showToast(`Modo Virada ativado! Cronômetro de 1 hora iniciado.`, 'info');
    },

    onStopVirada: async () => {
      const current = viradaService.getState();
      if (!current) return;
      const metrics = viradaService.getTimerMetrics(current);
      const confirmed = await openConfirmModal(modalRootEl, {
        title: 'Encerrar Modo Virada',
        message: `Confirmar retorno do operador principal e encerrar cobertura da Matrícula ${current.substituteMatricula}?`,
        details: [
          `Tempo decorrido: ${metrics?.formattedElapsed || '00:00:00'}`,
          metrics?.exceeded ? `Status: Tempo excedido (+${metrics.formattedRemainingOrOver})` : 'Status: Dentro de 1 hora'
        ],
        confirmLabel: 'Encerrar Virada'
      });
      if (!confirmed) return;

      viradaService.stop();
      state.virada = null;
      document.documentElement.removeAttribute('data-virada');
      await recordAudit({
        category: 'security',
        action: 'Modo Virada encerrado',
        target: `Virada Mat. ${current.substituteMatricula}`,
        details: `Duração total: ${metrics?.formattedElapsed || '00:00:00'}${metrics?.exceeded ? ' (EXCEDEU 1 HORA)' : ''}`
      });
      renderAll();
      mmSyncService.syncNow();
      showToast('Modo Virada encerrado. Interface restaurada!', 'success');
    },

    onLeaderLogin: async (username, password) => {
      const session = leadershipService.login(username, password);
      if (!session) {
        await recordAudit({
          category: 'security',
          action: 'Tentativa de login falhou no Modo Liderança',
          target: String(username || '(vazio)').slice(0, 40),
          details: 'Credenciais incorretas informadas no modal de liderança.',
          actor: operatorService.getActiveActorLabel()
        });
        return false;
      }

      state.leader = session;
      state.activeTab = 'leadership';
      state.animateNextTab = true;
      await recordAudit({
        category: 'security',
        action: 'Acesso ao Modo Liderança iniciado',
        target: session.displayName,
        details: `${session.role} (${session.unit})`,
        actor: session.displayName
      });
      renderAll();
      showToast(`Modo Liderança ativado: ${session.displayName}`, 'success');
      return true;
    },

    onLeaderLogout: async () => {
      const prev = leadershipService.logout();
      state.leader = null;
      resetPresetDraft();
      if (prev) {
        await recordAudit({
          category: 'security',
          action: 'Sessão de perfil encerrada',
          target: prev.displayName,
          details: 'Retornado à tela de seleção de perfis.',
          actor: prev.displayName
        });
      }
      renderAll();
      showToast('Perfil encerrado. Selecione outro perfil se desejar.', 'info');
    },

    onJumpToAlerts: () => {
      state.turretFilter = 'alert';
      state.activeTab = 'turrets';
      state.animateNextTab = true;
      renderAll();
    },

    onFilterAudit: (filterId) => {
      state.auditFilter = filterId;
      renderAll();
    },

    onSearchAudit: (value, container) => {
      state.auditSearch = value;
      updateLeadershipAuditList(container, state);
    },

    onExportAuditJson: async () => {
      if (!leadershipService.hasPermission('viewAudit')) {
        showToast('Seu perfil não possui permissão para exportar auditoria.', 'error');
        return;
      }
      const entries = await storageService.getAuditLog();
      const stamp = new Date().toISOString().slice(0, 10);
      downloadJsonFile(
        {
          company: APP_CONTENT.companyName,
          machine: APP_CONTENT.appName,
          exportedBy: leadershipService.getActorName(),
          exportedAt: new Date().toISOString(),
          totalEvents: entries.length,
          auditLog: entries
        },
        `perto-doosan-auditoria-${stamp}.json`
      );
      showToast('Relatório de Auditoria (.json) exportado!', 'success');
    },

    onExportAuditCsv: async () => {
      if (!leadershipService.hasPermission('viewAudit')) {
        showToast('Seu perfil não possui permissão para exportar auditoria.', 'error');
        return;
      }
      const entries = await storageService.getAuditLog();
      // [CUIDADO]: Protege contra Formula Injection no Excel (inclui espaços/quebras iniciais e |)
      const esc = (v) => {
        const flat = String(v ?? '').replace(/[\r\n]+/g, ' ');
        const safe = /^[\s]*[=+\-@|]/.test(flat) ? `'${flat}` : flat;
        return `"${safe.replace(/"/g, '""')}"`;
      };
      const fmtFull = (iso) => {
        const d = new Date(iso);
        return Number.isNaN(d.getTime())
          ? ''
          : d.toLocaleString('pt-BR', {
              day: '2-digit',
              month: '2-digit',
              year: 'numeric',
              hour: '2-digit',
              minute: '2-digit',
              second: '2-digit'
            });
      };
      const header = ['Data/Hora', 'Categoria', 'Exclusao', 'Alvo', 'Acao', 'Detalhes', 'Responsavel'].join(';');
      const rows = entries.map((e) =>
        [
          esc(fmtFull(e.timestamp)),
          esc(e.category),
          esc(e.isDeletion ? 'SIM' : 'NAO'),
          esc(e.target),
          esc(e.action),
          esc(e.details),
          esc(e.actor)
        ].join(';')
      );
      const csv = `\uFEFF${header}\n${rows.join('\n')}`;
      const stamp = new Date().toISOString().slice(0, 10);
      downloadTextFile(csv, `perto-doosan-auditoria-${stamp}.csv`, 'text/csv;charset=utf-8');
      showToast('Planilha de Auditoria (.csv) exportada!', 'success');
    },

    onToggleTheme: async () => {
      const nextMode = state.preferences.themeMode === 'dark' ? 'light' : 'dark';
      if (!persistPrefs({ ...state.preferences, themeMode: nextMode })) return;
      applyThemePreferences(state.preferences);
      await recordAudit({
        category: 'program',
        action: 'Tema visual alterado',
        target: nextMode === 'dark' ? 'Tema Escuro' : 'Tema Claro',
        details: 'Alteração pelo botão rápido do cabeçalho.'
      });
      renderAll();
    },

    onSetThemeMode: async (mode) => {
      if (!persistPrefs({ ...state.preferences, themeMode: mode })) return;
      applyThemePreferences(state.preferences);
      await recordAudit({
        category: 'program',
        action: 'Tema do programa alterado',
        target: mode === 'dark' ? 'Escuro' : 'Claro',
        details: 'Alteração no painel de Controle.'
      });
      renderAll();
    },

    onSetCustomAccent: async (primary, hover) => {
      const customTheme = hover ? { primary, hover } : { primary };
      if (!persistPrefs({ ...state.preferences, customTheme })) return;
      applyThemePreferences(state.preferences);
      await recordAudit({
        category: 'program',
        action: 'Cor de destaque do programa alterada',
        target: primary,
        details: 'Personalização visual aplicada.'
      });
      renderAll();
      showToast('Cor de destaque atualizada!', 'success');
    },

    onResetTheme: async () => {
      if (!persistPrefs({ ...state.preferences, themeMode: 'dark', customTheme: {} })) return;
      applyThemePreferences(state.preferences);
      await recordAudit({
        category: 'program',
        action: 'Cores do programa resetadas para o padrão',
        target: 'Tema Padrão',
        details: 'Restaurado tema escuro padrão.'
      });
      renderAll();
      showToast('Cores restauradas para o padrão Doosan.', 'success');
    },

    onToggleFeature: async (key, enabled) => {
      const nextFeatures = { ...state.preferences.features, [key]: Boolean(enabled) };
      let nextViewMode = state.preferences.viewMode;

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
      await recordAudit({
        category: 'program',
        action: 'Funcionalidade do programa alterada',
        target: key,
        details: `Recurso definido como: ${enabled ? 'ATIVADO' : 'DESATIVADO'}`
      });
      renderAll();
    },

    onRestoreDefaultTools: async () => {
      try {
        const added = await storageService.restoreDefaultTools();
        state.tools = await storageService.getTools();
        await recordAudit({
          category: 'program',
          action: 'Catálogo padrão restaurado',
          target: 'Catálogo',
          details: `${added} ferramenta(s) padrão re-inserida(s).`
        });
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
        message: 'Deseja apagar o histórico rápido de trocas? (A auditoria da liderança permanece registrada).',
        confirmLabel: 'Apagar Histórico',
        danger: true
      });
      if (!confirmed) return;

      try {
        const countBefore = state.history.length;
        await storageService.clearHistory();
        state.history = [];
        await recordAudit({
          category: 'program',
          action: 'Histórico rápido limpo',
          target: 'Histórico',
          details: `${countBefore} registro(s) removidos da aba Histórico.`,
          isDeletion: true
        });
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
        await recordAudit({
          category: 'program',
          action: 'Backup completo exportado (.json)',
          target: 'Backup',
          details: `${payload.turrets.length} torres • ${payload.presets.length} presets`
        });
        showToast('Backup JSON baixado!', 'success');
      } catch (err) {
        logger.error('Erro ao exportar backup', err.message);
        showToast('Não foi possível exportar o backup.', 'error');
      }
    },

    onImportBackup: async (file) => {
      if (!leadershipService.hasPermission('manageBackup')) {
        showToast('Seu perfil não possui permissão para restaurar backups completos.', 'error');
        return;
      }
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
        state.operators = await storageService.getOperators();
        state.history = await storageService.getHistory();
        state.preferences = storageService.getPreferences();
        state.logs = logger.getAll();
        await recordAudit({
          category: 'program',
          action: 'Backup JSON importado e restaurado',
          target: 'Backup',
          details: `${summary.totalTurrets} torres • ${summary.totalPresets || 0} presets • ${summary.totalTools} ferramentas`
        });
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
        message: 'Isso atualiza os arquivos do aplicativo mantendo todas as suas torres e presets salvos.',
        confirmLabel: 'Limpar Cache'
      });
      if (!confirmed) return;

      try {
        const removed = await pwaService.clearOfflineCacheSafe();
        state.logs = logger.getAll();
        await recordAudit({
          category: 'program',
          action: 'Cache offline do aplicativo limpo',
          target: 'Cache',
          details: `${removed} cache(s) removidos.`
        });
        await refreshStorageStats();
        renderAll();
        showToast(`Cache limpo (${removed} item(ns)). Seus dados seguem intactos!`, 'success');
      } catch (err) {
        showToast(err.message || 'Não foi possível limpar o cache.', 'error');
      }
    },

    onApplyPwaUpdate: () => pwaService.applyUpdate(),

    onExportLogs: () => {
      const stamp = new Date().toISOString().slice(0, 10);
      downloadJsonFile({ exportedAt: new Date().toISOString(), logs: logger.getAll() }, `doosan-logs-${stamp}.json`);
      showToast('Logs exportados em JSON!', 'success');
    },

    onClearLogs: async () => {
      logger.clear();
      state.logs = [];
      await recordAudit({
        category: 'program',
        action: 'Logs técnicos de diagnóstico limpos',
        target: 'Logs',
        details: 'Limpeza feita na aba Controle.',
        isDeletion: true
      });
      renderAll();
      showToast('Logs limpos.', 'info');
    }
  };
}
