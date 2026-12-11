import { defineConfig } from 'astro/config';

// Site utilisateur GitHub Pages : https://marhom0707-ctrl.github.io/ (base = /)
export default defineConfig({
  site: 'https://marhom0707-ctrl.github.io',
  base: '/',
  output: 'static',
  trailingSlash: 'ignore',
});
