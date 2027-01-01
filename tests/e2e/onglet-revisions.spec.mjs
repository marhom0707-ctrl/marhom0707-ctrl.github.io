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
  await expect(page.getByRole('tab')).toHaveCount(7);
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
  await expect(page.locator('#rv-faibles section', { hasText: 'Ce que tu oublies' }).locator('li')).toHaveCount(ratees);
  await expect(page.locator('#rv-faibles')).toContainText('Ratée la dernière fois');
  const avant = await lire(page, 'mes-cours-cartes');
  await page.click('[data-seance]');
  await page.click('#db-show');
  await page.click('.db-r3');
  expect(await lire(page, 'mes-cours-cartes')).toEqual(avant);      /* déjà vue aujourd'hui : la date ne bouge pas */
});

test('tier lists : toutes les matières, puis une par matière, calculées d’après les réponses', async ({ page }) => {
  await ouvrir(page, 'revisions');
  await onglet(page, 'Mes niveaux');
  const rang = (p) => page.locator(`.rv-rang[data-p="${p}"]`);
  await expect(rang('').locator('.rv-ch')).toHaveCount(16);            /* rien d'évalué : aucune matière n'est mal classée */
  await expect(page.locator('.rv-rang:not([data-p=""]) .rv-ch')).toHaveCount(0);
  /* quatre explications en cryptographie : trois bonnes, une ratée */
  await page.evaluate(() => {
    const l = new Date().toISOString().slice(0, 10), c = (s, n) => ({ s, df: 5, i: 1, d: '2099-01-01', l, n, ef: 2.5 });
    localStorage.setItem('mes-cours-cartes', JSON.stringify({ 'exp:c-rsa': c(40, 3), 'exp:c-cesar': c(40, 3), 'exp:c-vigenere': c(40, 3), 'exp:huile': c(0.2, 0) }));
  });
  await onglet(page, 'Aujourd’hui'); await onglet(page, 'Mes niveaux');
  await page.locator('[data-axe=c]').click();
  await expect(rang('S').locator('.rv-ch')).toHaveText(/Cryptographie\s*3\/6/);
  await expect(rang('').locator('[data-cours=automobile]')).toContainText('1/');      /* un seul chapitre : pas assez pour juger la matière */
  await expect(page.locator('.rv-tier')).not.toContainText(['Major System']);
  await rang('S').locator('.rv-ch').click();
  await expect(page.locator('.rv-titre')).toHaveText('Cryptographie · compréhension');
  await expect(rang('S').locator('.rv-ch')).toHaveCount(3);
  await expect(rang('').locator('.rv-ch')).toHaveCount(3);
  await page.locator('.rv-mats [data-cours=automobile]').click();
  await rang('D').locator('[data-id=huile]').click();
  await expect(page.locator('.rv-dlg')).toContainText('D’après : ta dernière explication.');
  await page.locator('.rv-dlg [data-ex]').click();
  await expect(page.locator('#rv-entrainer .rv-bloc .xp')).toBeVisible();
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
  if (cartes.length) await expect(page.locator('#rv-faibles section', { hasText: 'Ce que tu oublies' }).locator('li')).toHaveCount(cartes.length);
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

test('calendrier : révisions faites, révisions à venir, filtre et détail du jour', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2027-01-15T10:00:00'));
  await ouvrir(page, 'revisions');
  await onglet(page, 'Calendrier');
  await expect(page.locator('#rv-calendrier')).toContainText('Aucune carte pour l’instant');
  await page.evaluate(() => {
    const c = (d, l, n = 2) => ({ s: 10, df: 5, i: 5, d, l, n, ef: 2.5 });
    localStorage.setItem('mes-cours-cartes', JSON.stringify({ 'exp:huile': c('2027-01-13', '2027-01-05'), 'exp:c-rsa': c('2027-01-20', '2027-01-08'), 'exp:c-cesar': c('2027-02-03', '2027-01-08') }));
  });
  await onglet(page, 'Aujourd’hui'); await onglet(page, 'Calendrier');
  const jour = (j) => page.locator(`[data-jour="2027-01-${j}"]`), detail = page.locator('.rv-jour-d');
  await expect(jour('15').locator('b')).toHaveText('1');
  await expect(detail).toContainText('1 attendait déjà avant aujourd’hui');
  await jour('20').click();
  await expect(detail).toContainText('Mercredi 20 janvier');
  await expect(detail.locator('details')).toHaveText(/Cryptographie/);
  await jour('08').click();
  await expect(detail).toContainText('Au moins 2 cartes vues');
  await page.locator('#rv-calendrier [data-mat=automobile]').click();
  await expect(jour('20').locator('b')).toHaveText('');
  await page.locator('#rv-calendrier [data-mat=""]').click();
  await page.click('[data-mois="1"]');
  await expect(page.locator('.rv-mois h2')).toHaveText('Février 2027');
  await expect(page.locator('[data-jour="2027-02-03"] b')).toHaveText('1');
  await expect(page.locator('[data-mois="1"]')).toBeDisabled();
  /* une révision faite entre dans le journal */
  await onglet(page, 'Aujourd’hui');
  await page.click('#db-go'); await page.click('#db-show'); await page.click('.db-r2');
  expect(await lire(page, 'mes-cours-journal')).toEqual({ '2027-01-15': { automobile: { v: 1, s: 1 } } });
});

test('pause : un jour, chaque semaine, entre deux dates ; les dates des cartes ne bougent pas', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2027-01-15T10:00:00'));      /* un vendredi */
  await ouvrir(page, 'revisions');
  const cartes = { 'exp:huile': { s: 10, df: 5, i: 5, d: '2027-01-15', l: '2027-01-05', n: 2, ef: 2.5 } };
  await page.evaluate((c) => localStorage.setItem('mes-cours-cartes', JSON.stringify(c)), cartes);
  await page.reload();
  await onglet(page, 'Calendrier');
  const jour = (j) => page.locator(`[data-jour="2027-01-${j}"]`);
  await page.click('[data-pauser]');
  await expect(jour('15')).toHaveText(/pause/);
  await expect(jour('16').locator('b')).toHaveText('1');
  await page.click('[data-repos="5"]'); await page.click('[data-repos="6"]');
  await expect(jour('18').locator('b')).toHaveText('1');
  await onglet(page, 'Aujourd’hui');
  await expect(page.locator('#rv-jour .db-jour')).toContainText(/En pause\s*Reprise dans 3 jours. 1 carte à revoir t’attend/);
  await onglet(page, 'Calendrier');
  await page.fill('#rv-du', '2027-01-18'); await page.fill('#rv-au', '2027-01-17');
  await page.click('[data-pause-dates]');
  await expect(page.locator('#rv-pause-msg')).not.toBeEmpty();
  await page.fill('#rv-au', '2027-01-22'); await page.click('[data-pause-dates]');
  await expect(jour('25').locator('b')).toHaveText('1');
  await expect(page.locator('.rv-lp li')).toHaveCount(2);
  await page.locator('.rv-lp button').last().click();
  await expect(jour('18').locator('b')).toHaveText('1');
  expect(await lire(page, 'mes-cours-cartes')).toEqual(cartes);
  /* réviser quand même */
  await onglet(page, 'Aujourd’hui');
  await page.click('#db-go'); await page.click('#db-show'); await page.click('.db-r2');
  await expect(page.locator('#db-seance')).toContainText('Séance terminée');
  await ouvrir(page);
  await expect(page.locator('#db')).toContainText('En pause');
});
