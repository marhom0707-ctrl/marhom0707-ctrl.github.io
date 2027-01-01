/* Étiquettes des chapitres, « Raconte de mémoire », questions ratées, séries rapides. */
import { test, expect, ouvrir, voir, cours } from './base.mjs';

const stock = (page, cle) => page.evaluate((k) => JSON.parse(localStorage.getItem(k) || 'null'), cle);

test('chaque cours a ses étiquettes, et un seul entraînement de chaque sorte par chapitre', async ({ page }) => {
  await ouvrir(page);
  for (const c of cours) expect(await page.locator(`#p-${c.id} .savoir`).count(), c.id).toBeGreaterThan(0);
  const trop = await page.evaluate(() => Array.from(document.querySelectorAll('.page > section')).filter((s) => ['.savoir', '.xp', '.cg', '.sr'].some((k) => s.querySelectorAll(k).length > 1)).map((s) => s.id));
  expect(trop).toEqual([]);
  /* tout chapitre étiqueté « raconter » ou « fait » a son bloc */
  const manque = await page.evaluate(() => [['raconter', '.rc'], ['fait', '.cg']].flatMap(([t, k]) => Array.from(document.querySelectorAll(`.savoir [data-sv="${t}"]`)).map((e) => e.closest('section')).filter((s) => !s.querySelector(k)).map((s) => s.id)));
  expect(manque).toEqual([]);
});

test('raconter : ordre, mots-clés, note, puis retour dans les révisions', async ({ page }) => {
  await ouvrir(page, 'mythologie');
  await voir(page, '#my-cronos');
  const b = page.locator('#my-cronos .rc'), ordre = ['prédisent', 'avale', 'accoucher', 'emmaillotée'];
  await b.locator('.rc-go').click();
  await b.locator('.qz-c').filter({ hasNotText: ordre[0] }).first().click();
  await expect(b.locator('.rc-fb')).toContainText('plus tard');
  for (const m of ordre) await b.locator('.qz-c', { hasText: m }).click();
  await expect(b.locator('.rc-ok li')).toHaveCount(5);
  await expect(b).toContainText('1 erreur');
  await b.locator('.rc-suite').click();
  await expect(b.locator('.rc-mots li')).toHaveCount(5);
  await expect(b.locator('.rc-ok')).toHaveCount(0);
  await b.locator('.xp-in').fill('Cronos avale tout le monde');
  await b.locator('.rc-fini').click();
  await expect(b.locator('.xp-moi')).toHaveText('Cronos avale tout le monde');
  await b.locator('.db-r2').click();
  await expect(b).toContainText('reviendra');
  const store = await stock(page, 'mes-cours-cartes');
  expect(Object.keys(store)).toEqual(['exp:my-cronos']);
  await page.evaluate(() => { const s = JSON.parse(localStorage.getItem('mes-cours-cartes')); s['exp:my-cronos'].d = '2026-01-01'; localStorage.setItem('mes-cours-cartes', JSON.stringify(s)); });
  await page.reload();
  await ouvrir(page, 'revisions');
  await page.click('#db-go');
  const s = page.locator('#db-seance');
  await expect(s).toContainText('Raconte de mémoire');
  await expect(s.locator('.rc-mots li')).toHaveCount(5);
  await page.click('#db-show');
  await expect(s.locator('.rc-ok li')).toHaveCount(5);
});

test('faits : une question ratée revient dans les révisions, une question juste non', async ({ page }) => {
  await ouvrir(page, 'marques');
  await page.locator('#p-marques .pr a', { hasText: 'Yamaha' }).click();
  const b = page.locator('#mq-yamaha-histoire .cg');
  let bonnes = 0, ratees = 0;
  await b.locator('.cg-go').click();
  for (let i = 0; i < 40 && !(bonnes && ratees); i++) {
    await b.locator('.qz-c').first().click();
    const n = Object.keys((await stock(page, 'mes-cours-cartes')) || {}).length;
    if (await b.locator('.qz-c.ko').count()) { ratees++; await expect(b.locator('.cg-r')).toContainText('reviendra demain'); expect(n).toBeGreaterThan(0); }
    else { bonnes++; await expect(b.locator('.cg-r')).toHaveCount(0); if (!ratees) expect(n).toBe(0); }
    await b.locator('.cg-go').click();
  }
  expect(ratees).toBeGreaterThan(0);
  await page.evaluate(() => { const s = JSON.parse(localStorage.getItem('mes-cours-cartes')); for (const k in s) s[k].d = '2026-01-01'; localStorage.setItem('mes-cours-cartes', JSON.stringify(s)); });
  await page.reload();
  await ouvrir(page, 'revisions');
  await page.click('#db-go');
  await expect(page.locator('#db-seance')).toContainText('Marques de moto');
  await page.click('#db-show');
  await expect(page.locator('#db-seance .db-a')).not.toBeEmpty();
});

const SERIES = [['mythologie', 'my-romains', 16], ['solfege', 'so-sol', 12], ['solfege', 'so-clavier', 7], ['solfege', 'so-rythme', 8], ['electronique', 'el-code', 10], ['electronique', 'el-symboles', 8], ['echecs', 'ec-exo', 20], ['pokemon', 'pk-exo-noms', 20], ['pokemon', 'pk-exo-types', 20], ['pokemon', 'pk-exo-forces', 20], ['majorsystem', 'ms-code', 10]];
for (const [c, sid, n] of SERIES) test(`par cœur : série à choix, ${sid}`, async ({ page }) => {
  await ouvrir(page, c);
  await voir(page, '#' + sid);
  const b = page.locator('#' + sid + ' .sr');
  await b.locator('.sr-go').click();
  for (let i = 1; i <= n; i++) {
    await expect(b.locator('.sr-t span')).toHaveText(`${i} sur ${n}`);
    const L = b.locator('.qz-c');
    expect(new Set(await L.allTextContents()).size).toBe(await L.count());
    await L.first().click();
    await expect(b.locator('.qz-c.ok').or(b.locator('.sr-s')).or(b.locator('.qz-c:enabled').first()).first()).toBeVisible();
    await page.waitForTimeout(20);
    if (await b.locator('.sr-n').count()) await b.locator('.sr-n').click();
  }
  await expect(b.locator('.sr-s')).toContainText('sur ' + n);
  await expect(b).toContainText('Automatiques');
  expect(Object.keys(Object.values(await stock(page, 'mes-cours-series'))[0])).toHaveLength(n);
});

test('par cœur : série de mémoire du Major System, sans toucher au suivi', async ({ page }) => {
  await ouvrir(page, 'majorsystem');
  for (const sid of ['ms-exo', 'ms-ck-exo']) {
    const b = page.locator('#' + sid + ' .sr');
    await b.locator('.sr-go').click();
    for (let i = 0; i < 20; i++) {
      await b.locator('.sr-su').click();
      await expect(b.locator('.sr-r')).not.toBeEmpty();
      await b.locator(i % 2 ? '.sr-oui' : '.sr-non').click();
    }
    await expect(b.locator('.sr-s')).toContainText('10 sur 20');
  }
  expect(await stock(page, 'ms-progress-v2')).toBeNull();
});
