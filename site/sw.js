const CACHE_NAME = 'nbu-campus-v200';

self.addEventListener('install', (e) => {
  e.waitUntil(self.skipWaiting());
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((ks) => Promise.all(ks.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET' || !req.url.startsWith(self.location.origin)) return;
  const isNav = req.mode === 'navigate' || req.destination === 'document';
  if (isNav) {
    e.respondWith(
      fetch(req)
        .then((res) => {
          if (res.ok) { const c = res.clone(); caches.open(CACHE_NAME).then((ca) => ca.put(req, c)); }
          return res;
        })
        .catch(() => caches.match(req).then((m) => m || new Response('Offline', { status: 503 })))
    );
    return;
  }
  e.respondWith(
    caches.match(req).then((cached) => {
      if (cached) return cached;
      return fetch(req)
        .then((res) => {
          if (res.ok && !req.url.includes('/__')) {
            const c = res.clone();
            caches.open(CACHE_NAME).then((ca) => ca.put(req, c));
          }
          return res;
        })
        .catch(() => new Response('', { status: 503 }));
    })
  );
});
