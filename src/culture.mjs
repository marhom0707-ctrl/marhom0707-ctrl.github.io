/* Questions de culture générale tirées au hasard. Sans accès à la page : testé dans tests/unit/culture.test.mjs.
   Une question est { cle, q, choix (4), bonne (indice), exp }. Sources possibles d'un chapitre :
   - dates    : [{ an, fait }]                                  lues dans la frise de la page
   - modeles  : [{ nom, moteur, puissance, poids, selle, permis }]  lus dans le tableau des modèles
   - voitures : [{ nom, genre, energie, puissance, longueur, coffre }]  lus dans le tableau des modèles (autos)
   - familles : [{ nom, type }]                                 lues dans les vignettes de noms
   - ecrites  : [{ q, bonne, faux (3 ou plus), exp }]           src/culture/<cours>.json
   Une question porte aussi `carte` { q, a } : le fait à revoir si elle est ratée (révisions de l'accueil). */
export function melanger(a, r = Math.random) {
  const b = a.slice();
  for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; }
  return b;
}
const nombre = (t) => parseFloat(String(t).replace(/\s/g, '').replace(',', '.'));
const prendre = (a, r) => a[Math.floor(r() * a.length)];
function question(cle, q, bonne, faux, exp, r, carte) {
  const choix = melanger([bonne, ...faux], r);
  return { cle, q, choix, bonne: choix.indexOf(bonne), exp, carte };
}
const CYL = { 1: 'monocylindre', 2: 'bicylindre', 3: 'trois-cylindres', 4: 'quatre-cylindres', 6: 'six-cylindres' };
export function nomMoteur(t) {
  const m = /^(\d)\D+?([\d\s]+)$/.exec(t);
  return m && CYL[m[1]] ? `${CYL[m[1]]} de ${m[2].trim()} cm³` : t;
}

/* les faits du chapitre, sous forme de cartes. La question sert d'identifiant : la changer fait une nouvelle carte */
const phrase = (t) => (/[.!?…»]$/.test(t) ? t : t + '.');
const carteDate = (d) => ({ q: `En quelle année ? ${d.fait}.`, a: String(d.an) });
const carteEcrite = (e) => ({ q: e.q, a: phrase(e.bonne) + (e.exp && e.exp !== e.bonne ? ' ' + e.exp : '') });
const carteNom = (marque, f) => ({ q: `Chez ${marque}, que désigne le nom ${f.nom} ?`, a: phrase(f.type) });
const COLONNES = {
  puissance: (m) => ({ q: `${m.nom} : quelle est sa puissance ?`, a: m.puissance }),
  poids: (m) => ({ q: `${m.nom} : quel est son poids ?`, a: m.poids }),
  selle: (m) => ({ q: `${m.nom} : quelle est la hauteur de sa selle ?`, a: m.selle }),
  moteur: (m) => ({ q: `${m.nom} : quel est son moteur ?`, a: nomMoteur(m.moteur) }),
  permis: (m) => ({ q: `${m.nom} : quel permis faut-il ?`, a: m.permis }),
};
/* autos : un « – » dans le tableau veut dire que la valeur n'est pas connue, elle n'est pas demandée */
const CONNU = (m, col) => !Number.isNaN(nombre(m[col]));
const COLONNES_AUTO = {
  puissance: (m) => ({ q: `${m.nom} : quelle est la puissance de la version la plus puissante ?`, a: m.puissance }),
  longueur: (m) => ({ q: `${m.nom} : quelle est sa longueur ?`, a: m.longueur }),
  coffre: (m) => ({ q: `${m.nom} : quel est le volume de son coffre ?`, a: m.coffre }),
  energie: (m) => ({ q: `${m.nom} : avec quelle énergie roule cette voiture ?`, a: m.energie }),
};
export function cartesDe(marque, chapitre) {
  return [
    ...(chapitre.ecrites || []).map(carteEcrite), ...(chapitre.dates || []).map(carteDate), ...(chapitre.familles || []).map((f) => carteNom(marque, f)),
    ...(chapitre.modeles || []).flatMap((m) => Object.values(COLONNES).map((f) => f(m))),
    ...(chapitre.voitures || []).flatMap((m) => Object.entries(COLONNES_AUTO).filter(([col]) => col === 'energie' || CONNU(m, col)).map(([, f]) => f(m))),
  ];
}

