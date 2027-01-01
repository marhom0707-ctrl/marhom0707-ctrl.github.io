import { test, expect, ouvrir } from './base.mjs';

const lire = (page, k) => page.evaluate((c) => JSON.parse(localStorage.getItem(c)), k);
const onglet = (page, nom) => page.getByRole('tab', { name: nom }).click();
const ids = (page) => page.evaluate(() => { const v = new Set(), d = []; document.querySelectorAll('[id]').forEach((e) => { if (v.has(e.id)) d.push(e.id); v.add(e.id); }); return d; });

test('accueil : le nombre de cartes et un bouton vers l’onglet', async ({ page }) => {
  await ouvrir(page);
  await expect(page.locator('#db .db-puce')).toHaveCount(0);
  await page.click('#db-vers');
  await expect(page.locator('#p-revisions')).toBeVisible();
  await expect(page.locator('.sitebar a[aria-current=page]')).toHaveAttribute('data-page', 'revisions');
  await expect(page.getByRole('tab')).toHaveCount(6);
});

test('séance selon le temps : 5 minutes font 15 cartes de cours', async ({ page }) => {
  await ouvrir(page, 'revisions');
  await page.evaluate(() => localStorage.setItem('mes-cours-reglages', JSON.stringify({ tout: { automobile: true, moto: true }, nouvelles: 30 })));
  await page.reload();
  const jour = page.locator('#rv-jour .db-jour');
  await expect(jour).toContainText(/30\s*cartes/);
  await page.locator('.db-puce', { hasText: '5 min' }).first().click();
  await expect(jour).toContainText(/15\s*cartes/);
  await expect(jour).toContainText('environ 5 min · 15 autres ensuite');
  await page.click('#db-go');
  await expect(page.locator('#db-seance')).toContainText('carte 1 sur 15');
});

test('s’entraîner : l’exercice est emprunté au cours, puis rendu', async ({ page }) => {
  await ouvrir(page, 'revisions');
  const avant = await ids(page);
  await onglet(page, 'S’entraîner');
  await page.locator('#rv-entrainer [data-mat=automobile]').click();
  await page.locator('[data-ex=huile]').click();
  const bloc = page.locator('#rv-entrainer .xp');
  await bloc.locator('.xp-go').click();
  await bloc.locator('.xp-fini').click();
  await bloc.locator('.db-r2').click();
  expect(Object.keys(await lire(page, 'mes-cours-cartes'))).toEqual(['exp:huile']);
  await expect(page.locator('#huile .xp')).toHaveCount(0);
  await page.locator('.rv-relire a').click();
  await expect(page.locator('#huile > .xp')).toBeVisible();
  for (const t of ['À raconter', 'Faits à connaître', 'Par cœur']) {
    await ouvrir(page, 'revisions');
    await onglet(page, 'S’entraîner');
    await page.locator('.rv-porte', { hasText: t }).click();
    await page.locator('.rv-hasard').click();
    await expect(page.locator('.rv-bloc > *').first()).toBeVisible();
    await onglet(page, 'Aujourd’hui');
  }
  expect(await ids(page)).toEqual(avant);      /* aucun identifiant doublé par l'emprunt */
});

test('points faibles : une question de quiz ratée y arrive et se retravaille', async ({ page }) => {
  await ouvrir(page, 'revisions');
  await onglet(page, 'Points faibles');
  await expect(page.locator('#rv-faibles')).toContainText('Rien à signaler');
  await onglet(page, 'Grand quiz');
  await page.locator('#rv-quiz [data-n="5"]').click();
  await page.locator('#rv-quiz [data-mat=mathematiques]').click();
  await page.click('[data-go-quiz]');
  let ratees = 0;
  for (let i = 0; i < 5; i++) {
    await page.locator('#rv-quiz .qz-c').first().click();
    ratees += await page.locator('#rv-quiz .qz-c.ko').count();
    await page.click('#rv-quiz [data-suite]');
  }
  await expect(page.locator('#rv-quiz .qz-score')).toHaveText(`${5 - ratees} sur 5`);
  expect((await lire(page, 'mes-cours-quiz'))['grand-5']).toMatchObject({ best: 5 - ratees, total: 5, essais: 1 });
  expect(Object.keys((await lire(page, 'mes-cours-cartes')) || {})).toHaveLength(ratees);
  test.skip(!ratees, 'cinq bonnes réponses au hasard');
  await onglet(page, 'Points faibles');
  await expect(page.locator('#rv-faibles .rv-f li')).toHaveCount(ratees);
  await expect(page.locator('#rv-faibles')).toContainText('Ratée la dernière fois');
  const avant = await lire(page, 'mes-cours-cartes');
  await page.click('[data-seance]');
  await page.click('#db-show');
  await page.click('.db-r3');
  expect(await lire(page, 'mes-cours-cartes')).toEqual(avant);      /* déjà vue aujourd'hui : la date ne bouge pas */
});

