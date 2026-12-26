// ============================================================================
// COMBINADOR DE CONTROLADORES + REGISTRADOR CENTRAL DE AUDITORIA DA LIDERANÇA
// [LÓGICA]: Garante que toda ação crítica (exclusões, alterações do programa,
// torres, presets e acessos) fique registrada na trilha de auditoria.
// ============================================================================

import { storageService } from '../services/storageService.js';
import { operatorService } from '../services/operatorService.js';
import { showToast } from '../utils/helpers.js';
import { createTurretHandlers } from './turretHandlers.js';
import { createOwnerHandlers } from './ownerHandlers.js';

export function createAppHandlers({ state, modalRootEl, renderAll, refreshStorageStats }) {
  function persistPrefs(nextPrefs) {
    try {
      storageService.savePreferences(nextPrefs);
      state.preferences = nextPrefs;
      return true;
    } catch (err) {
      showToast(err.message || 'Erro ao salvar preferências.', 'error');
      return false;
    }
  }

  async function recordAudit(entry) {
    try {
      await storageService.addAuditEntry({
        ...entry,
        actor: entry.actor || operatorService.getActiveActorLabel()
      });
      state.auditLog = await storageService.getAuditLog();
    } catch {
      // Não interrompe operação do operador se o registro de auditoria falhar
    }
  }

  let combined = {};
  const turretHandlers = createTurretHandlers({
    state,
    modalRootEl,
    renderAll,
    persistPrefs,
    recordAudit,
    getAllHandlers: () => combined
  });
  const ownerHandlers = createOwnerHandlers({
    state,
    modalRootEl,
    renderAll,
    refreshStorageStats,
    persistPrefs,
    recordAudit,
    getAllHandlers: () => combined
  });

  combined = { ...turretHandlers, ...ownerHandlers };
  return combined;
}
