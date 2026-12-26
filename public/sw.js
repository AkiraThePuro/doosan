// ============================================================================
// SERVICE WORKER — CACHE OFFLINE INTELIGENTE (DOOSAN T1–T50)
// [CUIDADO]: Versão e lista de precache abaixo são injetadas automaticamente
// durante `npm run build` pelo micro-plugin em vite.config.js.
// ============================================================================

const CACHE_PREFIX = 'doosan-t50-cache-';
const CACHE_VERSION = '__BUILD_CACHE_VERSION__';
const CACHE_NAME = `${CACHE_PREFIX}${CACHE_VERSION}`;

// [LÓGICA]: Lista de assets pré-cacheados (substituída automaticamente no build)
const PRECACHE_ASSETS = ['__BUILD_PRECACHE_PLACEHOLDER__'];

// [LÓGICA]: Resolve URLs relativas ao escopo real (suporta subpastas no GitHub Pages)
function resolveInScope(relPath) {
  return new URL(relPath, self.registration.scope).href;
}

self.addEventListener('install', (event) => {
  const validAssets = PRECACHE_ASSETS.filter((item) => item !== '__BUILD_PRECACHE_PLACEHOLDER__');
  const urls = (validAssets.length > 0 ? validAssets : ['./', './index.html', './manifest.json'])
    .map(resolveInScope);

  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(urls))
  );
});

// [LÓGICA]: Limpa exclusivamente caches antigos deste app (preserva outros apps no domínio)
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key.startsWith(CACHE_PREFIX) && key !== CACHE_NAME)
            .map((key) => caches.delete(key))
        )
      )
      .then(() => self.clients.claim())
  );
});

// [LÓGICA]: Permite atualização controlada sem recarregar no meio de uma edição
self.addEventListener('message', (event) => {
  if (event.data?.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  // [CUIDADO]: Só intercepta requisições dentro do escopo deste aplicativo
  if (!url.href.startsWith(self.registration.scope)) return;

  const indexUrl = resolveInScope('./index.html');

  // 1) Navegação HTML: Network-First com fallback seguro para index.html em cache
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response && response.ok && response.type === 'basic') {
            const clone = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(indexUrl, clone));
          }
          return response;
        })
        .catch(() => caches.match(indexUrl))
    );
    return;
  }

  // 2) Assets com hash do Vite (/assets/): Cache-First (imutáveis e ultrarrápidos)
  if (url.pathname.includes('/assets/')) {
    event.respondWith(
      caches.match(request).then((cached) => {
        if (cached) return cached;
        return fetch(request).then((response) => {
          if (response && response.ok && response.type === 'basic') {
            const clone = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(request, clone));
          }
          return response;
        });
      })
    );
    return;
  }

  // 3) Demais arquivos locais: Stale-While-Revalidate com fallback seguro
  event.respondWith(
    caches.match(request).then((cached) => {
      const networkPromise = fetch(request)
        .then((response) => {
          if (response && response.ok && response.type === 'basic') {
            const clone = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(request, clone));
          }
          return response;
        })
        .catch(() => cached || new Response('Offline', { status: 503 }));

      return cached || networkPromise;
    })
  );
});