function surDates(dates, r) {
  const L = melanger(dates, r).slice(0, 4);
  if (L.length < 4) return [];
  const [x, ...autres] = L, tri = L.slice().sort((a, b) => a.an - b.an);
  const frise = tri.map((d) => `${d.an} : ${d.fait}`).join('. ') + '.';
  return [
    () => question('an:' + x.an, `En quelle année ? ${x.fait}.`, String(x.an), autres.map((d) => String(d.an)), `C’est en ${x.an}.`, r, carteDate(x)),
    () => question('fait:' + x.an, `Que se passe-t-il en ${x.an} ?`, x.fait, autres.map((d) => d.fait), frise, r, carteDate(x)),
    () => question('premier:' + tri[0].an, 'Lequel de ces événements est arrivé en premier ?', tri[0].fait, tri.slice(1).map((d) => d.fait), frise, r, carteDate(tri[0])),
  ];
}

/* trois autres valeurs assez éloignées entre elles pour que la question ne se joue pas à un détail */
function valeursEloignees(modeles, x, col, ecart, r) {
  const pris = [nombre(x[col])], faux = [];
  for (const m of melanger(modeles, r)) {
    const v = nombre(m[col]);
    if (faux.length < 3 && pris.every((p) => Math.abs(p - v) >= ecart)) { pris.push(v); faux.push(m[col]); }
  }
  return faux.length === 3 ? faux : null;
}
/* quatre modèles dont un seul est nettement en tête (sens 1 : le plus grand, -1 : le plus petit) */
function extreme(modeles, col, sens, ecart, r) {
  for (let essai = 0; essai < 30; essai++) {
    const L = melanger(modeles, r).slice(0, 4).sort((a, b) => sens * (nombre(b[col]) - nombre(a[col])));
    if (L.length === 4 && Math.abs(nombre(L[0][col]) - nombre(L[1][col])) >= ecart) return L;
  }
  return null;
}
function surModeles(modeles, r) {
  const x = prendre(modeles, r), out = [];
  const detail = (L, col) => L.map((m) => `${m.nom} : ${m[col]}`).join('. ') + '.';
  for (const [col, mot, ecart] of [['puissance', 'la puissance', 10], ['poids', 'le poids', 10]]) {
    const faux = valeursEloignees(modeles, x, col, ecart, r);
    if (faux) out.push(() => question(col + ':' + x.nom, `${x.nom} : quel est ${mot} ?`.replace('quel est la', 'quelle est la'), x[col], faux, `${x.nom} : ${nomMoteur(x.moteur)}, ${x.puissance}, ${x.poids}.`, r, COLONNES[col](x)));
  }
  for (const [col, sens, texte, ecart] of [['poids', -1, 'Laquelle est la plus légère ?', 5], ['poids', 1, 'Laquelle est la plus lourde ?', 5], ['selle', 1, 'Laquelle a la selle la plus haute ?', 15], ['selle', -1, 'Laquelle a la selle la plus basse ?', 15], ['puissance', 1, 'Laquelle est la plus puissante ?', 10]]) {
    const L = extreme(modeles, col, sens, ecart, r);
    if (L) out.push(() => question(col + sens + ':' + L[0].nom, texte, L[0].nom, L.slice(1).map((m) => m.nom), detail(L, col), r, COLONNES[col](L[0])));
  }
  const autres = melanger(modeles.filter((m) => nomMoteur(m.moteur) !== nomMoteur(x.moteur)), r).slice(0, 3);
  if (autres.length === 3) out.push(() => question('moteur:' + x.nom, `Laquelle a un ${nomMoteur(x.moteur)} ?`, x.nom, autres.map((m) => m.nom), detail([x, ...autres].map((m) => ({ ...m, moteur: nomMoteur(m.moteur) })), 'moteur'), r, COLONNES.moteur(x)));
  const freres = melanger(modeles.filter((m) => m.moteur === x.moteur), r).slice(0, 3);
  if (freres.length === 3 && autres.length) {
    const intrus = autres[0];
    out.push(() => question('intrus:' + intrus.nom, 'Trois de ces motos ont le même moteur. Laquelle n’a pas le même ?', intrus.nom, freres.map((m) => m.nom), `${intrus.nom} : ${nomMoteur(intrus.moteur)}. Les trois autres : ${nomMoteur(x.moteur)}.`, r, COLONNES.moteur(intrus)));
  }
  const a1 = modeles.filter((m) => m.permis === 'A1'), pasA1 = melanger(modeles.filter((m) => m.permis !== 'A1'), r).slice(0, 3);
  if (a1.length && pasA1.length === 3) {
    const y = prendre(a1, r);
    out.push(() => question('a1:' + y.nom, 'Laquelle peut-on conduire avec le permis A1 ?', y.nom, pasA1.map((m) => m.nom), detail([y, ...pasA1], 'permis').replace(/ : /g, ' : permis '), r, COLONNES.permis(y)));
  }
  return out;
}

