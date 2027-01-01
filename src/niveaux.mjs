/* Niveaux de connaissance : ce que Marine se donne (paliers S à D, sur deux axes) et ce que ses révisions montrent.
   Sans accès à la page : testé dans tests/unit/niveaux.test.mjs.
   Enregistré dans mes-cours-niveaux : { <section ou cours>: { m: { p, t }, c: { p, t } } } (m : apprentissage, c : compréhension ;
   p : palier, null quand il est retiré ; t : moment du choix, pour la fusion entre appareils). */
import { stabilite, souvenir, ecart } from './memoire.mjs';

export const PALIERS = ['S', 'A', 'B', 'C', 'D'];
export const AXES = {
  m: { nom: 'Apprentissage', question: 'Sans regarder le cours, qu’est-ce qui te revient ?', sens: {
    S: 'Tout me revient, tout de suite, même après des semaines.',
    A: 'Tout me revient, avec un petit effort.',
    B: 'L’essentiel me revient, il manque des détails.',
    C: 'Il me faut un indice pour retrouver.',
    D: 'Rien ne me revient.' } },
  c: { nom: 'Compréhension', question: 'Si quelqu’un te demandait « pourquoi ? », que saurais-tu répondre ?', sens: {
    S: 'Je réponds même à une question imprévue.',
    A: 'J’explique tout avec mes mots, sans le cours.',
    B: 'J’explique l’idée générale, avec des trous.',
    C: 'Je comprends en relisant, mais je ne saurais pas l’expliquer.',
    D: 'Ce n’est pas encore clair, même en relisant.' } },
};
/* la compréhension se juge sur un fonctionnement ou une histoire, pas sur un fait isolé ni sur du par cœur */
export const seComprend = (types) => types.includes('comprendre') || types.includes('raconter');

const palier = (score) => PALIERS[4 - Math.max(0, Math.min(4, Math.round(score)))];
export const scoreDe = (p) => 4 - PALIERS.indexOf(p);
const moyenne = (l) => l.reduce((a, b) => a + b, 0) / l.length;
const rang = (v, seuils) => seuils.filter((s) => v >= s).length;      /* seuils croissants : 0 à 4 */

/* cartes : états enregistrés des cartes du chapitre (sans ceux jamais vus) ; total : nombre de cartes du chapitre
   faits : { empreinte: { t, v, d } } ; serie : { n (automatiques), total, vus }
   Rend { p, rappel (chances de s'en souvenir aujourd'hui, ou null), sur (ce qui a servi à mesurer) } ou null s'il n'y a pas assez */
export function mesurerMemoire({ cartes = [], total = 0, faits = {}, serie = null }, t) {
  const notes = [], sur = [];
  let rappel = null;
  if (cartes.length && cartes.length >= total / 3) {
    notes.push(moyenne(cartes.map((st) => (st.n === 0 ? 0 : rang(stabilite(st), [2, 7, 21, 60])))));
    rappel = moyenne(cartes.map((st) => souvenir(st, t)));
    sur.push(cartes.length + ' carte' + (cartes.length > 1 ? 's' : '') + ' révisée' + (cartes.length > 1 ? 's' : ''));
  }
  const F = Object.values(faits);
  if (F.length >= 4) {
    const justes = F.filter((f) => f.t > 0).length, age = Math.min(...F.map((f) => (f.d ? ecart(f.d, t) : 0)));
    /* sans nouvelle question depuis un mois ou trois, la mesure vaut moins */
    notes.push(Math.max(0, rang(justes / F.length, [0.4, 0.6, 0.8, 0.95]) - (age > 90 ? 2 : age > 30 ? 1 : 0)));
    if (rappel === null && age > 30) rappel = 0.7;
    sur.push(justes + ' bonne' + (justes > 1 ? 's' : '') + ' réponse' + (justes > 1 ? 's' : '') + ' sur ' + F.length + ' faits');
  }
  if (serie && serie.total && serie.vus >= Math.min(8, serie.total)) {
    notes.push(rang(serie.n / serie.total, [0.15, 0.4, 0.7, 0.95]));
    sur.push(serie.n + ' automatique' + (serie.n > 1 ? 's' : '') + ' sur ' + serie.total);
  }
  return notes.length ? { p: palier(moyenne(notes)), rappel, sur } : null;
}
/* st : la carte « Explique avec tes mots » du chapitre */
export function mesurerComprehension(st) {
  if (!st || !st.l) return null;
  return { p: st.n === 0 ? 'D' : palier(rang(stabilite(st), [1, 2, 8, 30])), rappel: null, sur: ['ta dernière explication'] };
}
/* couleur d'un chapitre sur la carte de la mémoire */
export const ETATS = {
  solide: { nom: 'Solide', hauteur: 100 }, encours: { nom: 'En construction', hauteur: 66 }, fragile: { nom: 'Fragile', hauteur: 40 },
  efface: { nom: 'En train de s’effacer', hauteur: 20 }, vide: { nom: 'Pas encore mesuré', hauteur: 0 },
};
export function etatMemoire(mesure) {
  if (!mesure) return 'vide';
  if (mesure.rappel !== null && mesure.rappel < 0.8) return 'efface';
  return { S: 'solide', A: 'solide', B: 'encours', C: 'fragile', D: 'fragile' }[mesure.p];
}
/* moyenne des paliers d'un cours ; null si rien n'est classé */
export function palierMoyen(paliers) { const l = paliers.filter(Boolean); return l.length ? palier(moyenne(l.map(scoreDe))) : null; }

/* un choix : rend une nouvelle progression */
export function choisir(niveaux, id, axe, p, t = Date.now()) {
  return { ...niveaux, [id]: { ...(niveaux[id] || {}), [axe]: { p: p || null, t } } };
}
export const choisi = (niveaux, id, axe) => (niveaux[id] && niveaux[id][axe] && niveaux[id][axe].p) || null;
