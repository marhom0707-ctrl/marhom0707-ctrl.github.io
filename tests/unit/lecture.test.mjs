import test from 'node:test';
import assert from 'node:assert/strict';
import { aLire, clesDe, etatDe, cocher } from '../../src/lecture.mjs';
import { fusionnerCle as f } from '../../src/fusion.mjs';

test('clés : le chapitre seul, ou une par sous-partie, sans doublon', () => {
  assert.deepEqual(clesDe('mo-x', []), ['mo-x']);
  assert.deepEqual(clesDe('mo-x', ['L’été', 'Le nœud', 'L’été']), ['mo-x/l-ete', 'mo-x/le-noeud', 'mo-x/l-ete-2']);
});
test('état d’un chapitre : déduit de ses sous-parties', () => {
  const cles = ['a/1', 'a/2'];
  let c = cocher({}, ['a/1'], true, 10);
  assert.equal(etatDe(cles, {}), ''); assert.equal(etatDe(cles, undefined), '');
  assert.equal(etatDe(cles, c), 'partie');
  c = cocher(c, cles, true, 20);
  assert.equal(etatDe(cles, c), 'oui');
  assert.equal(c['a/1'].t, 10, 'une case déjà cochée garde sa date');
  assert.equal(etatDe(cles, cocher(c, cles, false, 30)), '');
});
test('pas de case sur les exercices, les suivis et les sources', () => {
  ['ec-exo', 'pk-exo-noms', 'so-suivi', 'mo-sources', 'pk-dex'].forEach((i) => assert.equal(aLire(i), false, i));
  ['configs', 'mo-cycle', 'revision2'].forEach((i) => assert.equal(aLire(i), true, i));
});
test('fusion des cases : le dernier changement gagne, même pour décocher', () => {
  assert.deepEqual(
    f('mes-cours-coches', { moto: { a: { l: 1, t: 10 }, b: { l: 1, t: 50 } } }, { moto: { a: { l: 0, t: 20 }, b: { l: 0, t: 40 } }, echecs: { z: { l: 1, t: 5 } } }),
    { moto: { a: { l: 0, t: 20 }, b: { l: 1, t: 50 } }, echecs: { z: { l: 1, t: 5 } } });
});
