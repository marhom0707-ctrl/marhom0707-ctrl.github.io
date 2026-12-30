/* Schémas des compléments et des séances 10 à 15 (src/scripts/automobile2.js). */
import { test, expect, ouvrir } from './base.mjs';

const regler = (page, id, v) => page.locator('#' + id).evaluate((e, x) => { e.value = x; e.dispatchEvent(new Event('input', { bubbles: true })); }, v);
const choisir = (page, groupe, i) => page.locator(`#${groupe} button`).nth(i).click();

test('chaque groupe de boutons des nouveaux chapitres change son texte', async ({ page }) => {
  await ouvrir(page, 'automobile');
  for (const [g, t] of [['vvS', 'vvTxt'], ['viW', 'viTxt'], ['esS', 'esTxt'], ['bvS', 'bvTxt'], ['pnS', 'pnTxt'], ['prS', 'prTxt'], ['hbS', 'hbTxt'], ['obS', 'obTxt']]) {
    const vus = new Set(), n = await page.locator(`#${g} button`).count();
    for (let i = 0; i < n; i++) { await choisir(page, g, i); vus.add(await page.locator('#' + t).textContent()); }
    expect(vus.size, g).toBe(n);
  }
});

test('calculs : cylindrée, puissance, vitesse, turbo, recharge', async ({ page }) => {
  await ouvrir(page, 'automobile');
  await expect(page.locator('#cyR2')).toHaveText(/1.608 cm³/);
  await expect(page.locator('#cyR3')).toHaveText('11,1 : 1');
  await regler(page, 'cpC', 200); await regler(page, 'cpN', 3000);
  await expect(page.locator('#cpM div').nth(1)).toContainText('62,8 kW');
  await choisir(page, 'vtG', 3); await regler(page, 'vtN', 3000);
  await expect(page.locator('#vtR3')).toHaveText('89 km/h');
  await regler(page, 'tuP', 1); await regler(page, 'tuV', 1.5);
  await expect(page.locator('#tuR1')).toHaveText('3 L');
  await regler(page, 'rgV', 50);
  await expect(page.locator('#rgR1')).toHaveText('40 Wh');
  await regler(page, 'chE', 55); await choisir(page, 'chP', 2);
  await expect(page.locator('#chR1')).toHaveText('5 h 00');
});

test('double embrayage : l’embrayage change à chaque rapport, de 1 à 6', async ({ page }) => {
  await ouvrir(page, 'automobile');
  await expect(page.locator('#dkM')).toBeDisabled();
  for (let g = 2; g <= 6; g++) {
    await page.locator('#dkP').click();
    await expect(page.locator('#dkTxt')).toContainText(`Rapport ${g} : l’embrayage ${g % 2 ? 'A' : 'B'} est fermé`);
  }
  await expect(page.locator('#dkP')).toBeDisabled();
});
