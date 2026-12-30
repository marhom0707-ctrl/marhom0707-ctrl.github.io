/* Service worker : le site s'ouvre sans réseau, une fois chargé une première fois.
   Ce fichier est un modèle : astro.config.mjs en fait dist/sw.js avec la liste des fichiers et une version. */
const VERSION = '__VERSION__';
const CACHE = 'mes-cours-' + VERSION;
const FICHIERS = __FICHIERS__;

/* les photos de motos ont leur propre cache, gardé d'une version à l'autre : seules les nouvelles sont téléchargées.
   Chaque adresse porte l'empreinte du fichier ; une photo qui manque n'empêche pas l'installation. */
const PHOTOS = __PHOTOS__;
const CACHE_PHOTOS = 'photos-motos';
async function garderPhotos() {
  const cache = await caches.open(CACHE_PHOTOS), voulues = new Set(PHOTOS.map((u) => new URL(u, self.location.origin).href));
  const deja = new Set();
  for (const r of await cache.keys()) { if (voulues.has(r.url)) deja.add(r.url); else await cache.delete(r); }
  const reste = [...voulues].filter((u) => !deja.has(u));
  while (reste.length) await Promise.all(reste.splice(0, 8).map((u) => cache.add(u).catch(() => {})));
}

/* les petites images du Pokédex viennent d'un autre site : celles déjà vues sont gardées, d'une version à l'autre */
const IMAGES = 'images-pokemon';
const VIGNETTE = /^https:\/\/raw\.githubusercontent\.com\/PokeAPI\/sprites\/master\/sprites\/pokemon\/\d+\.png$/;

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE).then((cache) => cache.addAll(FICHIERS)).then(() => garderPhotos().catch(() => {})).then(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((noms) => Promise.all(noms.filter((n) => n.startsWith('mes-cours-') && n !== CACHE).map((n) => caches.delete(n))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (VIGNETTE.test(req.url)) {
    event.respondWith(
      caches.open(IMAGES).then((cache) => cache.match(req.url).then((r) => r || fetch(req).then((rep) => {
        if (rep.ok) cache.put(req.url, rep.clone());
        return rep;
      }))),
    );
    return;
  }
  if (url.origin !== self.location.origin) return;
  /* la page : on essaie le réseau (pour voir une mise à jour), sinon la copie gardée */
  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req).catch(() => caches.match('/index.html').then((r) => r || caches.match('/'))),
    );
    return;
  }
  /* le reste : la copie gardée d'abord */
  event.respondWith(caches.match(req, { ignoreSearch: true, ignoreVary: true }).then((r) => r || fetch(req)));
});
