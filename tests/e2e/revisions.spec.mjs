import { test, expect, ouvrir, voir } from './base.mjs';

const lireCle = (page, k) => page.evaluate((c) => JSON.parse(localStorage.getItem(c)), k);
const jourDans = (n) => { const d = new Date(); d.setDate(d.getDate() + n); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
const puce = (page, nom) => page.locator('.db-puce', { hasText: nom });
async function preparer(page, reglages, cartes) {
  await ouvrir(page, 'revisions');
  await page.evaluate(([r, c]) => { localStorage.setItem('mes-cours-reglages', JSON.stringify(r)); if (c) localStorage.setItem('mes-cours-cartes', JSON.stringify(c)); }, [reglages, cartes]);
  await page.reload();
  await page.locator('#rv-jour .db-jour').waitFor();
}
/* cours des cartes d'une séance, dans l'ordre de passage */
async function faireSeance(page, note = 2) {
  const noms = [];
  while (await page.locator('#db-show').count()) {
    noms.push((await page.locator('#db-seance .db-top .db-mut').textContent()).split(' · ')[0]);
    await page.click('#db-show');
    await page.click('.db-r' + note);
  }
  return noms;
}

test('thèmes : seules les cartes des cours choisis passent, et le choix est gardé', async ({ page }) => {
  await preparer(page, { tout: { automobile: true, moto: true, bricolage: true } });
  await puce(page, 'Mécanique moto').click();
  await puce(page, 'Bricolage').click();
  await puce(page, 'Thème par thème').click();
  await page.reload();
  await expect(puce(page, 'Mécanique moto')).toHaveAttribute('aria-pressed', 'true');
  await expect(puce(page, 'Mécanique auto')).toHaveAttribute('aria-pressed', 'false');
  await page.click('#db-go');
  const noms = await faireSeance(page);
  expect(noms).toEqual([...Array(5).fill('Mécanique moto'), ...Array(5).fill('Bricolage maison')]);
});

test('parties d’un cours : une seule séance du cours peut être révisée', async ({ page }) => {
  await preparer(page, { tout: { moto: true } });
  await puce(page, 'Mécanique moto').click();
  await expect(page.locator('#rv-jour .db-jour')).toContainText(/10\s*cartes/);
  await page.locator('.db-parties .db-puce', { hasText: 'Séance 2' }).click();
  await expect(page.locator('#rv-jour .db-jour')).toContainText(/8\s*cartes/);
  await page.locator('.db-parties .db-puce', { hasText: 'Tout le cours' }).click();
  await puce(page, 'Tous').click();
  await expect(page.locator('.db-parties')).toHaveCount(0);
  expect((await lireCle(page, 'mes-cours-reglages')).choix).toEqual({});
});

test('aléatoire par défaut : les nouvelles cartes viennent de tous les cours', async ({ page }) => {
  await preparer(page, { tout: { automobile: true, moto: true, electronique: true } });
  await expect(puce(page, 'Aléatoire')).toHaveAttribute('aria-pressed', 'true');
  await page.click('#db-go');
  expect(new Set(await faireSeance(page)).size).toBe(3);
});

test('thème sans carte active : on peut l’activer sur place', async ({ page }) => {
  await preparer(page, { choix: { moto: [] } });
  await page.click('#db-activer');
  await expect(page.locator('#rv-jour .db-jour')).toContainText(/10\s*cartes/);
});

test('ancienne progression : mêmes dates, puis passage au nouveau calcul', async ({ page }) => {
  await preparer(page, { tout: { moto: true }, nouvelles: 5 });
  await page.click('#db-go');
  await faireSeance(page);
  /* les mêmes cartes, telles que l'ancien calcul les écrivait */
  await page.evaluate(([l, hier, loin]) => {
    const s = JSON.parse(localStorage.getItem('mes-cours-cartes'));
    Object.keys(s).forEach((k, i) => { s[k] = { n: 4, ef: 2.5, i: 60, l, d: i < 2 ? hier : loin }; });
    localStorage.setItem('mes-cours-cartes', JSON.stringify(s));
  }, [jourDans(-61), jourDans(-1), jourDans(12)]);
  await page.reload();
  await expect(page.locator('#rv-jour .db-jour')).toContainText('2 à revoir');
  await expect(page.locator('.db-cours', { has: page.locator('[data-c="moto"]') })).toContainText('5 maîtrisées');
  await page.click('#db-go');
  await faireSeance(page);
  const c = Object.values(await lireCle(page, 'mes-cours-cartes'));
  expect(c.filter((x) => x.s > 60 && x.df >= 1 && x.d > jourDans(60))).toHaveLength(2);
  expect(c.filter((x) => x.s === undefined && x.d === jourDans(12))).toHaveLength(3);
  /* plus rien de prévu aujourd'hui : on peut avancer les suivantes */
  await page.click('#db-ferme');
  await page.click('#db-avance');
  expect(await faireSeance(page)).toHaveLength(3);
});

test('réglages : mémoire visée et nouvelles cartes par jour', async ({ page }) => {
  await preparer(page, { tout: { moto: true } });
  await page.locator('#rv-jour a', { hasText: 'ouvrir le calendrier' }).click();
  await page.selectOption('#db-nouv', '5');
  await expect(page.locator('#rv-jour .db-jour')).toContainText(/5\s*cartes/);
  const prev = page.locator('.rv-prev'), avant = await prev.textContent();
  await page.selectOption('#db-ret', '0.95');
  await expect(prev).not.toHaveText(avant);      /* l'estimation suit le réglage */
  expect(await lireCle(page, 'mes-cours-reglages')).toMatchObject({ nouvelles: 5, retention: 0.95 });
});

test('explique avec tes mots : dans le chapitre, puis dans les révisions', async ({ page }) => {
  await ouvrir(page, 'automobile');
  await voir(page, '#huile');
  const bloc = page.locator('#huile .xp');
  await bloc.locator('.xp-go').click();
  await bloc.locator('.xp-in').fill('L’huile graisse <b>et</b> refroidit.');
  await bloc.locator('.xp-fini').click();
  await expect(bloc.locator('.xp-moi')).toHaveText('L’huile graisse <b>et</b> refroidit.');
  await expect(bloc.locator('.xp-pts')).toContainText('Refroidir');
  await expect(bloc.locator('.db-r b')).toHaveText(['À revoir', 'Difficile', 'Moyen', 'Facile']);
  await bloc.locator('.db-r1').click();
  await expect(bloc).toContainText('Noté : difficile. Ce chapitre reviendra demain');
  expect(JSON.stringify(await page.evaluate(() => ({ ...localStorage })))).not.toContain('graisse');

  await page.evaluate((h) => { const s = JSON.parse(localStorage.getItem('mes-cours-cartes')); s['exp:huile'].d = h; localStorage.setItem('mes-cours-cartes', JSON.stringify(s)); }, jourDans(0));
  await ouvrir(page, 'revisions');
  await page.click('#db-go');
  await expect(page.locator('#db-seance')).toContainText('Explique avec tes mots');
  await page.fill('#db-brouillon', 'mon essai');
  await page.click('#db-show');
  await expect(page.locator('#db-seance .xp-moi')).toHaveText('mon essai');
  await page.locator('.xp-cours summary').click();
  await expect(page.locator('.xp-cours .db-a')).toContainText('cinq rôles');
  await expect(page.locator('.xp-cours [id]')).toHaveCount(0);   /* la copie du chapitre ne double aucun identifiant */
  await page.click('.db-r2');
  await expect(page.locator('#db-seance')).toContainText('Séance terminée');
});

test('explique avec tes mots : pas sous les sources, exercices et questions de révision', async ({ page }) => {
  await ouvrir(page);
  const ids = await page.evaluate(() => [...document.querySelectorAll('.xp')].map((x) => x.parentElement.id));
  expect(ids).toEqual(expect.arrayContaining(['cycle', 'my-thesee', 'c-rsa', 'so-portee', 'br-wc', 'pk-double']));
  expect(ids.filter((i) => /source|revis|exo|suivi|quiz|^ec-p-/.test(i))).toEqual([]);
});

test('Major System : les nombres reviennent dans les révisions et comptent dans le compteur', async ({ page }) => {
  await preparer(page, { nouvelles: 3 });
  await expect(page.locator('#rv-jour .db-jour')).toContainText('Aucune carte active');      /* jamais commencé : rien ne s'ajoute tout seul */
  await page.evaluate(() => localStorage.setItem('ms-progress-v2', JSON.stringify({ 47: { c: 5, v: 6 } })));
  await page.reload();
  await expect(page.locator('#rv-jour .db-jour')).toContainText(/3\s*cartes/);
  await page.click('#db-go');
  await expect(page.locator('#db-seance .db-nb')).toHaveText('47');                   /* d'abord ce qui a déjà été travaillé */
  await page.click('#db-show');
  await expect(page.locator('#db-seance .db-img')).toContainText('requin');
  await page.click('.db-r1');
  expect((await lireCle(page, 'ms-progress-v2'))[47]).toEqual({ c: 5.5, v: 7 });
  expect((await lireCle(page, 'mes-cours-cartes'))['ms:47']).toMatchObject({ i: 1, d: jourDans(1) });
  /* un exercice fait ensuite sur la page garde ce point */
  await page.locator('.sitebar a[data-page="majorsystem"]').click();
  await page.click('#ms-rev'); await page.click('#ms-yes');
  const p = Object.values(await lireCle(page, 'ms-progress-v2'));
  expect([p.reduce((s, x) => s + x.c, 0), p.reduce((s, x) => s + x.v, 0)]).toEqual([6.5, 8]);
});

test('Major System : centaines et milliers, avec leur propre compteur', async ({ page }) => {
  await preparer(page, { tout: { majorsystem: true }, nouvelles: 5, choix: { majorsystem: ['Partie 2 · Centaines et milliers'] } });
  await page.click('#db-go');
  await expect(page.locator('#db-seance .db-exp')).toHaveText(/personnage|lieu/);
  expect(await faireSeance(page)).toHaveLength(5);
  const p = await lireCle(page, 'ms-ck-progress-v1');
  expect(Object.values(p)).toEqual(Array(5).fill({ c: 1, v: 1 }));
  expect(await lireCle(page, 'ms-progress-v2')).toBeNull();
});

test('parcouru : un saut ne marque ni les chapitres traversés ni le précédent, une lecture marque', async ({ page }) => {
  const lus = async () => Object.keys((await lireCle(page, 'mes-cours-lus') || {}).electronique || {});
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await ouvrir(page, 'electronique');
  const liens = page.locator('#side-chap a'), ids = await liens.evaluateAll((l) => l.map((a) => a.dataset.sec));
  await liens.nth(6).click();
  await page.waitForTimeout(1200);
  expect((await lus()).filter((i) => ids.indexOf(i) < 6)).toEqual([]);
  await page.evaluate((i) => document.getElementById(i).scrollIntoView({ block: 'end' }), ids[1]);
  await expect.poll(lus).toContain(ids[1]);
});

test('page restée ouverte : au changement de jour, les cartes du jour et le calendrier se mettent à jour', async ({ page }) => {
  await page.clock.install({ time: new Date(2027, 0, 5, 23, 50) });
  await ouvrir(page, 'revisions');
  await page.evaluate(() => localStorage.setItem('mes-cours-cartes', JSON.stringify({ 'exp:huile': { n: 1, i: 1, d: '2027-01-06', l: '2027-01-05', s: 1, df: 5 } })));
  await page.reload();
  await expect(page.locator('#rv-jour .db-jour')).toContainText(/0\s*carte/);
  await page.clock.fastForward('20:00');
  await expect(page.locator('#rv-jour .db-jour')).toContainText(/1\s*carte/);
});
