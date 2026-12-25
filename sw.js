// Fa funzionare il gioco anche senza rete: prima si prova il sito (cosi' gli aggiornamenti arrivano), poi la copia salvata.
const COPIA = 'wip-adventures-bef0b0898d', FILE = ['./', 'manifest.webmanifest', 'icona-64.png', 'icona-192.png', 'icona-512.png'];
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(COPIA).then(c => c.addAll(FILE.map(f => new Request(f, { cache: 'reload' }))))); });
// sullo stesso indirizzo ci sono altri siti: si buttano solo le copie vecchie di questo gioco
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('wip-adventures-') && n !== COPIA).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.registration.scope)) return;
  const salvata = () => caches.open(COPIA).then(c => c.match(e.request.mode === 'navigate' ? './' : e.request, { ignoreSearch: true }));
  const rete = fetch(e.request.url, { cache: 'no-cache' }).then(r => { if (r.ok) { const r2 = r.clone(); e.waitUntil(caches.open(COPIA).then(c => c.put(e.request.mode === 'navigate' ? './' : e.request, r2))); } return r; });
  // con la rete lentissima non si aspetta all'infinito
  const lenta = new Promise(ok => setTimeout(ok, 5000)).then(salvata).then(r => r || rete);
  e.respondWith(Promise.race([rete, lenta]).catch(() => salvata().then(r => r || Response.error())));
});
