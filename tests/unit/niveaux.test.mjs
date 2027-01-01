/* Onglet Révisions : niveaux, grand quiz et frise. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { mesurerMemoire, mesurerComprehension, etatMemoire, mesurerCours } from '../../src/niveaux.mjs';
import { composerQuiz, sansChoix, bienPlacee, tirerDates } from '../../src/grand-quiz.mjs';

const T = '2027-01-01';
const carte = (s, n = 2, l = T) => ({ s, df: 5, i: s, d: T, l, n });

test('mémoire : rien à dire sans assez de réponses', () => {
  assert.equal(mesurerMemoire({}, T), null);
  assert.equal(mesurerMemoire({ cartes: [carte(90)], total: 10 }, T), null);
  assert.equal(mesurerMemoire({ faits: { a: { t: 1, v: 1, d: T } } }, T), null);
  assert.equal(etatMemoire(null), 'vide');
});
test('mémoire : du palier S au palier D, selon la stabilité des cartes', () => {
  const p = (...c) => mesurerMemoire({ cartes: c, total: c.length }, T).p;
  assert.deepEqual([p(carte(90)), p(carte(30)), p(carte(10)), p(carte(3)), p(carte(1)), p(carte(90, 0))], ['S', 'A', 'B', 'C', 'D', 'D']);
});
test('mémoire : un souvenir ancien est en train de s’effacer', () => {
  assert.equal(etatMemoire(mesurerMemoire({ cartes: [carte(30)], total: 1 }, T)), 'solide');
  assert.equal(etatMemoire(mesurerMemoire({ cartes: [carte(30, 2, '2026-06-01')], total: 1 }, T)), 'efface');
});
test('faits et séries : part de bonnes réponses, moins sûre avec le temps', () => {
  const faits = (ok, n, d = T) => Object.fromEntries(Array.from({ length: n }, (_, i) => [i, { t: i < ok ? 1 : 0, v: 1, d }]));
  assert.equal(mesurerMemoire({ faits: faits(10, 10) }, T).p, 'S');
  assert.equal(mesurerMemoire({ faits: faits(10, 10, '2026-11-15') }, T).p, 'A');
  assert.equal(mesurerMemoire({ faits: faits(3, 10) }, T).p, 'D');
  assert.equal(mesurerMemoire({ serie: { n: 8, total: 10, vus: 10 } }, T).p, 'A');
});
test('compréhension : la dernière explication et les questions de quiz', () => {
  const p = (x) => (mesurerComprehension(x, T) || {}).p, q = (ok, n) => Object.fromEntries(Array.from({ length: n }, (_, i) => [i, { t: i < ok ? 1 : 0, v: 1, d: T }]));
  assert.equal(p({}), undefined);
  assert.deepEqual([carte(0.2, 0), carte(1.3), carte(2.3), carte(8.3), carte(40)].map((c) => p({ explication: c })), ['D', 'C', 'B', 'A', 'S']);
  assert.deepEqual([p({ reponses: q(1, 1) }), p({ reponses: q(2, 2) }), p({ reponses: q(0, 3) })], [undefined, 'S', 'D']);
  /* le quiz de la partie ne sert que si le chapitre n'a pas assez de questions à lui */
  const partie = { juste: 2, total: 8, d: T };
  assert.deepEqual([p({ reponses: q(1, 1), partie }), p({ reponses: q(2, 2), partie })], ['D', 'S']);
  assert.equal(p({ explication: carte(40), partie }), 'B');
});
test('matière : moyenne des chapitres évalués, sans palier quand il y en a trop peu', () => {
  const m = (score) => ({ score }), vide = (n) => Array(n).fill(null);
  assert.equal(mesurerCours(vide(5)).p, null);
  assert.deepEqual(mesurerCours([m(4), ...vide(39)]), { n: 1, total: 40, p: null, score: 4 });
  assert.equal(mesurerCours([m(4), m(2), ...vide(4)]).p, 'A');
  assert.equal(mesurerCours([m(4), m(4), ...vide(20)]).p, null);
  assert.equal(mesurerCours([m(1)]).p, 'C');
});
test('grand quiz : le bon nombre, sans doublon, matières équilibrées, et il s’arrête s’il en manque', () => {
  let k = 0;
  const gros = (c) => ({ c, genre: 'culture', tirer: () => ({ id: c + k++ }) });
  const L = composerQuiz([gros('a'), gros('a'), gros('a'), gros('b')], 10);
  assert.equal(L.length, 10);
  assert.equal(L.filter((q) => q.c === 'b').length, 5);
  const petit = [1, 2, 3].map((i) => ({ c: 'a', genre: 'dates', tirer: () => ({ id: i }) }));
  assert.ok(composerQuiz(petit, 20).length <= 3);
  assert.deepEqual(composerQuiz([], 5), []);
});
test('de mémoire : pas de question qui renvoie à ses choix', () => {
  assert.ok(sansChoix('Qui est l’épouse de Cronos ?'));
  for (const q of ['Laquelle est la plus lourde ?', 'Parmi ces pièces, que remplace-t-on ?', 'Lequel de ces événements est arrivé en premier ?']) assert.ok(!sansChoix(q), q);
});
test('frise : place juste entre deux dates, années toutes différentes', () => {
  const P = [{ an: 1900 }, { an: 1950 }];
  assert.deepEqual([0, 1, 2].map((i) => bienPlacee(P, 1920, i)), [false, true, false]);
  assert.deepEqual([bienPlacee(P, 1800, 0), bienPlacee(P, 2000, 2)], [true, true]);
  const L = tirerDates(Array.from({ length: 40 }, (_, i) => ({ c: i % 2 ? 'a' : 'b', an: 1900 + (i % 12) })), 9);
  assert.equal(new Set(L.map((d) => d.an)).size, 9);
});
