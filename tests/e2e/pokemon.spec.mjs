import fs from 'node:fs';
import { test, expect, ouvrir } from './base.mjs';

const D = JSON.parse(fs.readFileSync(new URL('../../src/pokemon.json', import.meta.url), 'utf8'));
const progres = (page) => page.evaluate(() => JSON.parse(localStorage.getItem('pk-progress-v1') || '{}'));
const idDe = async (page, boite) => +(await page.locator(boite + ' .pk-img').getAttribute('data-id'));

test('aucune image extérieure n’est demandée tant que la page n’est pas ouverte', async ({ page }) => {
  const ext = [];
  page.on('request', (r) => { if (/githubusercontent/.test(r.url())) ext.push(r.url()); });
  await ouvrir(page, 'moto');
  await page.waitForLoadState('networkidle');
  expect(ext).toEqual([]);
});

test('Pokédex : par génération, global, recherche, type, fiche', async ({ page }) => {
  await ouvrir(page, 'pokemon');
  const compte = page.locator('#pk-compte'), gen = (g) => page.locator(`#pk-dex-gen [data-g="${g}"]`);
  for (const [i, g] of D.gens.entries()) {
    await gen(i + 1).click();
    await expect(compte).toContainText(`${g.b - g.a + 1} Pokémon`);
    await expect(page.locator('#pk-liste > button:not([hidden]) .pk-nm').first()).toHaveText(D.pokemon[g.a - 1].n);
  }
  await gen(0).click();
  await expect(compte).toContainText('1025 Pokémon');
  await page.click('#pk-plus');
  await expect(page.locator('#pk-liste > button:not([hidden])')).toHaveCount(180);
  await page.fill('#pk-cherche', 'evoli');
  await expect(page.locator('#pk-liste > button:not([hidden])')).toHaveCount(1);
  await page.locator('#pk-liste > button:not([hidden])').click();
  await expect(page.locator('.pk-fi')).toContainText('Aquali');
  await expect(page.locator('.pk-fi')).toContainText('Nymphali');
  await page.fill('#pk-cherche', '6');
  await expect(page.locator('#pk-liste > button:not([hidden]) .pk-nm')).toHaveText('Dracaufeu');
  await page.fill('#pk-cherche', '');
  await page.selectOption('#pk-filtre', { label: 'Fée' });
  await expect(compte).toContainText(D.pokemon.filter((p) => p.t.includes(D.types.indexOf('Fée'))).length + ' Pokémon');
});

test('types : fiche, table, deux types', async ({ page }) => {
  await ouvrir(page, 'pokemon');
  await page.locator('#pk-choix [data-t="Normal"]').click();
  await expect(page.locator('#pk-fiche')).toContainText('Super efficace contre aucun type');
  await page.getByRole('button', { name: 'Électrik sur Sol : aucun effet' }).click();
  await expect(page.locator('#pk-lue')).toContainText('× 0');
  await expect(page.locator('#pk-duo.status .pk-l').first()).toContainText('× 4');
  await expect(page.locator('#pk-duo.status .pk-l').first()).toContainText('Roche');
});

test('noms : choisir, écrire (accents et une faute acceptés), acquis après deux bonnes réponses', async ({ page }) => {
  await ouvrir(page, 'pokemon');
  const x = '#pk-x-noms', suivant = page.locator(x + ' .pk-next');
  let id = await idDe(page, x);
  expect(id).toBeLessThanOrEqual(8);                       /* premier lot, dans l'ordre du Pokédex */
  await page.locator(x + ' .pk-choix button').getByText(D.pokemon[id - 1].n, { exact: true }).click();
  await expect(page.locator(x + ' .pk-fb')).toContainText('Juste');
  expect((await progres(page)).n[id]).toEqual({ c: 1, v: 1, s: 1 });

  await page.locator('#pk-mode-noms [data-i="1"]').click();
  id = await idDe(page, x);
  await page.fill(x + ' input', D.pokemon[id - 1].n.toUpperCase().slice(0, -1));
  await page.keyboard.press('Enter');
  await expect(page.locator(x + ' .pk-fb')).toContainText('À une lettre près');
  await suivant.click();
  id = await idDe(page, x);
  await page.locator(x + ' [data-passe]').click();
  await expect(page.locator(x + ' .pk-fb')).toContainText(D.pokemon[id - 1].n);
  expect((await progres(page)).e[id].s).toBe(0);
  await expect(page.locator('#pk-bilan')).toContainText('Noms à retravailler');

  await page.evaluate(() => localStorage.setItem('pk-progress-v1', JSON.stringify({ n: { 1: { c: 2, v: 2, s: 2 }, 4: { c: 1, v: 1, s: 1 } } })));
  await page.reload();
  await expect(page.locator('#pk-bilan')).toContainText('1 / 151');
  await ouvrir(page);
  await expect(page.locator('.hm-card[data-k="pokemon"]')).toContainText('Noms acquis : 1/1025');
});

test('types d’un Pokémon : juste, puis raté', async ({ page }) => {
  await ouvrir(page, 'pokemon');
  const x = '#pk-x-types';
  let id = await idDe(page, x);
  for (const t of D.pokemon[id - 1].t) await page.locator(`${x} [data-i="${t}"]`).click();
  await page.locator(x + ' [data-valider]').click();
  await expect(page.locator(x + ' .pk-fb')).toContainText('Juste');
  await page.locator(x + ' .pk-next').click();
  id = await idDe(page, x);
  await page.locator(`${x} [data-i="${D.types.indexOf('Dragon')}"]`).click();
  await page.locator(x + ' [data-valider]').click();
  await expect(page.locator(x + ' .pk-fb')).toContainText('Raté');
  expect((await progres(page)).t[id]).toEqual({ c: 0, v: 1, s: 0 });
});

test('points forts et faibles : la bonne réponse est acceptée dans les quatre exercices', async ({ page }) => {
  await ouvrir(page, 'pokemon');
  const x = '#pk-x-forces', fb = page.locator(x + ' .pk-fb');
  const i = (t) => D.types.indexOf(t), types = () => page.locator(x + ' .pk-ask .pk-ty').allInnerTexts();
  for (let k = 0; k < 6; k++) {
    const [a, d] = await types();
    await page.locator(`${x} [data-r="${[2, 1, 0.5, 0].indexOf(D.table[i(a)][i(d)])}"]`).click();
    await expect(fb).toContainText('Juste');
    await page.locator(x + ' .pk-next').click();
  }
  for (const mode of [1, 2]) {
    await page.locator(`#pk-mode-forces [data-i="${mode}"]`).click();
    const [t] = await types();
    for (let j = 0; j < 18; j++) if ((mode === 1 ? D.table[i(t)][j] : D.table[j][i(t)]) === 2) await page.locator(`${x} .pk-tys [data-i="${j}"]`).click();
    await page.locator(x + ' [data-valider]').click();
    await expect(fb).toContainText('Juste');
  }
  await page.locator('#pk-mode-forces [data-i="3"]').click();
  const def = (await types()).map(i), choix = await page.locator(x + ' .pk-choix button').allInnerTexts();
  const notes = choix.map((c) => def.reduce((m, d) => m * D.table[i(c)][d], 1));
  await page.locator(`${x} [data-r="${notes.indexOf(Math.max(...notes))}"]`).click();
  await expect(fb).toContainText('Juste');
});

test('téléphone : la page ne déborde pas en largeur', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 800 });
  await ouvrir(page, 'pokemon');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(375);
});
