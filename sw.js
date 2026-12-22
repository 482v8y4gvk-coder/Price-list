/* بيخلي البرنامج يفتح بسرعة وبدون نت. النسخة الجديدة من GitHub بتنزل لوحدها */
const CACHE = 'price-lists-v1';
const SHELL = ['./', './index.html', './cloud.js', './firebase-config.js', './manifest.json', './icon-192.png', './icon-512.png', './apple-touch-icon.png'];

self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== CACHE).map(x => caches.delete(x)))).then(() => self.clients.claim())));

self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET') return;
  const own = u.origin === location.origin, lib = /^(www\.gstatic\.com|fonts\.googleapis\.com|fonts\.gstatic\.com)$/.test(u.hostname);
  if (!own && !lib) return;
  e.respondWith((async () => {
    const c = await caches.open(CACHE), hit = await c.match(e.request, { ignoreSearch: own });
    const net = fetch(e.request, own ? { cache: 'no-cache' } : {}).then(r => { if (r.ok) c.put(e.request, r.clone()); return r; });
    if (lib && hit) { net.catch(() => {}); return hit; }
    if (!hit) return net;
    /* ملفات البرنامج: الجديد أول، وإذا النت بطيء أو مقطوع النسخة المحفوظة */
    return Promise.race([net.catch(() => hit), new Promise(r => setTimeout(() => r(hit), 3000))]);
  })());
});
