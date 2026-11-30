/* OM SPACE App (онлайн-сборка) — работает без сети; сначала сеть, при отсутствии сети — кэш. */
var CACHE = "omspace-web-0.2.3";
var SHELL = ["./", "index.html", "app.css", "hub.css", "web.css", "app.js", "i18n.js", "web.js", "data/boot.json", "brand/logo_white.png", "brand/icon-192.png", "manifest.webmanifest"];
self.addEventListener("install", function (e) { e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(SHELL); }).then(function () { return self.skipWaiting(); })); });
self.addEventListener("activate", function (e) { e.waitUntil(caches.keys().then(function (ks) { return Promise.all(ks.filter(function (k) { return k !== CACHE && k.indexOf("omspace-web-") === 0; }).map(function (k) { return caches.delete(k); })); }).then(function () { return self.clients.claim(); })); });
self.addEventListener("fetch", function (e) {
  var u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.origin !== location.origin) return;
  e.respondWith(fetch(e.request).then(function (r) { var c = r.clone(); caches.open(CACHE).then(function (k) { k.put(e.request, c); }); return r; })
    .catch(function () { return caches.match(e.request).then(function (m) { return m || caches.match(self.registration.scope); }); }));
});
