/* Questions au hasard : lit dans la page ce qui sert à les fabriquer (frises, modèles, noms) et y joint les questions écrites.
   Partagé par culture.js et par les révisions de l'accueil. */
import { cartesDe } from './culture.mjs';
import { suites } from './memoire.mjs';
import { empreinte, aujourdhui, quand, lire, ecrire, K_CARTES, K_REGL, K_SERIES } from './revisions-commun.mjs';
const FICHIERS = import.meta.glob('./culture/*.json', { eager: true, import: 'default' });

const txt = (e) => e.textContent.replace(/\s+/g, ' ').trim();
const tous = (z, s) => Array.from(z.querySelectorAll(s));

function lireChapitre(s, ecrites) {
  const ch = { ecrites: ecrites || [] };
  const dates = tous(s, 'tr[data-fait]').map((tr) => ({ an: +txt(tr.cells[0]), fait: tr.getAttribute('data-fait') }));
  const modeles = tous(s, '.mq-mod tbody tr').map((tr) => {
    const c = Array.from(tr.cells, txt);
    return { nom: c[0], moteur: c[1], puissance: c[2], poids: c[3], selle: c[4], permis: c[5] };
  });
  const voitures = tous(s, '.ma-mod tbody tr').map((tr) => {
    const c = Array.from(tr.cells, txt);
    return { nom: c[0], genre: c[1], energie: c[2], puissance: c[3], longueur: c[4], coffre: c[5] };
  });
  const familles = tous(s, '[data-type]').map((e) => ({ nom: txt(e.querySelector('b')), type: e.getAttribute('data-type') }));
  if (dates.length) ch.dates = dates;
  if (modeles.length) ch.modeles = modeles;
  if (voitures.length) ch.voitures = voitures;
  if (familles.length) ch.familles = familles;
  return ch;
}
/* [{ nom, tout, melange, chapitres: [{ section, ch }] }] */
export function fiches() {
  return Object.values(FICHIERS).flatMap((f) => f.fiches.map((fiche) => ({
    ...fiche, cours: f.cours,
    chapitres: Object.keys(fiche.chapitres).map((sid) => ({ sid, section: document.getElementById(sid) })).filter((c) => c.section)
      .map((c) => ({ section: c.section, ch: lireChapitre(c.section, fiche.chapitres[c.sid]) })),
  })));
}
/* question ratée : à revoir demain ; une seule fois par jour, comme dans les révisions. Rend la date en toutes lettres */
export function rater(id) {
  const store = lire(K_CARTES, {}), t = aujourdhui();
  if (!store[id] || store[id].l !== t) { store[id] = suites(store[id], t, id, lire(K_REGL, {}).retention)[0]; ecrire(K_CARTES, store); }
  return quand(store[id].d);
}
/* dernière réponse donnée à chaque fait (juste ou non) : mes-cours-series, { 'f:<section>': { empreinte: { t: 1 ou 0, v: vues, d: date } } }.
   Sert à mesurer un chapitre de faits ; ne change aucune date de révision */
export const cleFaits = (sid) => 'f:' + sid;
export const cleQuiz = (sid) => 'q:' + sid;      /* la même chose pour les questions de quiz, rangées par chapitre à relire */
export function garderReponse(k, q, juste) {
  const tout = lire(K_SERIES, {}), p = tout[k] = tout[k] || {}, e = empreinte(q);
  p[e] = { t: juste ? 1 : 0, v: ((p[e] && p[e].v) || 0) + 1, d: aujourdhui() };
  ecrire(K_SERIES, tout);
}
export function noterFait(sid, q, juste) {
  garderReponse(cleFaits(sid), q, juste);
  return juste ? '' : rater(idCarte(sid, q));
}
export const idCarte = (sid, q) => 'cg:' + sid + ':' + empreinte(q);

/* les cartes des questions déjà ratées : seules celles qui ont une clé « cg: » dans la progression */
export function cartesRatees(store) {
  if (!Object.keys(store).some((k) => k.startsWith('cg:'))) return [];
  return fiches().flatMap((f) => f.chapitres.flatMap(({ section, ch }) =>
    cartesDe(f.nom, ch).map((c) => ({ id: idCarte(section.id, c.q), c: f.cours, sec: section.id, q: c.q, a: c.a })).filter((c) => store[c.id])));
}
