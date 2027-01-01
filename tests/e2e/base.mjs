/* Outils communs : un test échoue s'il y a une erreur dans la console du navigateur. */
import { test as base, expect } from '@playwright/test';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

export const registre = JSON.parse(fs.readFileSync(new URL('../../src/cours.json', import.meta.url), 'utf8'));
export const cours = registre.filter((c) => !c.hors);

const PIXEL = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==', 'base64');

export const test = base.extend({
  ignorerErreurs: [[], { option: true }],      /* expressions : messages de console à ne pas compter (réponses d'erreur simulées) */
  page: async ({ page, ignorerErreurs }, use) => {
    const erreurs = [];
    page.on('pageerror', (e) => erreurs.push('pageerror : ' + e.message));
    page.on('console', (m) => {
      if (m.type() !== 'error') return;
      if (ignorerErreurs.some((re) => re.test(m.text()))) return;
      erreurs.push(m.text());
    });
    /* les images des Pokémon viennent d'un autre site : une image vide les remplace, les tests ne dépendent pas du réseau */
    await page.context().route('https://raw.githubusercontent.com/**', (r) => r.fulfill({ contentType: 'image/png', headers: { 'access-control-allow-origin': '*' }, body: PIXEL }));
    await use(page);
    expect(erreurs, 'erreurs dans la console du navigateur').toEqual([]);
  },
});
export { expect };

/* ouvre une page du site et attend que la navigation soit montée */
export async function ouvrir(page, hash = 'accueil') {
  await page.goto('/#' + hash);
  await page.locator(hash === 'accueil' ? '#db' : '#p-' + hash + ':not([hidden])').waitFor();
  if (hash === 'revisions') await page.locator('#rv-jour .db-jour').waitFor();
}

/* cours affiché séance par séance : ouvre la séance qui contient l'élément */
export async function voir(page, selecteur) {
  await page.locator(selecteur).first().evaluate((e) => {
    const page = document.documentElement.getAttribute('data-page');
    const s = e.closest('.page > section');
    if (s && s.classList.contains('sc-off')) document.dispatchEvent(new CustomEvent('cours:section', { detail: { page, id: s.id } }));
  });
}

/* écrit un fichier de test dans un dossier temporaire au nom simple (les accents du titre d'un test gênent l'envoi d'un fichier) */
export function fichierTemp(nom, contenu) {
  const f = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'mes-cours-')), nom);
  fs.writeFileSync(f, contenu);
  return f;
}
