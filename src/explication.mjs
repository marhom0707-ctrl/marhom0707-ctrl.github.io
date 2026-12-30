/* « Explique avec tes mots » : quels chapitres s'y prêtent, et de quoi comparer son explication au cours.
   Rien n'est écrit à l'avance : les points viennent des titres et des mots en gras du chapitre, tels quels. */
const HORS = /^ms-|(^|-)(exo|suivi|sources|revision\d*|reviser|quiz|lecture|final|parties|p|dex|depannage)(-|$)/;
const MOTS = 30;        /* en dessous, le chapitre n'a pas assez de texte pour être expliqué */
const POINTS = 10;
const OUTILS = 'details,.xp,.cg,.sr,.savoir,.nd,.so-exo,.seg,.ctrl,.x-msg,.x-read,.x-pills,.status,[aria-live],button,input,select,textarea,label,svg,canvas,script,style';

const propre = (t) => t.replace(/\s+/g, ' ').trim();

export function titreChapitre(section) { const h = section.querySelector('h2'); return h ? propre(h.textContent) : ''; }

/* copie du chapitre sans ses schémas ni ses commandes : seulement le texte, pour la comparaison */
export function texteChapitre(section) {
  const c = section.cloneNode(true);
  c.querySelectorAll(OUTILS).forEach((x) => x.remove());
  c.querySelectorAll('h2,.eyebrow').forEach((x) => x.remove());
  c.querySelectorAll('figure').forEach((x) => x.remove());
  c.querySelectorAll('[id]').forEach((x) => x.removeAttribute('id'));
  return c;
}
export function seExplique(section) {
  if (section.tagName !== 'SECTION' || !section.id || section.classList.contains('quiz') || HORS.test(section.id) || !titreChapitre(section)) return false;
  return propre(texteChapitre(section).textContent).split(' ').length >= MOTS;
}
export function pointsChapitre(section) {
  const vus = new Set(), points = [], c = texteChapitre(section);
  const ajouter = (el) => {
    const t = propre(el.textContent).replace(/\s*[:.,;]$/, ''), k = t.toLowerCase();
    if (t.length < 3 || t.length > 90 || !/\p{L}{2}/u.test(t) || vus.has(k)) return;
    vus.add(k); points.push(t);
  };
  c.querySelectorAll('h3').forEach(ajouter);
  if (points.length < 3) c.querySelectorAll('b,strong').forEach(ajouter);   /* assez de titres : les mots en gras n'ajoutent que du bruit */
  return points.slice(0, POINTS);
}
export const idExplication = (section) => 'exp:' + section.id;
