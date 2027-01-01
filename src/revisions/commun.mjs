/* Outils des panneaux de l'onglet Révisions. */
import { COURS, nomCours } from '../cartes-page.mjs';
import { esc } from '../revisions-commun.mjs';

export const ico = (n) => '<svg class="ico" aria-hidden="true" focusable="false"><use href="#i-' + n + '"/></svg>';
const icones = Object.fromEntries(COURS.map((c) => [c.id, c.icone]));
export const icoCours = (c) => ico(icones[c] || 'book');
export const puce = (attr, actif, texte, reste = '') => `<button type="button" class="rv-puce" ${attr} aria-pressed="${actif}"${reste}>${texte}</button>`;
export const pl = (n, mot) => n + ' ' + mot + (n > 1 ? 's' : '');
export const lienCours = (c, sid, texte) => `<a class="xlink" href="#${c}" data-go="${c}:${esc(sid)}">${esc(texte)}</a>`;

/* filtre de matières : un ensemble de cours, vide = tous. dispo : les cours qui ont quelque chose à montrer */
export function htmlMatieres(choix, dispo, compte) {
  const L = COURS.filter((c) => dispo.includes(c.id));
  return '<div class="rv-puces rv-mats" role="group" aria-label="Matières">' + puce('data-mat=""', !choix.size, 'Toutes') +
    L.map((c) => puce(`data-mat="${c.id}" data-k="${c.id}"`, choix.has(c.id), icoCours(c.id) + esc(nomCours(c.id)) + (compte ? ` <small>${compte(c.id)}</small>` : ''))).join('') + '</div>';
}
/* clic sur une puce de matière ; rend true si c'en était une */
export function cliquerMatiere(e, choix) {
  const b = e.target.closest('[data-mat]');
  if (!b) return false;
  const m = b.dataset.mat;
  if (!m) choix.clear(); else if (choix.has(m)) choix.delete(m); else choix.add(m);
  return true;
}
/* redessine une zone sans perdre la place du clavier : le même bouton reprend le curseur */
export function redessiner(zone, html) {
  const a = document.activeElement;
  let sel = '';
  if (a && zone.contains(a)) for (const t of Array.from(a.attributes)) if (t.name.startsWith('data-')) sel += `[${t.name}="${CSS.escape(t.value)}"]`;
  zone.innerHTML = html;
  const n = sel && zone.querySelector(a.tagName.toLowerCase() + sel);
  if (n) n.focus({ preventScroll: true });
}
export const garder = (choix, c) => !choix.size || choix.has(c);
