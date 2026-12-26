// ============================================================================
// COMBINADOR DE CONTROLADORES DO APLICATIVO
// [LÓGICA]: Une os handlers de Torres/Catálogo e do Painel do Dono/PWA.
// ============================================================================

import { storageService } from '../services/storageService.js';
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

  let combined = {};
  const turretHandlers = createTurretHandlers({
    state,
    modalRootEl,
    renderAll,
    persistPrefs,
    getAllHandlers: () => combined
  });
  const ownerHandlers = createOwnerHandlers({
    state,
    modalRootEl,
    renderAll,
    refreshStorageStats,
    persistPrefs
  });

  combined = { ...turretHandlers, ...ownerHandlers };
  return combined;
}
