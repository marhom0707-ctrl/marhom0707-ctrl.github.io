import { test, expect, ouvrir } from './base.mjs';

test('photos : une par légende, une galerie de modèles, agrandissement', async ({ page }) => {
  await ouvrir(page, 'marques');
  await page.locator('#p-marques .pr a', { hasText: 'Yamaha' }).click();
  await expect(page.locator('#mq-yamaha-legendes .ph')).toHaveCount(4);
  const ph = page.locator('#mq-yamaha-modeles .ph').first();
  await ph.scrollIntoViewIfNeeded();
  await expect.poll(() => ph.locator('img').evaluate((i) => i.complete && i.naturalWidth)).toBeGreaterThan(300);
  await expect(ph.locator('small a').first()).toHaveAttribute('href', /commons\.wikimedia\.org/);
  await ph.locator('button').click();
  await expect(page.locator('dialog.ph-d')).toBeVisible();
  await expect(page.locator('dialog.ph-d p')).toHaveText('Yamaha MT-125');
  await page.keyboard.press('Escape');
  await expect(page.locator('dialog.ph-d')).toBeHidden();
});
test('photos : dans l’histoire de la moto', async ({ page }) => {
  await ouvrir(page, 'histoiremoto');
  await page.locator('#p-histoiremoto .pr a').first().click();
  await expect(page.locator('#hm-origines .ph')).not.toHaveCount(0);
});
test('photos : fiches auto et histoire de l’auto', async ({ page }) => {
  await ouvrir(page, 'marquesauto');
  await page.locator('#p-marquesauto .pr a', { hasText: 'Renault' }).click();
  await expect(page.locator('#ma-renault-legendes .ph')).toHaveCount(4);
  const ph = page.locator('#ma-renault-modeles .ph').first();
  await ph.scrollIntoViewIfNeeded();
  await expect.poll(() => ph.locator('img').evaluate((i) => i.complete && i.naturalWidth)).toBeGreaterThan(300);
  await ouvrir(page, 'histoireauto');
  await page.locator('#p-histoireauto .pr a').first().click();
  await expect(page.locator('#ha-origines .ph')).toHaveCount(4);
});
