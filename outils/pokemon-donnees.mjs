/* Fabrique src/pokemon.json à partir des fichiers ouverts de PokéAPI (noms français officiels, types, évolutions).
   À relancer quand de nouveaux Pokémon sortent : node outils/pokemon-donnees.mjs
   Facultatif : un dossier qui contient déjà les fichiers CSV, en premier argument. */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const BASE = 'https://raw.githubusercontent.com/PokeAPI/pokeapi/master/data/v2/csv/';
const FR = '5';
const dossier = process.argv[2];

async function csv(nom) {
  let texte;
  if (dossier) texte = fs.readFileSync(path.join(dossier, nom + '.csv'), 'utf8');
  else {
    const r = await fetch(BASE + nom + '.csv');
    if (!r.ok) throw new Error(nom + '.csv : réponse ' + r.status);
    texte = await r.text();
  }
  const lignes = texte.trim().split(/\r?\n/), titres = lignes.shift().split(',');
  return lignes.map((l) => {
    const v = l.split(',');
    if (v.length !== titres.length) throw new Error(nom + '.csv : ligne inattendue : ' + l);
    return Object.fromEntries(titres.map((t, i) => [t, v[i]]));
  });
}

const [especes, noms, formes, typesDe, nomsTypes, efficacite, regions, generations] = [
  await csv('pokemon_species'), await noms_('pokemon_species_names'), await csv('pokemon'), await csv('pokemon_types'),
  await csv('type_names'), await csv('type_efficacy'), await csv('region_names'), await csv('generations'),
];
/* les noms étrangers peuvent contenir des virgules entre guillemets : seules les lignes françaises sont lues */
async function noms_(nom) {
  const t = dossier ? fs.readFileSync(path.join(dossier, nom + '.csv'), 'utf8') : await (await fetch(BASE + nom + '.csv')).text();
  return t.split(/\r?\n/).map((l) => l.split(',')).filter((v) => v[1] === FR).map((v) => {
    if (v.length !== 4) throw new Error('nom français inattendu : ' + v.join(','));
    return { id: v[0], nom: v[2], categorie: v[3] };
  });
}

const N = 18;                                            /* types 1 à 18 ; Stellaire (19) n'est le type d'aucune espèce */
const types = Array.from({ length: N }, (_, i) => nomsTypes.find((t) => t.type_id === String(i + 1) && t.local_language_id === FR).name);
const table = Array.from({ length: N }, () => Array(N).fill(1));
for (const e of efficacite) if (+e.damage_type_id <= N && +e.target_type_id <= N) table[e.damage_type_id - 1][e.target_type_id - 1] = e.damage_factor / 100;
const typesPar = (id) => typesDe.filter((t) => t.pokemon_id === id).sort((a, b) => a.slot - b.slot).map((t) => t.type_id - 1);

const REGIONALES = { alola: 'Alola', galar: 'Galar', hisui: 'Hisui', paldea: 'Paldea' };
const pokemon = especes.sort((a, b) => a.id - b.id).map((s, i) => {
  if (+s.id !== i + 1) throw new Error('numéro manquant : ' + (i + 1));
  const n = noms.find((x) => x.id === s.id);
  const base = formes.find((f) => f.species_id === s.id && f.is_default === '1');
  const p = { n: n.nom, c: /^Pokémon/.test(n.categorie) ? n.categorie : 'Pokémon ' + n.categorie, t: typesPar(base.id) };
  if (s.evolves_from_species_id) p.e = +s.evolves_from_species_id;
  const r = [];
  for (const f of formes) {
    if (f.species_id !== s.id || f.is_default === '1' || /totem|-cap$|-zen$/.test(f.identifier)) continue;
    const m = f.identifier.match(/-(alola|galar|hisui|paldea)(?:-(combat|blaze|aqua)-breed|-standard)?$/);
    if (m) r.push([REGIONALES[m[1]] + (m[2] ? ' (race ' + { combat: 'Combative', blaze: 'Flamboyante', aqua: 'Aquatique' }[m[2]] + ')' : ''), typesPar(f.id)]);
  }
  if (r.length) p.f = r;
  return p;
});
const gens = generations.map((g) => {
  const l = especes.filter((s) => s.generation_id === g.id).map((s) => +s.id);
  return { r: regions.find((r) => r.region_id === g.main_region_id && r.local_language_id === FR).name, a: Math.min(...l), b: Math.max(...l) };
});

const sortie = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../src/pokemon.json');
fs.writeFileSync(sortie, '{\n"types":' + JSON.stringify(types) + ',\n"table":[\n' + table.map((l) => JSON.stringify(l)).join(',\n') + '\n],\n"gens":' + JSON.stringify(gens) +
  ',\n"pokemon":[\n' + pokemon.map((p) => JSON.stringify(p)).join(',\n') + '\n]\n}\n');
console.log(pokemon.length + ' Pokémon, ' + gens.length + ' générations, ' + types.length + ' types.');
