import { test, expect, ouvrir } from './base.mjs';

test.use({ viewport: { width: 420, height: 900 } });

test('solfège : cercle, clavier, portées, exercices montés', async ({ page }) => {
  await ouvrir(page, 'solfege');
  expect(await page.locator('#so-circle-box .note-node').count()).toBeGreaterThan(5);
  expect(await page.locator('#so-piano .key').count()).toBeGreaterThan(10);
  expect(await page.locator('.so-exo').count()).toBeGreaterThanOrEqual(6);
  expect(await page.locator('[data-so-staff] svg').count()).toBeGreaterThan(0);
  await page.click('#so-sharps');
  await expect(page.locator('#so-circle-box .note-node')).toHaveCount(12);
});

test('solfège : un exercice démarre et avance', async ({ page }) => {
  await ouvrir(page, 'solfege');
  const exo = page.locator('.so-exo[data-lecon="couleurs"]');
  await exo.scrollIntoViewIfNeeded();
  await exo.locator('.so-go').click();
  await expect(exo.locator('.step-count')).toContainText('Étape 1 /');
  await exo.locator('.continue-btn').click();
  await expect(exo.locator('.step-count')).toContainText('Étape 2 /');
});

test('solfège : lecture de partitions et suivi', async ({ page }) => {
  await ouvrir(page, 'solfege');
  await page.click('#so-lecture-box .clef-btn[data-clef="sol"]');
  await page.click('#so-lecture-box .level-btn[data-level="1"]');
  await page.locator('#so-lecture-box .ring-answer .note-node').first().click({ force: true });
  await expect(page.locator('#so-lecture-box .drill-stats')).toContainText(/\d/);
  await expect(page.locator('#so-suivi-box')).not.toBeEmpty();
  await expect.poll(() => page.evaluate(() => !!localStorage.getItem('solfege-progress-v1'))).toBe(true);
  await ouvrir(page);
  await expect(page.locator('.hm-card[data-k="solfege"]')).toBeVisible();
});
