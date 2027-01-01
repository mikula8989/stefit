/* stefit service worker for the main address (/stefit/). It replaces the v1 worker: removes the v1 caches, keeps its own (svroot-). */
const CACHE = 'svroot-cache-4.0.0';
const SHELL = ['./', './index.html', './v2/style.css?v=4.0.0', './v2/yoga.js?v=4.0.0', './v2/plan.js?v=4.0.0', './v2/app.js?v=4.0.0', './manifest.json', './v2/icon.svg', './v2/icon-180.png', './v2/icon-512.png', './data.js?v=2'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => Promise.all(SHELL.map(u => c.add(u).catch(() => {})))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k === 'flow-v1' || k.startsWith('stefit-') || (k.startsWith('svroot-') && k !== CACHE)).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('message', e => {
  if (e.data?.type !== 'cache' || !Array.isArray(e.data.urls)) return;
  e.waitUntil(caches.open(CACHE).then(async c => {
    for (const u of e.data.urls) {
      const url = new URL(u, self.registration.scope).href;
      if (!(await c.match(url))) { try { await c.add(url); } catch {} }
    }
  }));
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  const isImage = /\.(webp|png|jpe?g|svg|gif)$/i.test(url.pathname);
  e.respondWith((async () => {
    const c = await caches.open(CACHE);
    if (isImage) {
      const hit = await c.match(req, { ignoreSearch: true });
      if (hit) return hit;
      const r = await fetch(req); if (r.ok) c.put(req, r.clone()); return r;
    }
    try {
      const r = await fetch(req, { cache: 'no-cache' });
      if (r.ok) c.put(req, r.clone());
      return r;
    } catch (err) {
      const hit = await c.match(req, { ignoreSearch: true }) || (req.mode === 'navigate' ? await c.match('./index.html') : null);
      if (hit) return hit;
      throw err;
    }
  })());
});
