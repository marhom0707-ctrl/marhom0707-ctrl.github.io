/* Calcul des dates de révision (FSRS-6, bibliothèque ts-fsrs) et composition d'une séance. Aucun accès à la page : testé dans tests/unit.
   Une carte travaillée est { s, df, i, d, l, n, ef, o } :
     s  : stabilité, le nombre de jours après lequel il reste 90 % de chances de se souvenir
     df : difficulté de la carte pour cette personne, de 1 (facile) à 10
     i  : intervalle donné la dernière fois, en jours ; d : date de la prochaine révision ; l : date de la dernière
     o  : nombre de fois où la réponse a été « à revoir » (absent tant qu'il n'y en a pas) ;
     n  : bonnes réponses de suite ; ef : ancien réglage, gardé pour qu'une page encore en cache sache lire la carte
   Une carte de l'ancien calcul n'a ni s ni df : ils sont déduits de i et de ef, et sa date de révision ne bouge pas. */
import { FSRSAlgorithm, get_fuzz_range } from 'ts-fsrs';

export const RETENTIONS = [0.85, 0.9, 0.95];   /* part des cartes dont on veut se souvenir le jour de la révision */
export const RETENTION = 0.9;
export const MAXIMUM = 365;                    /* une carte revient au moins une fois par an */

const algos = {};
function algo(retention) {
  const r = RETENTIONS.includes(retention) ? retention : RETENTION;
  return algos[r] || (algos[r] = new FSRSAlgorithm({ request_retention: r, maximum_interval: MAXIMUM, enable_fuzz: false }));
}
const borne = (x, a, b) => Math.min(Math.max(x, a), b);
const estNombre = (x) => typeof x === 'number' && isFinite(x);

/* jours entre deux dates AAAA-MM-JJ (b - a) */
export function ecart(a, b) {
  const j = (s) => { const p = s.split('-'); return Date.UTC(+p[0], +p[1] - 1, +p[2]); };
  return Math.round((j(b) - j(a)) / 86400000);
}
export function plusJours(s, n) {
  const p = s.split('-');
  return new Date(Date.UTC(+p[0], +p[1] - 1, +p[2] + n)).toISOString().slice(0, 10);
}

/* mémoire d'une carte pour FSRS ; pour l'ancien calcul, conversion prévue par FSRS à partir de l'intervalle et de la facilité */
export function memoire(st) {
  if (!st) return null;
  if (estNombre(st.s) && estNombre(st.df)) return { stability: Math.max(st.s, 0.001), difficulty: borne(st.df, 1, 10) };
  const w = algo(RETENTION).parameters.w;
  const s = Math.max(1, estNombre(st.i) ? st.i : 1), ef = estNombre(st.ef) ? st.ef : 2.5;
  const df = 11 - (ef - 1) / (Math.exp(w[8]) * Math.pow(s, -w[9]) * Math.expm1((1 - 0.9) * w[10]));
  return { stability: s, difficulty: borne(df, 1, 10) };
}
function depuis(st, t) { return st && st.l ? Math.max(0, ecart(st.l, t)) : 0; }

/* probabilité de s'en souvenir le jour t */
export function souvenir(st, t) { const m = memoire(st); return m ? algo(RETENTION).forgetting_curve(depuis(st, t), m.stability) : 0; }
export function stabilite(st) { const m = memoire(st); return m ? m.stability : 0; }

/* nombre entre 0 et 1, toujours le même pour un même texte */
function tirage(texte) {
  let h = 2166136261;
  for (let i = 0; i < texte.length; i++) { h ^= texte.charCodeAt(i); h = Math.imul(h, 16777619); }
  h ^= h >>> 15; h = Math.imul(h, 2246822519); h ^= h >>> 13;
  return (h >>> 0) / 4294967296;
}

/* Les quatre suites possibles d'une carte le jour t : à revoir, difficile, moyen, facile.
   Les longs intervalles varient de quelques jours (toujours pareil pour une carte et un jour donnés),
   pour que les cartes apprises ensemble ne reviennent pas toutes le même jour. */
