// Room 404 offline support. Online, every response passes through untouched, so a
// missing page keeps its true 404 status. Offline, pages come from the cache, and an
// address we have never seen gets the nightmare (404.html) instead of the browser's error.
const CACHE = 'room404-v19'; // bump on every new game build
const PAGES = ['/', '/register/', '/about/', '/404.html'];

// Cache each page plus the scripts, styles, fonts and images it references, so the
// nightmare works offline even if the visitor never opened it before.
async function precache() {
  const c = await caches.open(CACHE);
  await c.addAll(PAGES);
  const assets = new Set(['/img/figure.webp', '/img/corridor.webp', '/img/asleep.webp', '/img/morning.webp', '/img/stairwell.webp', '/img/lobby.webp', '/favicon.svg']);
  for (const page of PAGES) {
    const html = await (await c.match(page)).text();
    for (const m of html.matchAll(/(?:src|href)="(\/(?:assets|fonts)\/[^"]+)"/g)) assets.add(m[1]);
  }
  await c.addAll([...assets]);
}

self.addEventListener('install', (e) => {
  e.waitUntil(precache().then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys()
    .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', (e) => {
  const { request } = e;
  if (request.method !== 'GET' || new URL(request.url).origin !== location.origin) return;

  if (request.mode === 'navigate') {
    e.respondWith(fetch(request).then((res) => {
      if (res.ok) caches.open(CACHE).then((c) => c.put(request, res.clone()));
      return res; // 404s included: the status is never rewritten online
    }).catch(async () => (await caches.match(request)) || caches.match('/404.html')));
    return;
  }

  // Scripts, styles, fonts and images: hashed or stable, so cache-first is safe.
  e.respondWith(caches.match(request).then((hit) => hit || fetch(request).then((res) => {
    if (res.ok) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(request, copy)); }
    return res;
  })));
});
