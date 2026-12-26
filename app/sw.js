// LS Handheld (iPhone): deja la app guardada en el teléfono para que abra aunque haya poca señal.
// Los datos no pasan por acá: van siempre directo a la web.
const PRE = 'ls-handheld-', CACHE = PRE + 'v1';
const FIJOS = ['lector-2.2.4.js', 'lector-2.2.4.wasm', 'icono-180.png', 'icono-512.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(['./'].concat(FIJOS))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith(PRE) && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  const guardar = r => { if (r.ok) { const c = r.clone(); caches.open(CACHE).then(k => k.put(e.request, c)).catch(() => {}); } return r; };
  if (FIJOS.some(f => u.pathname.endsWith('/' + f))) {   // no cambian nunca: primero lo guardado
    e.respondWith(caches.match(e.request).then(r => r || fetch(e.request).then(guardar))); return;
  }
  // la página: primero la red (así toma sola las actualizaciones); si en 4 s no responde, lo guardado
  e.respondWith(new Promise((bien, mal) => {
    const local = () => caches.match(e.request, { ignoreSearch: true }).then(r => r || caches.match('./'));
    const t = setTimeout(() => local().then(r => { if (r) bien(r); }), 4000);
    fetch(e.request).then(r => { clearTimeout(t); bien(guardar(r)); }).catch(x => { clearTimeout(t); local().then(r => r ? bien(r) : mal(x)); });
  }));
});
