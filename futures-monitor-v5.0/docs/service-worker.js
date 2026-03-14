// 期货监控系统Service Worker
self.addEventListener('install', event => {
  event.waitUntil(
    caches.open('futures-v1').then(cache => {
      return cache.addAll([
        './',
        './index.html',
        './chart_version.html',
        './alert_system.html'
      ]);
    })
  );
});

self.addEventListener('fetch', event => {
  event.respondWith(
    caches.match(event.request).then(response => {
      return response || fetch(event.request);
    })
  );
});