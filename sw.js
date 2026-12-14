/* Autônomos: guarda a página no aparelho para abrir sem internet.
   A página e os ícones ficam guardados na instalação. Os sons dos instrumentos
   vêm de bibliotecas abertas na internet: cada um que tocar uma vez também fica
   guardado. Sem internet e sem o som guardado, a página usa o som sintetizado. */
var VERSAO = 'autonomos-2026-12-11zh';
var BASE = ['./', 'index.html', 'manifest.webmanifest', 'icones/icone-192.png', 'icones/icone-512.png', 'icones/icone-maskable-512.png', 'icones/apple-touch-icon.png', 'icones/icone.svg'];

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(VERSAO).then(function (c) { return c.addAll(BASE); }).then(function () { return self.skipWaiting(); }));
});

self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (ks) {
    return Promise.all(ks.filter(function (k) { return k !== VERSAO; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});

self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET') return;
  var url = new URL(req.url);
  /* a contagem anônima de visitas nunca fica guardada: vai direto para a rede */
  if (/(^|\.)goatcounter\.com$/.test(url.hostname)) return;
  /* a página: primeiro a rede (para receber as atualizações), e a cópia guardada se não houver internet */
  if (req.mode === 'navigate' || (url.origin === location.origin && /index\.html$|\/$/.test(url.pathname))) {
    e.respondWith(fetch(req).then(function (r) {
      var copia = r.clone(); caches.open(VERSAO).then(function (c) { c.put('index.html', copia); });
      return r;
    }).catch(function () { return caches.match('index.html'); }));
    return;
  }
  /* o resto (ícones, sons, bibliotecas): o que estiver guardado; senão, busca e guarda */
  e.respondWith(caches.match(req).then(function (achou) {
    return achou || fetch(req).then(function (r) {
      if (r && (r.ok || r.type === 'opaque')) { var copia = r.clone(); caches.open(VERSAO).then(function (c) { c.put(req, copia); }); }
      return r;
    });
  }));
});
