/* Cases « Lu » cochées par l'auteur dans les cours : calcul et stockage. Les cases elles-mêmes : src/scripts/lecture.js.
   mes-cours-coches : { cours: { clé: { l: 1 (lu) ou 0 (décoché), t: moment du dernier changement } } }
   clé = id de section pour un chapitre sans sous-partie, sinon « section/sous-partie » pour chacune de ses sous-parties.
   L'état d'un chapitre qui a des sous-parties n'est pas enregistré : il se déduit d'elles. */
export const K_COCHES = 'mes-cours-coches';

/* chapitres où il n'y a rien à lire : exercices, suivis, Pokédex, sources */
const HORS = /(^|-)(exo|suivi|dex|lecture|sources)(-|$)/;
export const aLire = (id) => !!id && !HORS.test(id);

/* titre d'une sous-partie -> morceau de clé */
export function repere(titre) {
  return String(titre).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/œ/g, 'oe').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'partie';
}
/* clés d'un chapitre ; deux sous-parties de même titre sont numérotées */
export function clesDe(id, titres) {
  const vus = {};
  return titres.length ? titres.map((t) => { const r = repere(t); vus[r] = (vus[r] || 0) + 1; return id + '/' + r + (vus[r] > 1 ? '-' + vus[r] : ''); }) : [id];
}
/* 'oui' : tout est lu ; 'partie' : une partie seulement ; '' : rien */
export function etatDe(cles, coches) {
  const n = cles.filter((k) => coches && coches[k] && coches[k].l).length;
  return !n ? '' : n === cles.length ? 'oui' : 'partie';
}
export function cocher(coches, cles, lu, t) {
  const sortie = { ...coches };
  cles.forEach((k) => { if (!!(sortie[k] && sortie[k].l) !== lu) sortie[k] = { l: lu ? 1 : 0, t }; });
  return sortie;
}
