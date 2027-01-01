/* Panneau « S'entraîner » : tous les exercices du site, rangés par type de savoir.
   L'exercice n'est pas recopié : son bloc est emprunté à la page du cours, puis il y retourne (rendre). */
import { TYPES } from '../savoirs.mjs';
import { chapitres } from '../chapitres.mjs';
import { titreChapitre } from '../explication.mjs';
import { COURS, nomCours, groupeDe } from '../cartes-page.mjs';
import { choisi } from '../niveaux.mjs';
import { lire, esc, K_NIVEAUX } from '../revisions-commun.mjs';
import { htmlMatieres, cliquerMatiere, redessiner, garder, icoCours, lienCours, pl } from './commun.mjs';

const BLOCS = { comprendre: ':scope > .xp:not(.rc), :scope > .ex', raconter: ':scope > .rc', fait: ':scope > .cg', coeur: ':scope > .sr' };
const COMMENT = {
  comprendre: 'Expliquer avec tes mots, schéma muet, panne à trouver, remise en ordre, comparaisons.',
  raconter: 'Remettre les épisodes dans l’ordre, puis raconter avec quelques mots-clés.',
  fait: 'Des questions à choix, tirées au hasard.',
  coeur: 'Des séries de 20 questions chronométrées.',
};
const blocsDe = (section, type) => Array.from(section.querySelectorAll(BLOCS[type]));

/* { type: [{ c, sid, section, titre }] } : les chapitres qui ont un exercice de ce type */
function inventaire() {
  const out = {};
  Object.keys(TYPES).forEach((t) => { out[t] = chapitres().filter((x) => x.types.includes(t) && blocsDe(x.section, t).length); });
  /* les exercices variés sont souvent sous les questions de révision d'une partie, sans chapitre à eux */
  const pris = new Set(out.comprendre.map((x) => x.sid));
  COURS.forEach((c) => document.querySelectorAll('#p-' + c.id + ' > section').forEach((s) => {
    if (!pris.has(s.id) && s.querySelector(':scope > .ex')) out.comprendre.push({ c: c.id, sid: s.id, section: s, titre: 'Exercices variés · ' + (groupeDe(c.id, s.id) || titreChapitre(s)) });
  }));
  /* tous les chapitres d'une fiche mélangés (marques, histoire) */
  COURS.forEach((c) => document.querySelectorAll('#p-' + c.id + ' > section > .cg').forEach((b) => {
    const s = b.parentElement;
    if (!out.fait.some((x) => x.sid === s.id)) out.fait.push({ c: c.id, sid: s.id, section: s, titre: 'Tout mélangé · ' + (groupeDe(c.id, s.id) || titreChapitre(s)) });
  }));
  return out;
}

