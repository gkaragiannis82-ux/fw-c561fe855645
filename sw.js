// Offline cache for the Flight Workbook. Bump V when index.html is rebuilt.
var V = 'flight-workbook-2026-12-29b';
var FILES = ['./', 'index.html', 'manifest.webmanifest', 'icon.png'];
self.addEventListener('install', function (e) { e.waitUntil(caches.open(V).then(function (c) { return c.addAll(FILES.map(function (f) { return new Request(f, { cache: 'reload' }); })); }).then(function () { return self.skipWaiting(); })); });
// When an older version is replaced, reload the open page once so the new text shows straight away.
self.addEventListener('activate', function (e) {
  var replaced = false;
  e.waitUntil(caches.keys().then(function (ks) {
    var old = ks.filter(function (k) { return k !== V; });
    replaced = old.length > 0;
    return Promise.all(old.map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }).then(function () {
    if (!replaced) return;
    self.clients.matchAll({ type: 'window' }).then(function (cs) { cs.forEach(function (c) { if (!c.navigate) return; var u = new URL(c.url); u.search = '?v=' + V.slice(-3); c.navigate(u.href).catch(function () {}); }); });
  }));
});
self.addEventListener('fetch', function (e) {
  if (e.request.method !== 'GET') return;
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(function (r) { return r || fetch(e.request).catch(function () { return caches.match('index.html'); }); }));
});
