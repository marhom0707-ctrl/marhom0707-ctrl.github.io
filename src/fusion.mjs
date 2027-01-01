/* Fusion de deux progressions (celle de cet appareil et celle d'un autre appareil ou d'une sauvegarde).
   Rien n'est écrasé : on garde, élément par élément, ce qui est le plus avancé.
   Une valeur est ce que JSON.parse donne pour la clé localStorage correspondante. */

const estObjet = (x) => x !== null && typeof x === 'object' && !Array.isArray(x);
const num = (x) => (typeof x === 'number' && isFinite(x) ? x : 0);
const texte = (x) => (typeof x === 'string' ? x : '');

/* garde, pour chaque entrée, celle que `meilleur(a, b)` choisit ; les entrées d'un seul côté sont gardées */
function parEntree(a, b, meilleur) {
  const sortie = {};
  const cles = new Set([...Object.keys(estObjet(a) ? a : {}), ...Object.keys(estObjet(b) ? b : {})]);
  cles.forEach((k) => {
    const x = estObjet(a) ? a[k] : undefined, y = estObjet(b) ? b[k] : undefined;
    if (x === undefined) sortie[k] = y;
    else if (y === undefined) sortie[k] = x;
    else sortie[k] = meilleur(x, y);
  });
  return sortie;
}
const max = (x, y) => Math.max(num(x), num(y));
const union = (a, b) => ({ ...(estObjet(b) ? b : {}), ...(estObjet(a) ? a : {}) });
const plusVue = (x, y) => (num(y && y.v) > num(x && x.v) ? y : x);            /* {c, v} : le plus travaillé */

const REGLES = {
  'mes-cours-raz': (a, b) => (num(b && b.t) > num(a && a.t) ? b : a),
  /* { cours: { idSection: 'AAAA-MM-JJ' } } : tout ce qui a été lu, avec la date la plus ancienne */
  'mes-cours-lus': (a, b) => parEntree(a, b, (x, y) => parEntree(x, y, (d1, d2) => (texte(d2) && texte(d2) < texte(d1) ? d2 : d1))),
  /* cases « Lu » : { cours: { clé: { l: 1 ou 0, t } } } ; par case, le dernier changement gagne (décocher compte aussi) */
  'mes-cours-coches': (a, b) => parEntree(a, b, (x, y) => parEntree(x, y, (d1, d2) => (num(d2 && d2.t) > num(d1 && d1.t) ? d2 : d1))),
  /* { idCarte: { n, ef, i, d, l } } : l'état le plus récent de chaque carte */
  'mes-cours-cartes': (a, b) => parEntree(a, b, (x, y) => {
    const lx = texte(x && x.l), ly = texte(y && y.l);
    if (lx !== ly) return ly > lx ? y : x;
    return num(y && y.n) > num(x && x.n) ? y : x;
  }),
  /* { idQuiz: { best, last, total, essais, d } } : meilleur score, dernier essai le plus récent */
  'mes-cours-quiz': (a, b) => parEntree(a, b, (x, y) => {
    const recent = texte(y && y.d) > texte(x && x.d) ? y : x;
    return { ...recent, best: max(x && x.best, y && y.best), essais: max(x && x.essais, y && y.essais) };
  }),
  /* réglages : ceux de cet appareil, plus les cours activés ailleurs ; toutMaj : pour chaque cours, le dernier changement gagne */
  'mes-cours-reglages': (a, b) => {
    const x = estObjet(a) ? a : {}, y = estObjet(b) ? b : {}, sortie = { ...y, ...x, tout: union(x.tout, y.tout) };
    const xm = estObjet(x.toutMaj) ? x.toutMaj : {}, ym = estObjet(y.toutMaj) ? y.toutMaj : {};
    Object.keys({ ...xm, ...ym }).forEach((c) => {
      if (num(xm[c]) === num(ym[c])) return;
      const cote = num(ym[c]) > num(xm[c]) ? y : x;
      if (cote.tout && cote.tout[c]) sortie.tout[c] = true; else delete sortie.tout[c];
    });
    if (x.toutMaj || y.toutMaj) sortie.toutMaj = parEntree(xm, ym, max);
    /* pauses : le dernier changement gagne, sur tous les appareils */
    if (num(y.pauseMaj) > num(x.pauseMaj)) ['repos', 'pauses', 'pauseMaj'].forEach((k) => { if (y[k] === undefined) delete sortie[k]; else sortie[k] = y[k]; });
    return sortie;
  },
  /* révisions faites : { date: { cours: { v: vues, s: sues } } } ; par jour et par cours, l'appareil qui en a compté le plus */
  'mes-cours-journal': (a, b) => parEntree(a, b, (x, y) => parEntree(x, y, plusVue)),
  /* séries rapides : { série: { élément: { t: temps en ms ou 0, v: vues } } } ; par élément, le plus travaillé */
  'mes-cours-series': (a, b) => parEntree(a, b, (x, y) => parEntree(x, y, plusVue)),
  /* Major System, centaines et milliers, échiquier : {c: bonnes, v: vues} par élément */
  'ms-progress-v2': (a, b) => parEntree(a, b, plusVue),
  'ms-ck-progress-v1': (a, b) => parEntree(a, b, plusVue),
  'ec-progress-v1': (a, b) => parEntree(a, b, plusVue),
  /* Pokémon : { n, e, t, f } (noms choisis, noms écrits, types, forces), chacun { élément: {c, v, s} } ; g : génération choisie */
  'pk-progress-v1': (a, b) => {
    const x = estObjet(a) ? a : {}, y = estObjet(b) ? b : {}, sortie = { ...y, ...x };
    ['n', 'e', 't', 'f'].forEach((k) => { if (x[k] || y[k]) sortie[k] = parEntree(x[k], y[k], plusVue); });
    return sortie;
  },
  /* parties : { n, p, bx, t, e } ; la plus jouée, puis la plus récente */
  'ec-parties-v1': (a, b) => parEntree(a, b, (x, y) => {
    if (num(y && y.n) !== num(x && x.n)) return num(y && y.n) > num(x && x.n) ? y : x;
    return num(y && y.t) > num(x && x.t) ? y : x;
  }),
  /* solfège : leçons terminées et badges réunis, meilleurs scores, plus de points.
     raz : date de la dernière remise à zéro ; ce qui vient d'avant elle n'est pas repris */
  'solfege-progress-v1': (a, b) => {
    const x = estObjet(a) ? a : {}, y = estObjet(b) ? b : {};
    if (num(x.raz) !== num(y.raz)) return num(y.raz) > num(x.raz) ? y : x;
    const plusRepondu = num(y.stats && y.stats.answered) > num(x.stats && x.stats.answered) ? y : x;
    return {
      ...y, ...x,
      completed: union(x.completed, y.completed),
      badges: union(x.badges, y.badges),
      scores: parEntree(x.scores, y.scores, max),
      bestStreak: parEntree(x.bestStreak, y.bestStreak, max),
      xp: max(x.xp, y.xp),
      stats: { ...(plusRepondu.stats || {}) },
    };
  },
};

