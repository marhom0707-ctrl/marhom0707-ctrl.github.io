/* Classement des chapitres (src/savoirs.json), récits (src/recits) et séries rapides (src/serie-calcul.mjs). */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { TYPES, typesDe } from '../../src/savoirs.mjs';
import { composer, automatique } from '../../src/serie-calcul.mjs';

const lire = (p) => fs.readFileSync(new URL('../../' + p, import.meta.url), 'utf8');
const json = (p) => JSON.parse(lire(p));
const dossier = (d) => fs.readdirSync(new URL(`../../src/${d}/`, import.meta.url)).map((f) => json(`src/${d}/${f}`));
const registre = json('src/cours.json').filter((c) => !c.hors), savoirs = json('src/savoirs.json');
const html = Object.fromEntries(registre.map((c) => [c.id, lire(`src/cours/${c.id}.html`)]));
const sections = (c) => [...html[c].matchAll(/<section[^>]*\sid="([^"]+)"/g)].map((m) => m[1]);
const chapitresDe = (type) => registre.flatMap((c) => sections(c.id).filter((s) => typesDe(c.id, s).includes(type)).map((s) => [c.id, s]));
const recits = Object.assign({}, ...dossier('recits').map((f) => f.recits));

test('classement : tous les cours, des chapitres et des types qui existent', () => {
  for (const c of registre) assert.ok(savoirs[c.id], `${c.id} absent de savoirs.json`);
  for (const [c, s] of Object.entries(savoirs)) {
    for (const sid of Object.keys(s.chapitres || {})) if (!sid.endsWith('*')) assert.ok(sections(c).includes(sid), `section absente : ${sid}`);
    for (const t of [s.defaut, ...Object.values(s.chapitres || {})]) for (const x of t.split(' ')) assert.ok(!x || TYPES[x], `type inconnu : ${x}`);
  }
});
test('pas d’étiquette sur les sources ni les révisions', () => {
  for (const [c, s] of [['moto', 'mo-sources'], ['automobile', 'revision'], ['marques', 'mq-yamaha-revision'], ['majorsystem', 'ms-suivi'], ['mythologie', 'my-reviser']]) assert.deepEqual(typesDe(c, s), []);
  assert.deepEqual(typesDe('echecs', 'ec-p-opera'), ['coeur']);
});
test('chaque chapitre de faits a ses questions, chaque chapitre à raconter son récit', () => {
  const culture = dossier('culture').flatMap((f) => f.fiches.flatMap((x) => Object.keys(x.chapitres)));
  for (const [, s] of chapitresDe('fait')) assert.ok(culture.includes(s), `questions absentes : ${s}`);
  for (const s of culture) assert.ok(chapitresDe('fait').some((x) => x[1] === s), `questions sur un chapitre qui n’est pas classé en faits : ${s}`);
  for (const [, s] of chapitresDe('raconter')) assert.ok(recits[s], `récit absent : ${s}`);
  for (const s of Object.keys(recits)) assert.ok(chapitresDe('raconter').some((x) => x[1] === s), `récit sur un chapitre qui n’est pas à raconter : ${s}`);
});
test('récits : un mot-clé par ligne de frise, des épisodes complets et différents', () => {
  for (const [c, s] of chapitresDe('raconter')) {
    const r = recits[s];
    if (Array.isArray(r)) {
      assert.ok(r.length >= 3 && r.every((e) => e.mot && e.texte), s);
      assert.equal(new Set(r.map((e) => e.mot)).size, r.length, s);
      continue;
    }
    const bloc = new RegExp(`<section[^>]*\\sid="${s}"[\\s\\S]*?</section>`).exec(html[c])[0];
    const annees = [...bloc.matchAll(/<tr data-fait="[^"]+"><td class="m">(\d+)/g)].map((m) => m[1]);
    assert.deepEqual(Object.keys(r).sort(), annees.slice().sort(), `${s} : les années de la frise et des mots-clés`);
    assert.deepEqual(annees, annees.slice().sort(), `${s} : frise dans l’ordre`);
  }
});
test('série : les ratés d’abord, sans doublon, avec quelques acquis', () => {
  const L = Array.from({ length: 50 }, (_, i) => 'e' + i), prog = {};
  L.slice(0, 5).forEach((e) => { prog[e] = { t: 0, v: 1 }; });
  L.slice(5, 15).forEach((e) => { prog[e] = { t: 1000, v: 3 }; });
  const f = composer(L, prog, 2000);
  assert.equal(f.length, 20); assert.equal(new Set(f).size, 20);
  for (const e of L.slice(0, 5)) assert.ok(f.includes(e));
  assert.equal(f.filter((e) => automatique(prog[e], 2000)).length, 2);
  assert.equal(composer(L.slice(0, 7), {}, 2000).length, 7);
  assert.equal(composer(L.slice(5, 15), prog, 2000).length, 10);
  assert.equal(automatique({ t: 0, v: 2 }, 2000), false);
});