export function suites(st, t, id = '', retention = RETENTION) {
  const a = algo(retention), m = memoire(st), jours = depuis(st, t), hasard = tirage(id + t);
  let avant = 0;
  return [1, 2, 3, 4].map((note) => {
    const x = a.next_state(m, jours, note);
    let i = a.next_interval(x.stability, jours);
    if (note > 1 && i >= 3) { const f = get_fuzz_range(i, jours, MAXIMUM); i = f.min_ivl + Math.floor(hasard * (f.max_ivl - f.min_ivl + 1)); }
    if (note > 2) i = Math.max(i, avant + 1);                 /* une meilleure réponse éloigne toujours plus */
    i = borne(Math.max(i, avant), 1, MAXIMUM);
    avant = i;
    return {
      n: note === 1 ? 0 : ((st && st.n) || 0) + 1, ef: st && estNombre(st.ef) ? st.ef : 2.5, i, d: plusJours(t, i), l: t,
      s: Math.round(x.stability * 1000) / 1000, df: Math.round(x.difficulty * 1000) / 1000,
      ...((st && st.o) || note === 1 ? { o: ((st && st.o) || 0) + (note === 1 ? 1 : 0) } : {}),
    };
  });
}

/* ---------- composition d'une séance ---------- */
export function melanger(liste, hasard = Math.random) {
  const b = liste.slice();
  for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(hasard() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; }
  return b;
}
function parCours(cartes) {
  const g = new Map();
  cartes.forEach((c) => { if (!g.has(c.c)) g.set(c.c, []); g.get(c.c).push(c); });
  return g;
}
/* nouvelles cartes du jour : une par cours à tour de rôle ; dans un cours, l'ordre du cours est gardé */
export function choisirNouvelles(cartes, combien, hasard = Math.random) {
  const files = melanger([...parCours(cartes).values()], hasard).map((f) => f.slice()), sortie = [];
  while (sortie.length < combien && files.some((f) => f.length)) files.forEach((f) => { if (f.length && sortie.length < combien) sortie.push(f.shift()); });
  return sortie;
}
/* séance à durée choisie : les cartes à revoir d'abord, en commençant par celles qui s'oublient le plus, puis les nouvelles.
   `duree(carte)` en secondes, `risque(carte)` : chances de s'en souvenir. Rend au moins une carte s'il y en a. minutes = 0 : tout. */
export function limiter(dues, nouvelles, minutes, duree, risque) {
  if (!minutes) return { dues, nouvelles };
  let reste = minutes * 60, n = 0;
  const prendre = (l) => l.filter((c) => { const d = duree(c); if (d > reste && n) return false; reste -= d; n++; return true; });
  const urgentes = prendre(dues.map((c) => [risque(c), c]).sort((a, b) => a[0] - b[0]).map((x) => x[1]));
  return { dues: urgentes, nouvelles: prendre(nouvelles) };
}
/* une carte qui coince : ratée la dernière fois, ratée plusieurs fois, ou toujours difficile. Rend la raison, ou '' */
export function faiblesse(st) {
  if (!st || !st.l) return '';
  if (st.n === 0) return st.o > 1 ? 'Ratée ' + st.o + ' fois' : 'Ratée la dernière fois';
  const m = memoire(st);
  if (m.stability >= 21) return '';
  if (st.o > 1) return 'Ratée ' + st.o + ' fois';
  return m.difficulty >= 8 ? 'Difficile pour toi' : '';
}
/* ---------- pauses ---------- */
/* reglages.repos : jours de pause chaque semaine, de 0 (lundi) à 6 ; reglages.pauses : [{ d, f }], du jour d au jour f compris.
   Une pause ne change aucune date de carte : ce qui tombe pendant la pause attend le jour de reprise. */
