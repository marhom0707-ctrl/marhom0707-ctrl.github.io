/* Niveaux de connaissance, calculés d'après les réponses de Marine : paliers S à D, pour l'apprentissage et la compréhension.
   Sans accès à la page : testé dans tests/unit/niveaux.test.mjs. Rien n'est enregistré : tout est recalculé à l'affichage. */
import { stabilite, souvenir, ecart } from './memoire.mjs';

export const PALIERS = ['S', 'A', 'B', 'C', 'D'];
export const AXES = {
  m: { nom: 'Apprentissage', but: 'Ce qui te revient sans regarder le cours.', sens: {
    S: 'Tu t’en souviens tout de suite, même après des semaines.',
    A: 'Tu t’en souviens bien.',
    B: 'L’essentiel est là, il manque des détails.',
    C: 'C’est encore fragile.',
    D: 'Ça ne revient presque pas.' } },
  c: { nom: 'Compréhension', but: 'Ce que tu saurais expliquer, et le pourquoi.', sens: {
    S: 'Tu l’expliques sans hésiter, et dans la durée.',
    A: 'Tu l’expliques bien.',
    B: 'L’idée générale est là, avec des trous.',
    C: 'Tu as du mal à l’expliquer.',
    D: 'Ce n’est pas encore clair.' } },
};

const palier = (score) => PALIERS[4 - Math.max(0, Math.min(4, Math.round(score)))];
const moyenne = (l) => l.reduce((a, b) => a + b, 0) / l.length;
const rang = (v, seuils) => seuils.filter((s) => v >= s).length;      /* seuils croissants : 0 à 4 */

/* part de bonnes réponses, de 0 à 4 ; sans nouvelle question depuis un ou trois mois, la mesure vaut moins */
const usure = (d, t) => { const j = d ? ecart(d, t) : 0; return j > 90 ? 2 : j > 30 ? 1 : 0; };
const noteDe = (part, d, t) => Math.max(0, rang(part, [0.4, 0.6, 0.8, 0.95]) - usure(d, t));
const bilan = (reponses) => { const L = Object.values(reponses || {}); return { n: L.length, justes: L.filter((f) => f.t > 0).length, d: L.map((f) => f.d || '').sort().pop() }; };
const bonnes = (n, sur, quoi) => n + ' bonne' + (n > 1 ? 's' : '') + ' réponse' + (n > 1 ? 's' : '') + ' sur ' + sur + quoi;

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
  const F = bilan(faits);
  if (F.n >= 4) {
    notes.push(noteDe(F.justes / F.n, F.d, t));
    if (rappel === null && usure(F.d, t)) rappel = 0.7;
    sur.push(bonnes(F.justes, F.n, ' aux questions de faits'));
  }
  if (serie && serie.total && serie.vus >= Math.min(8, serie.total)) {
    notes.push(rang(serie.n / serie.total, [0.15, 0.4, 0.7, 0.95]));
    sur.push(serie.n + ' réponse' + (serie.n > 1 ? 's' : '') + ' automatique' + (serie.n > 1 ? 's' : '') + ' sur ' + serie.total);
  }
  return notes.length ? { p: palier(moyenne(notes)), score: moyenne(notes), rappel, sur } : null;
}
/* explication : la carte « Explique avec tes mots » du chapitre ; reponses : ses questions de quiz ;
   partie : { juste, total, d }, le dernier score du quiz de la partie, qui sert quand le chapitre a moins de deux questions à lui */
export function mesurerComprehension({ explication = null, reponses = {}, partie = null }, t) {
  const notes = [], sur = [], Q = bilan(reponses);
  if (explication && explication.l) {
    notes.push(explication.n === 0 ? 0 : rang(stabilite(explication), [1, 2, 8, 30]));
    sur.push('ta dernière explication');
  }
  if (Q.n >= 2) { notes.push(noteDe(Q.justes / Q.n, Q.d, t)); sur.push(bonnes(Q.justes, Q.n, ' au quiz')); }
  else if (partie && partie.total) { notes.push(noteDe(partie.juste / partie.total, partie.d, t)); sur.push('le quiz de la partie (' + partie.juste + ' sur ' + partie.total + ')'); }
  return notes.length ? { p: palier(moyenne(notes)), score: moyenne(notes), rappel: null, sur } : null;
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
/* une matière : la moyenne de ses chapitres évalués. En dessous d'un chapitre sur cinq (deux au moins), pas de palier : ce serait trompeur */
export function mesurerCours(mesures) {
  const L = mesures.filter(Boolean), n = L.length, total = mesures.length;
  const assez = n >= Math.min(2, total) && n >= total / 5, score = n ? moyenne(L.map((m) => m.score)) : 0;
  return { n, total, p: n && assez ? palier(score) : null, score };
}
