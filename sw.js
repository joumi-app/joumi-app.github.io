// Offline-Betrieb. Bei jeder Änderung an einer Datei dieser Liste die Nummer erhöhen (und js/version.js).
const CACHE = 'joumi-8';
const DATEIEN = ['./', 'index.html', 'manifest.webmanifest', 'css/farben.css', 'css/stil.css', 'schrift/outfit.woff2', 'symbole/icon-180.png', 'symbole/icon-192.png', 'symbole/icon-512.png',
  'js/app.js', 'js/bilder.js', 'js/buecher.js', 'js/countdown.js', 'js/db.js', 'js/dom.js', 'js/farben.js', 'js/figuren.js', 'js/foto.js', 'js/krypto.js', 'js/regalbild.js', 'js/sicherung.js', 'js/sprueche.js', 'js/tage.js', 'js/testbuecher.js', 'js/version.js', 'js/weg.js',
  'js/schirme/eintrag.js', 'js/schirme/keks.js', 'js/schirme/meins.js', 'js/schirme/regal.js', 'js/schirme/rueckblick.js', 'js/schirme/sammlung.js', 'js/schirme/sperre.js'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE)
  .then(c => c.addAll(DATEIEN.map(d => new Request(d, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys()
  .then(n => Promise.all(n.filter(x => x.startsWith('joumi-') && x !== CACHE).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin || u.pathname.endsWith('.ics')) return;
  e.respondWith(caches.open(CACHE).then(c => c.match(e.request, { ignoreSearch: true })).then(r => r ?? fetch(e.request)));
});
