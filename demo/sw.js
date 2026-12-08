/* service worker: المنيو بيشتغل من الكاش لو النت ضعيف أو قطع */
var CACHE = "qrmenu-v1";
var CORE = [
  "./",
  "index.html",
  "menu.css",
  "menu.js",
  "data.js",
  "manifest.webmanifest",
  "img/favicon.svg",
  "img/credits.json",
  "fonts/plex-arabic-400.woff2",
  "fonts/plex-arabic-600.woff2",
  "fonts/plex-arabic-700.woff2",
  "fonts/plex-latin-400.woff2",
  "fonts/plex-latin-600.woff2",
  "fonts/plex-latin-700.woff2"
];

self.addEventListener("install", function (e) {
  e.waitUntil(
    caches.open(CACHE).then(function (c) { return c.addAll(CORE); }).then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener("activate", function (e) {
  e.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.map(function (k) { return k === CACHE ? null : caches.delete(k); }));
    }).then(function () { return self.clients.claim(); })
  );
});

self.addEventListener("message", function (e) {
  var d = e.data || {};
  if (d.type === "warm" && Array.isArray(d.urls)) {
    caches.open(CACHE).then(function (c) {
      return Promise.all(d.urls.map(function (u) {
        return c.match(u).then(function (hit) { return hit ? null : c.add(u).catch(function () {}); });
      }));
    });
  }
});

self.addEventListener("fetch", function (e) {
  var req = e.request;
  if (req.method !== "GET") return;
  var url = new URL(req.url);
  if (url.origin !== location.origin) return;

  // صفحات: نجرب النت الأول، ولو فشل نرجع للكاش
  if (req.mode === "navigate") {
    e.respondWith(
      fetch(req).then(function (res) {
        var copy = res.clone();
        caches.open(CACHE).then(function (c) { c.put("index.html", copy); });
        return res;
      }).catch(function () {
        return caches.match("index.html").then(function (r) { return r || caches.match("./"); });
      })
    );
    return;
  }

  // ملفات ثابتة وصور: الكاش الأول
  e.respondWith(
    caches.match(req).then(function (hit) {
      if (hit) return hit;
      return fetch(req).then(function (res) {
        if (res && res.status === 200 && res.type === "basic") {
          var copy = res.clone();
          caches.open(CACHE).then(function (c) { c.put(req, copy); });
        }
        return res;
      }).catch(function () {
        return caches.match("index.html");
      });
    })
  );
});
