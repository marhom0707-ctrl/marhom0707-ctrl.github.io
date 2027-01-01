/* Les chapitres de tous les cours, avec leur type de savoir, et ce que les révisions disent de chacun. Lit la page. */
import { typesDe } from './savoirs.mjs';
import { titreChapitre, idExplication } from './explication.mjs';
import { COURS, toutesCartes, groupeDe } from './cartes-page.mjs';
import { cleFaits } from './culture-page.mjs';
import { SERIES } from './serie.mjs';
import { mesurerMemoire, mesurerComprehension, seComprend } from './niveaux.mjs';
import { lire, aujourdhui, K_CARTES, K_SERIES } from './revisions-commun.mjs';

let liste = null;
/* [{ c, sid, section, titre, types, g }] : les chapitres qui ont un type de savoir (pas les sources ni les révisions) */
export function chapitres() {
  if (liste) return liste;
  liste = COURS.flatMap((c) => Array.from((document.getElementById('p-' + c.id) || { children: [] }).children)
    .filter((s) => s.tagName === 'SECTION' && s.id && !s.classList.contains('quiz') && titreChapitre(s))
    .map((s) => ({ c: c.id, sid: s.id, section: s, titre: titreChapitre(s), types: typesDe(c.id, s.id), g: groupeDe(c.id, s.id) }))
    .filter((x) => x.types.length && !/^sources$/i.test(x.titre)));
  return liste;
}
/* mesure de tous les chapitres : { sid: { m, c } } (voir niveaux.mjs). Les questions de révision sont souvent dans un chapitre à part,
   en fin de partie : elles comptent alors pour les chapitres de cette partie qui n'ont pas de question à eux. */
export function mesures() {
  const store = lire(K_CARTES, {}), series = lire(K_SERIES, {}), t = aujourdhui(), parSec = {}, parPartie = {}, out = {};
  const connus = new Set(chapitres().map((x) => x.sid));
  toutesCartes().forEach((k) => {
    (parSec[k.sec] = parSec[k.sec] || []).push(k.id);
    if (!connus.has(k.sec) && k.g) (parPartie[k.c + '|' + k.g] = parPartie[k.c + '|' + k.g] || []).push(k.id);
  });
  chapitres().forEach((x) => {
    const ids = (parSec[x.sid] || parPartie[x.c + '|' + x.g] || []).slice(), exp = store[idExplication(x.section)];
    if (exp && x.types.includes('raconter')) ids.push(idExplication(x.section));
    const s = SERIES.find((y) => y.section === x.section);
    out[x.sid] = {
      m: mesurerMemoire({ cartes: ids.map((i) => store[i]).filter((st) => st && st.l), total: ids.length, faits: series[cleFaits(x.sid)], serie: s && s.bilan() }, t),
      c: seComprend(x.types) ? mesurerComprehension(exp) : null,
    };
  });
  return out;
}