/* fusionne une clé ; sans règle (réglage, dernière page lue…), la valeur de cet appareil est gardée */
export function fusionnerCle(cle, locale, distante) {
  if (locale === undefined || locale === null) return distante;
  if (distante === undefined || distante === null) return locale;
  const regle = REGLES[cle];
  return regle ? regle(locale, distante) : locale;
}

/* ---------- remise à zéro de tous les cours, sauf Major System et Pokémon ---------- */
export const K_RAZ = 'mes-cours-raz';        /* { t } : date de la dernière remise à zéro */
const lire = (t) => { try { return typeof t === 'string' ? JSON.parse(t) : undefined; } catch (e) { return undefined; } };
export const dateRaz = (ensemble) => { const r = lire(ensemble[K_RAZ]); return num(r && r.t); };
const GARDES = ['majorsystem', 'pokemon'];
/* carte, série ou question qui appartient à un cours gardé : ms:47, pokemon:…, exp:pk-types, cg:pk-…, f:pk-…, major-sons */
const gardee = (id) => /^(ms:|major-|(majorsystem|pokemon):)|(^|:)(ms|pk)-/.test(id);
const filtrer = (o, garder) => Object.fromEntries(Object.entries(estObjet(o) ? o : {}).filter(([k]) => garder(k)));
const coursGarde = (c) => GARDES.includes(c);
const VIDER = {
  'mes-cours-lus': (o) => filtrer(o, coursGarde),
  'mes-cours-coches': (o) => filtrer(o, coursGarde),
  'mes-cours-cartes': (o) => filtrer(o, gardee),
  'mes-cours-series': (o) => filtrer(o, gardee),
  'mes-cours-quiz': (o) => filtrer(o, gardee),
  'mes-cours-journal': (o) => Object.fromEntries(Object.entries(estObjet(o) ? o : {}).map(([j, c]) => [j, filtrer(c, coursGarde)]).filter(([, c]) => Object.keys(c).length)),
  'mes-cours-reglages': (o) => filtrer(o, (k) => k !== 'intro'),      /* les réglages restent ; intro : nouvelles cartes déjà vues aujourd'hui */
  'mes-cours-reprise': (o) => (o && coursGarde(o.p) ? o : {}),
  'ec-progress-v1': () => ({}),
  'ec-parties-v1': () => ({}),
  'solfege-progress-v1': () => ({}),
};
/* un ensemble { cle: 'texte JSON' } sans la progression des cours remis à zéro (une clé vidée reste, pour remplacer l'ancienne valeur) */
export function vider(ensemble) {
  const sortie = { ...ensemble };
  Object.keys(VIDER).forEach((k) => { if (k in sortie) sortie[k] = JSON.stringify(VIDER[k](lire(sortie[k]))); });
  return sortie;
}

/* deux ensembles { cle: 'texte JSON' } -> un ensemble { cle: 'texte JSON' } ; une valeur illisible est ignorée.
   Le côté qui n'a pas encore connu la dernière remise à zéro est d'abord vidé : ses anciennes données ne reviennent pas. */
export function fusionnerTout(locales, distantes, cles) {
  const sortie = {}, rl = dateRaz(locales), rd = dateRaz(distantes);
  if (rl < rd) locales = vider(locales); else if (rd < rl) distantes = vider(distantes);
  cles.forEach((k) => {
    const v = fusionnerCle(k, lire(locales[k]), lire(distantes[k]));
    if (v !== undefined) sortie[k] = JSON.stringify(v);
  });
  return sortie;
}
