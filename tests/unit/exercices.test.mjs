/* Exercices (src/exercices) et comparaisons : chaque phrase attribuée au cours est bien dans le cours, chaque pièce est bien sur le schéma. */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const lire = (p) => fs.readFileSync(new URL('../../' + p, import.meta.url), 'utf8');
const net = (s) => s.replace(/&nbsp;|&#160;/g, ' ').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();
const section = (cours, id) => new RegExp(`<section[^>]*\\sid="${id}"[^>]*>([\\s\\S]*?)</section>`).exec(lire(`src/cours/${cours}.html`))?.[1];
/* deux lectures : balises retirées, ou remplacées par une espace (mots en gras, cellules de tableau) */
const contient = (cours, id, phrase) => {
  const s = section(cours, id);
  return !!s && [net(s.replace(/<[^>]+>/g, '')), net(s.replace(/<[^>]+>/g, ' '))].some((t) => t.includes(net(phrase)));
};
const fichiers = fs.readdirSync(new URL('../../src/exercices', import.meta.url)).filter((f) => f.endsWith('.json')).map((f) => JSON.parse(lire('src/exercices/' + f)));
const nombre = (s) => parseFloat(String(s).replace(',', '.'));

test('exercices : identifiants uniques, sections existantes, type connu', () => {
  const vus = new Set();
  for (const f of fichiers) for (const e of f.exercices) {
    assert.ok(!vus.has(e.id), `exercice en double : ${e.id}`); vus.add(e.id);
    assert.ok(['muet', 'ordre', 'panne', 'erreur', 'guide'].includes(e.type), `${e.id} : type « ${e.type} » inconnu`);
    assert.ok(section(f.cours, e.section), `${e.id} : section « ${e.section} » absente`);
    assert.ok(section(f.cours, e.source), `${e.id} : source « ${e.source} » absente`);
    if (e.cours) assert.ok(contient(f.cours, e.source, e.cours), `${e.id} : phrase absente du cours « ${e.cours} »`);
  }
});

test('schéma muet : chaque pièce est écrite une seule fois sur le schéma', () => {
  for (const f of fichiers) for (const e of f.exercices.filter((x) => x.type === 'muet')) {
    const svg = new RegExp(`<svg[^>]*\\sid="${e.schema}"[\\s\\S]*?</svg>`).exec(lire(`src/cours/${f.cours}.html`))?.[0];
    assert.ok(svg, `${e.id} : schéma « ${e.schema} » introuvable`);
    const textes = [...svg.matchAll(/<text[^>]*>([^<]*)<\/text>/g)].map((m) => net(m[1]));
    for (const p of e.pieces) assert.equal(textes.filter((t) => t === p.texte).length, 1, `${e.id} : « ${p.texte} »`);
    for (const p of e.pieces.filter((x) => x.sur)) assert.ok(svg.includes(`id="${p.sur}"`), `${e.id} : élément « ${p.sur} » absent`);
    for (const m of e.masquer || []) assert.ok(textes.includes(m), `${e.id} : « ${m} » à masquer, introuvable`);
    assert.equal(new Set(e.pieces.map((p) => p.nom)).size, e.pieces.length, `${e.id} : pièce en double`);
  }
});

test('ordre, panne, erreur : structure', () => {
  for (const f of fichiers) for (const e of f.exercices) {
    if (e.type === 'ordre') assert.ok(e.etapes.length >= 4 && new Set(e.etapes).size === e.etapes.length, e.id);
    if (e.type === 'panne') assert.ok(e.indices.length >= 2 && new Set(e.choix).size === 4 && e.choix[e.bonne] && e.cours, e.id);
    if (e.type === 'erreur') {
      assert.ok(e.phrases[e.fausse] && e.cours, e.id);
      e.phrases.forEach((p, i) => {
        if (i === e.fausse) assert.ok(!contient(f.cours, e.source, p), `${e.id} : la phrase fausse est dans le cours`);
        else assert.ok(contient(f.cours, e.source, p), `${e.id} : phrase juste absente du cours « ${p} »`);
      });
    }
  }
});

test('aides qui s’effacent : trois problèmes, mêmes étapes, réponse visible dans la ligne', () => {
  for (const f of fichiers) for (const e of f.exercices.filter((x) => x.type === 'guide')) {
    assert.equal(e.problemes.length, 3, e.id);
    for (const p of e.problemes) {
      assert.equal(p.etapes.length, e.problemes[0].etapes.length, `${e.id} : nombre d’étapes`);
      assert.ok(p.etapes.at(-1).reponse, `${e.id} : la dernière étape attend une réponse`);
      for (const s of p.etapes.filter((x) => x.reponse && !x.reponse.includes('i'))) {
        const vals = [...s.ligne.replace(/−/g, '-').replace(/(\d) (?=\d{3})/g, '$1').matchAll(/-?\d+(?:,\d+)?/g)].map((m) => nombre(m[0]));
        assert.ok(vals.some((v) => Math.abs(v - nombre(s.reponse)) < 1e-9), `${e.id} : ${s.reponse} absent de « ${s.ligne} »`);
      }
    }
  }
});

test('comparaisons : deux cours différents, phrases copiées des cours', () => {
  for (const c of JSON.parse(lire('src/comparaisons.json'))) {
    assert.equal(c.cotes.length, 2, c.id);
    assert.notEqual(c.cotes[0].cours, c.cotes[1].cours, c.id);
    assert.ok(c.question && c.pareil && c.change, c.id);
    for (const k of c.cotes) assert.ok(contient(k.cours, k.section, k.phrase), `${c.id} : phrase absente de ${k.cours}:${k.section} « ${k.phrase} »`);
  }
});
