// ============================================================================
// CONTROLADOR DE AÇÕES DAS TORRES (T1–T50) E CATÁLOGO
// [CUIDADO]: Todas as escritas persistem no IndexedDB ANTES de atualizar a UI.
// ============================================================================

import { createDefaultTurret, storageService } from '../services/storageService.js';
import { logger } from '../services/loggerService.js';
import { showToast } from '../utils/helpers.js';
import { updateTurretResults } from '../components/turretGrid.js';
import { updateCatalogResults } from '../components/catalogView.js';
import { updatePresetResults } from '../components/presetsView.js';
import { openTurretModal } from '../components/turretModal.js';
import { openAddTurretModal } from '../components/addTurretModal.js';
import { openConfirmModal } from '../components/confirmModal.js';

export function createTurretHandlers({ state, modalRootEl, renderAll, persistPrefs, getAllHandlers }) {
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
      openAddTurretModal(modalRootEl, state, getAllHandlers());
    },

    onCreateTurret: async (turretNumber) => {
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
        renderAll();
        showToast(`Torre ${target.code} excluída.`, 'info');
      } catch (err) {
        logger.error(`Erro ao excluir torre ${target.code}`, err.message);
        showToast('Falha ao excluir torre.', 'error');
      }
    },

    onSearchPresets: (value, container) => {
      state.presetSearch = value;
      updatePresetResults(container, state);
    },

    onSavePreset: async (preset) => {
      try {
        await storageService.savePreset(preset);
        state.presets = await storageService.getPresets();
        renderAll();
        showToast(`Preset "${preset.partName}" salvo!`, 'success');
        return true;
      } catch (err) {
        logger.error('Erro ao salvar preset', err.message);
        showToast('Não foi possível salvar o preset.', 'error');
        return false;
      }
    },

    onDeletePreset: async (presetId) => {
      const target = state.presets.find((p) => p.id === presetId);
      if (!target) return;
      const confirmed = await openConfirmModal(modalRootEl, {
        title: 'Excluir Preset de Peça',
        message: `Deseja excluir o preset "${target.partName}"?`,
        confirmLabel: 'Excluir',
        danger: true
      });
      if (!confirmed) return;

      try {
        await storageService.deletePreset(presetId);
        state.presets = await storageService.getPresets();
        renderAll();
        showToast('Preset excluído.', 'info');
      } catch (err) {
        logger.error('Erro ao excluir preset', err.message);
        showToast('Falha ao excluir preset.', 'error');
      }
    },

    onSaveTurret: async (turretId, changes) => {
      const index = state.turrets.findIndex((t) => t.id === turretId);
      if (index < 0) return false;

      const current = state.turrets[index];
      const prevName = getToolNameById(current.toolId);
      const updated = { ...current, ...changes, updatedAt: new Date().toISOString() };
      const newName = getToolNameById(updated.toolId);

      try {
        await storageService.saveTurret(updated);
        state.turrets[index] = updated;
        state.lastUpdatedTurretIds = [updated.id];

        if (state.preferences.features.enableHistory) {
          const action = !updated.toolId ? 'cleared' : prevName ? 'updated' : 'mounted';
          await storageService.addHistory({
            turretCode: updated.code,
            action,
            previousTool: prevName,
            newTool: newName
          });
          state.history = await storageService.getHistory();
        }

        renderAll();
        showToast(`${updated.code} atualizada com sucesso!`, 'success');
        return true;
      } catch (err) {
        logger.error(`Erro ao salvar ${current.code}`, err.message);
        showToast('Falha ao salvar no dispositivo. Tente novamente.', 'error');
        return false;
      }
    },

    // [LÓGICA]: Esvazia torre rapidamente com opção de Desfazer por 5 segundos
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

        renderAll();
        showToast(`${cleared.code} esvaziada.`, 'info', {
          actionLabel: snapshot.toolId ? 'Desfazer' : undefined,
          onAction: async () => {
            try {
              await storageService.saveTurret(snapshot);
              if (historyEntry?.id) await storageService.deleteHistoryEntry(historyEntry.id);
              state.turrets[index] = snapshot;
              state.history = await storageService.getHistory();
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

      // [LÓGICA]: Troca ferramenta mantendo offsetInfo (H/D) fixo na torre física CNC
      const newSrc = { ...src, toolId: dst.toolId, customSpec: dst.customSpec, status: dst.status, notes: dst.notes, updatedAt: now };
      const newDst = { ...dst, toolId: src.toolId, customSpec: src.customSpec, status: src.status, notes: src.notes, updatedAt: now };

      try {
        await storageService.saveTurrets([newSrc, newDst]);
        state.turrets[srcIdx] = newSrc;
        state.turrets[dstIdx] = newDst;
        state.lastUpdatedTurretIds = [newSrc.id, newDst.id];

        if (state.preferences.features.enableHistory) {
          await storageService.addHistory({
            turretCode: `${src.code} ↔ ${dst.code}`,
            action: 'swapped',
            previousTool: getToolNameById(src.toolId) || 'Vazia',
            newTool: getToolNameById(dst.toolId) || 'Vazia'
          });
          state.history = await storageService.getHistory();
        }

        renderAll();
        showToast(`Ferramentas trocadas entre ${src.code} e ${dst.code}!`, 'success');
        return true;
      } catch (err) {
        logger.error('Erro ao trocar torres (Swap)', err.message);
        showToast('Falha ao salvar a troca das torres.', 'error');
        return false;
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
        renderAll();
        showToast('Ferramenta removida do catálogo.', 'info');
      } catch (err) {
        logger.error('Erro ao excluir ferramenta', err.message);
        showToast('Falha ao remover ferramenta.', 'error');
      }
    }
  };
}
