/* Synchronisation entre appareils, contre un faux serveur Supabase (le vrai n'est jamais appelé).
   Chaque test utilise de nouveaux « appareils » (contextes de navigateur) qui partagent le même faux serveur. */
import { test as base, expect } from '@playwright/test';
import fs from 'node:fs';

const SB = fs.readFileSync(new URL('../../src/synchro.mjs', import.meta.url), 'utf8').match(/https:\/\/[a-z0-9]+\.supabase\.co/)[0];
const MAIL = 'moi@exemple.fr';
const UTILISATEUR = { id: 'u-1', email: MAIL };

const test = base;
test.describe.configure({ mode: 'serial' });

let serveur;               /* { rows, appels } : l'état du faux serveur, commun à tous les appareils du fichier */
const erreurs = [];

async function brancher(ctx) {
  await ctx.route(SB + '/**', async (route) => {
    const req = route.request(), url = new URL(req.url()), h = req.headers();
    const cors = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': '*' };
    if (req.method() === 'OPTIONS') return route.fulfill({ status: 204, headers: cors });
    const json = (o, st = 200) => route.fulfill({ status: st, headers: { ...cors, 'content-type': 'application/json' }, body: JSON.stringify(o) });
    serveur.appels.push(req.method() + ' ' + url.pathname + (h.apikey ? '' : ' (SANS apikey)'));
    const p = url.pathname, corps = req.postData() ? JSON.parse(req.postData()) : null;
    if (p === '/auth/v1/otp') return json({});
    if (p === '/auth/v1/verify') return corps.token === '123456'
      ? json({ access_token: 'tok-' + Date.now(), refresh_token: 'ref-1', expires_in: 3600, user: UTILISATEUR })
      : json({ msg: 'Token has expired or is invalid' }, 403);
    if (p === '/auth/v1/user') return h.authorization === 'Bearer lien-tok' ? json(UTILISATEUR) : json({ msg: 'bad' }, 401);
    if (p === '/auth/v1/token' && url.searchParams.get('grant_type') === 'password') {
      return corps.password === 'secret' && corps.email === MAIL
        ? json({ access_token: 'tok-mdp', refresh_token: 'ref-3', expires_in: 3600, user: UTILISATEUR })
        : json({ error_description: 'Invalid login credentials' }, 400);
    }
    if (p === '/auth/v1/token') return json({ access_token: 'tok-rafraichi', refresh_token: 'ref-2', expires_in: 3600, user: UTILISATEUR });
    if (p === '/rest/v1/progression') {
      if (!/^Bearer tok-/.test(h.authorization || '') && h.authorization !== 'Bearer lien-tok') return json({ message: 'JWT invalide' }, 401);
      if (req.method() === 'GET') return json(serveur.rows[UTILISATEUR.id] ? [{ donnees: serveur.rows[UTILISATEUR.id] }] : []);
      if (req.method() === 'POST') { serveur.rows[corps.user_id] = corps.donnees; return route.fulfill({ status: 201, headers: cors, body: '' }); }
      if (req.method() === 'DELETE') { delete serveur.rows[UTILISATEUR.id]; return route.fulfill({ status: 204, headers: cors }); }
    }
    return json({ message: 'inconnu' }, 404);
  });
}

async function appareil(browser, baseURL, hash = 'accueil') {
  const ctx = await browser.newContext({ baseURL, reducedMotion: 'reduce', serviceWorkers: 'block' });
  await brancher(ctx);
  const page = await ctx.newPage();
  page.on('pageerror', (e) => erreurs.push(String(e)));
  page.on('console', (m) => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) erreurs.push(m.text()); });
  page.on('dialog', (d) => d.accept());
  await page.goto('/#' + hash);
  await page.locator('#db').waitFor();
  return { ctx, page };
}
const ouvrirSync = (page) => page.locator('.db-det summary', { hasText: 'Synchronisation' }).click();
const msg = (page) => page.locator('#sy-msg');
/* lit une clé de l'appareil ; pendant un rechargement de la page (la synchronisation en provoque un), renvoie null */
const local = (page, cle) => page.evaluate((k) => JSON.parse(localStorage.getItem(k) || 'null'), cle).catch(() => null);
const ligne = (nom) => JSON.parse(serveur.rows[UTILISATEUR.id][nom]);

