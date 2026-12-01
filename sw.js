const CACHE = 'replayvideo-slg-093c23f7da16';
const FILES = ['./', './index.html', './manifest.webmanifest', './icon-180.png', './icon-192.png', './icon-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));

// ใช้ไฟล์ที่เก็บไว้ก่อน แล้วอัปเดตเบื้องหลังเมื่อมีเน็ต
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if(e.request.method !== 'GET' || !url.href.startsWith(self.registration.scope)) return;
  e.respondWith(caches.open(CACHE).then(async cache => {
    const saved = await cache.match(e.request, {ignoreSearch:true});
    const fresh = fetch(e.request).then(async res => {
      if(res.ok) await cache.put(e.request, res.clone());
      return res;
    });
    if(saved){ e.waitUntil(fresh.catch(() => {})); return saved; }
    return fresh;
  }));
});
