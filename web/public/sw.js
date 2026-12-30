// Only job: show offline.html when a page can't be loaded. Nothing else is cached or changed.
const CACHE = 'listenr-offline-v1';

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(['/offline.html', '/images/bg13.jpg'])).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const { request } = e;
  // Left to the browser, so the site can tell it's in the phone preview's frame
  if (request.destination === 'iframe') return;
  if (request.mode === 'navigate') e.respondWith(fetch(request).catch(() => caches.match('/offline.html')));
  else if (request.url.endsWith('/images/bg13.jpg')) e.respondWith(fetch(request).catch(() => caches.match(request)));
});