let A;

test.beforeAll(() => { serveur = { rows: {}, appels: [] }; });
test.afterAll(async () => { await A?.ctx.close(); expect(erreurs, 'erreurs dans la console du navigateur').toEqual([]); });

test('mot de passe : adresse invalide, mot de passe vide ou faux refusés, bon mot de passe connecte et envoie', async ({ browser, baseURL }) => {
  A = await appareil(browser, baseURL);
  const p = A.page;
  await p.evaluate(() => {
    localStorage.setItem('mes-cours-lus', JSON.stringify({ moto: { a: '2026-12-02' } }));
    localStorage.setItem('ms-progress-v2', JSON.stringify({ 47: { c: 5, v: 6 } }));
    localStorage.setItem('ec-notation', 'en');
  });
  await ouvrirSync(p);
  await p.fill('#sy-mail', 'pas-un-mail');
  await p.click('#sy-mdp-ok');
  await expect(msg(p)).toContainText('pas valide');
  await p.fill('#sy-mail', MAIL);
  await p.click('#sy-mdp-ok');
  await expect(msg(p)).toContainText('Tape ton mot de passe');
  await p.fill('#sy-mdp', 'faux');
  await p.click('#sy-mdp-ok');
  await expect(msg(p)).toContainText('incorrect');
  await p.fill('#sy-mdp', 'secret');
  await p.press('#sy-mdp', 'Enter');
  await expect(p.locator('#db-sync')).toContainText('Connecté');
  expect(await p.evaluate(() => localStorage.getItem('mes-cours-sync') || '')).not.toContain('secret');
  await expect.poll(() => serveur.rows[UTILISATEUR.id] && ligne('ms-progress-v2')[47].v).toBe(6);
  expect(serveur.rows[UTILISATEUR.id]).not.toHaveProperty('ec-notation');       /* réglage qui n'est pas du JSON : jamais envoyé */
});

test('second appareil : code reçu par mail, fusion avec l’autre appareil', async ({ browser, baseURL }) => {
  const B = await appareil(browser, baseURL);
  const p = B.page;
  await p.evaluate(() => {
    localStorage.setItem('mes-cours-lus', JSON.stringify({ moto: { b: '2026-12-05' } }));
    localStorage.setItem('ms-progress-v2', JSON.stringify({ 47: { c: 3, v: 9 }, 12: { c: 1, v: 1 } }));
  });
  await ouvrirSync(p);
  await p.fill('#sy-mail', MAIL);
  await p.click('#sy-env');
  await p.fill('#sy-code', '000000');
  await p.click('#sy-val');
  await expect(msg(p)).toContainText(/invalid|Token/i);
  await p.fill('#sy-code', '123456');
  await Promise.all([p.waitForEvent('load'), p.click('#sy-val')]);
  await expect.poll(async () => (await local(p, 'mes-cours-lus'))?.moto?.a).toBeTruthy();
  expect((await local(p, 'mes-cours-lus')).moto.b).toBeTruthy();
  const ms = await local(p, 'ms-progress-v2');
  expect(ms[47].v).toBe(9);
  expect(ms[12]).toBeTruthy();
  await expect.poll(() => ligne('mes-cours-lus').moto.a && ligne('ms-progress-v2')[47].v).toBe(9);
  await B.ctx.close();
});

test('le premier appareil reprend ce qui vient de l’autre, sans boucle de rechargement', async () => {
  const p = A.page;
  const avant = serveur.appels.length;
  await Promise.all([p.waitForEvent('load'), p.reload()]);
  await expect.poll(async () => (await local(p, 'mes-cours-lus'))?.moto?.b).toBeTruthy();
  await p.waitForTimeout(1500);
  const lectures = serveur.appels.slice(avant).filter((x) => x.startsWith('GET /rest')).length;
  expect(lectures, 'lectures du serveur après un rechargement').toBeLessThanOrEqual(2);
});

