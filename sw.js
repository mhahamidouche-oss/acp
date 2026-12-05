/* Copie locale de l'application ACP pour un fonctionnement sans Internet.
   Après chaque mise à jour de index.html, augmenter le numéro de VERSION (acp-v2, acp-v3…).
   Le préfixe « acp- » évite de toucher aux copies des autres applications du même compte GitHub. */
const VERSION = 'acp-v2';
const FILES = ['./', './index.html', './manifest.webmanifest', './icons/icon-192.png', './icons/icon-512.png', './icons/icon-maskable-512.png', './icons/apple-touch-icon.png'];
const MIENS = new Set(FILES.map(f => new URL(f, self.registration.scope).pathname));
self.addEventListener('install', e => { e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('acp-') && k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const req = e.request; if (req.method !== 'GET') return;
  if (!MIENS.has(new URL(req.url).pathname)) return;
  if (req.mode === 'navigate') {
    e.respondWith(fetch(req).then(r => { const cp = r.clone(); caches.open(VERSION).then(c => c.put('./index.html', cp)); return r; }).catch(() => caches.match('./index.html', { cacheName: VERSION })));
    return;
  }
  e.respondWith(caches.match(req, { cacheName: VERSION }).then(r => r || fetch(req)));
});
