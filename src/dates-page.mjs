/* Les dates de la page Chronologie, lues dans la page, pour la frise à remplir et les révisions.
   Une date ratée devient une carte : celle du chapitre de faits si elle y est déjà (cg:…), sinon dt:<section>:<empreinte>. */
import { empreinte } from './revisions-commun.mjs';
import { fiches, idCarte } from './culture-page.mjs';
import { cartesDe } from './culture.mjs';

const txt = (e) => e.textContent.replace(/\s+/g, ' ').trim();
let liste = null, connues = null;

/* [{ an, date, fait, c, sec, lieu, id, q }] */
export function dates() {
  if (liste) return liste;
  liste = Array.from(document.querySelectorAll('#p-chronologie .ch-e')).map((e) => {
    const lien = e.querySelector('.ch-s'), [c, sec] = lien.getAttribute('data-go').split(':'), fait = e.getAttribute('data-fait');
    const sujet = e.querySelector('p i');
    return { an: +e.getAttribute('data-a'), date: txt(e.querySelector('.ch-d')), fait: (sujet ? txt(sujet).replace(/\.$/, '') + ' : ' : '') + fait, c, sec, lieu: txt(lien), q: 'En quelle année ? ' + fait + '.' };
  });
  liste.forEach((d) => { d.id = 'dt:' + d.sec + ':' + empreinte(d.q); });
  return liste;
}
export function idDate(d) {
  connues = connues || new Set(fiches().flatMap((f) => f.chapitres.flatMap(({ section, ch }) => cartesDe(f.nom, { dates: ch.dates }).map((c) => idCarte(section.id, c.q)))));
  const cg = idCarte(d.sec, d.q);
  return connues.has(cg) ? cg : d.id;
}
export function cartesDates(store) {
  if (!Object.keys(store).some((k) => k.startsWith('dt:'))) return [];
  return dates().filter((d) => store[d.id]).map((d) => ({ id: d.id, c: d.c, sec: d.sec, q: d.q, a: d.date }));
}
