import fs from 'node:fs';
import { test, expect, ouvrir, fichierTemp } from './base.mjs';

const ymd = (d) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
const section = (page, titre) => page.locator('.db-det', { has: page.locator('summary', { hasText: titre }) });

test.beforeEach(({ page }) => { page.on('dialog', (d) => d.accept()); });

test('séance de révision : cartes, dates de la suite, plafond du jour', async ({ page }) => {
  await ouvrir(page, 'revisions');
  await expect(page.locator('#rv-jour .db-jour')).toContainText('Aucune carte active');
  await section(page, 'Activer un cours').locator('summary').click();
  await page.locator('.db-cours input[data-c="automobile"]').check();
  await expect(page.locator('#rv-jour .db-jour')).toContainText(/10\s*cartes/);

  await page.click('#db-go');
  /* « à revoir » pour la 3e carte (elle revient en fin de séance), « bien » pour les autres */
  for (let i = 0; await page.locator('#db-show').count(); i++) {
    await page.click('#db-show');
    await page.click(i === 2 ? '.db-r0' : '.db-r2');
  }
  await expect(page.locator('#db-seance')).toContainText('Séance terminée');
  await expect(page.locator('#db-seance')).toContainText('1 à revoir bientôt');

  const cartes = await page.evaluate(() => JSON.parse(localStorage.getItem('mes-cours-cartes')));
  expect(Object.keys(cartes)).toHaveLength(10);
  const demain = new Date(); demain.setDate(demain.getDate() + 1);
  const apresDemain = new Date(); apresDemain.setDate(apresDemain.getDate() + 2);
  expect(Object.values(cartes).filter((c) => c.d === ymd(demain))).toHaveLength(1);
  expect(Object.values(cartes).filter((c) => c.d === ymd(apresDemain))).toHaveLength(9);

  await page.click('#db-ferme');
  await expect(page.locator('#rv-jour .db-jour')).toContainText('Rien à réviser');

  /* le lendemain : les cartes sont dues */
  await page.evaluate(() => {
    const s = JSON.parse(localStorage.getItem('mes-cours-cartes'));
    for (const k in s) s[k].d = '2000-01-01';
    localStorage.setItem('mes-cours-cartes', JSON.stringify(s));
  });
  await page.reload();
  await expect(page.locator('#rv-jour .db-jour')).toContainText(/10\s*cartes/);
  await expect(page.locator('#rv-jour .db-jour')).toContainText('10 à revoir');
});

test('lecture suivie : le bas d’un chapitre le marque comme parcouru', async ({ page }) => {
  await ouvrir(page, 'moto');
  await page.locator('#p-moto .pr a').first().click();
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  await expect.poll(() => page.evaluate(() => Object.keys(JSON.parse(localStorage.getItem('mes-cours-lus') || '{}').moto || {}).length)).toBeGreaterThanOrEqual(1);
  await ouvrir(page);
  await expect(page.locator('.hm-card[data-k="moto"] .db-prog')).toContainText(/Parcouru : [1-9]/);
});

test('sauvegarde : export complet, puis restauration qui fusionne sans rien effacer', async ({ page }) => {
  await ouvrir(page);
  await page.evaluate(() => {
    localStorage.setItem('mes-cours-lus', JSON.stringify({ moto: { a: '2026-12-02' } }));
    localStorage.setItem('ms-progress-v2', JSON.stringify({ 47: { c: 5, v: 6 } }));
  });
  await section(page, 'Sauvegarde').evaluate((d) => { d.open = true; });
  const [dl] = await Promise.all([page.waitForEvent('download'), page.click('#db-exp')]);
  const f = JSON.parse(fs.readFileSync(await dl.path(), 'utf8'));
  expect(f.app).toBe('mes-cours');
  expect(Object.keys(f.donnees)).toEqual(expect.arrayContaining(['mes-cours-lus', 'ms-progress-v2']));
  expect(f.donnees).not.toHaveProperty('mes-cours-sync');          /* la session de connexion n'est jamais sauvegardée */

  /* un autre appareil : une autre progression, restaurée par-dessus */
  const autre = fichierTemp('autre.json', JSON.stringify({
    app: 'mes-cours', version: 1, date: new Date().toISOString(),
    donnees: { 'mes-cours-lus': JSON.stringify({ moto: { b: '2026-12-05' }, echecs: { z: '2026-12-03' } }), 'ms-progress-v2': JSON.stringify({ 47: { c: 3, v: 9 }, 12: { c: 1, v: 1 } }) },
  }));
  await Promise.all([page.waitForEvent('load'), page.setInputFiles('#db-imp', autre)]);
  const apres = await page.evaluate(() => ({ lus: JSON.parse(localStorage.getItem('mes-cours-lus')), ms: JSON.parse(localStorage.getItem('ms-progress-v2')) }));
  expect(apres.lus).toEqual({ moto: { a: '2026-12-02', b: '2026-12-05' }, echecs: { z: '2026-12-03' } });
  expect(apres.ms).toEqual({ 12: { c: 1, v: 1 }, 47: { c: 3, v: 9 } });
});

test('un fichier qui n’est pas une sauvegarde est refusé', async ({ page }) => {
  await ouvrir(page);
  const mauvais = fichierTemp('mauvais.json', '{"a":1}');
  await section(page, 'Sauvegarde').locator('summary').click();
  await page.setInputFiles('#db-imp', mauvais);
  await expect(page.locator('#db-msg')).toHaveText(/pas une sauvegarde/);
});