test('tier list : classer par la fiche, en glissant, puis retirer', async ({ page }) => {
  await ouvrir(page, 'revisions');
  await onglet(page, 'Mes niveaux');
  const rang = (p) => page.locator(`.rv-rang[data-p="${p}"]`);
  await rang('').locator('[data-id=cryptographie]').click();
  await page.locator('.rv-pal[data-a=m][data-p=A]').click();
  await page.locator('.rv-pal[data-a=c][data-p=S]').click();
  await page.keyboard.press('Escape');
  await expect(rang('A').locator('[data-id=cryptographie]')).not.toHaveClass(/rv-prop/);
  await page.locator('[data-id=pokemon]').dragTo(rang('D'));
  await expect(rang('D')).toContainText('Pokémon');
  await page.locator('[data-axe=c]').click();
  await expect(rang('S')).toContainText('Cryptographie');
  await expect(page.locator('.rv-tier')).not.toContainText('Major System');      /* que du par cœur : rien à comprendre */
  await rang('S').locator('[data-id=cryptographie]').click();
  await page.locator('[data-retirer=c]').click();
  await page.locator('[data-voir]').click();
  await expect(rang('').locator('.rv-ch')).toHaveCount(6);
  const n = await lire(page, 'mes-cours-niveaux');
  expect([n.cryptographie.m.p, n.cryptographie.c.p, n.pokemon.m.p]).toEqual(['A', null, 'D']);
  /* un par un */
  await page.click('#rv-niveaux [data-suite]');
  await expect(page.locator('.rv-dlg')).toContainText('1 sur 6');
  await page.locator('.rv-pal[data-a=c][data-p=D]').click();
  await page.click('[data-suivant]');
  await expect(page.locator('.rv-dlg')).toContainText('2 sur 6');
  await page.keyboard.press('Escape');
  await onglet(page, 'Points faibles');
  await expect(page.locator('#rv-faibles')).toContainText('Compréhension D');
});

test('carte de la mémoire : une case par chapitre, d’après les réponses', async ({ page }) => {
  await ouvrir(page, 'revisions');
  await onglet(page, 'Mes niveaux');
  await page.locator('[data-vue=carte]').click();
  await expect(page.locator('.rv-cm .rv-case:not([data-etat=vide])')).toHaveCount(0);
  await page.evaluate(() => localStorage.setItem('mes-cours-series', JSON.stringify({ 'f:mq-yamaha-histoire': Object.fromEntries([1, 2, 3, 4, 5].map((i) => [i, { t: 1, v: 1, d: new Date().toISOString().slice(0, 10) }])) })));
  await onglet(page, 'Aujourd’hui'); await onglet(page, 'Mes niveaux');
  await expect(page.locator('.rv-case[data-id=mq-yamaha-histoire]')).toHaveAttribute('data-etat', 'solide');
});

test('frise : huit dates à placer, une date ratée devient une carte', async ({ page }) => {
  await ouvrir(page, 'revisions');
  await onglet(page, 'Dates et noms');
  await expect(page.locator('.rv-date')).toHaveCount(1);
  for (let i = 0; i < 8; i++) await page.locator('.rv-trou button').first().click();
  await expect(page.locator('.rv-date')).toHaveCount(9);
  const an = await page.locator('.rv-date').evaluateAll((L) => L.map((e) => e.classList.contains('ko')));
  const cartes = Object.keys((await lire(page, 'mes-cours-cartes')) || {});
  expect(cartes).toHaveLength(an.filter(Boolean).length);
  /* les cartes créées se retrouvent toutes dans les points faibles */
  await onglet(page, 'Points faibles');
  if (cartes.length) await expect(page.locator('#rv-faibles .rv-f li')).toHaveCount(cartes.length);
});

test('photos : étiquette puis case, et correction', async ({ page }) => {
  await ouvrir(page, 'revisions');
  await onglet(page, 'Dates et noms');
  await page.locator('[data-jeu=photos]').click();
  await page.locator('#rv-frise [data-mat=mythologie]').click();
  const n = await page.locator('.rv-ph').count();
  expect(n).toBe(4);
  for (let i = 0; i < n; i++) { await page.locator('.rv-banque [data-v]').first().click(); await page.locator(`.rv-slot[data-i="${i}"]`).click(); }
  await page.click('[data-verifier]');
  await expect(page.locator('.rv-jeu .rv-ret')).toContainText(/\d sur 4/);
});

test('grand quiz de mémoire : on se juge soi-même', async ({ page }) => {
  await ouvrir(page, 'revisions');
  await onglet(page, 'Grand quiz');
  await page.locator('#rv-quiz [data-n="5"]').click();
  await page.locator('[data-mem="1"]').click();
  for (const g of ['comprendre', 'culture', 'chiffres', 'noms']) await page.locator(`[data-genre=${g}]`).click();
  await page.click('[data-go-quiz]');
  for (let i = 0; i < 5; i++) { await expect(page.locator('#rv-quiz .eyebrow')).toContainText('Dates'); await page.click('[data-montrer]'); await page.click('[data-su="1"]'); }
  await expect(page.locator('#rv-quiz .qz-score')).toHaveText('5 sur 5');
  await expect(page.locator('#rv-quiz')).toContainText('Premier score');
});
