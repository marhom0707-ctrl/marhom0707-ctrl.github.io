import { test, expect, ouvrir } from './base.mjs';

const P = '#p-chronologie ';

test('les cinq vues, le filtre par matière et par mot', async ({ page }) => {
  await ouvrir(page, 'chronologie');
  const total = await page.locator(P + 'li.ch-e').count();
  await expect(page.locator(P + '.ch-pt')).toHaveCount(total);
  await page.locator(P + '.ch-mat[data-k="cryptographie"]').click();
  const n = await page.locator(P + 'li.ch-e[data-k="cryptographie"]').count();
  await expect(page.locator(P + '.ch-pt')).toHaveCount(n);
  await expect(page.locator(P + '.ch-li')).toHaveCount(1);
  await page.click('[data-vue="fil"]');
  await expect(page.locator(P + 'li.ch-e:visible')).toHaveCount(n);
  await page.click('.ch-vues [data-vue="decennies"]');
  await page.click(P + '.ch-c[data-a="1932"]');
  await expect(page.locator(P + '.ch-det')).toContainText('Rejewski');
  await page.click('[data-vue="calendrier"]');
  await expect(page.locator(P + '.ch-mo')).toHaveCount(12);
  await expect(page.locator(P + '.ch-mo .ch-e')).toHaveCount(1);
  await expect(page.locator(P + '.ch-flou')).toContainText('NIST');
  await expect(page.locator(P + '.ch-sans')).toContainText(`${n - 1} dates`);
  await page.click('#ch-tout');
  await page.click('[data-vue="ensemble"]');
  await page.locator('#ch-annee').fill('1984');
  await expect(page.locator(P + '.ch-em[data-k="impression3d"]')).toContainText('Charles Hull');
  await page.fill('#ch-q', 'zzzz');
  await expect(page.locator(P + '.ch-vide')).toBeVisible();
});

test('frise : point, date suivante au clavier, zoom, lien vers le cours', async ({ page }) => {
  await ouvrir(page, 'chronologie');
  await page.fill('#ch-q', 'enigma');
  await page.locator(P + '.ch-pt').first().click();
  await expect(page.locator(P + '.ch-fiche .ch-d')).toHaveText('1932');
  await page.keyboard.press('ArrowRight');
  await expect(page.locator(P + '.ch-fiche .ch-d')).not.toHaveText('1932');
  const large = () => page.locator(P + '.ch-fri').evaluate((e) => e.offsetWidth);
  const avant = await large();
  await page.click(P + '[data-z="1"]');
  expect(await large()).toBeGreaterThan(avant);
  await page.locator(P + '.ch-fiche a').click();
  await expect(page.locator('#p-cryptographie')).toBeVisible();
});

test('le sommaire ouvre la période dans la vue « Fil », même si le filtre la cachait', async ({ page }) => {
  await ouvrir(page, 'chronologie');
  await page.locator(P + '.ch-mat[data-k="pokemon"]').click();
  await page.locator('#side-chap a[data-sec="ch-1930"]').click();
  await expect(page.locator('#ch-1930')).toBeInViewport();
  await expect(page.locator('#sb-txt')).toHaveText('Années 1930');
});

test('téléphone : aucune vue ne déborde de l’écran', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await ouvrir(page, 'chronologie');
  for (const v of ['frise', 'fil', 'decennies', 'calendrier', 'ensemble']) {
    await page.click(`[data-vue="${v}"]`);
    expect(await page.evaluate(() => document.documentElement.scrollWidth), v).toBeLessThanOrEqual(360);
  }
});
