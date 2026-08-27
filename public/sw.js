// A very basic Service Worker to satisfy PWA installation requirements
self.addEventListener('install', (e) => {
  self.skipWaiting();
});

self.addEventListener('fetch', (e) => {
  // Let the browser handle standard fetching, we just need a fetch handler for PWA to trigger the install prompt
});
