/* Outils communs : un test échoue s'il y a une erreur dans la console du navigateur. */
import { test as base, expect } from '@playwright/test';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

export const registre = JSON.parse(fs.readFileSync(new URL('../../src/cours.json', import.meta.url), 'utf8'));
export const cours = registre.filter((c) => !c.hors);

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
    await use(page);
    expect(erreurs, 'erreurs dans la console du navigateur').toEqual([]);
  },
});
export { expect };

/* ouvre une page du site et attend que la navigation soit montée */
export async function ouvrir(page, hash = 'accueil') {
  await page.goto('/#' + hash);
  await page.locator('.hm-grid, #p-' + hash + ':not([hidden])').first().waitFor();
  if (hash === 'accueil') await page.locator('#db').waitFor();
}

/* écrit un fichier de test dans un dossier temporaire au nom simple (les accents du titre d'un test gênent l'envoi d'un fichier) */
export function fichierTemp(nom, contenu) {
  const f = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'mes-cours-')), nom);
  fs.writeFileSync(f, contenu);
  return f;
}
