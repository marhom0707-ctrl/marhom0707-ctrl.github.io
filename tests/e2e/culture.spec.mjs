/* « Questions au hasard » des fiches de marque (src/scripts/culture.js). */
import { test, expect, ouvrir } from './base.mjs';

test('fiche de marque : questions au hasard à la place de « Explique avec tes mots »', async ({ page }) => {
  await ouvrir(page, 'marques');
  await page.locator('#p-marques .pr a', { hasText: 'Yamaha' }).click();
  await expect(page.locator('#p-marques .xp')).toHaveCount(0);
  await expect(page.locator('#p-marques .cg')).toHaveCount(6);
  for (const sid of ['mq-yamaha', 'mq-yamaha-histoire', 'mq-yamaha-modeles', 'mq-yamaha-revision']) {
    const b = page.locator('#' + sid + ' .cg');
    await b.locator('.cg-go').click();
    for (let i = 1; i <= 4; i++) {
      await expect(b.locator('.qz-c')).toHaveCount(4);
      await b.locator('.qz-c').first().click();
      await expect(b.locator('.qz-c.ok')).toHaveCount(1);
      await expect(b.locator('.qz-fb')).toContainText(/Exact|Ce n’est pas/);
      await b.locator('.cg-go').click();
      await expect(b.locator('.cg-m')).toContainText('sur ' + i);
    }
  }
});

test('la mécanique moto garde « Explique avec tes mots »', async ({ page }) => {
  await ouvrir(page, 'moto');
  expect(await page.locator('#p-moto .xp').count()).toBeGreaterThan(10);
  await expect(page.locator('#p-moto .cg')).toHaveCount(0);
});