test('envoi quand la page passe en arrière-plan, jeton expiré rafraîchi', async () => {
  const p = A.page;
  await p.evaluate(() => localStorage.setItem('mes-cours-lus', JSON.stringify({ moto: { a: '2026-12-02', b: '2026-12-05' }, echecs: { z: '2026-12-08' } })));
  await p.evaluate(() => { Object.defineProperty(document, 'visibilityState', { value: 'hidden', configurable: true }); document.dispatchEvent(new Event('visibilitychange')); });
  await expect.poll(() => ligne('mes-cours-lus').echecs).toBeTruthy();

  await p.evaluate(() => { const s = JSON.parse(localStorage.getItem('mes-cours-sync')); s.expires_at = 1; localStorage.setItem('mes-cours-sync', JSON.stringify(s)); });
  const avant = serveur.appels.filter((x) => x.includes('/auth/v1/token')).length;
  await Promise.all([p.waitForEvent('load'), p.reload()]);
  await expect.poll(() => serveur.appels.filter((x) => x.includes('/auth/v1/token')).length).toBeGreaterThan(avant);
});

test('page restée ouverte : au retour, l’accueil reprend l’autre appareil, un cours ouvert n’est pas rechargé', async () => {
  const p = A.page;
  const voirPage = (v) => p.evaluate((x) => { Object.defineProperty(document, 'visibilityState', { value: x, configurable: true }); document.dispatchEvent(new Event('visibilitychange')); }, v);
  const absence = async () => {
    await voirPage('hidden');
    await p.waitForTimeout(500);
    const l = JSON.parse(serveur.rows[UTILISATEUR.id]['mes-cours-lus'] || '{}'), n = 'x' + serveur.appels.length;
    l.echecs = { ...l.echecs, [n]: '2026-12-20' };
    serveur.rows[UTILISATEUR.id]['mes-cours-lus'] = JSON.stringify(l);
    await p.evaluate(() => { const d = Date.now; Date.now = () => d() + 40000; });
    return n;
  };
  await p.waitForTimeout(500);
  let n = await absence();
  await Promise.all([p.waitForEvent('load'), voirPage('visible')]);
  await expect.poll(async () => (await local(p, 'mes-cours-lus'))?.echecs?.[n]).toBeTruthy();

  await p.evaluate(() => { location.hash = 'moto'; window.temoin = 1; });
  await p.locator('#p-moto:not([hidden])').waitFor();
  n = await absence();
  await voirPage('visible');
  await p.waitForTimeout(800);
  expect(await p.evaluate(() => window.temoin)).toBe(1);
  await p.evaluate(() => { location.hash = 'accueil'; });
  await expect.poll(async () => (await local(p, 'mes-cours-lus'))?.echecs?.[n]).toBeTruthy();
  await p.locator('#db').waitFor();
});

