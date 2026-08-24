const CACHE_NAME = 'my-pwa-cache-v11';
const ASSETS_TO_CACHE = [
    '/',
    '/index.html',
    '/style.css',
    '/app.js',
    '/pwa.js',
    '/offline-image.png',
    '/favicon.ico',
    '/icons/icon-192.png',
    '/icons/icon-360.png',
    '/icons/icon-512.png',
];

self.addEventListener('install', event => {
    // Force the new service worker to take over immediately!
    self.skipWaiting();

    // event.waitUntil keeps the worker in the install phase until the promise resolves
    event.waitUntil(
        caches.open(CACHE_NAME)
            .then(cache => {
                console.log('Opened cache');
                return cache.addAll(ASSETS_TO_CACHE);
            })
    );
});

self.addEventListener('fetch', event => {
    event.respondWith(
        caches.match(event.request).then(cachedResponse => {
            // 1. If we have the file in cache, return it instantly
            if (cachedResponse) {
                return cachedResponse;
            }

            // 2. If not, fetch it from the internet...
            return fetch(event.request).then(networkResponse => {
                // Make sure it's a valid response before caching
                if (networkResponse && networkResponse.status === 200) {
                    const responseToCache = networkResponse.clone();
                    caches.open(CACHE_NAME).then(cache => {
                        // 3. Save this new file to the cache for the next time we are offline!
                        cache.put(event.request, responseToCache);
                    });
                }
                return networkResponse;
            }).catch(error => {
                console.log('Network request failed, and not in cache:', event.request.url);
            });
        })
    );
});

self.addEventListener('activate', event => {
    // Tell the new service worker to instantly control all open windows/tabs
    event.waitUntil(self.clients.claim());

    event.waitUntil(
        caches.keys().then(cacheNames => {
            return Promise.all(
                cacheNames.map(cacheName => {
                    if (cacheName !== CACHE_NAME) {
                        console.log('Deleting old cache:', cacheName);
                        return caches.delete(cacheName);
                    }
                })
            );
        })
    );
});