// Service worker de Jornada · Panel: la app abre al instante y funciona sin red (muestra los últimos datos guardados).
// Nunca guarda en caché las llamadas al servidor (datos del equipo): solo la «carcasa» de la app.
const CACHE = 'jornada-panel-v2'
const BASE = new URL('./', self.location).pathname            // p. ej. /jornada-panel/
const CARCASA = ['', 'index.html', 'manifest.webmanifest', 'icono-192.png', 'icono-512.png'].map((p) => BASE + p)

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(CARCASA)).then(() => self.skipWaiting()))
})
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()))
})
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url)
  if (e.request.method !== 'GET' || u.origin !== self.location.origin) return   // API y otros orígenes: siempre a la red
  e.respondWith(
    fetch(e.request).then((r) => {
      if (r.ok && (u.pathname.startsWith(BASE + 'assets/') || CARCASA.includes(u.pathname))) {
        const copia = r.clone(); caches.open(CACHE).then((c) => c.put(e.request, copia))
      }
      return r
    }).catch(() => caches.match(e.request).then((r) => r || caches.match(BASE + 'index.html')))
  )
})
