/* Questions au hasard (src/culture.mjs) : justes, sans doublon, et assez variées. */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { tireur, cartesDe, nomMoteur } from '../../src/culture.mjs';

const lire = (p) => fs.readFileSync(new URL('../../' + p, import.meta.url), 'utf8');
const cours = fs.readdirSync(new URL('../../src/culture/', import.meta.url)).map((f) => JSON.parse(lire('src/culture/' + f)));
const html = cours.map((c) => lire(`src/cours/${c.cours}.html`)).join('\n');
const fiches = cours.flatMap((c) => c.fiches);
const section = (id) => { const m = html.match(new RegExp(`<section[^>]*\\sid="${id}"[\\s\\S]*?</section>`)); assert.ok(m, `section absente : ${id}`); return m[0]; };
const net = (s) => s.replace(/<[^>]+>/g, '').trim();
const num = (s) => parseFloat(s.replace(/\s/g, '').replace(',', '.'));
const modelesDe = (s) => [...(s.match(/<table class="tbl mq-mod">[\s\S]*?<\/table>/) || [''])[0].matchAll(/<tr>(<td>[\s\S]*?)<\/tr>/g)].map((m) => {
  const [nom, moteur, puissance, poids, selle, permis] = [...m[1].matchAll(/<td>([\s\S]*?)<\/td>/g)].map((x) => net(x[1]));
  return { nom, moteur, puissance, poids, selle, permis };
});
const voituresDe = (s) => [...(s.match(/<table class="tbl ma-mod">[\s\S]*?<\/table>/) || [''])[0].matchAll(/<tr>(<td>[\s\S]*?)<\/tr>/g)].map((m) => {
  const [nom, genre, energie, puissance, longueur, coffre] = [...m[1].matchAll(/<td>([\s\S]*?)<\/td>/g)].map((x) => net(x[1]));
  return { nom, genre, energie, puissance, longueur, coffre };
});
const datesDe = (s) => [...s.matchAll(/<tr data-fait="([^"]+)"><td class="m">(\d+)/g)].map((m) => ({ fait: m[1], an: +m[2] }));
const famillesDe = (s) => [...s.matchAll(/<div data-type="([^"]+)"><b>([^<]+)/g)].map((m) => ({ type: m[1], nom: m[2] }));

test('fiches : sections présentes, questions écrites complètes', () => {
  for (const f of fiches) {
    if (f.melange) section(f.melange);
    for (const [sid, L] of Object.entries(f.chapitres)) {
      section(sid);
      for (const e of L) {
        assert.ok(e.q && e.bonne && e.exp, `${sid} : question incomplète`);
        assert.ok(e.faux.length >= 3 && new Set([e.bonne, ...e.faux]).size === e.faux.length + 1, `${sid} : « ${e.q} » : trois mauvaises réponses différentes au moins`);
      }
    }
  }
});

test('chaque chapitre : 400 tirages valides et variés', () => {
  for (const f of fiches) for (const [sid, ecrites] of Object.entries(f.chapitres)) {
    const s = section(sid), ch = { ecrites, dates: datesDe(s), modeles: modelesDe(s), voitures: voituresDe(s), familles: famillesDe(s) };
    for (const k of ['dates', 'modeles', 'voitures', 'familles']) if (!ch[k].length) delete ch[k];
    const cartes = new Map(cartesDe(f.nom, ch).map((c) => [c.q, c.a]));
    const tirer = tireur(f.nom, ch), vues = new Set();
    let avant = '';
    for (let i = 0; i < 400; i++) {
      const q = tirer();
      assert.equal(cartes.get(q.carte.q), q.carte.a, `${sid} : « ${q.q} » : carte à revoir introuvable`);
      assert.equal(new Set(q.choix).size, 4, `${sid} : « ${q.q} » : ${q.choix}`);
      assert.ok(q.bonne >= 0 && q.bonne < 4 && q.exp);
      assert.notEqual(q.cle, avant, `${sid} : la même question deux fois de suite`);
      avant = q.cle; vues.add(q.cle);
      verifier(q, ch);
    }
    assert.ok(vues.size >= 5, `${sid} : seulement ${vues.size} questions différentes`);
  }
});

/* refait le calcul de la bonne réponse sans passer par culture.mjs */
function verifier(q, ch) {
  if (q.cle.startsWith('e:')) return;
  const rep = q.choix[q.bonne], M = (n) => ch.modeles.find((m) => m.nom === n);
  const comp = { 'plus légère': ['poids', Math.min], 'plus lourde': ['poids', Math.max], 'selle la plus haute': ['selle', Math.max], 'selle la plus basse': ['selle', Math.min], 'plus puissante': ['puissance', Math.max] };
  for (const [mot, [col, f]] of Object.entries(comp)) if (q.q.startsWith('Laquelle') && q.q.includes(mot)) {
    const v = q.choix.map((n) => num(M(n)[col])), but = f(...v);
    assert.equal(num(M(rep)[col]), but, q.q); assert.equal(v.filter((x) => x === but).length, 1);
  }
  const V = (n) => ch.voitures.find((m) => m.nom === n);
  const compAuto = { 'la plus longue': ['longueur', Math.max], 'la plus courte': ['longueur', Math.min], 'la plus grande puissance': ['puissance', Math.max], 'le plus grand coffre': ['coffre', Math.max] };
  for (const [mot, [col, f]] of Object.entries(compAuto)) if (q.q.startsWith('Quelle voiture') && q.q.includes(mot)) {
    const v = q.choix.map((n) => num(V(n)[col])), but = f(...v);
    assert.equal(num(V(rep)[col]), but, q.q); assert.equal(v.filter((x) => x === but).length, 1);
  }
  if (q.q.includes('qu’en électrique')) assert.deepEqual(q.choix.filter((n) => V(n).energie === 'électrique'), [rep]);
  if (q.q.startsWith('Laquelle a un ')) assert.deepEqual(q.choix.filter((n) => q.q.includes(nomMoteur(M(n).moteur))), [rep]);
  if (q.q.startsWith('Trois de ces motos')) assert.equal(new Set(q.choix.filter((n) => n !== rep).map((n) => M(n).moteur)).size, 1);
  if (q.q.includes('permis A1')) assert.deepEqual(q.choix.filter((n) => M(n).permis === 'A1'), [rep]);
  if (q.q.startsWith('Lequel de ces événements')) assert.equal(ch.dates.find((d) => d.fait === rep).an, Math.min(...q.choix.map((c) => ch.dates.find((d) => d.fait === c).an)));
}

test('nom du moteur en toutes lettres', () => {
  assert.equal(nomMoteur('3 cyl. · 890'), 'trois-cylindres de 890 cm³');
});
