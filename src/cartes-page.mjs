/* Les cartes de révision, lues dans la page : questions des cours, Major System, chapitres expliqués ou racontés, questions ratées.
   Partagé par le tableau de bord et l'onglet Révisions. Une carte : { id, c (cours), sec (section), g (partie), q, a } ; exp et rec pour un chapitre. */
import { melanger } from './memoire.mjs';
import { titreChapitre } from './explication.mjs';
import { WORDS, NOIMG, CENT, MILL, imageDe } from './major.mjs';
import { estType } from './savoirs.mjs';
import { episodes } from './recit.mjs';
import { cartesRatees } from './culture-page.mjs';
import { cartesQuiz } from './quiz-page.mjs';
import { cartesDates } from './dates-page.mjs';
import { lire, esc, empreinte } from './revisions-commun.mjs';

const D = document;
const $ = (id) => D.getElementById(id);

/* ---------- cartes de révision : les questions « Questions de révision » des cours ---------- */
let cartes = null;
/* les cours, dans l'ordre de cours.json */
export const COURS = ((window.SITE && window.SITE.cours) || []).filter((c) => !c.hors);
export function ordreCours() { return COURS.map((c) => c.id); }
/* toutes les cartes écrites dans les cours : lues une fois dans la page */
export function toutesCartes() {
  if (cartes) return cartes;
  cartes = [];
  ordreCours().forEach(function (c) {
    var pe = $('p-' + c), vus = {};
    if (!pe) return;
    Array.prototype.forEach.call(pe.querySelectorAll('details'), function (d) {
      var q = d.querySelector(':scope > summary'), a = d.querySelector(':scope > .ans');
      if (!q || !a) return;
      var sec = d.closest('section');
      while (sec && sec.parentElement !== pe) sec = sec.parentElement && sec.parentElement.closest('section');
      var base = c + ':' + empreinte(q.textContent.trim()), id = base, k = 1;
      while (vus[id]) id = base + '-' + (++k);
      vus[id] = 1;
      cartes.push({ id: id, c: c, sec: sec ? sec.id : '', g: groupeDe(c, sec ? sec.id : ''), q: q.innerHTML, a: a.innerHTML });
    });
  });
  cartes = cartes.concat(cartesMajor());
  return cartes;
}
/* Major System : une carte par nombre (ms:47), centaine (ms:c3) et millier (ms:k3), dans le sens nombre → image.
   L'ordre est tiré au hasard (0, 1, 2… se devinerait), en commençant par ce qui a déjà été travaillé sur la page. */
function cartesMajor() {
  var vus = { t: lire('ms-progress-v2', {}), ck: lire('ms-ck-progress-v1', {}) }, out = [];
  function ajouter(cle, sec, titre, question, reponse, prog) {
    out.push({ id: 'ms:' + cle, c: 'majorsystem', sec: sec, g: groupeDe('majorsystem', sec), ms: cle, commence: Object.keys(prog).length > 0, vu: !!(prog[cle] && prog[cle].v),
      titre: titre, q: '<span class="db-nb">' + question + '</span>', a: '<div class="db-img">' + reponse + '</div>' });
  }
  WORDS.forEach(function (w, n) {
    ajouter(String(n), 'ms-table', 'Quelle image ?', n, (NOIMG[n] ? '' : '<img src="' + imageDe(n) + '" alt="">') + '<b>' + esc(w) + '</b>', vus.t);
  });
  CENT.forEach(function (w, d) { ajouter('c' + d, 'ms-ck-code', 'Centaine : quel personnage ?', d, '<b>' + esc(w) + '</b>', vus.ck); });
  MILL.forEach(function (m, d) { ajouter('k' + d, 'ms-ck-code', 'Millier : quel lieu ?', d, '<b>' + m.e + ' ' + esc(m.w) + '</b>', vus.ck); });
  out = melanger(out);
  return out.filter(function (c) { return c.vu; }).concat(out.filter(function (c) { return !c.vu; }));
}
/* la partie du cours (séance) où se trouve un chapitre, d'après cours.json */
export function groupeDe(c, sec) {
  var p = ((window.SITE && window.SITE.cours) || []).filter(function (x) { return x.id === c; })[0];
  var g = p && (p.groupes || []).filter(function (x) { return x[1].indexOf(sec) >= 0; })[0];
  return g ? g[0] : '';
}
/* chapitres déjà expliqués ou racontés une fois (explique.js, recit.js) : ils reviennent comme des cartes.
   Un chapitre reclassé en faits ou en par cœur ne revient plus sous cette forme ; sa carte reste dans la progression. */
export function explications(store) {
  var out = [];
  Object.keys(store).forEach(function (id) {
    if (id.indexOf('exp:') !== 0) return;
    var sec = $(id.slice(4)), pe = sec && sec.closest('.page');
    if (!pe) return;
    var c = pe.id.slice(2), rec = estType(c, sec.id, 'raconter') ? episodes(sec) : null;
    if (!rec && !estType(c, sec.id, 'comprendre')) return;
    out.push({ id: id, c: c, sec: sec.id, g: groupeDe(c, sec.id), exp: sec, rec: rec, q: esc(titreChapitre(sec)) });
  });
  /* questions ratées : au hasard (culture.js), quiz (quiz.js), dates (frise à remplir) */
  cartesRatees(store).concat(cartesQuiz(store), cartesDates(store)).forEach(function (x) { out.push({ id: x.id, c: x.c, sec: x.sec, g: groupeDe(x.c, x.sec), q: esc(x.q), a: esc(x.a) }); });
  return out;
}
export function nomCours(c) {
  var p = ((window.SITE && window.SITE.cours) || []).filter(function (x) { return x.id === c; })[0];
  return p ? p.label : c;
}
/* les cartes des cours et celles nées de la pratique */
export const cartesAvec = (store) => toutesCartes().concat(explications(store));
/* une carte jamais vue est active quand son chapitre a été parcouru, ou son cours coché (ou commencé, pour le Major System) */
export function eligible(carte, lus, regl) {
  return !!(carte.commence || (regl.tout && regl.tout[carte.c]) || (lus[carte.c] && carte.sec && lus[carte.c][carte.sec]));
}
/* temps moyen pour répondre, en secondes */
export const duree = (c) => (c.rec ? 180 : c.exp ? 150 : c.ms ? 10 : 20);