export default function monter(zone, ctx) {
  const INV = inventaire(), mats = new Set();
  let type = 'comprendre', enCours = null, empruntes = [], ouverts = new Set();

  function rendre() { empruntes.forEach(({ bloc, place }) => { place.replaceWith(bloc); }); empruntes = []; enCours = null; }
  function dessiner() {
    mats.forEach((c) => { if (!INV[type].some((x) => x.c === c)) mats.delete(c); });      /* matière sans exercice de ce type : le filtre ne resterait pas visible */
    const L = INV[type].filter((x) => garder(mats, x.c)), niv = lire(K_NIVEAUX, {}), parCours = COURS.filter((c) => L.some((x) => x.c === c.id));
    const note = (sid) => ['m', 'c'].map((a) => choisi(niv, sid, a)).map((p, i) => (p ? `<i class="rv-l" data-p="${p}" title="${i ? 'Compréhension' : 'Apprentissage'} : ${p}">${p}</i>` : '')).join('');
    redessiner(zone, '<div class="rv-portes" role="group" aria-label="Type de savoir">' + Object.keys(TYPES).map((t) =>
      `<button type="button" class="rv-porte" data-type-sv="${t}" data-sv="${t}" aria-pressed="${t === type}"><b>${TYPES[t].nom}</b><span>${COMMENT[t]}</span><small>${pl(INV[t].filter((x) => garder(mats, x.c)).length, 'exercice')}</small></button>`).join('') + '</div>' +
      htmlMatieres(mats, COURS.filter((c) => INV[type].some((x) => x.c === c.id)).map((c) => c.id)) +
      (L.length ? '<button type="button" class="btn rv-hasard" data-hasard="1">Un exercice au hasard</button>' : '<p class="db-mut">Aucun exercice de ce type dans ces matières.</p>') +
      parCours.map((c) => `<details class="rv-liste" data-k="${c.id}" data-d="${c.id}"${ouverts.has(c.id) || parCours.length === 1 ? ' open' : ''}><summary>${icoCours(c.id)}<b>${esc(c.label)}</b><small>${pl(L.filter((x) => x.c === c.id).length, 'exercice')}</small></summary><ul>` +
        L.filter((x) => x.c === c.id).map((x) => `<li><button type="button" data-ex="${esc(x.sid)}">${esc(x.titre)}<span>${note(x.sid)}</span></button></li>`).join('') + '</ul></details>').join(''));
  }
  function jouer(x) {
    rendre();
    enCours = x;
    zone.innerHTML = `<div class="rv-scene" data-k="${x.c}"><div class="rv-scene-t"><button type="button" class="db-quit" data-retour="1">‹ Tous les exercices</button><button type="button" class="db-quit" data-hasard="1">Un autre au hasard</button></div>` +
      `<p class="eyebrow">${esc(nomCours(x.c))}</p><h2 tabindex="-1">${esc(x.titre)}</h2><div class="rv-bloc"></div><p class="rv-relire">${lienCours(x.c, x.sid, 'Relire le chapitre')}</p></div>`;
    const ici = zone.querySelector('.rv-bloc');
    blocsDe(x.section, type).forEach((bloc) => { const place = document.createComment('exercice'); bloc.replaceWith(place); ici.appendChild(bloc); empruntes.push({ bloc, place }); });
    zone.scrollIntoView({ block: 'nearest' });
    zone.querySelector('h2').focus({ preventScroll: true });
  }
  function hasard() {
    const L = INV[type].filter((x) => garder(mats, x.c)), autres = L.filter((x) => x !== enCours);
    const C = [...new Set(autres.map((x) => x.c))], c = C[Math.floor(Math.random() * C.length)];      /* d'abord la matière : un gros cours ne prend pas toute la place */
    const M = autres.filter((x) => x.c === c);
    if (M.length) jouer(M[Math.floor(Math.random() * M.length)]);
  }
  zone.addEventListener('click', (e) => {
    if (e.target.closest('.rv-bloc')) return;
    if (!enCours && cliquerMatiere(e, mats)) { dessiner(); return; }
    const b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.typeSv) { type = b.dataset.typeSv; dessiner(); }
    else if (b.dataset.hasard) hasard();
    else if (b.dataset.retour) { const id = enCours.sid; rendre(); dessiner(); const r = zone.querySelector(`[data-ex="${CSS.escape(id)}"]`); if (r) r.focus(); }
    else if (b.dataset.ex) jouer(INV[type].find((x) => x.sid === b.dataset.ex));
  });
  zone.addEventListener('toggle', (e) => { const c = e.target.dataset && e.target.dataset.d; if (c) { if (e.target.open) ouverts.add(c); else ouverts.delete(c); } }, true);

  return {
    /* arg { sid, type } : ouvre directement l'exercice d'un chapitre */
    ouvrir(arg) {
      const t = arg && (arg.type || Object.keys(TYPES).find((k) => INV[k].some((x) => x.sid === arg.sid))), x = t && INV[t].find((y) => y.sid === arg.sid);
      if (x) { type = t; jouer(x); } else dessiner();
    },
    fermer() { rendre(); zone.innerHTML = ''; },
  };
}
/* un chapitre a-t-il un exercice à lui ? */
export const aExercice = (x) => x.types.some((t) => blocsDe(x.section, t).length);
