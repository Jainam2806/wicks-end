// Saves the whole game on the first visit, so it runs with no connection. Change V when any file changes.
const V = 'wicks-end-1';
const FILES = ['index.html', 'style.css', 'app.js', 'engine.js', 'themes.js', 'art.js', 'table.js', 'sound.js', 'dares.js', 'three.module.min.js', 'three.core.min.js', 'manifest.json', 'icon-180.png', 'icon-192.png', 'icon-512.png',
  ...['outfit-latin-400', 'outfit-latin-600', 'outfit-latin-700', 'young-serif-latin-400', 'almendra-latin-700', 'bungee-latin-400', 'vt323-latin-400', 'cormorant-garamond-latin-700', 'limelight-latin-400', 'josefin-sans-latin-600', 'pacifico-latin-400'].map(f => `fonts/${f}-normal.woff2`)];
self.addEventListener('install', e => e.waitUntil(caches.open(V).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('wicks-end-') && x !== V).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => { if (e.request.method === 'GET' && new URL(e.request.url).origin === location.origin) e.respondWith(caches.match(e.request.mode === 'navigate' ? 'index.html' : e.request, { ignoreSearch: true }).then(r => r || fetch(e.request))); });
