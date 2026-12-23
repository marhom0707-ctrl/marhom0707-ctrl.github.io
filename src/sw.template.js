/* Service worker : le site s'ouvre sans réseau, une fois chargé une première fois.
   Ce fichier est un modèle : astro.config.mjs en fait dist/sw.js avec la liste des fichiers et une version. */
const VERSION = '__VERSION__';
const CACHE = 'mes-cours-' + VERSION;
const FICHIERS = __FICHIERS__;

/* les petites images du Pokédex viennent d'un autre site : celles déjà vues sont gardées, d'une version à l'autre */
const IMAGES = 'images-pokemon';
const VIGNETTE = /^https:\/\/raw\.githubusercontent\.com\/PokeAPI\/sprites\/master\/sprites\/pokemon\/\d+\.png$/;

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE).then((cache) => cache.addAll(FICHIERS)).then(() => self.skipWaiting()),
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
