const version = '012611906b1e3ee8d6efe40321fb3c1e8b1d5be093b2cd76c24d5e3f9c16bd58';
const files = ["assets/index-C3NLsYNL.js","assets/index-CqgB0dES.css","assets/roboto-latin-400-normal-068yxgMN.woff","assets/roboto-latin-400-normal-CNwBRw8h.woff2","assets/roboto-latin-500-normal-CC5nhZkh.woff","assets/roboto-latin-500-normal-CkrA1NAy.woff2","assets/trip-sheet-DhF-mjJo.js","icons/icon-180.png","icons/icon-192.png","icons/icon-512.png","index.html","manifest.webmanifest","trip-sheet.jpg"];
const prefix = `ringistics:${self.registration.scope}:`;
const cacheName = prefix + version;
const scope = self.registration.scope;
const url = file => new URL(file, scope).href;
const assetUrls = new Set(files.map(url));

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(cacheName);
    try {
      await cache.addAll(files.map(file => new Request(url(file), { cache: 'reload' })));
    } catch (error) {
      await caches.delete(cacheName);
      throw error;
    }
  })());
});

// Existing clients retain their controller. Closing them allows normal activation.
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(key => key.startsWith(prefix) && key !== cacheName).map(key => caches.delete(key)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET' || !request.url.startsWith(scope)) return;
  if (request.mode === 'navigate') {
    event.respondWith(caches.open(cacheName).then(async cache => (await cache.match(url('index.html'))) ?? fetch(request)));
  } else if (assetUrls.has(request.url)) {
    event.respondWith(caches.open(cacheName).then(async cache => (await cache.match(request)) ?? fetch(request)));
  }
});
