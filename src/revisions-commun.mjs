/* Ce que le tableau de bord et « Explique avec tes mots » partagent : stockage, dates, libellés. */
import { ecart } from './memoire.mjs';

export const K_CARTES = 'mes-cours-cartes';    /* { idCarte: carte } : voir memoire.mjs */
export const K_REGL = 'mes-cours-reglages';    /* { nouvelles, retention, temps (minutes, 0 : tout), ordre, choix, tout: { cours: true }, intro: { d, n }, repos et pauses (voir memoire.mjs), pauseMaj } */
export const K_SERIES = 'mes-cours-series';   /* { série: { élément: { t, v } } } : voir serie.mjs */
export const K_QUIZ = 'mes-cours-quiz';       /* { quiz: { best, last, total, essais, d } } ; grand quiz : clé grand-<nombre de questions> */
export const K_LUS = 'mes-cours-lus';          /* { cours: { idSection: 'AAAA-MM-JJ' } } */
export const NOUVELLES_PAR_JOUR = 10;
export const K_JOURNAL = 'mes-cours-journal';  /* révisions faites : { 'AAAA-MM-JJ': { cours: { v: cartes vues, s: sues } } } */
/* une carte révisée aujourd'hui ; r : 0 à revoir, 1 à 3 sue. À appeler une fois par carte et par jour */
export function noterJournal(c, r) {
  const J = lire(K_JOURNAL, {}), t = aujourdhui(), j = J[t] = J[t] || {}, x = j[c] = j[c] || { v: 0, s: 0 };
  x.v++; if (r) x.s++;
  ecrire(K_JOURNAL, J);
}
/* combien de nouvelles cartes il reste à voir aujourd'hui */
export const resteNouvelles = (regl, t) => Math.max(0, (regl.nouvelles || NOUVELLES_PAR_JOUR) - (regl.intro && regl.intro.d === t ? regl.intro.n : 0));
export const NOTES = ['À revoir', 'Difficile', 'Moyen', 'Facile'];

export function lire(cle, defaut) {
  try { const v = JSON.parse(localStorage.getItem(cle)); return v == null ? defaut : v; } catch (e) { return defaut; }
}
export function ecrire(cle, v) { try { localStorage.setItem(cle, JSON.stringify(v)); } catch (e) { /* ignore */ } }
export function esc(s) { return String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])); }

/* jour local, AAAA-MM-JJ */
export function aujourdhui() {
  const d = new Date(), p = (n) => String(n).padStart(2, '0');
  return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate());
}
export function quand(s) {
  const n = ecart(aujourdhui(), s);
  if (n <= 0) return 'aujourd’hui';
  if (n === 1) return 'demain';
  if (n < 7) return 'dans ' + n + ' jours';
  const p = s.split('-');
  return 'le ' + (+p[2]) + '/' + (+p[1]) + (p[0] !== aujourdhui().slice(0, 4) && n > 180 ? '/' + p[0] : '');
}
export function libelleIntervalle(i) {
  if (i <= 1) return 'demain';
  if (i < 60) return i + ' j';
  return i >= 360 ? '1 an' : Math.round(i / 30) + ' mois';
}
export function empreinte(s) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  return (h >>> 0).toString(36);
}
/* récits : les mots-clés donnés pour raconter, puis les épisodes pour comparer */
export const htmlMots = (E) => '<ol class="rc-mots">' + E.map((e) => '<li>' + esc(e.mot) + '</li>').join('') + '</ol>';
export const htmlEpisodes = (E) => '<ol class="rc-ok">' + E.map((e) => '<li>' + (e.an ? '<b>' + e.an + '</b> · ' : '') + esc(e.texte) + '</li>').join('') + '</ol>';
