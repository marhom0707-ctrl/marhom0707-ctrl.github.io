import { defineConfig } from 'astro/config';
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

/* Fabrique dist/sw.js à la fin du build : la liste de tous les fichiers du site, plus une version
   (empreinte de leur contenu). Un nouveau déploiement change la version, donc le cache est renouvelé. */
function serviceWorkerHorsLigne() {
  return {
    name: 'service-worker-hors-ligne',
    hooks: {
      'astro:build:done': ({ dir }) => {
        const racine = fileURLToPath(dir);
        const fichiers = [];
        (function parcourir(d) {
          for (const nom of readdirSync(d)) {
            const chemin = join(d, nom);
            if (statSync(chemin).isDirectory()) parcourir(chemin);
            else fichiers.push(chemin);
          }
        })(racine);
        const urls = fichiers
          .map((f) => '/' + relative(racine, f).split('\\').join('/'))
          .filter((u) => u !== '/sw.js' && !u.endsWith('.woff'))
          .sort();
        const h = createHash('sha256');
        for (const f of fichiers.sort()) h.update(f).update(readFileSync(f));
        const version = h.digest('hex').slice(0, 12);
        const modele = readFileSync(new URL('./src/sw.template.js', import.meta.url), 'utf8');
        writeFileSync(
          join(racine, 'sw.js'),
          modele.replace('__VERSION__', version).replace('__FICHIERS__', JSON.stringify(['/', ...urls], null, 1)),
        );
      },
    },
  };
}

// Site utilisateur GitHub Pages : https://marhom0707-ctrl.github.io/ (base = /)
export default defineConfig({
  site: 'https://marhom0707-ctrl.github.io',
  base: '/',
  output: 'static',
  trailingSlash: 'ignore',
  integrations: [serviceWorkerHorsLigne()],
});
