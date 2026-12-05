// แคชไฟล์ทั้งหมดให้เล่นออฟไลน์ได้หลังติดตั้ง
const CACHE = 'touch-arcade-v15';
const FILES = ['./', 'index.html', 'manifest.webmanifest', 'css/style.css', 'icons/icon-192.png', 'icons/icon-512.png',
  'js/core.js', 'js/art.js', 'js/fx.js', 'js/games-brain.js','js/games-wedding.js','js/qr.js','js/dressup.js','js/lovematch.js', 'js/shell.js', 'js/show.js', 'js/juice.js', 'js/theme.js', 'js/event.js', 'icons/logo.png', 'js/games-quick.js', 'js/games-puzzle.js', 'js/games-versus.js', 'js/spotdiff.js', 'js/boot.js'];
self.addEventListener('install', (e) => { e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)).then(() => self.skipWaiting())); });
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  e.respondWith(caches.match(e.request).then((hit) => hit || fetch(e.request).then((res) => {
    const copy = res.clone();
    caches.open(CACHE).then((c) => c.put(e.request, copy)).catch(() => {});
    return res;
  }).catch(() => caches.match('index.html'))));
});
