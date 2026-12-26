// Offline helper: always tries the internet first, and shows the last copy only when there is no connection.
// The tools are never kept: a page that asks for a birth date must always come fresh, with its strict headers.
const CACHE = 'pages-v4', KEEP = 60, NEVER = /^\/(mere-liye|tools|search)\//;
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil((async () => { for (const k of await caches.keys()) if (k !== CACHE) await caches.delete(k); await self.registration.navigationPreload?.enable(); await self.clients.claim(); })()));
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url);
  // Asked for early while this helper was waking up: used, but never stored.
  if (e.request.mode === 'navigate' && u.origin === location.origin && NEVER.test(u.pathname)) { e.respondWith((async () => (await e.preloadResponse) || fetch(e.request))()); return; }
  if (e.request.method !== 'GET' || u.origin !== location.origin || NEVER.test(u.pathname)) return;
  e.respondWith((async () => {
    const c = await caches.open(CACHE);
    try {
      // Kept under the plain address, without what was searched for.
      const r = (await e.preloadResponse) || (await fetch(e.request)); // asked for while this helper was still waking up
      if (r.ok && r.type === 'basic') { e.waitUntil((async () => { await c.put(u.pathname === '/sabhi-bharti/' ? u.pathname : e.request, r.clone()); const keys = await c.keys(); for (const k of keys.slice(0, Math.max(0, keys.length - KEEP))) await c.delete(k); })()); }
      return r;
    } catch (err) { const old = await c.match(e.request, { ignoreSearch: u.pathname === '/sabhi-bharti/' }); if (old) return old; throw err; }
  })());
});
