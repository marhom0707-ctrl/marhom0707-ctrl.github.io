/* Schémas des compléments et des séances 3 à 12 (src/scripts/moto2.js). */
import { test, expect, ouvrir, voir } from './base.mjs';

const regler = (page, id, v) => page.locator('#' + id).evaluate((e, x) => { e.value = x; e.dispatchEvent(new Event('input', { bubbles: true })); }, v);
const choisir = async (page, groupe, i) => { await voir(page, '#' + groupe); await page.locator(`#${groupe} button`).nth(i).click(); };

test('chaque groupe de boutons des nouveaux chapitres change son texte', async ({ page }) => {
  await ouvrir(page, 'moto');
  for (const [g, t] of [['mtCd', 'mtCdT'], ['mtFr', 'mtFrT'], ['mtPn', 'mtPnT'], ['mtDm', 'mtDmT']]) {
    const vus = new Set(), n = await page.locator(`#${g} button`).count();
    for (let i = 0; i < n; i++) { await choisir(page, g, i); vus.add(await page.locator('#' + t).textContent()); }
    expect(vus.size, g).toBe(n);
  }
});

test('calculs : chaîne, freinage, affaissement, chasse, inclinaison, charge', async ({ page }) => {
  await ouvrir(page, 'moto');
  await expect(page.locator('#mtChR1')).toHaveText('3,43');
  await regler(page, 'mtChP', 15);
  await expect(page.locator('#mtChR2')).toHaveText('+7 %');
  await expect(page.locator('#mtChR3')).toHaveText('−7 %');
  await regler(page, 'mtFbA', 0);
  await expect(page.locator('#mtFb1')).toHaveText(/^50.%$/);
  await regler(page, 'mtFbA', 1.2);
  await expect(page.locator('#mtFb2')).toHaveText(/^0.%$/);
  await expect(page.locator('#mtSg2')).toHaveText('28 mm');
  await expect(page.locator('#mtSgT')).toContainText('bonne zone');
  await regler(page, 'mtSgC', 550);
  await expect(page.locator('#mtSgT')).toContainText('on augmente la précharge');
  await expect(page.locator('#mtGe1')).toHaveText(/^(89|90) mm$/);          /* fiche de la MT-125 : 25°, 89 mm */
  await regler(page, 'mtInV', 50); await regler(page, 'mtInR', 20);
  await expect(page.locator('#mtInA')).toHaveText('45°');
  await regler(page, 'mtCg', 12.3);
  await expect(page.locator('#mtCgT')).toContainText('ne se recharge pas');
});

test('boîte séquentielle : 1, point mort, 2 à 6, sans sauter de rapport', async ({ page }) => {
  await ouvrir(page, 'moto');
  await voir(page, '#mtBxM');
  await expect(page.locator('#mtBxT')).toContainText('Point mort');
  await page.locator('#mtBxM').click();
  await expect(page.locator('#mtBxT')).toContainText('Rapport 1');
  await expect(page.locator('#mtBxM')).toBeDisabled();
  await page.locator('#mtBxP').click();
  await expect(page.locator('#mtBxT')).toContainText('Point mort');
  for (let r = 2; r <= 6; r++) { await page.locator('#mtBxP').click(); await expect(page.locator('#mtBxT')).toContainText('Rapport ' + r); }
  await expect(page.locator('#mtBxP')).toBeDisabled();
});

test('sécurités de démarrage : la logique du manuel', async ({ page }) => {
  await ouvrir(page, 'moto');
  const t = page.locator('#mtBqT');
  await expect(t).toContainText('Elle ne démarre pas');            /* vitesse engagée, embrayage relâché */
  await choisir(page, 'mtBq2', 1); await expect(t).toContainText('Elle démarre');
  await choisir(page, 'mtBq3', 1); await expect(t).toContainText('Elle ne démarre pas');
  await choisir(page, 'mtBq1', 0); await expect(t).toContainText('Elle démarre');
});
