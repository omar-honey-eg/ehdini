/* اهدِ قلبي — service worker (يتولّد وقت البناء) */
var VERSION = '2a8271a52d';
var CACHE = 'ehdini-' + VERSION;
var PRECACHE = ["./assets/Amiri-Bold-arabic-OBKC6A47.woff2", "./assets/Amiri-Regular-arabic-ETUA542I.woff2", "./assets/ArefRuqaa-Bold-arabic-BR2OBQWI.woff2", "./assets/Cairo-arabic-PWNICP73.woff2", "./assets/Cairo-latin-KQSTBPVI.woff2", "./assets/ReemKufi-Bold-arabic-6Q3QYJ2V.woff2", "./assets/ScheherazadeNew-Regular-EF4ZOJ7L.ttf", "./assets/adhan-aishatu-AJZFTBX3.mp3", "./assets/adhan-andrewler-5PZYEHUK.mp3", "./assets/adhan-aqib-GPIKGYTB.mp3", "./assets/adhan-cc0-D3ZDIXVM.mp3", "./assets/adhan-mahfoudou-VCP3HT7O.mp3", "./assets/adhan-sabah-fakhry-HJOGUOZM.mp3", "./icons/apple-touch-icon.png", "./icons/favicon-16.png", "./icons/favicon-32.png", "./icons/favicon.svg", "./icons/icon-192.png", "./icons/icon-512.png", "./icons/icon.svg", "./icons/maskable-192.png", "./icons/maskable-512.png", "./index.html", "./main.css", "./main.js", "./manifest.webmanifest", "./tajweed.json"];

self.addEventListener('install', function (e) {
  e.waitUntil(
    caches.open(CACHE).then(function (c) {
      return Promise.all(PRECACHE.map(function (u) {
        return c.add(new Request(u, { cache: 'reload' }))['catch'](function () { /* ملف واحد فشل ما يوقفش التثبيت */ });
      }));
    }).then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener('activate', function (e) {
  e.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.map(function (k) {
        if (k.indexOf('ehdini-') === 0 && k !== CACHE) return caches.delete(k);
      }));
    }).then(function () { return self.clients.claim(); })
  );
});

function put(key, res) {
  if (!res || !res.ok || res.type !== 'basic') return res;
  var copy = res.clone();
  caches.open(CACHE).then(function (c) { c.put(key, copy); });
  return res;
}

self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET') return;
  var url;
  try { url = new URL(req.url); } catch (err) { return; }
  if (url.origin !== self.location.origin) return;

  if (req.mode === 'navigate') {
    e.respondWith(
      fetch(req).then(function (res) { return put('./index.html', res); })['catch'](function () {
        return caches.match('./index.html').then(function (hit) {
          return hit || caches.match('./') || Response.error();
        });
      })
    );
    return;
  }

  e.respondWith(
    caches.match(req).then(function (hit) {
      if (hit) return hit;
      return fetch(req).then(function (res) { return put(req, res); });
    })
  );
});

/* إشعارات السيرفر (push) — بتوصل والتطبيق مقفول */
self.addEventListener('push', function (e) {
  var d = {};
  try { d = e.data ? e.data.json() : {}; } catch (err) { d = {}; }
  var title = d.title || 'اهدِ قلبي';
  var body = d.body || '';
  e.waitUntil(self.registration.showNotification(title, {
    body: body,
    icon: './icons/icon-192.png',
    badge: './icons/icon-192.png',
    tag: d.tag || 'prayer',
    dir: 'rtl',
    lang: 'ar'
  }));
});

self.addEventListener('notificationclick', function (e) {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: 'window' }).then(function (list) {
    for (var i = 0; i < list.length; i++) { if ('focus' in list[i]) return list[i].focus(); }
    if (self.clients.openWindow) return self.clients.openWindow('./');
  }));
});
