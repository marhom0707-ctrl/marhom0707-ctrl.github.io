import { test, expect, ouvrir, registre, cours } from './base.mjs';

test.describe('ordinateur', () => {
  test('chaque page s’affiche sans erreur, avec son lien allumé dans la barre latérale', async ({ page }) => {
    for (const c of registre) {
      await ouvrir(page, c.id);
      await expect(page.locator(`#p-${c.id}`)).toBeVisible();
      await expect(page.locator(`#p-${c.id} h1`).first()).toBeVisible();
      await expect(page.locator('.sitebar a[aria-current=page]')).toHaveAttribute('data-page', c.id);
      await expect(page.locator('html')).toHaveAttribute('data-page', c.id);
    }
  });

  test('une adresse inconnue renvoie à l’accueil', async ({ page }) => {
    await page.goto('/#nimporte-quoi');
    await expect(page.locator('#p-accueil')).toBeVisible();
  });

  test('l’accueil montre une carte par cours, avec sa progression', async ({ page }) => {
    await ouvrir(page);
    await expect(page.locator('.hm-card')).toHaveCount(registre.length);
    await expect(page.locator('.hm-card[data-k]')).toHaveCount(cours.length);
    await expect(page.locator('.hm-card .db-prog')).toHaveCount(cours.length);
    await page.locator('.hm-card[data-k="echecs"]').click();
    await expect(page).toHaveURL(/#echecs$/);
    await expect(page.locator('#p-echecs')).toBeVisible();
  });

  test('la barre latérale liste les chapitres du cours ouvert et mène au chapitre', async ({ page }) => {
    await ouvrir(page, 'moto');
    const liens = page.locator('#side-chap a');
    expect(await liens.count()).toBeGreaterThanOrEqual(10);
    const cible = liens.nth(3);
    const id = await cible.getAttribute('data-sec');
    await cible.click();
    await expect(cible).toHaveAttribute('aria-current', 'true');
    await expect.poll(() => page.evaluate((i) => Math.round(document.getElementById(i).getBoundingClientRect().top), id)).toBeLessThan(200);
  });

  test('la recherche : touche /, résultats, Entrée ouvre le premier, Échap ferme', async ({ page }) => {
    await ouvrir(page, 'moto');
    await page.keyboard.press('/');
    await expect(page.locator('#srch.on')).toBeVisible();
    await expect(page.locator('#srch-in')).toBeFocused();
    await page.keyboard.type('vilebrequin');
    await expect(page.locator('#srch-out a').first()).toBeVisible();
    expect(await page.locator('#srch-out a').count()).toBeGreaterThan(3);
    await page.keyboard.press('Enter');
    await expect(page.locator('#srch.on')).toHaveCount(0);
    await page.keyboard.press('/');
    await page.keyboard.press('Escape');
    await expect(page.locator('#srch.on')).toHaveCount(0);
  });

  test('la recherche de l’accueil trouve un mot du glossaire', async ({ page }) => {
    await ouvrir(page);
    await page.fill('#hm-q', 'came');
    await expect(page.locator('#hm-res a').first()).toBeVisible();
    await page.fill('#hm-q', 'zzzzqqq');
    await expect(page.locator('#hm-res')).toContainText('Rien trouvé');
  });

  test('la barre du chapitre suit la lecture et passe d’un chapitre à l’autre', async ({ page }) => {
    await ouvrir(page, 'automobile');
    await expect(page.locator('#subbar')).toBeVisible();
    await expect(page.locator('#sb-crs')).toHaveText('Mécanique auto');
    await page.click('#sb-next');
    await expect.poll(() => page.locator('#sb-txt').innerText()).not.toBe('Sommaire');
    const titre = await page.locator('#sb-txt').innerText();
    await page.click('#sb-next');
    await expect.poll(() => page.locator('#sb-txt').innerText()).not.toBe(titre);
  });

  test('la reprise de lecture ramène au dernier chapitre', async ({ page }) => {
    await ouvrir(page, 'moto');
    await page.click('#sb-next');
    await expect.poll(() => page.evaluate(() => localStorage.getItem('mes-cours-reprise'))).toContain('"p":"moto"');
    await ouvrir(page);
    await expect(page.locator('.hm-resume')).toBeVisible();
    await page.locator('.hm-resume').click();
    await expect(page.locator('#p-moto')).toBeVisible();
  });
});

test.describe('téléphone', () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });

  test('barre du bas à la place de la barre latérale', async ({ page }) => {
    await ouvrir(page, 'automobile');
    await expect(page.locator('#tabbar')).toBeVisible();
    await expect(page.locator('#side')).toBeHidden();
  });

  test('Cours : la liste de tous les cours, puis le cours choisi', async ({ page }) => {
    await ouvrir(page, 'automobile');
    await page.locator('#tabbar [data-tab=cours]').tap();
    await expect(page.locator('.sh-courses a')).toHaveCount(registre.length);
    await page.locator('.sh-courses a', { hasText: 'Échecs' }).tap();
    await expect(page).toHaveURL(/#echecs$/);
    await expect(page.locator('#p-echecs')).toBeVisible();
  });

  test('Sommaire : le tiroir liste les chapitres du cours', async ({ page }) => {
    await ouvrir(page, 'echecs');
    await page.locator('#sb-title').tap();
    await expect(page.locator('#sheet.on')).toBeVisible();
    await expect(page.locator('#sh-title')).toContainText('Échecs');
    await page.locator('.sh-g a').first().tap();
    await expect(page.locator('#sheet.on')).toHaveCount(0);
  });

  test('Chercher ouvre la recherche en plein écran', async ({ page }) => {
    await ouvrir(page, 'automobile');
    await page.locator('#tabbar [data-tab=search]').tap();
    await page.fill('#srch-in', 'roque');
    await expect(page.locator('#srch-out a').first()).toBeVisible();
    await page.locator('#srch-x').tap();
    await expect(page.locator('#srch.on')).toHaveCount(0);
  });

  test('Réviser ramène au tableau de bord de l’accueil', async ({ page }) => {
    await ouvrir(page, 'automobile');
    await page.locator('#tabbar [data-tab=revise]').tap();
    await expect(page.locator('#p-accueil')).toBeVisible();
    await expect(page.locator('#db')).toBeInViewport();
  });
});
