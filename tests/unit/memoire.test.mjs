import test from 'node:test';
import assert from 'node:assert/strict';
import { suites, souvenir, stabilite, memoire, choisirNouvelles, ordonner, limiter, faiblesse, calendrier, faites, prevoir, reprise, estPause, ajouterPause, plusJours, ecart, MAXIMUM } from '../../src/memoire.mjs';

const T = '2026-12-29';
const jours = (st, t = T, id = 'x', r) => suites(st, t, id, r).map((s) => s.i);
const ancienne = { n: 6, ef: 2.5, i: 90, d: T, l: '2026-09-30' };      /* carte de l'ancien calcul, sans s ni df */

test('dates : écarts et ajouts, y compris aux changements d’heure et d’année', () => {
  assert.equal(ecart('2026-03-28', '2026-03-30'), 2);
  assert.equal(ecart('2026-12-29', '2027-01-02'), 4);
  assert.equal(plusJours('2026-10-24', 2), '2026-10-26');
  assert.equal(plusJours('2026-12-29', 365), '2027-12-29');
});
test('nouvelle carte : les intervalles vont de demain à une semaine', () => {
  const j = jours(null);
  assert.deepEqual(j.slice(0, 3), [1, 1, 2]);
  assert.ok(j[3] >= 5 && j[3] <= 10, String(j[3]));       /* environ une semaine : varie un peu d'une carte à l'autre */
});
test('une meilleure réponse éloigne toujours plus, jamais au-delà d’un an', () => {
  for (const i of [1, 2, 5, 30, 90, 300]) for (const id of ['a', 'b', 'c', 'd']) for (const r of [0.85, 0.9, 0.95]) {
    const j = jours({ ...ancienne, i, l: plusJours(T, -i) }, T, id, r);
    assert.ok(j[0] >= 1 && j[0] <= j[1] && j[1] <= j[2] && j[2] <= j[3] && j[3] <= MAXIMUM, `${i} ${id} ${r} : ${j}`);
  }
});
test('ancienne carte : stabilité reprise de l’intervalle, date inchangée tant qu’elle n’est pas revue', () => {
  assert.equal(stabilite(ancienne), 90);
  assert.ok(Math.abs(souvenir(ancienne, T) - 0.9) < 1e-6);
  const m = memoire(ancienne);
  assert.ok(m.difficulty >= 1 && m.difficulty <= 10);
  assert.ok(memoire({ ...ancienne, ef: 1.3 }).difficulty > m.difficulty, 'une carte jugée difficile le reste');
});
test('ancienne carte incomplète : pas d’erreur, pas de valeur invalide', () => {
  for (const st of [{}, { l: T }, { i: 0, ef: null, l: T }, { n: 1, i: 3 }]) for (const s of suites(st, T, 'x')) for (const k of ['n', 'ef', 'i', 's', 'df']) assert.ok(Number.isFinite(s[k]), k);
});
test('oubli : la carte revient vite, mais ne repart pas de zéro', () => {
  const oubli = suites(ancienne, T, 'x')[0];
  assert.ok(oubli.i >= 1 && oubli.i <= 7, String(oubli.i));
  const ensuite = suites(oubli, oubli.d, 'x')[2];
  assert.ok(ensuite.i > jours(null)[2], 'plus long que pour une carte neuve');
  assert.equal(oubli.n, 0);
});
test('retard : une carte sue malgré le retard gagne plus que si elle était à l’heure', () => {
  assert.ok(suites({ ...ancienne, l: '2026-07-01' }, T, 'x')[2].s > suites(ancienne, T, 'x')[2].s);
});
test('mémoire visée plus haute : la carte revient plus tôt', () => {
  const [a, b, c] = [0.85, 0.9, 0.95].map((r) => jours(ancienne, T, 'x', r)[1]);
  assert.ok(a > b && b > c);
});
test('le résultat affiché est celui enregistré : même carte, même jour, même suite', () => {
  assert.deepEqual(suites(ancienne, T, 'x'), suites(ancienne, T, 'x'));
});

const cartes = (c, n) => Array.from({ length: n }, (_, i) => ({ c, id: c + i }));
const rangs = (file, c) => file.filter((x) => x.c === c).map((x) => +x.id.slice(1));
const croissant = (l) => l.every((x, i) => !i || l[i - 1] < x);

test('nouvelles cartes : réparties entre les cours, dans l’ordre de chaque cours', () => {
  const r = choisirNouvelles([...cartes('a', 50), ...cartes('b', 50), ...cartes('c', 2)], 10);
  assert.equal(r.length, 10);
  assert.deepEqual(['a', 'b', 'c'].map((c) => rangs(r, c).length), [4, 4, 2]);
  assert.ok(['a', 'b', 'c'].every((c) => croissant(rangs(r, c)) && rangs(r, c)[0] === 0));
  assert.deepEqual(choisirNouvelles(cartes('a', 3), 0), []);
});
test('ordre : par thème, un cours après l’autre ; aléatoire, tout mélangé ; aucune carte perdue', () => {
  const dues = [...cartes('b', 8), ...cartes('a', 8)], neuves = [...cartes('n', 5)];
  const th = ordonner(dues, neuves, 'theme', { a: 0, b: 1, n: 2 });
  assert.equal(th.map((x) => x.c).join(''), 'a'.repeat(8) + 'b'.repeat(8) + 'n'.repeat(5));
  const al = ordonner(dues, neuves, 'hasard');
  assert.deepEqual(al.map((x) => x.id).sort(), [...dues, ...neuves].map((x) => x.id).sort());
  assert.ok(croissant(rangs(al, 'n')));
});

