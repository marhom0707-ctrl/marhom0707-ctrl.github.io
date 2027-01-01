import test from 'node:test';
import assert from 'node:assert/strict';
import { fusionnerCle as f, fusionnerTout } from '../../src/fusion.mjs';

test('chapitres lus : union, date la plus ancienne', () => {
  assert.deepEqual(
    f('mes-cours-lus', { moto: { a: '2026-12-02', b: '2026-12-05' } }, { moto: { a: '2026-12-01', c: '2026-12-09' }, echecs: { z: '2026-12-03' } }),
    { moto: { a: '2026-12-01', b: '2026-12-05', c: '2026-12-09' }, echecs: { z: '2026-12-03' } });
});
test('cartes de révision : la plus récente', () => {
  assert.deepEqual(
    f('mes-cours-cartes', { x: { n: 3, l: '2026-12-10' }, y: { n: 1, l: '2026-12-01' } }, { x: { n: 2, l: '2026-12-12' }, z: { n: 1, l: '2026-12-02' } }),
    { x: { n: 2, l: '2026-12-12' }, y: { n: 1, l: '2026-12-01' }, z: { n: 1, l: '2026-12-02' } });
});
test('quiz : meilleur score, dernier essai le plus récent', () => {
  assert.deepEqual(
    f('mes-cours-quiz', { q: { best: 4, last: 4, total: 5, essais: 2, d: '2026-12-01' } }, { q: { best: 3, last: 3, total: 5, essais: 3, d: '2026-12-05' } }),
    { q: { best: 4, last: 3, total: 5, essais: 3, d: '2026-12-05' } });
});
test('Major System : le plus travaillé, sans mélanger bonnes et vues', () => {
  assert.deepEqual(
    f('ms-progress-v2', { 47: { c: 5, v: 6 }, 3: { c: 1, v: 1 } }, { 47: { c: 3, v: 9 }, 4: { c: 2, v: 2 } }),
    { 47: { c: 3, v: 9 }, 3: { c: 1, v: 1 }, 4: { c: 2, v: 2 } });
});
test('parties d’échecs : la plus jouée', () => {
  assert.deepEqual(
    f('ec-parties-v1', { a: { n: 2, p: 1, bx: 1, t: 10, e: 1 } }, { a: { n: 3, p: 2, bx: 2, t: 5, e: 0 }, b: { n: 1, p: 0, bx: 0, t: 1, e: 2 } }),
    { a: { n: 3, p: 2, bx: 2, t: 5, e: 0 }, b: { n: 1, p: 0, bx: 0, t: 1, e: 2 } });
});
test('solfège : union, maximum, plus de points', () => {
  const r = f('solfege-progress-v1',
    { completed: { gamme: true }, scores: { gamme: 14 }, bestStreak: { 'sol-1': 5 }, xp: 100, badges: { a: 1 }, stats: { correct: 5, answered: 9 }, settings: { sound: false } },
    { completed: { rythme: true }, scores: { gamme: 30, rythme: 38 }, bestStreak: { 'sol-1': 3 }, xp: 150, badges: { b: 1 }, stats: { correct: 20, answered: 30 }, settings: { sound: true } });
  assert.deepEqual(r.completed, { gamme: true, rythme: true });
  assert.deepEqual(r.scores, { gamme: 30, rythme: 38 });
  assert.equal(r.xp, 150);
  assert.deepEqual(r.badges, { a: 1, b: 1 });
  assert.deepEqual(r.stats, { correct: 20, answered: 30 });
  assert.equal(r.settings.sound, false);
});
test('Pokémon : par exercice, le plus travaillé ; la génération de l’appareil', () => {
  assert.deepEqual(
    f('pk-progress-v1', { n: { 1: { c: 2, v: 2, s: 2 }, 4: { c: 1, v: 5, s: 0 } }, g: 1 }, { n: { 1: { c: 1, v: 1, s: 1 }, 4: { c: 5, v: 6, s: 3 } }, f: { '9>11': { c: 1, v: 1, s: 1 } }, g: 3 }),
    { n: { 1: { c: 2, v: 2, s: 2 }, 4: { c: 5, v: 6, s: 3 } }, f: { '9>11': { c: 1, v: 1, s: 1 } }, g: 1 });
});
test('séries rapides : par élément, le plus travaillé', () => {
  assert.deepEqual(
    f('mes-cours-series', { sol: { E4: { t: 900, v: 5 }, F4: { t: 0, v: 1 } } }, { sol: { E4: { t: 2000, v: 2 }, F4: { t: 1200, v: 3 } }, fa: { G3: { t: 800, v: 1 } } }),
    { sol: { E4: { t: 900, v: 5 }, F4: { t: 1200, v: 3 } }, fa: { G3: { t: 800, v: 1 } } });
});
test('réglages : ceux de l’appareil, plus les cours cochés ailleurs', () => {
  assert.deepEqual(f('mes-cours-reglages', { nouvelles: 5, tout: { moto: true } }, { nouvelles: 10, tout: { echecs: true } }), { nouvelles: 5, tout: { moto: true, echecs: true } });
});
test('réglages : un cours désactivé le reste, par cours, le dernier changement gagne', () => {
  const ici = { tout: { echecs: true }, toutMaj: { moto: 20, echecs: 5 } }, ailleurs = { tout: { moto: true, solfege: true }, toutMaj: { moto: 10, echecs: 9 } };
  const attendu = { tout: { solfege: true }, toutMaj: { moto: 20, echecs: 9 } };
  assert.deepEqual(f('mes-cours-reglages', ici, ailleurs), attendu);
  assert.deepEqual(f('mes-cours-reglages', ailleurs, ici), attendu);
  /* l'autre appareil n'a pas encore de dates : le changement daté gagne */
  assert.deepEqual(f('mes-cours-reglages', { tout: {}, toutMaj: { moto: 1 } }, { tout: { moto: true } }).tout, {});
});
test('solfège : une remise à zéro ne revient pas, puis la fusion reprend', () => {
  const vieux = { completed: { gamme: true }, xp: 100 }, neuf = { completed: {}, xp: 0, raz: 7 }, k = 'solfege-progress-v1';
  assert.deepEqual(f(k, neuf, vieux), neuf);
  assert.deepEqual(f(k, vieux, neuf), neuf);
  const suite = f(k, neuf, { completed: { rythme: true }, xp: 10, raz: 7 });
  assert.deepEqual([suite.completed, suite.xp, suite.raz], [{ rythme: true }, 10, 7]);
});
test('remise à zéro : l’autre côté est vidé, sauf Major System et Pokémon', () => {
  const t = (o) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, JSON.stringify(v)]));
  const vieux = t({
    'mes-cours-lus': { moto: { a: '2026-12-01' }, pokemon: { 'pk-noms': '2026-12-01' } },
    'mes-cours-cartes': { 'moto:x1': { n: 1 }, 'exp:mt-freins': { n: 1 }, 'cg:mt-pk:1': { n: 1 }, 'ms:47': { n: 2 }, 'pokemon:z': { n: 3 }, 'cg:pk-types:9': { n: 4 } },
    'mes-cours-series': { 'f:mt-freins': { a: { v: 1 } }, 'so-clavier': { a: { v: 1 } }, 'f:pk-types': { a: { v: 1 } }, 'pk-noms': { a: { v: 1 } }, 'major-sons': { a: { v: 1 } } },
    'mes-cours-quiz': { 'moto-1': { best: 3 }, 'grand-5': { best: 4 } },
    'mes-cours-journal': { '2026-12-01': { moto: { v: 1, s: 1 } }, '2026-12-02': { moto: { v: 1, s: 1 }, majorsystem: { v: 2, s: 2 } } },
    'mes-cours-reglages': { nouvelles: 5, intro: { d: 'x', n: 3 } },
    'solfege-progress-v1': { xp: 50 }, 'ec-progress-v1': { a4: { c: 1, v: 1 } }, 'ms-progress-v2': { 47: { c: 1, v: 1 } }, 'pk-progress-v1': { g: 2 },
  });
  const neuf = t({ 'mes-cours-raz': { t: 9 }, 'mes-cours-lus': { echecs: { z: '2027-01-02' } } }), cles = [...Object.keys(vieux), 'mes-cours-raz'];
  for (const r of [fusionnerTout(vieux, neuf, cles), fusionnerTout(neuf, vieux, cles)]) assert.deepEqual(Object.fromEntries(Object.entries(r).map(([k, v]) => [k, JSON.parse(v)])), {
    'mes-cours-raz': { t: 9 },
    'mes-cours-lus': { echecs: { z: '2027-01-02' }, pokemon: { 'pk-noms': '2026-12-01' } },
    'mes-cours-cartes': { 'ms:47': { n: 2 }, 'pokemon:z': { n: 3 }, 'cg:pk-types:9': { n: 4 } },
    'mes-cours-series': { 'f:pk-types': { a: { v: 1 } }, 'pk-noms': { a: { v: 1 } }, 'major-sons': { a: { v: 1 } } },
    'mes-cours-quiz': {}, 'mes-cours-journal': { '2026-12-02': { majorsystem: { v: 2, s: 2 } } }, 'mes-cours-reglages': { nouvelles: 5 },
    'solfege-progress-v1': {}, 'ec-progress-v1': {}, 'ms-progress-v2': { 47: { c: 1, v: 1 } }, 'pk-progress-v1': { g: 2 },
  });
});
test('pauses : le dernier changement gagne, même venu d’ailleurs', () => {
  const vieux = { nouvelles: 5, repos: [6], pauseMaj: 1 }, neuf = { nouvelles: 10, pauses: [{ d: '2027-01-02', f: '2027-01-03' }], pauseMaj: 2 }, tout = {};
  assert.deepEqual(f('mes-cours-reglages', vieux, neuf), { nouvelles: 5, pauses: neuf.pauses, pauseMaj: 2, tout });
  assert.deepEqual(f('mes-cours-reglages', neuf, vieux), { ...neuf, repos: [6], tout });
});
test('journal : par jour et par cours, le compte le plus haut', () => {
  assert.deepEqual(f('mes-cours-journal', { '2027-01-01': { moto: { v: 3, s: 2 } } }, { '2027-01-01': { moto: { v: 5, s: 1 }, echecs: { v: 1, s: 1 } }, '2027-01-02': { moto: { v: 1, s: 0 } } }),
    { '2027-01-01': { moto: { v: 5, s: 1 }, echecs: { v: 1, s: 1 } }, '2027-01-02': { moto: { v: 1, s: 0 } } });
});
test('clé sans règle : la valeur de l’appareil est gardée', () => {
  assert.equal(f('ec-notation', 'fr', 'en'), 'fr');
});
test('absent d’un côté : on garde l’autre', () => {
  assert.deepEqual(f('mes-cours-lus', undefined, { a: {} }), { a: {} });
  assert.deepEqual(f('mes-cours-lus', { a: {} }, null), { a: {} });
});
test('fusionner deux fois la même chose ne change rien', () => {
  const a = { x: { c: 2, v: 4 } };
  assert.deepEqual(f('ms-progress-v2', a, a), a);
});
test('fusionnerTout : textes JSON, valeur illisible ignorée', () => {
  const r = fusionnerTout(
    { 'mes-cours-lus': '{"m":{"a":"2026-12-02"}}' },
    { 'mes-cours-lus': '{"m":{"b":"2026-12-03"}}', 'ec-notation': 'pas du json' },
    ['mes-cours-lus', 'ec-notation']);
  assert.deepEqual(JSON.parse(r['mes-cours-lus']), { m: { a: '2026-12-02', b: '2026-12-03' } });
  assert.equal(r['ec-notation'], undefined);
});
