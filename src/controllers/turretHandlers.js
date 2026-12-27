// ============================================================================
// CONTROLADOR DE AÇÕES DAS TORRES, CATÁLOGO E PRESETS (COM AUDITORIA TOTAL)
// [CUIDADO]: Presets só podem ser criados, editados ou excluídos no Modo Liderança.
// ============================================================================

import { createDefaultTurret, storageService } from '../services/storageService.js';
import { leadershipService } from '../services/leadershipService.js';
import { mmSyncService } from '../services/mmSyncService.js';
import { eventsService } from '../services/eventsService.js';
import { operatorService } from '../services/operatorService.js';
import { createInitialWear, getTurretWear } from '../services/toolWearService.js';
import { logger } from '../services/loggerService.js';
import { normalizeText, showToast } from '../utils/helpers.js';
import { updateTurretResults } from '../components/turretGrid.js';
import { updateCatalogResults } from '../components/catalogView.js';
import { updatePresetResults } from '../components/presetsView.js';
import { openTurretModal } from '../components/turretModal.js';
import { openAddTurretModal } from '../components/addTurretModal.js';
import { openConfirmModal } from '../components/confirmModal.js';
import { openMessageAlertModal } from '../components/messageAlertModal.js';

export function createTurretHandlers({ state, modalRootEl, renderAll, persistPrefs, recordAudit, getAllHandlers }) {
  function getToolNameById(toolId) {
    if (!toolId) return null;
    return state.tools.find((t) => t.id === toolId)?.name || 'Ferramenta removida';
  }

  return {
    onSearchTurrets: (value, container) => {
      state.turretSearch = value;
      updateTurretResults(container, state);
    },

    onFilterTurrets: (filterId) => {
      state.turretFilter = filterId;
      renderAll();
    },

    onToggleViewMode: () => {
      const nextMode = state.preferences.viewMode === 'grid' ? 'list' : 'grid';
      if (!persistPrefs({ ...state.preferences, viewMode: nextMode })) return;
      renderAll();
    },

    onOpenTurret: (turretId) => {
      const turret = state.turrets.find((t) => t.id === turretId);
      if (turret) openTurretModal(modalRootEl, turret, state, getAllHandlers());
    },

    onOpenAddTurret: () => {
      if (!leadershipService.hasPermission('manageTurrets')) {
        showToast('Requer perfil autorizado (Liderança ou Manutenção) para adicionar torres.', 'error');
        return;
      }
      openAddTurretModal(modalRootEl, state, getAllHandlers());
    },

    onCreateTurret: async (turretNumber) => {
      if (!leadershipService.hasPermission('manageTurrets')) {
        showToast('Requer perfil autorizado (Liderança ou Manutenção) para adicionar torres.', 'error');
        return false;
      }
      const id = Number(turretNumber);
      if (!Number.isInteger(id) || id < 1 || id > 999) {
        showToast('Escolha um número inteiro entre 1 e 999.', 'error');
        return false;
      }
      if (state.turrets.some((t) => t.id === id)) {
        showToast(`A torre T${id} já existe.`, 'error');
        return false;
      }

      const nextTurret = createDefaultTurret(id);
      try {
        await storageService.saveTurret(nextTurret);
        state.turrets = await storageService.getTurrets();
        state.lastUpdatedTurretIds = [id];
        if (state.preferences.features.enableHistory) {
          await storageService.addHistory({
            turretCode: nextTurret.code,
            action: 'turret_added',
            previousTool: null,
            newTool: 'Nova posição no magazine'
          });
          state.history = await storageService.getHistory();
        }
        await recordAudit({
          category: 'turret',
          action: 'Nova torre adicionada ao magazine',
          target: nextTurret.code,
          details: `Corretor inicial ${nextTurret.offsetInfo}`
        });
        renderAll();
        showToast(`Torre ${nextTurret.code} adicionada!`, 'success');
        return true;
      } catch (err) {
        logger.error(`Erro ao criar torre T${id}`, err.message);
        showToast('Não foi possível criar a torre.', 'error');
        return false;
      }
    },

    onDeleteTurret: async (turretId) => {
      if (!leadershipService.hasPermission('manageTurrets')) {
        showToast('Requer perfil autorizado (Liderança ou Manutenção) para excluir torres.', 'error');
        return;
      }
      if (state.turrets.length <= 1) {
        showToast('Mantenha pelo menos 1 torre no aplicativo.', 'error');
        return;
      }
      const target = state.turrets.find((t) => t.id === turretId);
      if (!target) return;
      const mountedName = getToolNameById(target.toolId);

      const confirmed = await openConfirmModal(modalRootEl, {
        title: `Excluir Torre ${target.code}`,
        message: mountedName
          ? `A torre ${target.code} está com "${mountedName}" montada. Deseja realmente excluir esta torre do magazine?`
          : `Deseja excluir permanentemente a torre ${target.code} do aplicativo?`,
        confirmLabel: `Excluir ${target.code}`,
        danger: true
      });
      if (!confirmed) return;

      try {
        await storageService.deleteTurret(target.id);
        state.turrets = await storageService.getTurrets();
        if (state.preferences.features.enableHistory) {
          await storageService.addHistory({
            turretCode: target.code,
            action: 'turret_deleted',
            previousTool: mountedName || 'Vazia',
            newTool: 'Torre removida'
          });
          state.history = await storageService.getHistory();
        }
        await recordAudit({
          category: 'turret',
          action: 'Torre excluída do aplicativo',
          target: target.code,
          details: `Ferramenta que estava montada: ${mountedName || 'Torre vazia'}`,
          isDeletion: true
        });
        renderAll();
        showToast(`Torre ${target.code} excluída.`, 'info');
      } catch (err) {
        logger.error(`Erro ao excluir torre ${target.code}`, err.message);
        showToast('Falha ao excluir torre.', 'error');
      }
    },

    onSaveTurret: async (turretId, changes) => {
      const index = state.turrets.findIndex((t) => t.id === turretId);
      if (index < 0) return false;

      const current = state.turrets[index];
      const prevName = getToolNameById(current.toolId);
      const nextTool = changes.toolId ? state.tools.find((t) => t.id === changes.toolId) : null;
      const toolChanged = current.toolId !== changes.toolId;
      const nextWear = !changes.toolId
        ? null
        : toolChanged || !current.wear
          ? createInitialWear(nextTool)
          : current.wear;
      const updated = { ...current, ...changes, wear: nextWear, updatedAt: new Date().toISOString() };
      const newName = getToolNameById(updated.toolId);

      try {
        await storageService.saveTurret(updated);
        state.turrets[index] = updated;
        state.lastUpdatedTurretIds = [updated.id];

        const action = !updated.toolId ? 'cleared' : prevName ? 'updated' : 'mounted';
        if (state.preferences.features.enableHistory) {
          await storageService.addHistory({
            turretCode: updated.code,
            action,
            previousTool: prevName,
            newTool: newName
          });
          state.history = await storageService.getHistory();
        }

        await recordAudit({
          category: 'turret',
          action:
            action === 'cleared'
              ? prevName
                ? 'Torre esvaziada'
                : 'Dados da torre vazia atualizados'
              : action === 'mounted'
                ? 'Ferramenta montada na torre'
                : 'Ferramenta/dados da torre atualizados',
          target: updated.code,
          details: `Antes: ${prevName || 'Vazia'} → Agora: ${newName || 'Vazia'} (${updated.status.toUpperCase()} • ${updated.offsetInfo})`,
          isDeletion: action === 'cleared' && Boolean(prevName)
        });

        renderAll();
        mmSyncService.syncNow();
        showToast(`${updated.code} atualizada com sucesso!`, 'success');
        return true;
      } catch (err) {
        logger.error(`Erro ao salvar ${current.code}`, err.message);
        showToast('Falha ao salvar no dispositivo. Tente novamente.', 'error');
        return false;
      }
    },

    onClearTurretWithUndo: async (turretId) => {
      const index = state.turrets.findIndex((t) => t.id === turretId);
      if (index < 0) return false;

      const snapshot = { ...state.turrets[index] };
      const prevName = getToolNameById(snapshot.toolId);
      const cleared = {
        ...snapshot,
        toolId: null,
        customSpec: '',
        status: 'empty',
        notes: '',
        wear: null,
        updatedAt: new Date().toISOString()
      };

      try {
        await storageService.saveTurret(cleared);
        state.turrets[index] = cleared;

        let historyEntry = null;
        if (state.preferences.features.enableHistory) {
          historyEntry = await storageService.addHistory({
            turretCode: cleared.code,
            action: 'cleared',
            previousTool: prevName,
            newTool: null
          });
          state.history = await storageService.getHistory();
        }

        await recordAudit({
          category: 'turret',
          action: 'Torre esvaziada',
          target: cleared.code,
          details: `Ferramenta removida: ${prevName || 'Já estava vazia'}`,
          isDeletion: Boolean(prevName)
        });

        renderAll();
        showToast(`${cleared.code} esvaziada.`, 'info', {
          actionLabel: snapshot.toolId ? 'Desfazer' : undefined,
          onAction: async () => {
            try {
              await storageService.saveTurret(snapshot);
              if (historyEntry?.id) await storageService.deleteHistoryEntry(historyEntry.id);
              state.turrets[index] = snapshot;
              state.history = await storageService.getHistory();
              await recordAudit({
                category: 'turret',
                action: 'Esvaziamento desfeito (Undo)',
                target: snapshot.code,
                details: `Restaurada ferramenta: ${prevName || 'Vazia'}`
              });
              renderAll();
              showToast(`${snapshot.code} restaurada!`, 'success');
            } catch (err) {
              logger.error('Falha ao desfazer limpeza', err.message);
              showToast('Não foi possível desfazer.', 'error');
            }
          }
        });
        return true;
      } catch (err) {
        logger.error(`Erro ao esvaziar ${snapshot.code}`, err.message);
        showToast('Falha ao esvaziar torre.', 'error');
        return false;
      }
    },

    onSwapTurrets: async (sourceId, targetId) => {
      const srcIdx = state.turrets.findIndex((t) => t.id === sourceId);
      const dstIdx = state.turrets.findIndex((t) => t.id === targetId);
      if (srcIdx < 0 || dstIdx < 0) return false;

      const src = state.turrets[srcIdx];
      const dst = state.turrets[dstIdx];
      const now = new Date().toISOString();

      const newSrc = { ...src, toolId: dst.toolId, customSpec: dst.customSpec, status: dst.status, notes: dst.notes, wear: dst.wear || null, updatedAt: now };
      const newDst = { ...dst, toolId: src.toolId, customSpec: src.customSpec, status: src.status, notes: src.notes, wear: src.wear || null, updatedAt: now };

      try {
        await storageService.saveTurrets([newSrc, newDst]);
        state.turrets[srcIdx] = newSrc;
        state.turrets[dstIdx] = newDst;
        state.lastUpdatedTurretIds = [newSrc.id, newDst.id];

        const srcName = getToolNameById(src.toolId) || 'Vazia';
        const dstName = getToolNameById(dst.toolId) || 'Vazia';
        if (state.preferences.features.enableHistory) {
          await storageService.addHistory({
            turretCode: `${src.code} ↔ ${dst.code}`,
            action: 'swapped',
            previousTool: srcName,
            newTool: dstName
          });
          state.history = await storageService.getHistory();
        }

        await recordAudit({
          category: 'turret',
          action: 'Troca de posição entre torres (Swap)',
          target: `${src.code} ↔ ${dst.code}`,
          details: `${src.code} (${srcName}) trocou com ${dst.code} (${dstName}) — Corretores H/D mantidos fixos.`
        });

        renderAll();
        showToast(`Ferramentas trocadas entre ${src.code} e ${dst.code}!`, 'success');
        return true;
      } catch (err) {
        logger.error('Erro ao trocar torres (Swap)', err.message);
        showToast('Falha ao salvar a troca das torres.', 'error');
        return false;
      }
    },

    // [LÓGICA]: Incrementa contagem realista de desgaste em uma torre e avisa se vencer
    onIncrementTurretWear: async (turretId, delta = 1) => {
      const idx = state.turrets.findIndex((t) => t.id === turretId);
      if (idx < 0) return false;
      const turret = state.turrets[idx];
      const tool = state.tools.find((t) => t.id === turret.toolId);
      if (!tool) return false;

      const cur = getTurretWear(turret, tool);
      const nextUsed = cur.usedCycles + Math.max(1, Math.round(delta));
      const crossedLimit = !cur.isExpired && nextUsed >= cur.maxCycles;
      const updated = {
        ...turret,
        wear: {
          usedCycles: nextUsed,
          maxCycles: cur.maxCycles,
          alertIgnored: crossedLimit ? false : cur.alertIgnored,
          alertIgnoredBy: crossedLimit ? null : cur.alertIgnoredBy,
          alertIgnoredAt: crossedLimit ? null : cur.alertIgnoredAt
        },
        updatedAt: new Date().toISOString()
      };

      try {
        await storageService.saveTurret(updated);
        state.turrets[idx] = updated;
        state.lastUpdatedTurretIds = [updated.id];
        await recordAudit({
          category: 'turret',
          action: crossedLimit ? 'Vida útil da ferramenta atingida (Aviso de Troca)' : 'Ciclos de desgaste registrados',
          target: updated.code,
          details: `${tool.name}: ${nextUsed}/${cur.maxCycles} ciclos (+${delta})`
        });
        renderAll();
        if (crossedLimit || nextUsed >= cur.maxCycles) {
          showToast(`⚠ ${updated.code} atingiu a vida útil (${nextUsed}/${cur.maxCycles})! Trocar ferramenta.`, 'error', { duration: 5500 });
        } else {
          showToast(`${updated.code}: +${delta} ciclo(s) (${nextUsed}/${cur.maxCycles}).`, 'success');
        }
        return true;
      } catch (err) {
        logger.error('Erro ao registrar desgaste', err.message);
        showToast('Falha ao registrar desgaste.', 'error');
        return false;
      }
    },

    // [LÓGICA]: Roda +1 peça de um Preset somando +1 ciclo em todas as torres daquela peça
    onRunPresetCycle: async (presetId) => {
      const preset = state.presets.find((p) => p.id === presetId);
      if (!preset) return;
      const toolsById = new Map(state.tools.map((t) => [t.id, t]));
      const touched = [];
      const newlyExpired = [];

      for (const req of preset.tools || []) {
        const reqNorm = normalizeText(req.name);
        const idx = state.turrets.findIndex((turret) => {
          if (!turret.toolId) return false;
          if (req.toolId && turret.toolId === req.toolId) return true;
          const mt = toolsById.get(turret.toolId);
          return Boolean(mt && reqNorm && normalizeText(mt.name) === reqNorm);
        });
        if (idx < 0 || touched.some((item) => item.id === state.turrets[idx].id)) continue;

        const turret = state.turrets[idx];
        const tool = toolsById.get(turret.toolId);
        const cur = getTurretWear(turret, tool);
        const nextUsed = cur.usedCycles + 1;
        const crossed = !cur.isExpired && nextUsed >= cur.maxCycles;
        const updated = {
          ...turret,
          wear: {
            usedCycles: nextUsed,
            maxCycles: cur.maxCycles,
            alertIgnored: crossed ? false : cur.alertIgnored,
            alertIgnoredBy: crossed ? null : cur.alertIgnoredBy,
            alertIgnoredAt: crossed ? null : cur.alertIgnoredAt
          },
          updatedAt: new Date().toISOString()
        };
        state.turrets[idx] = updated;
        touched.push(updated);
        if (crossed || nextUsed >= cur.maxCycles) newlyExpired.push(updated.code);
      }

      if (touched.length === 0) {
        showToast('Nenhuma ferramenta deste preset está montada nas torres.', 'error');
        return;
      }

      try {
        await storageService.saveTurrets(touched);
        await recordAudit({
          category: 'preset',
          action: 'Peça rodada (+1 ciclo de desgaste)',
          target: preset.partCode || preset.partName,
          details: `Desgaste somado em ${touched.map((t) => t.code).join(', ')}${newlyExpired.length ? ` • ⚠ Vencidas: ${newlyExpired.join(', ')}` : ''}`
        });
        renderAll();
        if (newlyExpired.length > 0) {
          showToast(`⚠ Trocar ferramenta em: ${newlyExpired.join(', ')}!`, 'error', { duration: 6000 });
        } else {
          showToast(`+1 peça "${preset.partName}" registrada (${touched.length} torres).`, 'success');
        }
      } catch (err) {
        logger.error('Erro ao registrar peça do preset', err.message);
        showToast('Falha ao atualizar desgaste do preset.', 'error');
      }
    },

    // [LÓGICA]: Permite ignorar o aviso de troca (registrando quem ignorou na auditoria!)
    onIgnoreWearAlert: async (turretIds) => {
      const actor = operatorService.getActiveActorLabel();
      const now = new Date().toISOString();
      const updatedList = [];

      for (const id of turretIds) {
        const idx = state.turrets.findIndex((t) => t.id === id);
        if (idx < 0) continue;
        const turret = state.turrets[idx];
        const tool = state.tools.find((t) => t.id === turret.toolId);
        if (!tool) continue;
        const cur = getTurretWear(turret, tool);
        const updated = {
          ...turret,
          wear: {
            usedCycles: cur.usedCycles,
            maxCycles: cur.maxCycles,
            alertIgnored: true,
            alertIgnoredBy: actor,
            alertIgnoredAt: now
          },
          updatedAt: now
        };
        state.turrets[idx] = updated;
        updatedList.push(updated);
      }

      if (updatedList.length === 0) return;
      await storageService.saveTurrets(updatedList);
      await recordAudit({
        category: 'turret',
        action: 'Aviso de troca de ferramenta ignorado',
        target: updatedList.map((t) => t.code).join(', '),
        details: `Aviso dispensado temporariamente por ${actor}.`
      });
      renderAll();
      showToast('Aviso de troca ignorado e registrado na auditoria.', 'info');
    },

    // [CUIDADO]: Alterar limite ou zerar contagem de desgaste requer permissão manageWear!
    onLeaderUpdateWear: async (turretId, { usedCycles, maxCycles, reset = false }) => {
      if (!leadershipService.hasPermission('manageWear')) {
        showToast('Somente perfis autorizados (Liderança / Manutenção) podem alterar ou zerar o desgaste.', 'error');
        return false;
      }
      const idx = state.turrets.findIndex((t) => t.id === turretId);
      if (idx < 0) return false;
      const turret = state.turrets[idx];
      const safeMax = Math.max(1, Math.min(99999, Math.round(Number(maxCycles) || 250)));
      const safeUsed = reset ? 0 : Math.max(0, Math.min(99999, Math.round(Number(usedCycles) || 0)));

      const updated = {
        ...turret,
        status: reset ? 'ok' : turret.status,
        wear: {
          usedCycles: safeUsed,
          maxCycles: safeMax,
          alertIgnored: false,
          alertIgnoredBy: null,
          alertIgnoredAt: null
        },
        updatedAt: new Date().toISOString()
      };

      try {
        await storageService.saveTurret(updated);
        state.turrets[idx] = updated;
        state.lastUpdatedTurretIds = [updated.id];
        await recordAudit({
          category: 'turret',
          action: reset ? 'Desgaste zerado pela Liderança (Ferramenta Nova)' : 'Contagem de desgaste ajustada pela Liderança',
          target: updated.code,
          details: `Novo status de vida útil: ${safeUsed}/${safeMax} ciclos.`
        });
        renderAll();
        showToast(reset ? `${updated.code}: desgaste zerado!` : `${updated.code}: desgaste atualizado (${safeUsed}/${safeMax}).`, 'success');
        return true;
      } catch (err) {
        logger.error('Erro ao ajustar desgaste', err.message);
        showToast('Falha ao atualizar desgaste.', 'error');
        return false;
      }
    },

    onSearchPresets: (value, container) => {
      state.presetSearch = value;
      updatePresetResults(container, state);
    },

    // [CUIDADO]: Apenas perfis com managePresets (Liderança) podem criar/editar Presets
    onSavePreset: async (preset) => {
      if (!leadershipService.hasPermission('managePresets')) {
        showToast('Seu perfil não possui permissão para criar ou editar Presets.', 'error');
        return false;
      }
      const isEdit = state.presets.some((p) => p.id === preset.id);
      try {
        await storageService.savePreset(preset);
        state.presets = await storageService.getPresets();
        await recordAudit({
          category: 'preset',
          action: isEdit ? 'Receita (Preset) editada' : 'Nova receita (Preset) criada',
          target: preset.partCode || preset.partName,
          details: `Peça: ${preset.partName} • ${preset.tools.length} ferramenta(s) vinculada(s)`
        });
        renderAll();
        showToast(`Preset "${preset.partName}" salvo!`, 'success');
        return true;
      } catch (err) {
        logger.error('Erro ao salvar preset', err.message);
        showToast('Não foi possível salvar o preset.', 'error');
        return false;
      }
    },

    // [CUIDADO]: Apenas perfis com managePresets (Liderança) podem excluir Presets
    onDeletePreset: async (presetId) => {
      if (!leadershipService.hasPermission('managePresets')) {
        showToast('Seu perfil não possui permissão para excluir Presets.', 'error');
        return;
      }
      const target = state.presets.find((p) => p.id === presetId);
      if (!target) return;
      const confirmed = await openConfirmModal(modalRootEl, {
        title: 'Excluir Preset de Peça',
        message: `Deseja excluir a receita "${target.partName}"? Esta exclusão ficará registrada na auditoria.`,
        confirmLabel: 'Excluir Preset',
        danger: true
      });
      if (!confirmed) return;

      try {
        await storageService.deletePreset(presetId);
        state.presets = await storageService.getPresets();
        await recordAudit({
          category: 'preset',
          action: 'Receita (Preset) excluída',
          target: target.partCode || target.partName,
          details: `Peça removida: ${target.partName} (${target.tools?.length || 0} ferramentas)`,
          isDeletion: true
        });
        renderAll();
        showToast('Preset excluído.', 'info');
      } catch (err) {
        logger.error('Erro ao excluir preset', err.message);
        showToast('Falha ao excluir preset.', 'error');
      }
    },

    onSearchCatalog: (value, container) => {
      state.catalogSearch = value;
      updateCatalogResults(container, state);
    },

    onAddTool: async (tool) => {
      try {
        await storageService.saveTool(tool);
        state.tools = await storageService.getTools();
        await recordAudit({
          category: 'catalog',
          action: 'Nova ferramenta adicionada ao catálogo',
          target: tool.category,
          details: `${tool.name}${tool.defaultSpec ? ` (${tool.defaultSpec})` : ''}`
        });
        renderAll();
        showToast(`"${tool.name}" adicionada ao catálogo!`, 'success');
        return true;
      } catch (err) {
        logger.error('Erro ao adicionar ferramenta', err.message);
        showToast('Não foi possível salvar a ferramenta.', 'error');
        return false;
      }
    },

    onDeleteTool: async (toolId) => {
      const mountedIn = state.turrets.filter((t) => t.toolId === toolId).map((t) => t.code);
      if (mountedIn.length > 0) {
        showToast(`Em uso em ${mountedIn.join(', ')}. Esvazie a torre antes.`, 'error');
        return;
      }

      const tool = state.tools.find((t) => t.id === toolId);
      const confirmed = await openConfirmModal(modalRootEl, {
        title: 'Remover Ferramenta',
        message: `Deseja remover "${tool?.name || 'esta ferramenta'}" do catálogo?`,
        confirmLabel: 'Remover',
        danger: true
      });
      if (!confirmed) return;

      try {
        await storageService.deleteTool(toolId);
        state.tools = await storageService.getTools();
        await recordAudit({
          category: 'catalog',
          action: 'Ferramenta excluída do catálogo',
          target: tool?.category || 'Catálogo',
          details: tool?.name || toolId,
          isDeletion: true
        });
        renderAll();
        showToast('Ferramenta removida do catálogo.', 'info');
      } catch (err) {
        logger.error('Erro ao excluir ferramenta', err.message);
        showToast('Falha ao remover ferramenta.', 'error');
      }
    },

    // [LÓGICA]: Executa sinais reais da máquina (M30) ou Recados/Advertências recebidos do M&M Desktop
    onApplyRemoteCncCommand: async (cmd) => {
      if (!cmd) return;
      if (cmd.type === 'force_logoff') {
        showToast(cmd.reason || 'Sessão desconectada pela Liderança no M&M.');
        await getAllHandlers().onOperatorLogout();
        return;
      }
      if (cmd.type === 'leader_message' && cmd.message) {
        const saved = eventsService.addIncomingMessage(cmd.message);
        if (saved) {
          state.leaderMessages = eventsService.getMessages();
          await recordAudit({
            category: 'security',
            action: saved.type === 'warning' ? 'Advertência recebida do M&M' : 'Recado recebido do M&M',
            target: saved.title,
            details: `${saved.senderName}: ${saved.body.slice(0, 140)}`,
            actor: saved.senderName
          });
          renderAll();
          const gateOpen = document.getElementById('intro-splash') || document.getElementById('operator-gate');
          if (!gateOpen) {
            openMessageAlertModal(modalRootEl, saved, getAllHandlers());
          }
        }
        return;
      }
      if (cmd.type !== 'increment_tool_wear') return;
      const rawCode = String(cmd.turretCode || '').trim().toUpperCase();
      let targetNum = null;
      if (/^T?\d{4}$/.test(rawCode)) {
        targetNum = parseInt(rawCode.replace(/^T/, '').slice(0, 2), 10);
      } else {
        const m = rawCode.match(/^T?0*([1-9]\d{0,2})$/);
        if (m) targetNum = parseInt(m[1], 10);
      }
      const delta = Math.max(1, Math.round(Number(cmd.delta) || 1));
      const idx = state.turrets.findIndex(
        (t) => t.code.toUpperCase() === rawCode || (targetNum !== null && Number(t.id) === targetNum)
      );
      if (idx < 0) return;

      const turret = state.turrets[idx];
      const tool = state.tools.find((t) => t.id === turret.toolId);
      if (!tool) return;

      const cur = getTurretWear(turret, tool);
      const nextUsed = cur.usedCycles + delta;
      const crossed = !cur.isExpired && nextUsed >= cur.maxCycles;
      const updated = {
        ...turret,
        wear: {
          usedCycles: nextUsed,
          maxCycles: cur.maxCycles,
          alertIgnored: crossed ? false : cur.alertIgnored,
          alertIgnoredBy: crossed ? null : cur.alertIgnoredBy,
          alertIgnoredAt: crossed ? null : cur.alertIgnoredAt
        },
        updatedAt: new Date().toISOString()
      };

      await storageService.saveTurret(updated);
      state.turrets[idx] = updated;
      state.lastUpdatedTurretIds = [updated.id];
      await recordAudit({
        category: 'turret',
        action: crossed ? 'Vida útil atingida via sinal CNC (M30)' : 'Desgaste atualizado automaticamente via CNC (M30)',
        target: updated.code,
        details: `${tool.name}: ${nextUsed}/${cur.maxCycles} ciclos (+${delta} via ${cmd.source || 'M&M'})`,
        actor: 'Máquina CNC (M&M 24h)'
      });

      const activeTag = document.activeElement?.tagName;
      const isTyping = activeTag === 'INPUT' || activeTag === 'TEXTAREA' || activeTag === 'SELECT';
      const hasModal = Boolean(modalRootEl?.innerHTML?.trim());
      if (!isTyping && !hasModal) {
        renderAll();
      }
      if (crossed || nextUsed >= cur.maxCycles) {
        showToast(`⚠ CNC sinalizou troca necessária em ${updated.code}!`, 'error', { duration: 6000 });
      }
    }
  };
}
