/* Cours de bricolage : exercice de tri, chasse d'eau, tableau électrique, chevilles, porte, dépannage. */
import { test, expect, ouvrir } from './base.mjs';

test('le tri « je m’en occupe ou j’appelle » va jusqu’au résultat et recommence', async ({ page }) => {
  await ouvrir(page, 'bricolage');
  const z = page.locator('#br-tri');
  for (let i = 1; i <= 10; i++) {
    await expect(z).toContainText(`Situation ${i} sur 10`);
    await z.getByRole('button', { name: 'Je m’en occupe' }).click();
    await expect(z.locator('.x-msg')).toBeVisible();
    await z.locator('[data-n]').click();
  }
  await expect(z).toContainText('5 bonnes réponses sur 10');
  await z.getByRole('button', { name: 'Recommencer' }).click();
  await expect(z).toContainText('Situation 1 sur 10');
});

test('le tableau électrique : la méthode du cours trouve le circuit en défaut', async ({ page }) => {
  await ouvrir(page, 'bricolage');
  const z = page.locator('#br-tab');
  const dif = z.locator('[data-c="dif"]');
  await dif.click();                                           /* tout est levé : il retombe */
  await expect(dif).toHaveAttribute('aria-pressed', 'false');
  for (let i = 0; i < 6; i++) await z.locator(`[data-c="${i}"]`).click();
  await dif.click();
  await expect(dif).toHaveAttribute('aria-pressed', 'true');
  let trouve = false;
  for (let i = 0; i < 6 && !trouve; i++) {
    await z.locator(`[data-c="${i}"]`).click();
    trouve = (await dif.getAttribute('aria-pressed')) === 'false';
  }
  expect(trouve).toBe(true);
  await expect(z).toContainText('Trouvé');
  await z.getByRole('button', { name: 'Nouvelle panne' }).click();
  await expect(z.locator('[aria-pressed="true"]')).toHaveCount(6);
});

test('les schémas répondent à chaque choix', async ({ page }) => {
  await ouvrir(page, 'bricolage');
  for (const [groupe, sortie, n] of [['br-wcs', 'br-wct', 5], ['br-ps', 'br-pt', 4], ['br-bug', 'br-bugt', 8]]) {
    const vus = new Set();
    for (let i = 0; i < n; i++) {
      await page.locator(`#${groupe} [data-i="${i}"]`).click();
      vus.add(await page.locator('#' + sortie).innerText());
    }
    expect(vus.size, groupe).toBe(n);
  }
  for (let m = 0; m < 4; m++) for (let k = 0; k < 4; k++) {
    await page.locator(`#br-mur [data-i="${m}"]`).click();
    await page.locator(`#br-kg [data-i="${k}"]`).click();
    await expect(page.locator('#br-mut strong')).not.toBeEmpty();
    expect(await page.locator('#br-mud').innerHTML()).not.toMatch(/NaN|undefined/);
  }
  await page.locator('#br-g').fill('60');
  await expect(page.locator('#br-gj')).toHaveText('4,3 L');
});
