/* Noor Al-Quran — fast resumable offline cache for all 604 Mushaf pages */
const SHELL_CACHE = 'noor-app-shell-v13';
const MUSHAF_CACHE = 'noor-mushaf-pages-v6'; // Keep v6 to preserve pages already downloaded.
const TOTAL_PAGES = 604;
const CONCURRENCY = 8;
const MAX_RETRIES = 2;

const pageUrl = n =>
  new URL(`mushaf-pages/page-${String(n).padStart(3, '0')}.jpg`, self.registration.scope).href;

const shellPaths = [
  './',
  './index.html',
  './app.js',
  './duas.js',
  './style.css',
  './sw.js',
  './privacy-policy.html',
];

let activeMushafDownload = null;

async function cacheOne(cache, url) {
  try {
    const response = await fetch(url, { cache: 'reload' });
    if (!response || !response.ok) return false;

    await cache.put(url, response.clone());
    return Boolean(await cache.match(url));
  } catch (_) {
    return false;
  }
}

async function cacheAppShell() {
  const cache = await caches.open(SHELL_CACHE);
  const results = await Promise.all(
    shellPaths.map(async path => ({
      path,
      ok: await cacheOne(
        cache,
        new URL(path, self.registration.scope).href
      )
    }))
  );

  // These files are required for the app to start offline. If any of them
  // cannot be cached, fail the install so the previous active SW remains in use.
  // Only files that are actually bundled are required for offline startup.
  // Optional feature files must never prevent the Service Worker from
  // installing, otherwise the whole app falls back to the network offline.
  const requiredPaths = [
    './',
    './index.html',
    './app.js',
    './duas.js',
    './style.css',
    './sw.js'
  ];

  const failedRequired = results
    .filter(result => requiredPaths.includes(result.path) && !result.ok)
    .map(result => result.path);

  if (failedRequired.length) {
    throw new Error(
      `Offline app shell could not be cached: ${failedRequired.join(', ')}`
    );
  }
}

async function notifyClients(message) {
  const clientsList = await self.clients.matchAll({
    type: 'window',
    includeUncontrolled: true
  });
  for (const client of clientsList) {
    client.postMessage(message);
  }
}

async function fetchAndStorePage(cache, page) {
  const url = pageUrl(page);

  // Resume safely: pages already present are never downloaded again.
  if (await cache.match(url)) return true;

  for (let attempt = 0; attempt <= MAX_RETRIES; attempt++) {
    try {
      const response = await fetch(url);
      if (!response || !response.ok) {
        throw new Error(`HTTP ${response ? response.status : 'no response'}`);
      }

      const contentType = response.headers.get('content-type') || '';
      if (contentType && !contentType.toLowerCase().includes('image')) {
        throw new Error('The response is not an image');
      }

      await cache.put(url, response.clone());

      // Verify that Cache Storage actually retained this page.
      if (await cache.match(url)) return true;
      throw new Error('Cache verification failed');
    } catch (error) {
      if (attempt === MAX_RETRIES) break;
      // Short backoff: retry transient network/server errors without stalling the queue.
      await new Promise(resolve => setTimeout(resolve, 250 * (attempt + 1)));
    }
  }

  return false;
}

