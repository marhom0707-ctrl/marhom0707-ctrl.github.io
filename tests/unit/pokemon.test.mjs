/* Données du cours Pokémon : Pokédex complet, table des types conforme à une liste écrite à la main. */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const lire = (p) => fs.readFileSync(new URL('../../' + p, import.meta.url), 'utf8');
const D = JSON.parse(lire('src/pokemon.json'));

/* attaque : [super efficace, pas très efficace, aucun effet] (règles depuis la 6e génération) */
const ATTENDU = {
  Normal: ['', 'Roche Acier', 'Spectre'],
  Feu: ['Plante Glace Insecte Acier', 'Feu Eau Roche Dragon', ''],
  Eau: ['Feu Sol Roche', 'Eau Plante Dragon', ''],
  Plante: ['Eau Sol Roche', 'Feu Plante Poison Vol Insecte Dragon Acier', ''],
  Électrik: ['Eau Vol', 'Plante Électrik Dragon', 'Sol'],
  Glace: ['Plante Sol Vol Dragon', 'Feu Eau Glace Acier', ''],
  Combat: ['Normal Glace Roche Ténèbres Acier', 'Poison Vol Psy Insecte Fée', 'Spectre'],
  Poison: ['Plante Fée', 'Poison Sol Roche Spectre', 'Acier'],
  Sol: ['Feu Électrik Poison Roche Acier', 'Plante Insecte', 'Vol'],
  Vol: ['Plante Combat Insecte', 'Électrik Roche Acier', ''],
  Psy: ['Combat Poison', 'Psy Acier', 'Ténèbres'],
  Insecte: ['Plante Psy Ténèbres', 'Feu Combat Poison Vol Spectre Acier Fée', ''],
  Roche: ['Feu Glace Vol Insecte', 'Combat Sol Acier', ''],
  Spectre: ['Psy Spectre', 'Ténèbres', 'Normal'],
  Dragon: ['Dragon', 'Acier', 'Fée'],
  Ténèbres: ['Psy Spectre', 'Combat Ténèbres Fée', ''],
  Acier: ['Glace Roche Fée', 'Feu Eau Électrik Acier', ''],
  Fée: ['Combat Dragon Ténèbres', 'Feu Poison Acier', ''],
};

test('table des types : les 324 cases', () => {
  assert.deepEqual([...D.types].sort(), Object.keys(ATTENDU).sort());
  for (const [a, listes] of Object.entries(ATTENDU)) {
    [2, 0.5, 0].forEach((m, i) => {
      const lu = D.types.filter((_, d) => D.table[D.types.indexOf(a)][d] === m);
      assert.deepEqual(lu.sort(), listes[i].split(' ').filter(Boolean).sort(), `${a}, × ${m}`);
    });
  }
});

test('Pokédex : générations qui se suivent, noms uniques, un ou deux types, évolutions valides', () => {
  let n = 0;
  for (const g of D.gens) { assert.equal(g.a, n + 1); n = g.b; }
  assert.equal(n, D.pokemon.length);
  assert.equal(new Set(D.pokemon.map((p) => p.n)).size, D.pokemon.length);
  for (const p of D.pokemon) {
    assert.ok(p.n && /^Pokémon /.test(p.c), p.n);
    assert.ok(p.t.length >= 1 && p.t.length <= 2 && p.t.every((t) => D.types[t]), p.n);
    if (p.e) assert.ok(D.pokemon[p.e - 1], p.n);
  }
  assert.match(lire('src/scripts/tableau-de-bord.js'), new RegExp(`POKEMON = ${D.pokemon.length};`), 'nombre à mettre à jour dans tableau-de-bord.js');
});
