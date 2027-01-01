import { test, expect, ouvrir, voir } from './base.mjs';

test.use({ viewport: { width: 420, height: 900 } });

test.describe('schémas ajoutés aux cours', () => {
  test('moteur : une pièce cliquée s’allume avec sa ligne de la liste', async ({ page }) => {
    await ouvrir(page, 'automobile');
    await voir(page, '#eng');
    await page.click('#eng #piston', { force: true });
    await expect(page.locator('#piston')).toHaveClass(/nd-sel/);
    await expect(page.locator('#cycle dl.parts dt').first()).toHaveClass(/nd-on/);
    await page.click('#cycle dl.parts dt:nth-of-type(5)');
    expect(await page.locator('#eng .nd-sel').count()).toBeGreaterThanOrEqual(1);
  });

  test('vue d’ensemble de la voiture : chaque bouton allume une zone et affiche une phrase du cours', async ({ page }) => {
    await ouvrir(page, 'automobile');
    const boutons = page.locator('#nd-voiture button[data-k]');
    const n = await boutons.count();
    expect(n).toBeGreaterThan(5);
    for (let i = 0; i < n; i++) {
      await boutons.nth(i).click();
      await expect(page.locator('#nd-voiture .nd-on').first()).toBeAttached();
      expect((await page.locator('#nd-voiture .nd-ph').textContent()).trim().length).toBeGreaterThan(20);
    }
  });

  test('symptôme → cause : une ligne du tableau est mise en évidence', async ({ page }) => {
    await ouvrir(page, 'automobile');
    await voir(page, '#nd-sym-refroidissement');
    await page.click('#nd-sym-refroidissement button[data-k="2"]');
    await expect(page.locator('#refroidissement tr.nd-hl')).toHaveCount(1);
    await voir(page, '#nd-sym-electricite');
    await page.click('#nd-sym-electricite button[data-k="4"]');
    await expect(page.locator('#electricite tr.nd-hl')).toHaveCount(1);
  });

  test('Vigenère pas à pas, et frise des dates', async ({ page }) => {
    await ouvrir(page, 'cryptographie');
    for (let i = 0; i < 3; i++) await page.click('#nd-vn');
    await expect(page.locator('#nd-vs .nd-vl')).toHaveCount(18);      /* LES ELEVES ENTENDENT : 18 lettres */
    await page.fill('#v-key', 'LOUP');
    await page.fill('#v-in', 'E');
    await page.click('#nd-vn');
    await expect(page.locator('#nd-vo')).not.toBeEmpty();
    const dates = page.locator('#nd-frise button[data-k]');
    const n = await dates.count();
    expect(n).toBeGreaterThan(3);
    for (let i = 0; i < n; i++) {
      await dates.nth(i).click();
      expect((await page.locator('#nd-frise .nd-ph').textContent()).trim().length).toBeGreaterThan(20);
    }
  });

  test('mythologie : arbre des dieux, noms grecs et romains, Perséphone', async ({ page }) => {
    await ouvrir(page, 'mythologie');
    const dieux = page.locator('#nd-arbre button[data-k]');
    const n = await dieux.count();
    expect(n).toBeGreaterThan(100);
    for (let i = 0; i < n; i++) {
      await dieux.nth(i).click();
      expect((await page.locator('#nd-arbre .nd-ph').textContent()).trim().length).toBeGreaterThan(10);
    }
    /* la même personne s'allume à chaque endroit, avec ses parents et ses enfants */
    const zeus = page.locator('#nd-arbre button[data-k="zeus"]');
    await zeus.first().click();
    await expect(page.locator('#nd-arbre button[data-k="zeus"][aria-pressed="true"]')).toHaveCount(await zeus.count());
    await expect(page.locator('#nd-arbre .fa-pr')).toContainText('Parents : Cronos et Rhéa');
    await expect(page.locator('#nd-arbre .fa-pr')).toContainText('Avec Léto : Apollon et Artémis');
    await page.click('.fa-aller');
    await expect(page.locator('#nd-arbre .nd-t')).toBeInViewport();
    await voir(page, '#my-romains');
    await expect(page.locator('#nd-arbre')).toBeHidden();
    for (let i = 0; i < 4; i++) { await page.locator('#nd-rc button').first().click(); await page.click('#nd-rs'); }
    await expect(page.locator('#nd-rq')).not.toBeEmpty();
    await voir(page, '#my-persephone');
    await page.click('#nd-persephone button[data-k="4"]');
    await expect(page.locator('#nd-an .nd-h')).toHaveCount(4);
  });

  test('glossaire : toutes les entrées, filtre, lien vers le cours', async ({ page }) => {
    await ouvrir(page, 'glossaire');
    const total = await page.locator('#p-glossaire .gl-t').count();
    expect(total).toBeGreaterThan(50);
    await page.fill('#gl-q', 'soupape');
    const visibles = page.locator('#p-glossaire .gl-t:not([hidden])');
    expect(await visibles.count()).toBeGreaterThanOrEqual(1);
    expect(await visibles.count()).toBeLessThan(total);
    await visibles.locator('a').first().click();
    await expect.poll(() => page.evaluate(() => location.hash)).not.toBe('#glossaire');
  });
});
