/* Cases « Lu » des chapitres et des sous-parties. */
import { test, expect, ouvrir, voir, cours } from './base.mjs';

const coches = (page) => page.evaluate(() => JSON.parse(localStorage.getItem('mes-cours-coches') || '{}'));

test('sous-parties et chapitre : les cases se répondent, restent après rechargement et se voient dans les sommaires', async ({ page }) => {
  await ouvrir(page, 'automobile');
  await voir(page, '#distribution');
  const s = page.locator('#distribution'), h2 = s.locator('.lu-h2 input'), fin = s.locator('.lu-fin input'), subs = s.locator('.lu-h3 input');
  const n = await subs.count(), repere = page.locator('#side-chap a[data-sec="distribution"] .lu-m');
  expect(n).toBeGreaterThan(2);
  await subs.first().check();
  expect(await h2.evaluate((e) => e.indeterminate)).toBe(true);
  await expect(repere).toHaveAttribute('data-e', 'partie');
  for (let i = 1; i < n; i++) await subs.nth(i).check();
  await expect(h2).toBeChecked();
  await expect(fin).toBeChecked();
  await expect(repere).toHaveAttribute('data-e', 'oui');
  expect(await page.evaluate(() => !!JSON.parse(localStorage.getItem('mes-cours-lus')).automobile.distribution)).toBe(true);

  await page.reload();
  await expect(h2).toBeChecked();
  await page.locator('#p-automobile .sc-haut a').click();
  await expect(page.locator('#p-automobile .pr a', { hasText: 'La distribution' }).locator('.lu-g')).toContainText(/1\/\d+ lu/);
  await page.goBack();
  await fin.uncheck();
  await expect(subs.first()).not.toBeChecked();
  await expect(repere).toHaveAttribute('data-e', '');

  await s.locator('.lu-h2').click();
  await expect(subs.last()).toBeChecked();
  await ouvrir(page);
  await page.goto('/#mecanique');
  await expect(page.locator('#p-mecanique .hm-card[data-k="automobile"]')).toContainText(/Coché lu : 1\/\d+/);
});

test('cours par séance, sur téléphone : le compte de la séance se voit au programme', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 800 });
  await ouvrir(page, 'mythologie');
  await page.locator('#p-mythologie .pr a').first().click();
  await page.locator('#p-mythologie > section:not(.sc-off) .lu-h2').first().click();
  await page.locator('#p-mythologie .sc-haut a').click();
  await expect(page.locator('#p-mythologie .pr a').first().locator('.lu-g')).toContainText(/1\/\d+ lu/);
  expect((await coches(page)).mythologie).toBeTruthy();
});

test('chaque cours a ses cases, et elles ne changent pas le texte des titres', async ({ page }) => {
  await ouvrir(page);
  for (const c of cours) expect(await page.locator('#p-' + c.id + ' .lu-h2').count(), c.id).toBeGreaterThan(0);
  expect(await page.evaluate(() => Array.from(document.querySelectorAll('.lu-h2,.lu-h3')).every((l) => l.textContent === ''))).toBe(true);
});
