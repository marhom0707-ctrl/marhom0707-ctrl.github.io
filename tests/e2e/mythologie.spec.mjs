import { test, expect, ouvrir, voir } from './base.mjs';

test('mythologie : le programme, puis une séance avec ses images et ses exercices', async ({ page }) => {
  await ouvrir(page, 'mythologie');
  await expect(page.locator('#p-mythologie .pr a')).toHaveCount(16);
  await page.locator('#p-mythologie .pr a', { hasText: 'L’Odyssée' }).click();
  await expect(page.locator('#my-cyclope')).toBeVisible();
  await expect(page.locator('#my-origines')).toBeHidden();
  const ph = page.locator('#my-sirenes .ph').first();
  await ph.scrollIntoViewIfNeeded();
  await expect.poll(() => ph.locator('img').evaluate((i) => i.complete && i.naturalWidth)).toBeGreaterThan(250);
  await expect(page.locator('#my-sirenes .rc')).toHaveCount(1);
  await voir(page, '#my-travaux');
  await expect(page.locator('#my-travaux .cg')).toHaveCount(1);
  await voir(page, '#my-olympe');
  await expect(page.locator('#my-olympe .my-card .ph')).toHaveCount(12);
});
test('mythologie : rien ne dépasse sur un téléphone', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await ouvrir(page, 'mythologie');
  for (const s of ['#my-olympe', '#my-travaux', '#my-oedipe-roi', '#my-cyclope', '#my-expressions']) {
    await voir(page, s);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), s).toBeLessThanOrEqual(0);
  }
});
