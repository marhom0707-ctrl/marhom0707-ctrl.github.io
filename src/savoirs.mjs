/* Ce qu'on attend de chaque chapitre : comprendre, raconter, connaître des faits, savoir par cœur.
   Le classement est dans src/savoirs.json : un type par défaut pour chaque cours, puis les chapitres qui en changent
   (deux types possibles, « raconter fait » ; vide : pas d'étiquette ; « ec-p* » : tous les chapitres qui commencent ainsi).
   L'étiquette est posée par src/scripts/savoir.js, l'entraînement par explique.js, recit.js, culture.js et les séries (serie.mjs). */
import SAVOIRS from './savoirs.json' with { type: 'json' };

export const TYPES = {
  comprendre: { nom: 'À comprendre', but: 'Tu dois pouvoir expliquer comment ça marche.' },
  raconter: { nom: 'À raconter', but: 'Tu dois pouvoir raconter l’histoire, dans l’ordre.' },
  fait: { nom: 'Faits à connaître', but: 'Tu dois pouvoir répondre à une question précise.' },
  coeur: { nom: 'Par cœur', but: 'La réponse doit venir tout de suite, sans réfléchir.' },
};
/* chapitres qui servent à réviser, à s'orienter ou à citer : pas d'étiquette */
const SANS = /(^|-)(sources|revision\d*|reviser|suivi|quiz|final|depannage)(-|$)/;

export function typesDe(cours, sid) {
  const c = SAVOIRS[cours];
  if (!c || !sid || SANS.test(sid)) return [];
  const ch = c.chapitres || {};
  const joker = Object.keys(ch).find((k) => k.endsWith('*') && sid.startsWith(k.slice(0, -1)));
  const t = sid in ch ? ch[sid] : joker ? ch[joker] : c.defaut;
  return t ? t.split(' ') : [];
}
export const estType = (cours, sid, type) => typesDe(cours, sid).includes(type);