function surVoitures(voitures, r) {
  const x = prendre(voitures, r), out = [];
  const detail = (L, col) => L.map((m) => `${m.nom} : ${m[col]}`).join('. ') + '.';
  const connues = (col) => voitures.filter((m) => CONNU(m, col));
  for (const [col, ecart] of [['puissance', 30], ['longueur', 0.2], ['coffre', 50]]) {
    if (!CONNU(x, col)) continue;
    const faux = valeursEloignees(connues(col), x, col, ecart, r), c = COLONNES_AUTO[col](x);
    if (faux) out.push(() => question(col + ':' + x.nom, c.q, x[col], faux, `${x.nom} : ${x.genre}, ${x.puissance}, ${x.longueur}${CONNU(x, 'coffre') ? `, coffre de ${x.coffre}` : ''}.`, r, c));
  }
  for (const [col, sens, texte, ecart] of [['longueur', 1, 'Quelle voiture est la plus longue ?', 0.1], ['longueur', -1, 'Quelle voiture est la plus courte ?', 0.1], ['puissance', 1, 'Quelle voiture existe avec la plus grande puissance ?', 20], ['coffre', 1, 'Quelle voiture a le plus grand coffre ?', 25]]) {
    const L = extreme(connues(col), col, sens, ecart, r);
    if (L) out.push(() => question(col + sens + ':' + L[0].nom, texte, L[0].nom, L.slice(1).map((m) => m.nom), detail(L, col), r, COLONNES_AUTO[col](L[0])));
  }
  const elec = voitures.filter((m) => m.energie === 'électrique'), autres = melanger(voitures.filter((m) => m.energie !== 'électrique'), r).slice(0, 3);
  if (elec.length && autres.length === 3) {
    const y = prendre(elec, r);
    out.push(() => question('elec:' + y.nom, 'Quelle voiture n’existe qu’en électrique ?', y.nom, autres.map((m) => m.nom), detail([y, ...autres], 'energie'), r, COLONNES_AUTO.energie(y)));
  }
  return out;
}

function surFamilles(marque, familles, r) {
  const L = melanger(familles, r).slice(0, 4);
  if (L.length < 4) return [];
  const [x, ...autres] = L, exp = `${x.nom} : ${x.type}.`;
  return [
    () => question('nom:' + x.nom, `Chez ${marque}, que désigne le nom ${x.nom} ?`, x.type, autres.map((f) => f.type), exp, r, carteNom(marque, x)),
    () => question('type:' + x.nom, `Chez ${marque}, quel nom porte cette famille : ${x.type} ?`, x.nom, autres.map((f) => f.nom), exp, r, carteNom(marque, x)),
  ];
}

/* rend une fonction qui tire une question à chaque appel, sans reprendre l'une des dernières posées ; null si le chapitre n'a rien */
export function tireur(marque, chapitre, r = Math.random) {
  const recentes = [];
  const candidates = () => {
    const genres = [
      (chapitre.ecrites || []).map((e) => () => question('e:' + e.q, e.q, e.bonne, melanger(e.faux, r).slice(0, 3), e.exp, r, carteEcrite(e))),
      chapitre.dates ? surDates(chapitre.dates, r) : [],
      chapitre.modeles ? surModeles(chapitre.modeles, r) : [],
      chapitre.voitures ? surVoitures(chapitre.voitures, r) : [],
      chapitre.familles ? surFamilles(marque, chapitre.familles, r) : [],
    ].filter((g) => g.length);
    return genres;
  };
  if (!candidates().length) return null;
  return () => {
    let q;
    for (let essai = 0; essai < 40; essai++) {
      q = prendre(prendre(candidates(), r), r)();
      if (!recentes.includes(q.cle)) break;
    }
    recentes.push(q.cle);
    const max = Math.max(1, Math.min(8, Math.floor((chapitre.ecrites || []).length / 2) + (chapitre.modeles || chapitre.voitures || chapitre.dates || chapitre.familles ? 4 : 0)));
    while (recentes.length > max) recentes.shift();
    return q;
  };
}
