// Guarda o app no celular para abrir mesmo sem internet.
const CACHE = 'certidao-facil-v3';

const ARQUIVOS = [
  './',
  './index.html',
  './manifest.json',
  './assets/icones/icone.svg',
  './css/base.css',
  './css/layout.css',
  './css/componentes.css',
  './css/telas/inicio.css',
  './css/telas/digitalizar.css',
  './css/telas/certidao.css',
  './css/telas/melhorias.css',
  './js/main.js',
  './js/estado.js',
  './js/navegacao.js',
  './js/eventos.js',
  './js/util/formatar.js',
  './js/util/icones.js',
  './js/certidao/texto.js',
  './js/certidao/fluxo.js',
  './js/telas/index.js',
  './js/telas/componentes.js',
  './js/telas/inicio.js',
  './js/telas/historico.js',
  './js/telas/perfil.js',
  './js/telas/melhorias.js',
  './js/telas/digitalizar.js',
  './js/telas/certidao.js',
  './js/acoes/certidao.js',
  './js/acoes/digitalizacao.js',
  './js/acoes/melhorias.js',
  './js/scanner/digitalizador.js',
  './js/scanner/leitor.js',
  './js/scanner/separar-dados.js',
  './vendor/tesseract/tesseract.min.js'
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ARQUIVOS)));
  self.skipWaiting();
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(chaves => Promise.all(chaves.filter(k => k !== CACHE).map(k => caches.delete(k)))));
  self.clients.claim();
});

// Tenta a internet primeiro; sem sinal, usa a cópia guardada.
// O leitor de texto (arquivos grandes) entra no cache na primeira vez que é usado.
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(
    fetch(e.request)
      .then(r => { const copia = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copia)); return r; })
      .catch(() => caches.match(e.request).then(r => r || caches.match('./index.html')))
  );
});
