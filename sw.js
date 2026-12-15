// Lets the public iPhone page open with no internet: it shows the kept copy at once and fetches a newer one for next time.
const C = 'skysketch-1', FILES = ['./', 'icon.png', 'app.webmanifest'], LIB = 'https://cdn.jsdelivr.net/npm/mermaid@';
self.addEventListener('install', e => { e.waitUntil(caches.open(C).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const r = e.request, mine = r.url.startsWith(self.registration.scope), lib = r.url.startsWith(LIB); if (r.method !== 'GET' || !(mine || lib)) return;
  const key = r.mode === 'navigate' ? self.registration.scope : r.url, fresh = (async () => {
    const c = await caches.open(C); if (lib && await c.match(key)) return null;
    const x = await fetch(lib ? r : new Request(key, { cache: 'no-cache' })); if (x.ok || x.type === 'opaque') await c.put(key, x.clone()); return x;
  })();
  e.waitUntil(fresh.catch(() => { }));
  e.respondWith(caches.open(C).then(c => c.match(key)).then(had => had || fresh));
});
