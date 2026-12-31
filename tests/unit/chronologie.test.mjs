/* Chronologie : les dates viennent bien des cours. Lit les fichiers sans les modifier. */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { evenements, pageChronologie, periodeDe } from '../../src/chronologie.mjs';
import { ico } from '../../src/icons.mjs';

const lire = (f) => fs.readFileSync(new URL('../../' + f, import.meta.url), 'utf8');
const registre = JSON.parse(lire('src/cours.json')), donnees = JSON.parse(lire('src/chronologie.json'));
const sources = Object.fromEntries(registre.filter((c) => !c.hors).map((c) => [c.id, lire(`src/cours/${c.id}.html`)]));
const avertissements = [];
const origine = console.warn;
console.warn = (...a) => avertissements.push(a.join(' '));
const evs = evenements(donnees, sources, registre);
console.warn = origine;

test('chaque phrase et chaque précision sont dans le cours', () => {
  assert.deepEqual(avertissements, []);
});

test('toutes les lignes de frise des cours sont reprises', () => {
  const lignes = Object.values(sources).reduce((n, h) => n + (h.match(/<tr data-fait=/g) || []).length, 0);
  assert.ok(lignes > 200);
  assert.ok(evs.length >= lignes + donnees.dates.length);
  for (const e of evs) {
    assert.ok(Number.isInteger(e.annee) && e.annee > 0, `année illisible : ${e.section} « ${e.fait} »`);
    assert.ok(e.titre && e.fait && e.texte, `date incomplète : ${e.section} ${e.annee}`);
  }
});

test('les parties d’échecs citées sont dans leur script', () => {
  const js = lire('src/scripts/parties.js');
  for (const d of donnees.dates.filter((x) => x.titre)) {
    assert.ok(js.includes(d.texte), `phrase absente de parties.js : « ${d.texte} »`);
    assert.ok(js.includes(`id: '${d.section.replace('ec-p-', '')}', title: '${d.titre}'`), `partie introuvable : ${d.titre}`);
  }
});

test('chaque période est rangée dans le sommaire', () => {
  const g = registre.find((c) => c.id === 'chronologie').groupes.flatMap((x) => x[1]);
  for (const e of evs) {
    const id = periodeDe(e.annee).id;
    assert.ok(g.some((x) => (x.endsWith('*') ? id.startsWith(x.slice(0, -1)) : x === id)), `période hors sommaire : ${id}`);
  }
  assert.equal((pageChronologie(evs, registre, ico).match(/class="ch-e"/g) || []).length, evs.length);
});
