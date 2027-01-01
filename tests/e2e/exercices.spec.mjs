import fs from 'node:fs';
import { test, expect, ouvrir, voir } from './base.mjs';

const lire = (p) => JSON.parse(fs.readFileSync(new URL('../../src/' + p, import.meta.url), 'utf8'));
const auto = lire('exercices/automobile.json').exercices;
const parId = (id) => auto.find((x) => x.id === id);
const maj = (s) => s.charAt(0).toUpperCase() + s.slice(1);

test.use({ viewport: { width: 420, height: 900 } });

test.describe('exercices variés', () => {
  test('schéma muet : tous les schémas se montent, une bonne et une mauvaise réponse', async ({ page }) => {
    await ouvrir(page, 'automobile');
    for (const sid of [...new Set(auto.filter((x) => x.type === 'muet').map((x) => x.section))]) {
      const L = auto.filter((x) => x.type === 'muet' && x.section === sid), b = page.locator('#ex-' + sid);
      await voir(page, '#ex-' + sid);
      await b.locator('[data-t="muet"]').click();
      const x = L[0];
      await expect(b.locator('.ex-mk')).toHaveCount(x.pieces.length);
      for (const p of x.pieces) expect(await b.locator('svg text:visible').allTextContents()).not.toContain(p.texte.match(/^\d$/) ? 'x' : p.texte);
      const n = +(await b.locator('.ex-mk.ex-cur').getAttribute('data-n')) - 1;
      await b.getByRole('button', { name: maj(x.pieces[n].nom), exact: true }).click();
      await expect(b.locator('.ex-fb')).toContainText('Exact');
      await b.locator('.ex-next').click();
      const m = +(await b.locator('.ex-mk.ex-cur').getAttribute('data-n')) - 1;
      await b.getByRole('button', { name: maj(x.pieces[(m + 1) % x.pieces.length].nom), exact: true }).click();
      await expect(b.locator('.ex-fb')).toContainText('Non');
    }
  });

  for (const cours of ['moto', 'bricolage', 'impression3d', 'mythologie', 'cryptographie', 'electronique', 'mathematiques'])
    test(`${cours} : chaque exercice s’affiche et se termine`, async ({ page }) => {
      test.setTimeout(60_000);
      const ex = lire(`exercices/${cours}.json`).exercices;
      await ouvrir(page, cours);
      for (const x of ex.filter((e) => e.type === 'guide')) await expect(page.locator('#ex-' + x.id + ' .ex-go')).toHaveCount(1);
      for (const sid of [...new Set(ex.filter((e) => e.type !== 'guide').map((e) => e.section))]) {
        const b = page.locator('#ex-' + sid);
        await voir(page, '#ex-' + sid);
        for (const type of ['muet', 'ordre', 'panne', 'erreur']) {
          const L = ex.filter((e) => e.type === type && e.section === sid);
          if (!L.length) continue;
          if (await b.locator(`[data-t="${type}"]`).count()) await b.locator(`[data-t="${type}"]`).click();
          const vus = new Set();
          for (let i = 0; i < L.length; i++) {
            let x;
            if (type === 'panne') { const cas = await b.locator('.ex-z .nd-q').first().textContent(); x = L.find((e) => e.cas === cas); }
            else { const titre = await b.locator(type === 'erreur' ? '.ex-z .nd-n' : '.nd-n').first().textContent(); x = L.find((e) => titre.startsWith(e.titre)); }
            vus.add(x.id);
            if (type === 'muet') for (let k = 0; k < x.pieces.length; k++) {
              const n = +(await b.locator('.ex-mk.ex-cur').getAttribute('data-n')) - 1;
              await b.getByRole('button', { name: maj(x.pieces[n].nom), exact: true }).click();
              await expect(b.locator('.ex-fb')).toContainText('Exact');
              await b.locator('.ex-next').click();
            }
            if (type === 'ordre') {
              for (const e of x.etapes) await b.locator('.ex-pool').getByRole('button', { name: e, exact: true }).click();
              await b.locator('.ex-ver').click();
              await expect(b.locator('.ex-fb')).toContainText('Tout est dans l’ordre');
            }
            if (type === 'panne') {
              await b.getByRole('button', { name: x.choix[x.bonne], exact: true }).click();
              await expect(b.locator('.ex-fb')).toContainText(maj(x.cours));
            }
            if (type === 'erreur') {
              await b.locator(`[data-f="${x.fausse}"]`).click();
              await b.locator('.ex-corr').click();
              await expect(b.locator('.ex-fb')).toContainText(maj(x.cours));
            }
            if (i < L.length - 1) await b.locator('.ex-suiv').click();
          }
          expect(vus.size).toBe(L.length);
        }
      }
    });

  test('schéma muet de mémoire : accents, article et faute de frappe acceptés, résultat final', async ({ page }) => {
    await ouvrir(page, 'automobile');
    await voir(page, '#ex-revision3');
    const b = page.locator('#ex-revision3'), x = parId('muet-huile');
    await b.locator('[data-t="muet"]').click();
    await b.getByRole('button', { name: 'De mémoire' }).click();
    for (let i = 0; i < x.pieces.length; i++) {
      const nom = x.pieces[+(await b.locator('.ex-mk.ex-cur').getAttribute('data-n')) - 1].nom;
      const saisie = nom === 'crépine' ? 'la crepinne' : nom === 'jauge' ? 'filtre' : nom.toUpperCase();
      await b.locator('input').fill(saisie);
      await b.locator('input').press('Enter');
      await b.locator('.ex-next').click();
    }
    await expect(b.locator('.ex-q')).toContainText('6 sur 7');
    await expect(b.locator('.ex-q')).toContainText('jauge');
    await b.locator('.ex-rates').click();
    await expect(b.locator('.ex-q')).toContainText('1 sur 1');
  });

  test('remise en ordre : erreur signalée, correction, puis réussite', async ({ page }) => {
    await ouvrir(page, 'automobile');
    await voir(page, '#ex-revision4');
    const b = page.locator('#ex-revision4'), x = parId('ordre-eau');
    await b.locator('[data-t="ordre"]').click();
    const poser = (t) => b.locator('.ex-pool').getByRole('button', { name: t, exact: true }).click();
    for (const k of [0, 2, 1, 3, 4]) await poser(x.etapes[k]);
    await b.locator('.ex-ver').click();
    await expect(b.locator('.ex-fb')).toContainText('3 sur 5');
    await b.locator('.ex-corr').click();
    for (const k of [1, 2, 3, 4]) await poser(x.etapes[k]);
    await b.locator('.ex-ver').click();
    await expect(b.locator('.ex-fb')).toContainText('Tout est dans l’ordre, en 2 essais');
  });

  test('panne : indices à la demande, conclusion, phrase du cours', async ({ page }) => {
    await ouvrir(page, 'automobile');
    await voir(page, '#ex-revision4');
    const b = page.locator('#ex-revision4');
    await b.locator('[data-t="panne"]').click();
    const cas = await b.locator('.ex-z .nd-q').first().textContent(), x = auto.find((e) => e.cas === cas);
    await b.locator('.ex-ind-b').click();
    await expect(b.locator('.ex-ind li')).toHaveCount(1);
    await b.getByRole('button', { name: x.choix[x.bonne], exact: true }).click();
    await expect(b.locator('.ex-fb')).toContainText('Exact, avec 1 indice.');
    await expect(b.locator('.ex-fb')).toContainText(maj(x.cours));
    await b.locator('.ex-suiv').click();
    await expect(b.locator('.ex-z .nd-q').first()).not.toHaveText(cas);
  });

  test('trouver l’erreur : phrase juste, phrase fausse, correction', async ({ page }) => {
    await ouvrir(page, 'automobile');
    await voir(page, '#ex-revision5');
    const b = page.locator('#ex-revision5');
    await b.locator('[data-t="erreur"]').click();
    const titre = await b.locator('.ex-z .nd-n').textContent(), x = auto.find((e) => e.type === 'erreur' && e.titre === titre);
    await b.locator(`[data-f="${(x.fausse + 1) % x.phrases.length}"]`).click();
    await expect(b.locator('.ex-fb')).toContainText('Cherche encore');
    await b.locator(`[data-f="${x.fausse}"]`).click();
    await b.locator('.ex-corr').click();
    await expect(b.locator('.ex-fb')).toContainText(maj(x.cours));
  });

  test('aides qui s’effacent : exemple, à compléter, sans aide', async ({ page }) => {
    await ouvrir(page, 'mathematiques');
    const b = page.locator('#ex-guide-produit');
    await b.locator('.ex-go').click();
    await b.getByRole('button', { name: 'Étape suivante' }).click();
    await b.getByRole('button', { name: 'Étape suivante' }).click();
    await b.getByRole('button', { name: 'Passer au niveau 2' }).click();
    const rep = async (v) => { await b.locator('input').fill(v); await b.locator('input').press('Enter'); };
    await rep('3');
    await expect(b.locator('.ex-act')).toContainText('deuxième essai');
    await rep('−3');
    await rep('7i - 1');
    await expect(b.locator('.ex-act')).toContainText('Toutes les étapes sont justes');
    await b.getByRole('button', { name: 'Passer au niveau 3' }).click();
    await b.getByRole('button', { name: 'Voir une étape' }).click();
    await rep('8 − i');
    await expect(b.locator('.ex-act')).toContainText('avec 1 étape d’aide');
  });

  test('aides qui s’effacent : unité et virgule acceptées', async ({ page }) => {
    await ouvrir(page, 'electronique');
    const b = page.locator('#ex-guide-led');
    await b.locator('.ex-go').click();
    await b.locator('[data-v="2"]').click();
    await b.locator('input').fill('220 Ω');
    await b.locator('input').press('Enter');
    await expect(b.locator('.ex-act')).toContainText('Exact, sans aide');
  });

  test('comparaisons : visibles des deux côtés, réponse après la question', async ({ page }) => {
    for (const [cours, id] of [['automobile', 'comp-embrayage-automobile'], ['moto', 'comp-embrayage-moto'], ['electronique', 'comp-pwm-electronique']]) {
      await ouvrir(page, cours);
      const b = page.locator('#' + id);
      await voir(page, '#' + id);
      await expect(b.locator('.ex-vs')).toHaveCount(0);
      await b.locator('.ex-comp').click();
      await expect(b.locator('.ex-vs > div')).toHaveCount(2);
      await expect(b.locator('.ex-pc')).toContainText('Différent');
    }
  });

  test('voiture ou moto : une partie complète', async ({ page }) => {
    await ouvrir(page, 'moto');
    const b = page.locator('#ex-voiture-moto');
    await voir(page, '#ex-voiture-moto');
    await b.locator('.ex-go').click();
    for (let i = 0; i < 8; i++) { await b.locator('[data-v="moto"]').click(); await b.locator('.ex-next').click(); }
    await expect(b).toContainText('sur 8.');
  });

  test('les exercices ne sortent pas dans la recherche', async ({ page }) => {
    await ouvrir(page, 'automobile');
    await voir(page, '#ex-revision7');
    await page.locator('#ex-revision7 [data-t="erreur"]').click();
    await ouvrir(page, 'accueil');
    await page.fill('#hm-q', 'S’entraîner autrement');
    await expect(page.locator('#hm-res')).toContainText('Rien trouvé');
  });
});
