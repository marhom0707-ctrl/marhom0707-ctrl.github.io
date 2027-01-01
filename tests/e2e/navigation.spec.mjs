import fs from 'node:fs';
import { test, expect, ouvrir, registre, cours } from './base.mjs';

const familles = JSON.parse(fs.readFileSync(new URL('../../src/familles.json', import.meta.url), 'utf8'));
const dansFamille = familles.flatMap((f) => f.branches.flatMap((b) => b.rubriques.map((r) => r.cours).filter(Boolean)));

test.describe('ordinateur', () => {
  test('famille : accueil, Mécanique, Moto, puis retour par le fil', async ({ page }) => {
    await ouvrir(page);
    await page.locator('#p-accueil .hm-card[data-f="mecanique"]').click();
    await expect(page.locator('#p-mecanique .fam-b')).toHaveCount(2);
    await expect(page.locator('#p-mecanique .hm-card .db-prog')).toHaveCount(dansFamille.length);
    await expect(page.locator('.sitebar a[aria-current=page]')).toHaveAttribute('data-page', 'mecanique');
    await page.locator('#p-mecanique .hm-card[data-k="marques"]').click();
    await expect(page.locator('#p-marques .fil')).toContainText('Moto');
    await page.locator('#p-marques .fil a').click();
    await expect(page.locator('#p-mecanique')).toBeVisible();
    await page.goto('/#mecanique');
    await page.reload();
    await expect(page.locator('#p-mecanique .hm-card .db-prog')).toHaveCount(dansFamille.length);
    await expect(page.locator('#p-mecanique .hm-card[data-k="marques"] .meta')).toContainText('9 marques ·');
  });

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
    /* les cours d'une famille ont leur carte sur la page de la famille, et une seule carte pour tous à l'accueil */
    await expect(page.locator('#p-accueil .hm-card')).toHaveCount(registre.length - dansFamille.length + familles.length);
    await expect(page.locator('.hm-card[data-k]')).toHaveCount(cours.length);
    await expect(page.locator('.hm-card .db-prog')).toHaveCount(cours.length);
    await page.locator('.hm-card[data-k="echecs"]').click();
    await expect(page).toHaveURL(/#echecs$/);
    await expect(page.locator('#p-echecs')).toBeVisible();
  });

  test('la barre latérale liste les chapitres du cours ouvert et mène au chapitre', async ({ page }) => {
    await ouvrir(page, 'electronique');
    const liens = page.locator('#side-chap a');
    expect(await liens.count()).toBeGreaterThanOrEqual(10);
    const cible = liens.nth(3);
    const id = await cible.getAttribute('data-sec');
    await cible.click();
    await expect(cible).toHaveAttribute('aria-current', 'true');
    await expect.poll(() => page.evaluate((i) => Math.round(document.getElementById(i).getBoundingClientRect().top), id)).toBeLessThan(200);
  });

  test('cours par séance : programme, une séance à la fois, suivante, retour', async ({ page }) => {
    await ouvrir(page, 'moto');
    const vues = page.locator('#p-moto > section:visible');
    await expect(vues).toHaveCount(0);
    await expect(page.locator('#p-moto .pr-b')).toHaveCount(6);
    await page.locator('#p-moto .pr a', { hasText: 'Séance 3' }).click();
    await expect(page.locator('.sc-haut h1')).toContainText('Séance 3');
    await expect(page.locator('#mt-soupapes')).toBeVisible();
    await expect(page.locator('#mt-embrayage')).toBeHidden();
    await expect(page.locator('#side-chap a[aria-current=true]')).toHaveAttribute('data-sec', 'mt-soupapes');
    await page.locator('.sc-bas .ap').click();
    await expect(page.locator('#mt-embrayage')).toBeVisible();
    await page.click('#sb-prev');
    await expect(page.locator('.sc-haut h1')).toContainText('Séance 3');
    await page.locator('.sitebar a[data-page="moto"]').click();
    await expect(vues).toHaveCount(0);
    await page.locator('#p-moto .pr a').first().click();
    await page.locator('.sc-haut a').click();
    await expect(page.locator('#p-moto .pr')).toBeVisible();
  });

  test('un lien d’un autre cours ouvre la bonne séance', async ({ page }) => {
    await ouvrir(page, 'marques');
    await page.locator('#p-marques .pr a', { hasText: 'Yamaha' }).click();
    await page.locator('#mq-yamaha-savoir a[data-go="moto:mt-architectures"]').click();
    await expect(page.locator('#mt-architectures')).toBeInViewport();
    await expect(page.locator('.page.en-seance:not([hidden]) .sc-haut h1')).toContainText('Séance 2');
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

  test('la recherche accepte « oe » pour « œ » et surligne les mots accentués', async ({ page }) => {
    await ouvrir(page);
    for (const [q, mot] of [['oedipe', 'Œdipe'], ['soeur', 'sœur'], ['meduse', 'Méduse'], ['héra', 'Héra']]) {
      await page.fill('#hm-q', q);
      await expect(page.locator('#hm-res mark', { hasText: mot }).first()).toBeVisible();
    }
    await page.fill('#hm-q', 'mark & <b');
    await expect(page.locator('#hm-res b b')).toHaveCount(0);
  });

  test('cours par séance : rechargement et retour arrière gardent la séance et la hauteur de lecture', async ({ page }) => {
    await ouvrir(page, 'automobile');
    await page.locator('#p-automobile .pr a', { hasText: 'Séance 2' }).click();
    await expect(page).toHaveURL(/#automobile\/distribution$/);
    await page.evaluate(() => window.scrollTo(0, 900));
    await page.waitForTimeout(400);
    await page.reload();
    await expect(page.locator('#distribution')).toBeVisible();
    await expect.poll(() => page.evaluate(() => Math.abs(window.scrollY - 900))).toBeLessThan(5);
    await page.locator('#p-automobile .sc-bas a').last().click();
    await expect(page.locator('#huile')).toBeVisible();
    await page.goBack();
    await expect(page.locator('#distribution')).toBeVisible();
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(100);
    await page.goBack();
    await expect(page.locator('#p-automobile > section:visible')).toHaveCount(0);
    await page.goBack();
    await page.goForward();
    await expect(page.locator('#p-automobile .pr a').first()).toBeVisible();
    await page.goForward();
    await expect(page.locator('#distribution')).toBeVisible();
  });

  for (const theme of ['light', 'dark'])
    test(`en-têtes des cours lisibles (${theme})`, async ({ page }) => {
      await page.emulateMedia({ colorScheme: theme });
      for (const [c, sel] of [['mathematiques', '.note'], ['automobile', '.nd-t'], ['cryptographie', '.nd-t'], ['solfege', '.lvl']]) {
        await ouvrir(page, c);
        const r = await page.locator(`#p-${c} > header ${sel}`).first().evaluate((e) => {
          const cv = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
          const lum = (coul) => { cv.fillStyle = coul; cv.fillRect(0, 0, 1, 1); const v = Array.from(cv.getImageData(0, 0, 1, 1).data).slice(0, 3).map((x) => { x /= 255; return x <= .03928 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4; }); return .2126 * v[0] + .7152 * v[1] + .0722 * v[2]; };
          let f = e; while (getComputedStyle(f).backgroundColor === 'rgba(0, 0, 0, 0)') f = f.parentElement;
          const a = lum(getComputedStyle(e).color), b = lum(getComputedStyle(f).backgroundColor);
          return (Math.max(a, b) + .05) / (Math.min(a, b) + .05);
        });
        expect(r, `${c} ${sel}`).toBeGreaterThan(4.5);
      }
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

  test('Réviser ouvre l’onglet Révisions', async ({ page }) => {
    await ouvrir(page, 'automobile');
    await page.locator('#tabbar [data-tab=revisions]').tap();
    await expect(page.locator('#p-revisions')).toBeVisible();
    await expect(page.locator('#tabbar [data-tab=revisions]')).toHaveAttribute('aria-current', 'page');
    await expect(page.locator('#rv-jour .db-jour')).toBeInViewport();
  });
});
