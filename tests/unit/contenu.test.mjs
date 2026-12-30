/* Cohérence du contenu : registre des cours, quiz, glossaire. Aucun navigateur : ces contrôles lisent les fichiers. */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { sprite } from '../../src/icons.mjs';
import { pageGlossaire } from '../../src/glossaire.mjs';

const racine = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const lire = (...p) => fs.readFileSync(path.join(racine, ...p), 'utf8');
const registre = JSON.parse(lire('src/cours.json'));
const html = Object.fromEntries(registre.map((c) => [c.id, fs.existsSync(path.join(racine, 'src/cours', c.id + '.html')) ? lire('src/cours', c.id + '.html') : '']));
const ids = (id) => new Set([...html[id].matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]));
const theme = lire('src/styles/theme.css');
/* certaines sections sont écrites par les scripts (parties d’échecs, solfège…) : leurs id comptent pour le registre */
const scripts = fs.readdirSync(path.join(racine, 'src/scripts')).map((f) => lire('src/scripts', f)).join('\n');
const idsScripts = new Set([...scripts.matchAll(/id=["']([a-z0-9-]+)["']/g)].map((m) => m[1]));

test('registre : chaque cours a son fichier, son icône, sa couleur', () => {
  const vus = new Set();
  for (const c of registre) {
    assert.ok(!vus.has(c.id), `id en double : ${c.id}`); vus.add(c.id);
    assert.ok(c.label && c.tag, `${c.id} : label et accroche obligatoires`);
    assert.ok(sprite().includes(`id="i-${c.icone}"`), `${c.id} : icône « ${c.icone} » absente de src/icons.mjs`);
    assert.ok(theme.includes(`[data-k="${c.id}"]`), `${c.id} : couleur absente de src/styles/theme.css`);
    if (c.hors) continue;   /* le glossaire est fabriqué au build, il n'a pas de fichier de cours */
    assert.ok(html[c.id], `${c.id} : src/cours/${c.id}.html introuvable ou vide`);
    assert.ok(/<header[^>]*>[\s\S]*<h1>/.test(html[c.id]), `${c.id} : un <header> avec <h1> est attendu`);
  }
});

test('familles : chaque rubrique mène à un cours, rangé une seule fois', () => {
  const vus = new Set();
  for (const f of JSON.parse(fs.readFileSync(path.join(racine, 'src/familles.json'), 'utf8'))) {
    assert.ok(!registre.some((c) => c.id === f.id), `${f.id} : déjà le nom d’un cours`);
    assert.ok(theme.includes(`[data-f="${f.id}"]`), `${f.id} : couleur absente de src/styles/theme.css`);
    for (const b of f.branches) for (const x of [f, b]) assert.ok(sprite().includes(`id="i-${x.icone}"`), `icône « ${x.icone} » absente`);
    for (const r of f.branches.flatMap((b) => b.rubriques)) {
      if (!r.cours) continue;
      assert.ok(registre.some((c) => c.id === r.cours), `${r.cours} : cours inconnu`);
      assert.ok(!vus.has(r.cours), `${r.cours} : rangé deux fois`); vus.add(r.cours);
    }
  }
});

test('registre : les chapitres regroupés existent', () => {
  for (const c of registre.filter((x) => !x.hors)) {
    const presents = new Set([...ids(c.id), ...idsScripts]);
    for (const [, sections] of c.groupes || []) {
      for (const s of sections) {
        if (s.endsWith('*')) assert.ok([...presents].some((i) => i.startsWith(s.slice(0, -1))), `${c.id} : aucune section « ${s} »`);
        else assert.ok(presents.has(s), `${c.id} : la section « ${s} » du registre n’existe pas`);
      }
    }
  }
});

test('les identifiants de section sont uniques dans tout le site', () => {
  const vus = new Map();
  for (const c of registre) {
    for (const m of html[c.id].matchAll(/<section[^>]*\sid="([^"]+)"/g)) {
      assert.ok(!vus.has(m[1]), `« ${m[1]} » est dans ${vus.get(m[1])} et dans ${c.id}`);
      vus.set(m[1], c.id);
    }
  }
});

test('quiz : structure, sections citées, choix et bonne réponse', () => {
  const dossier = path.join(racine, 'src/quiz');
  const fichiers = fs.readdirSync(dossier).filter((f) => f.endsWith('.json'));
  assert.ok(fichiers.length > 0);
  const tous = new Set();
  let questions = 0;
  for (const f of fichiers) {
    const d = JSON.parse(fs.readFileSync(path.join(dossier, f), 'utf8'));
    assert.ok(html[d.cours], `${f} : cours « ${d.cours} » inconnu`);
    const presents = ids(d.cours);
    for (const q of d.quiz) {
      assert.ok(!tous.has(q.id), `quiz en double : ${q.id}`); tous.add(q.id);
      assert.ok(q.titre, `${q.id} : titre manquant`);
      assert.ok(presents.has(q.apres), `${q.id} : « apres » (${q.apres}) n’existe pas dans ${d.cours}`);
      assert.ok(q.questions.length >= 3, `${q.id} : au moins 3 questions`);
      for (const [i, k] of q.questions.entries()) {
        const ou = `${q.id}, question ${i + 1}`;
        assert.ok(k.q && k.explication, `${ou} : énoncé et explication obligatoires`);
        assert.equal(k.choix.length, 4, `${ou} : quatre choix`);
        assert.equal(new Set(k.choix).size, 4, `${ou} : choix en double`);
        assert.ok(k.choix.every((c) => typeof c === 'string' && c.trim()), `${ou} : choix vide`);
        assert.ok(Number.isInteger(k.bonne) && k.bonne >= 0 && k.bonne < 4, `${ou} : « bonne » doit être un indice de 0 à 3`);
        assert.ok(presents.has(k.source), `${ou} : « source » (${k.source}) n’existe pas dans ${d.cours}`);
        questions++;
      }
    }
  }
  assert.ok(questions > 0);
});

test('glossaire : chaque définition est une phrase du cours', () => {
  const entrees = JSON.parse(lire('src/glossaire.json'));
  const noms = Object.fromEntries(registre.map((c) => [c.id, c.label]));
  const termes = new Set();
  for (const e of entrees) {
    assert.ok(html[e.cours], `« ${e.terme} » : cours « ${e.cours} » inconnu`);
    assert.ok(ids(e.cours).has(e.section), `« ${e.terme} » : section « ${e.section} » absente de ${e.cours}`);
    assert.ok(!termes.has(e.terme), `terme en double : ${e.terme}`); termes.add(e.terme);
  }
  const avertissements = [];
  const origine = console.warn;
  console.warn = (...a) => avertissements.push(a.join(' '));
  try { pageGlossaire(entrees, html, noms); } finally { console.warn = origine; }
  assert.deepEqual(avertissements, [], 'des définitions du glossaire ne sont plus dans le cours');
});