const jourSemaine = (j) => (new Date(j + 'T12:00:00Z').getUTCDay() + 6) % 7;
export const pauseHebdo = (r, j) => { const R = (r && r.repos) || []; return R.length < 7 && R.includes(jourSemaine(j)); };
export const pauseDatee = (r, j) => ((r && r.pauses) || []).find((p) => p.d <= j && j <= p.f) || null;
export const estPause = (r, j) => pauseHebdo(r, j) || !!pauseDatee(r, j);
/* le premier jour sans pause, à partir de j compris */
export function reprise(r, j) {
  for (;;) { const p = pauseDatee(r, j); if (p) j = plusJours(p.f, 1); else if (pauseHebdo(r, j)) j = plusJours(j, 1); else return j; }
}
/* ajoute une pause ; celles qui se touchent n'en font qu'une, celles qui sont finies partent */
export function ajouterPause(pauses, d, f, t) {
  const out = [];
  (pauses || []).concat({ d, f }).filter((p) => p.f >= t).sort((a, b) => (a.d < b.d ? -1 : 1)).forEach((p) => {
    const q = out[out.length - 1];
    if (q && p.d <= plusJours(q.f, 1)) { if (p.f > q.f) q.f = p.f; } else out.push({ d: p.d, f: p.f });
  });
  return out;
}
/* Ce qui attend, jour par jour, à partir de t. dates : les dates de révision ; une date passée compte aujourd'hui,
   une date en pause compte le jour de reprise (jourDe).
   Rend { jours: { date: nombre }, retard } */
export const jourDe = (d, t, reglages) => reprise(reglages, d < t ? t : d);
export function calendrier(dates, t, reglages) {
  const jours = {};
  let retard = 0;
  dates.forEach((d) => { if (d < t) retard++; const j = jourDe(d, t, reglages); jours[j] = (jours[j] || 0) + 1; });
  return { jours, retard };
}
/* Ce qui a été fait, jour par jour : { date: { cours: { v, s } } }. Le journal compte juste depuis son premier jour ;
   avant, il ne reste que la dernière révision de chaque carte ({ c, l }) : un minimum, sans savoir si elle était sue. */
export function faites(journal, cartes, t) {
  const debut = Object.keys(journal).sort()[0] || '9999', anciennes = {}, out = {};
  cartes.forEach((x) => { if (x.l && x.l <= t && x.l <= debut) { const j = anciennes[x.l] = anciennes[x.l] || {}; j[x.c] = (j[x.c] || 0) + 1; } });
  Object.entries(journal).forEach(([j, x]) => { out[j] = { ...x }; });
  Object.entries(anciennes).forEach(([j, x]) => Object.entries(x).forEach(([c, n]) => { const o = out[j] = out[j] || {}; if (!o[c] || o[c].v < n) o[c] = { v: n }; }));
  return out;
}
/* Estimation sur `n` jours : chaque carte est révisée le jour prévu et sue (« moyen »), les nouvelles arrivent au rythme choisi.
   cartes : [{ id, st, duree }] déjà travaillées ; neuves : [{ id, duree }] pas encore vues. Rend, par jour, { cartes, secondes }.
   Une carte oubliée revient plus vite : le nombre réel est un peu plus haut. */
export function prevoir(cartes, neuves, t, n, { retention = RETENTION, nouvelles = 10, aujourdhui = nouvelles, reglages } = {}) {
  const jours = Array.from({ length: n }, () => ({ cartes: 0, secondes: 0 })), files = jours.map(() => []), stock = neuves.slice();
  cartes.forEach((c) => { const k = Math.max(0, ecart(t, c.st.d)); if (k < n) files[k].push(c); });
  for (let k = 0; k < n; k++) {
    const jour = plusJours(t, k);
    if (estPause(reglages, jour)) { if (k + 1 < n) files[k + 1].push(...files[k]); continue; }
    files[k].concat(stock.splice(0, k ? nouvelles : aujourdhui)).forEach((c) => {
      jours[k].cartes++; jours[k].secondes += c.duree;
      const st = suites(c.st, jour, c.id, retention)[2], suite = k + st.i;
      if (suite < n) files[suite].push({ id: c.id, duree: c.duree, st });
    });
  }
  return jours;
}
/* ordre de passage. 'theme' : un cours après l'autre, dans l'ordre du site ; sinon tout est mélangé.
   Les nouvelles cartes d'un même cours restent toujours dans l'ordre du cours. */
export function ordonner(dues, nouvelles, ordre, rang = {}, hasard = Math.random) {
  if (ordre === 'theme') {
    const g = parCours(melanger(dues, hasard).concat(nouvelles));
    return [...g.keys()].sort((a, b) => (rang[a] ?? 99) - (rang[b] ?? 99)).flatMap((c) => g.get(c));
  }
  const neuves = new Set(nouvelles), files = parCours(nouvelles);
  return melanger(dues.concat(nouvelles), hasard).map((c) => (neuves.has(c) ? files.get(c.c).shift() : c));
}