test('remise à zéro : rien ne revient d’un appareil en retard, même sur une ancienne version ; annulable', async ({ browser, baseURL }) => {
  const p = A.page, B = await appareil(browser, baseURL);
  const session = await p.evaluate(() => localStorage.getItem('mes-cours-sync'));
  await p.evaluate(() => {
    localStorage.setItem('solfege-progress-v1', JSON.stringify({ xp: 80, completed: { gamme: true } }));
    localStorage.setItem('mes-cours-cartes', JSON.stringify({ 'ms:47': { n: 1, i: 3, l: '2026-12-10', d: '2026-12-13' }, 'exp:huile': { n: 1, i: 3, l: '2026-12-10', d: '2026-12-13' } }));
  });
  const ancien = await p.evaluate(() => localStorage.getItem('mes-cours-lus'));
  await p.locator('#db-raz summary').click();
  await Promise.all([p.waitForEvent('load'), p.click('#db-raz-ok')]);
  await p.locator('#db').waitFor();
  let raz = (await local(p, 'mes-cours-raz')).t;
  const L = () => serveur.rows[UTILISATEUR.id];
  await expect.poll(() => L()['mes-cours-lus@' + raz]).toBe('{}');
  expect(L()['mes-cours-lus']).toBeUndefined();
  expect(Object.keys(await local(p, 'mes-cours-cartes'))).toEqual(['ms:47']);
  expect((await local(p, 'ms-progress-v2'))[47].v).toBe(9);

  L()['mes-cours-lus'] = ancien;      /* un appareil sur l'ancienne version renvoie ses données */
  await B.page.evaluate(([s, l]) => { localStorage.setItem('mes-cours-sync', s); localStorage.setItem('mes-cours-lus', l); localStorage.setItem('solfege-progress-v1', '{"xp":80}'); }, [session, ancien]);
  await B.page.reload();
  await expect.poll(async () => (await local(B.page, 'mes-cours-raz'))?.t).toBe(raz);
  expect(await local(B.page, 'mes-cours-lus')).toEqual({});
  expect((await local(B.page, 'solfege-progress-v1')).xp || 0).toBe(0);
  await B.ctx.close();
  await Promise.all([p.waitForEvent('load'), p.reload()]);
  await p.waitForTimeout(800);
  expect(await local(p, 'mes-cours-lus')).toEqual({});

  /* une deuxième remise à zéro ne perd pas la copie de la première */
  await p.locator('#db-raz summary').click();
  await Promise.all([p.waitForEvent('load'), p.click('#db-raz-ok')]);
  await p.locator('#db').waitFor();
  raz = (await local(p, 'mes-cours-raz')).t;
  await p.locator('#db-raz summary').click();
  await Promise.all([p.waitForEvent('load'), p.click('#db-raz-non')]);
  await p.locator('#db').waitFor();
  expect((await local(p, 'mes-cours-lus')).moto).toBeTruthy();
  expect((await local(p, 'solfege-progress-v1')).xp).toBe(80);
  await expect.poll(() => L()['mes-cours-lus@' + raz]).toContain('moto');
});

test('effacer la copie en ligne, se déconnecter : la progression de l’appareil reste', async () => {
  const p = A.page;
  await ouvrirSync(p);
  await p.click('#sy-del');
  await expect.poll(() => serveur.rows[UTILISATEUR.id]).toBeUndefined();
  await p.click('#sy-out');
  await expect(p.locator('#sy-mdp')).toHaveCount(1);
  expect(await p.evaluate(() => localStorage.getItem('mes-cours-sync'))).toBeNull();
  expect(await p.evaluate(() => !!localStorage.getItem('mes-cours-lus'))).toBe(true);
});

test('retour du lien de connexion : session enregistrée et adresse nettoyée', async ({ browser, baseURL }) => {
  const C = await appareil(browser, baseURL, 'access_token=lien-tok&refresh_token=r&expires_in=3600&token_type=bearer&type=magiclink');
  await expect.poll(() => C.page.evaluate(() => !!JSON.parse(localStorage.getItem('mes-cours-sync') || 'null'))).toBe(true);
  await expect.poll(() => C.page.evaluate(() => location.hash)).toBe('#accueil');
  await C.ctx.close();
});

test('lien expiré : le message du serveur est affiché', async ({ browser, baseURL }) => {
  const D = await appareil(browser, baseURL, 'error=access_denied&error_code=otp_expired&error_description=Email+link+is+invalid+or+has+expired');
  await ouvrirSync(D.page);
  await expect(msg(D.page)).toContainText('invalid or has expired');
  await D.ctx.close();
});

test('toutes les requêtes portent la clé publique', () => {
  expect(serveur.appels.filter((x) => x.includes('SANS apikey'))).toEqual([]);
  expect(serveur.appels.length).toBeGreaterThan(10);
});
