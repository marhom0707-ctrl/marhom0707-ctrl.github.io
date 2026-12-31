/* « Questions au hasard » des fiches de marque (src/scripts/culture.js). */
import { test, expect, ouvrir } from './base.mjs';

test('fiche de marque : questions au hasard à la place de « Explique avec tes mots »', async ({ page }) => {
  await ouvrir(page, 'marques');
  await page.locator('#p-marques .pr a', { hasText: 'Yamaha' }).click();
  await expect(page.locator('#p-marques .xp:not(.rc)')).toHaveCount(0);
  await expect(page.locator('#p-marques .rc')).toHaveCount(9);
  await expect(page.locator('#p-marques .cg')).toHaveCount(9 * 6);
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

test('histoire de la moto : questions au hasard dans chaque période', async ({ page }) => {
  await ouvrir(page, 'histoiremoto');
  await expect(page.locator('#p-histoiremoto .xp:not(.rc)')).toHaveCount(0);
  await expect(page.locator('#p-histoiremoto .rc')).toHaveCount(5);
  await expect(page.locator('#p-histoiremoto .cg')).toHaveCount(7);
  await page.locator('#p-histoiremoto .pr a', { hasText: 'La révolution japonaise' }).click();
  const b = page.locator('#hm-japonais .cg');
  await b.locator('.cg-go').click();
  await b.locator('.qz-c').first().click();
  await expect(b.locator('.qz-c.ok')).toHaveCount(1);
});

test('marques et histoire de l’auto : mêmes entraînements que pour la moto', async ({ page }) => {
  await ouvrir(page, 'marquesauto');
  await expect(page.locator('#p-marquesauto .xp:not(.rc)')).toHaveCount(0);
  await expect(page.locator('#p-marquesauto .rc')).toHaveCount(12);
  await expect(page.locator('#p-marquesauto .cg')).toHaveCount(12 * 6);
  await page.locator('#p-marquesauto .pr a', { hasText: 'Peugeot' }).click();
  for (const sid of ['ma-peugeot-modeles', 'ma-peugeot-revision']) {
    const b = page.locator('#' + sid + ' .cg');
    await b.locator('.cg-go').click();
    for (let i = 1; i <= 6; i++) {
      await expect(b.locator('.qz-c')).toHaveCount(4);
      await b.locator('.qz-c').first().click();
      await expect(b.locator('.qz-c.ok')).toHaveCount(1);
      await b.locator('.cg-go').click();
    }
  }
  await ouvrir(page, 'histoireauto');
  await expect(page.locator('#p-histoireauto .rc')).toHaveCount(5);
  await expect(page.locator('#p-histoireauto .cg')).toHaveCount(7);
});

test('la mécanique moto garde « Explique avec tes mots »', async ({ page }) => {
  await ouvrir(page, 'moto');
  expect(await page.locator('#p-moto .xp').count()).toBeGreaterThan(10);
  await expect(page.locator('#p-moto .cg')).toHaveCount(2);   /* carnet d'entretien et contrôle technique */
});
