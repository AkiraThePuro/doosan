// ============================================================================
// SERVIÇO DE CICLO DE VIDA PWA, SERVICE WORKER E CACHE OFFLINE SEGURO
// [LÓGICA]: Gerencia instalação Android/iOS, atualizações do SW sem interromper
// o operador, status online/offline e limpeza segura por prefixo de cache.
// ============================================================================

import { logger } from './loggerService.js';

// [CUIDADO]: Prefixo exclusivo deste app — protege outros apps no mesmo domínio (GitHub Pages)
const CACHE_PREFIX = 'doosan-t50-cache-';

let deferredPrompt = null;
let swRegistration = null;
let waitingWorker = null;
const listeners = new Set();

function emitChange() {
  const snapshot = pwaService.getState();
  listeners.forEach((fn) => fn(snapshot));
}

function isStandaloneMode() {
  return (
    window.matchMedia?.('(display-mode: standalone)').matches ||
    window.navigator.standalone === true
  );
}

function isIosSafariBrowser() {
  const ua = navigator.userAgent || '';
  const isIos = /iPad|iPhone|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const isSafari = /Safari/i.test(ua) && !/CriOS|FxiOS|EdgiOS|OPiOS/i.test(ua);
  return isIos && isSafari;
}

export const pwaService = {
  init() {
    window.addEventListener('online', emitChange);
    window.addEventListener('offline', emitChange);

    window.addEventListener('beforeinstallprompt', (event) => {
      event.preventDefault();
      deferredPrompt = event;
      emitChange();
    });

    window.addEventListener('appinstalled', () => {
      deferredPrompt = null;
      logger.info('Aplicativo PWA instalado no dispositivo.');
      emitChange();
    });

    // [CUIDADO]: Registra Service Worker apenas no navegador web (não no APK Capacitor nativo)
    const isNativeApp = Boolean(window.Capacitor?.isNativePlatform?.() || window.AndroidBackupBridge);
    if (import.meta.env.PROD && 'serviceWorker' in navigator && !isNativeApp) {
      window.addEventListener('load', () => {
        navigator.serviceWorker
          .register('./sw.js', { updateViaCache: 'none' })
          .then((reg) => {
            swRegistration = reg;
            if (reg.waiting) {
              waitingWorker = reg.waiting;
              emitChange();
            }
            reg.addEventListener('updatefound', () => {
              const installing = reg.installing;
              if (!installing) return;
              installing.addEventListener('statechange', () => {
                if (installing.state === 'installed' && navigator.serviceWorker.controller) {
                  waitingWorker = reg.waiting || installing;
                  logger.info('Nova versão do aplicativo pronta para atualizar.');
                  emitChange();
                }
              });
            });
            emitChange();
          })
          .catch((err) => logger.warn('Service Worker não registrado', err.message));
      });

      navigator.serviceWorker.addEventListener('controllerchange', () => {
        window.location.reload();
      });
    }
  },

  subscribe(fn) {
    listeners.add(fn);
    return () => listeners.delete(fn);
  },

  getState() {
    const standalone = isStandaloneMode();
    const iosSafari = isIosSafariBrowser();
    return {
      isOnline: navigator.onLine,
      isStandalone: standalone,
      isIosSafari: iosSafari,
      canInstallAndroid: Boolean(deferredPrompt),
      canShowInstallButton: !standalone && (Boolean(deferredPrompt) || iosSafari),
      hasUpdateReady: Boolean(waitingWorker),
      swActive: Boolean(swRegistration?.active || navigator.serviceWorker?.controller)
    };
  },

  async promptAndroidInstall() {
    if (!deferredPrompt) return 'unavailable';
    deferredPrompt.prompt();
    const choice = await deferredPrompt.userChoice;
    deferredPrompt = null;
    emitChange();
    return choice?.outcome || 'dismissed';
  },

  applyUpdate() {
    if (waitingWorker) {
      waitingWorker.postMessage({ type: 'SKIP_WAITING' });
    }
  },

  // [CUIDADO]: Bloqueia limpeza offline e remove apenas caches com CACHE_PREFIX deste app
  async clearOfflineCacheSafe() {
    if (!navigator.onLine) {
      throw new Error('Conecte-se à internet antes de limpar o cache offline.');
    }
    if (!('caches' in window)) return 0;

    const keys = await caches.keys();
    const ownKeys = keys.filter((key) => key.startsWith(CACHE_PREFIX));
    await Promise.all(ownKeys.map((key) => caches.delete(key)));

    if (swRegistration) {
      await swRegistration.update().catch(() => {});
    }

    logger.info('Cache offline limpo com segurança.', `${ownKeys.length} cache(s)`);
    return ownKeys.length;
  }
};
