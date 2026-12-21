/* اهدِ قلبي — service worker (يتولّد وقت البناء) */
var VERSION = '26f6567f60';
var CACHE = 'ehdini-' + VERSION;
var PRECACHE = ["./assets/Amiri-Bold-arabic-OBKC6A47.woff2", "./assets/Amiri-Regular-arabic-ETUA542I.woff2", "./assets/ArefRuqaa-Bold-arabic-BR2OBQWI.woff2", "./assets/Cairo-arabic-PWNICP73.woff2", "./assets/Cairo-latin-KQSTBPVI.woff2", "./assets/ReemKufi-Bold-arabic-6Q3QYJ2V.woff2", "./assets/ScheherazadeNew-Regular-EF4ZOJ7L.ttf", "./assets/al-afwa-wal-afiyah-7ZGALSZR.mp3", "./assets/al-falaq-ME26JYBX.mp3", "./assets/al-ikhlas-RXW4DAK6.mp3", "./assets/alhamdulillah-5Z356GNF.mp3", "./assets/allahu-akbar-276LGZCJ.mp3", "./assets/an-nas-6OA2UVIJ.mp3", "./assets/astaghfirullah-3Q5T2PQ3.mp3", "./assets/astaghfirullah-short-A26FHWW6.mp3", "./assets/ayat-al-kursi-THWT2CFM.mp3", "./assets/bika-amsayna-BXAXJBXF.mp3", "./assets/bika-asbahna-Y4CQV3NY.mp3", "./assets/bismillah-alladhi-2OSNFDFR.mp3", "./assets/durood-ibrahim-BTU4BLM4.mp3", "./assets/hasbunallah-VC63TZKL.mp3", "./assets/juwayriyah-6DUGNUD7.mp3", "./assets/kalimatillah-at-tammat-3SQDF23Q.mp3", "./assets/la-hawla-QRBFOI24.mp3", "./assets/la-ilaha-illallah-6S4RUSZW.mp3", "./assets/laylatul-qadr-BWXVQXQC.mp3", "./assets/salam-formula-LLEGBUV3.mp3", "./assets/salawat-7H2YMM22.mp3", "./assets/sayyid-al-istighfar-7OI35ITQ.mp3", "./assets/subhanallah-S2QV77JR.mp3", "./assets/subhanallahi-wa-bihamdihi-SWRNKAUM.mp3", "./assets/subhanallahil-azim-CCYY5BOW.mp3", "./assets/tahlil-RRXPTTAA.mp3", "./assets/talbiyah-QWK7CRDF.mp3", "./icons/apple-touch-icon.png", "./icons/favicon-16.png", "./icons/favicon-32.png", "./icons/favicon.svg", "./icons/icon-192.png", "./icons/icon-512.png", "./icons/icon.svg", "./icons/maskable-192.png", "./icons/maskable-512.png", "./index.html", "./install.html", "./main.css", "./main.js", "./manifest.webmanifest", "./privacy.html", "./sounds/notif-iftar-original.mp3", "./sounds/notif-iftar.mp3", "./sounds/notif-prayer-original.mp3", "./sounds/notif-prayer.mp3", "./sounds/notif-suhoor-original.mp3", "./sounds/notif-suhoor.mp3", "./tajweed.json"];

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
