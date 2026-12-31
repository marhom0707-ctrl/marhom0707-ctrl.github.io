import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { avecPhotos } from '../../src/photos.mjs';

const lire = (f) => readFileSync(new URL('../../' + f, import.meta.url), 'utf8');
const donnees = JSON.parse(lire('src/photos.json'));
const { photos, sousTitres, galeries, enTete } = donnees;
const cours = lire('src/cours/marques.html') + lire('src/cours/histoiremoto.html') + lire('src/cours/marquesauto.html') + lire('src/cours/histoireauto.html') + lire('src/cours/mythologie.html');
const LIBRES = /^(CC0|CC BY(-SA)? \d\.\d|Domaine public)( [a-z]{2})?$/;

test('chaque photo a un nom, une description, un auteur, une licence libre et son adresse', () => {
  for (const [id, p] of Object.entries(photos)) {
    assert.ok(p.nom && p.alt && p.auteur, id);
    assert.match(p.licence, LIBRES, id);
    if (p.licence.startsWith('CC')) assert.match(p.lien, /^https:\/\/creativecommons\.org\//, id);
    assert.match(p.page, /^https:\/\/commons\.wikimedia\.org\/wiki\/File:/, id);
  }
});
test('chaque photo a son fichier, léger, et aucun fichier ne reste sans photo', () => {
  for (const nom of ['motos', 'autos', 'mythologie']) {
    const dossier = new URL(`../../public/img/${nom}/`, import.meta.url);
    const fichiers = readdirSync(dossier).sort();
    assert.deepEqual(fichiers, Object.keys(photos).filter((id) => (photos[id].dossier || 'motos') === nom).map((id) => id + '.webp').sort());
    for (const f of fichiers) assert.ok(statSync(new URL(f, dossier)).size < 130 * 1024, f);
  }
});
test('chaque photo est utilisée, dans une section qui existe', () => {
  const placees = new Set([...Object.values(sousTitres), ...Object.values(galeries), ...Object.values(enTete)].flat());
  assert.deepEqual(Object.keys(photos).filter((id) => !placees.has(id)), []);
  for (const s of [...Object.keys(sousTitres), ...Object.keys(galeries), ...Object.keys(enTete)]) assert.ok(cours.includes(`<section id="${s}">`), s);
});
test('les photos se placent sans changer le texte du cours', () => {
  const html = avecPhotos(cours, donnees);
  const sansRetours = (t) => t.replace(/\n/g, '');
  assert.equal(sansRetours(html.replace(/<figure class="ph">.*?<\/figure>/gs, '').replace(/<div class="ph-g"><\/div>\n/g, '').replace(/<p class="cap ph-m">.*?<\/p>\n/g, '')), sansRetours(cours));
});
