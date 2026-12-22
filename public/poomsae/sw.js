// Интернетсіз де ашылуы үшін. Алдымен желі, болмаса сақталған нұсқа. Видео сақталмайды.
const C = 'hwarang-poomsae-1', F = ['./', 'style.css', 'app.js', 'data.js', 'figure.js', 'videos.json', 'lib/three.module.min.js', 'img/tiger.webp', 'img/icon-192.png', ...['slab', 'golos'].flatMap(f => ['cyrillic-ext', 'cyrillic', 'latin'].map(s => `fonts/${f}-${s}.woff2`))];
addEventListener('install', e => { skipWaiting(); e.waitUntil(caches.open(C).then(c => c.addAll(F))); });
addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('hwarang-poomsae-') && x !== C).map(x => caches.delete(x)))).then(() => clients.claim())));
addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin || /\/videos\//.test(u.pathname)) return;
  e.respondWith(fetch(e.request).then(r => { if (r.ok) { const k = r.clone(); caches.open(C).then(c => c.put(e.request, k)); } return r; }).catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || Response.error())));
});