test('séance à durée choisie : le temps est respecté, ce qui s’oublie passe d’abord', () => {
  const dues = [{ id: 'a', d: 20, r: 0.9 }, { id: 'b', d: 20, r: 0.5 }, { id: 'long', d: 180, r: 0.6 }], neuves = [{ id: 'n', d: 20 }];
  const ids = (min) => { const x = limiter(dues, neuves, min, (c) => c.d, (c) => c.r); return [x.dues.map((c) => c.id), x.nouvelles.map((c) => c.id)]; };
  assert.deepEqual(ids(0), [['a', 'b', 'long'], ['n']]);
  assert.deepEqual(ids(1), [['b', 'a'], ['n']]);
  assert.deepEqual(ids(5), [['b', 'long', 'a'], ['n']]);
  assert.deepEqual(limiter([dues[2]], [], 1, (c) => c.d, (c) => c.r).dues.length, 1, 'au moins une carte');
});
test('points faibles : oublis comptés, et une carte redevenue solide n’en fait plus partie', () => {
  assert.equal(faiblesse(undefined), '');
  let st = suites(null, T, 'x')[2];
  assert.equal(st.o, undefined);
  assert.equal(faiblesse(st), '');
  st = suites(st, plusJours(T, 2), 'x')[0];
  assert.equal(st.o, 1);
  assert.equal(faiblesse(st), 'Ratée la dernière fois');
  st = suites(suites(st, plusJours(T, 3), 'x')[0], plusJours(T, 4), 'x')[2];
  assert.equal(st.o, 2);
  assert.equal(faiblesse(st), 'Ratée 2 fois');
  assert.equal(faiblesse({ ...st, s: 40 }), '');
});

test('calendrier : les retards comptent aujourd’hui', () => {
  assert.deepEqual(calendrier(['2026-12-01', T, '2027-01-03', '2027-01-03'], T), { jours: { [T]: 2, '2027-01-03': 2 }, retard: 1 });
  assert.deepEqual(calendrier([], T), { jours: {}, retard: 0 });
});
test('révisions faites : le journal, et avant lui la dernière révision de chaque carte', () => {
  const r = faites({ '2026-12-20': { a: { v: 3, s: 2 } } }, [{ c: 'a', l: '2026-12-10' }, { c: 'a', l: '2026-12-10' }, { c: 'a', l: '2026-12-20' }, { c: 'b', l: '2026-12-25' }, { c: 'b' }], T);
  assert.deepEqual(r, { '2026-12-10': { a: { v: 2 } }, '2026-12-20': { a: { v: 3, s: 2 } } });      /* le 25, le journal existait : ce n'était pas une révision */
});
test('estimation : les nouvelles arrivent au rythme choisi, et viser plus haut donne plus de cartes', () => {
  const neuves = Array.from({ length: 200 }, (_, i) => ({ id: 'n' + i, duree: 20 })), total = (o) => prevoir([], neuves, T, 30, o).reduce((n, j) => n + j.cartes, 0);
  assert.equal(prevoir([], neuves, T, 30, { nouvelles: 5, aujourdhui: 2 })[0].cartes, 2);
  assert.ok(total({ nouvelles: 5 }) < total({ nouvelles: 10 }));
  assert.ok(total({ retention: 0.85 }) < total({ retention: 0.95 }));
  const [j] = prevoir([{ id: 'x', duree: 150, st: { ...ancienne, d: '2026-12-01' } }], [], T, 3);
  assert.deepEqual(j, { cartes: 1, secondes: 150 });
});

test('pauses : chaque semaine, entre deux dates, et la reprise', () => {
  const r = { repos: [5, 6], pauses: [{ d: '2026-12-29', f: '2027-01-01' }] };      /* T est un mardi ; le 2 et le 3 janvier sont un week-end */
  assert.equal(reprise(r, T), '2027-01-04');
  assert.equal(reprise(r, '2027-01-05'), '2027-01-05');
  assert.ok(estPause(r, '2027-01-09') && !estPause(r, '2027-01-08') && !estPause(undefined, T));
  assert.equal(reprise({ repos: [0, 1, 2, 3, 4, 5, 6] }, T), T, 'sept jours sur sept : ignoré, pas de boucle sans fin');
  assert.deepEqual(calendrier(['2026-12-01', '2027-01-02', '2027-01-06'], T, r), { jours: { '2027-01-04': 2, '2027-01-06': 1 }, retard: 1 });
  const P = prevoir([{ id: 'x', duree: 20, st: { ...ancienne, d: T } }], [{ id: 'y', duree: 20 }], T, 8, { reglages: r });
  assert.deepEqual(P.slice(0, 7).map((j) => j.cartes), [0, 0, 0, 0, 0, 0, 2]);
});
test('pauses : celles qui se touchent se rejoignent, les anciennes partent', () => {
  assert.deepEqual(ajouterPause([{ d: '2026-12-01', f: '2026-12-05' }, { d: '2027-01-01', f: '2027-01-03' }], '2027-01-04', '2027-01-06', T), [{ d: '2027-01-01', f: '2027-01-06' }]);
  assert.deepEqual(ajouterPause(undefined, T, T, T), [{ d: T, f: T }]);
});