async function runMushafDownload() {
  const cache = await caches.open(MUSHAF_CACHE);
  let nextPage = 1;
  let cachedCount = 0;
  let processedCount = 0;
  const failedPages = [];

  await notifyClients({
    type: 'MUSHAF_CACHE_PROGRESS',
    cached: 0,
    total: TOTAL_PAGES,
    percent: 0,
    state: 'checking'
  });

  async function worker() {
    while (true) {
      const page = nextPage++;
      if (page > TOTAL_PAGES) return;

      const success = await fetchAndStorePage(cache, page);
      processedCount++;

      if (success) cachedCount++;
      else failedPages.push(page);

      // Send genuine progress as pages are verified in Cache Storage.
      await notifyClients({
        type: 'MUSHAF_CACHE_PROGRESS',
        cached: cachedCount,
        processed: processedCount,
        total: TOTAL_PAGES,
        percent: Math.floor((cachedCount / TOTAL_PAGES) * 100),
        state: 'downloading'
      });
    }
  }

  // Eight simultaneous workers provide a much shorter download time
  // without opening hundreds of connections at once on mobile devices.
  await Promise.all(
    Array.from({ length: CONCURRENCY }, () => worker())
  );

  // Final verification, not just a count of successful fetch responses.
  let verifiedCount = 0;
  for (let page = 1; page <= TOTAL_PAGES; page++) {
    if (await cache.match(pageUrl(page))) verifiedCount++;
  }

  if (verifiedCount === TOTAL_PAGES) {
    await notifyClients({
      type: 'MUSHAF_CACHE_COMPLETE',
      cached: verifiedCount,
      total: TOTAL_PAGES,
      percent: 100
    });
  } else {
    await notifyClients({
      type: 'MUSHAF_CACHE_PARTIAL',
      cached: verifiedCount,
      total: TOTAL_PAGES,
      percent: Math.floor((verifiedCount / TOTAL_PAGES) * 100),
      failedPages
    });
  }

  return verifiedCount === TOTAL_PAGES;
}

function startMushafDownload() {
  if (activeMushafDownload) return activeMushafDownload;

  activeMushafDownload = runMushafDownload()
    .catch(async error => {
      await notifyClients({
        type: 'MUSHAF_CACHE_ERROR',
        message: String(error && error.message ? error.message : error)
      });
      return false;
    })
    .finally(() => {
      activeMushafDownload = null;
    });

  return activeMushafDownload;
}

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    await cacheAppShell();
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    // Keep existing Mushaf page caches: deleting an older cache here can
    // erase pages that the user already downloaded for offline reading.
    // Old app-shell caches are safe to remove only after v11 installed fully.
    const keys = await caches.keys();
    await Promise.all(
      keys
        .filter(key => key.startsWith('noor-app-shell-') && key !== SHELL_CACHE)
        .map(key => caches.delete(key))
    );
    await self.clients.claim();
  })());
});

self.addEventListener('message', event => {
  if (event.data?.type === 'CACHE_ALL_MUSHAF_PAGES') {
    event.waitUntil(startMushafDownload());
  }

  if (event.data?.type === 'CACHE_APP_SHELL') {
    event.waitUntil(cacheAppShell());
  }
});

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  const isMushafPage =
    url.origin === location.origin &&
    /\/mushaf-pages\/page-\d{3}\.jpg$/i.test(url.pathname);

  if (isMushafPage) {
    event.respondWith((async () => {
      const cache = await caches.open(MUSHAF_CACHE);
      const cached = await cache.match(request);
      if (cached) return cached;

      const response = await fetch(request);
      if (response.ok) {
        try { await cache.put(request, response.clone()); } catch (_) {}
      }
      return response;
    })());
    return;
  }

  if (url.origin === location.origin) {
    event.respondWith((async () => {
      const cache = await caches.open(SHELL_CACHE);
      const cached = await cache.match(request);

      if (request.mode === 'navigate') {
        // Always prefer the bundled app entry point for startup. This avoids
        // an online navigation redirect/error page replacing the local app.
        const localIndex = await cache.match(
          new URL('./index.html', self.registration.scope).href
        );
        if (cached) return cached;
        if (localIndex) return localIndex;
        try {
          const response = await fetch(request);
          if (response && response.ok) {
            try { await cache.put(request, response.clone()); } catch (_) {}
          }
          return response;
        } catch (error) {
          throw error;
        }
      }

      if (cached) return cached;
      const response = await fetch(request);
      if (response && response.ok) {
        try { await cache.put(request, response.clone()); } catch (_) {}
      }
      return response;
    })());
  }
});
