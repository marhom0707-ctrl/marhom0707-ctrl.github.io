/* Panneau « Mes niveaux » : les tier lists (toutes les matières, puis une par matière) et la carte de la mémoire.
   Les paliers sont calculés d'après les réponses (niveaux.mjs, chapitres.mjs) : Marine ne se note pas elle-même. */
import { PALIERS, AXES, ETATS, etatMemoire, mesurerCours } from '../niveaux.mjs';
import { chapitres, mesures } from '../chapitres.mjs';
import { COURS, nomCours } from '../cartes-page.mjs';
import { esc } from '../revisions-commun.mjs';
import { aExercice } from './entrainer.mjs';
import { redessiner, puce, icoCours, lienCours } from './commun.mjs';

const EVALUER = {
  m: 'Révise ses cartes, réponds à ses questions au hasard ou fais sa série rapide.',
  c: 'Explique-le avec tes mots, ou fais le quiz de sa partie.',
};

export default function monter(zone, ctx) {
  const dlg = document.createElement('dialog');
  dlg.className = 'rv-dlg'; dlg.setAttribute('aria-labelledby', 'rv-dlg-t');
  zone.parentElement.appendChild(dlg);
  let vue = 'tier', axe = 'm', cours = '', M = {}, fiche = null;

  const concerne = (x, a) => a === 'm' || x.comp;
  const MATIERES = COURS.map((c) => ({ ...c, chapitres: chapitres().filter((x) => x.c === c.id) })).filter((c) => c.chapitres.length);
  const dispo = (a) => MATIERES.filter((c) => c.chapitres.some((x) => concerne(x, a)));

  /* ---------- tier lists ---------- */
  function rangees(L) {
    const jeton = (l) => `<button type="button" class="rv-ch${l.p ? '' : ' rv-sans'}" ${l.attr} data-k="${l.c}">${l.html}</button>`;
    const rangee = (p, R) => `<div class="rv-rang" data-p="${p}" role="group" aria-label="${p ? 'Palier ' + p : 'Pas encore évalué'}"><b>${p || '?'}</b><div>${R.map(jeton).join('') || '<span class="rv-vide">Rien ici pour l’instant</span>'}</div></div>`;
    const tri = L.slice().sort((a, b) => b.score - a.score), sans = L.filter((l) => !l.p);
    return '<div class="rv-tier">' + PALIERS.map((p) => rangee(p, tri.filter((l) => l.p === p))).join('') + '</div>' +
      (sans.length ? '<h3 class="rv-sans-t">Pas encore évalué</h3><div class="rv-tier">' + rangee('', sans) + '</div>' : '');
  }
  function htmlTier() {
    const D = dispo(axe), c = D.find((x) => x.id === cours);
    const L = c ? c.chapitres.filter((x) => concerne(x, axe)).map((x) => { const m = M[x.sid][axe]; return { c: x.c, p: m && m.p, score: m ? m.score : 0, attr: `data-id="${esc(x.sid)}"`, html: `<span>${esc(x.titre)}</span>` }; })
      : D.map((x) => { const m = mesurerCours(x.chapitres.filter((y) => concerne(y, axe)).map((y) => M[y.sid][axe])); return { c: x.id, p: m.p, score: m.score, attr: `data-cours="${x.id}"`, html: `${icoCours(x.id)}<span>${esc(x.label)}</span><small>${m.n}/${m.total}</small>` }; });
    return '<div class="rv-puces" role="group" aria-label="Ce qui est évalué">' + Object.keys(AXES).map((a) => puce(`data-axe="${a}"`, a === axe, AXES[a].nom)).join('') + '</div>' +
      '<div class="rv-puces rv-mats" role="group" aria-label="Tier list">' + puce('data-cours=""', !c, 'Toutes les matières') + D.map((x) => puce(`data-cours="${x.id}" data-k="${x.id}"`, x === c, icoCours(x.id) + esc(x.label))).join('') + '</div>' +
      `<div><h2 class="rv-titre">${c ? esc(c.label) : 'Toutes les matières'} · ${AXES[axe].nom.toLowerCase()}</h2><p class="rv-expl">${AXES[axe].but}</p></div>` + rangees(L) +
      '<p class="db-mut rv-note">' + (c ? 'Classement calculé d’après tes réponses. Touche un chapitre pour voir pourquoi il est là.' : 'Classement calculé d’après tes réponses. Le petit chiffre donne les chapitres évalués : il en faut au moins un sur cinq pour classer la matière. Touche une matière pour ouvrir sa tier list.') + '</p>';
  }
  /* ---------- carte de la mémoire ---------- */
  function htmlCarte() {
    const N = {}, lignes = MATIERES.map((c) => `<div class="rv-cm" data-k="${c.id}"><h3>${icoCours(c.id)}${esc(c.label)}</h3><div>` + c.chapitres.map((x) => {
      const e = etatMemoire(M[x.sid].m); N[e] = (N[e] || 0) + 1;
      return `<button type="button" class="rv-case" data-etat="${e}" data-id="${esc(x.sid)}" title="${esc(x.titre)} : ${ETATS[e].nom.toLowerCase()}" aria-label="${esc(x.titre)} : ${ETATS[e].nom.toLowerCase()}"><i style="height:${ETATS[e].hauteur}%"></i></button>`;
    }).join('') + '</div></div>').join('');
    return '<p class="rv-expl">Une case par chapitre, d’après tes réponses. Plus la case est remplie, plus le souvenir est solide.</p><ul class="rv-leg">' +
      Object.entries(ETATS).map(([k, e]) => `<li><span class="rv-case" data-etat="${k}"><i style="height:${e.hauteur}%"></i></span>${e.nom} <b>${N[k] || 0}</b></li>`).join('') + '</ul>' + lignes;
  }
  function dessiner() {
    redessiner(zone, '<div class="rv-puces" role="group" aria-label="Vue">' + puce('data-vue="tier"', vue === 'tier', 'Tier lists') + puce('data-vue="carte"', vue === 'carte', 'Carte de ma mémoire') + '</div>' +
      (vue === 'tier' ? htmlTier() : htmlCarte()));
  }

  /* ---------- pourquoi ce palier ? ---------- */
  function ouvrirFiche(x) {
    fiche = x;
    const bloc = (a) => {
      const m = M[x.sid][a];
      return `<section class="rv-axe"><h3>${AXES[a].nom}</h3>` + (m ? `<p class="rv-verdict"><b class="rv-l" data-p="${m.p}">${m.p}</b><span>${AXES[a].sens[m.p]}</span></p><p class="db-mut">D’après : ${esc(m.sur.join(', '))}.</p>`
        : `<p>Pas encore évalué. ${EVALUER[a]}</p>`) + '</section>';
    };
    dlg.innerHTML = `<div class="rv-dlg-h" data-k="${x.c}"><p class="eyebrow">${esc(nomCours(x.c))}</p><button type="button" class="sh-x" data-fermer="1" aria-label="Fermer"><svg class="ico" aria-hidden="true"><use href="#i-x"/></svg></button><h2 id="rv-dlg-t">${esc(x.titre)}</h2></div>` +
      ['m', 'c'].filter((a) => concerne(x, a)).map(bloc).join('') +
      '<div class="rv-dlg-b">' + (aExercice(x) ? `<button type="button" class="btn" data-ex="${esc(x.sid)}">M’entraîner dessus</button>` : '') + lienCours(x.c, x.sid, 'Relire le chapitre') + '</div>';
    dlg.showModal();
  }
  dlg.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (e.target === dlg || e.target.closest('a[data-go]') || (b && b.dataset.fermer)) dlg.close();
    else if (b && b.dataset.ex) { dlg.close(); ctx.aller('rv-entrainer', { sid: b.dataset.ex }); }
  });
  dlg.addEventListener('close', () => { const b = fiche && zone.querySelector(`[data-id="${CSS.escape(fiche.sid)}"]`); if (b) b.focus({ preventScroll: true }); });

  zone.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    const d = b.dataset;
    if (d.vue) { vue = d.vue; dessiner(); }
    else if (d.axe) { axe = d.axe; if (!dispo(axe).some((c) => c.id === cours)) cours = ''; dessiner(); }
    else if (d.cours !== undefined) { cours = d.cours; dessiner(); const p = zone.querySelector(`.rv-mats [data-cours="${cours}"]`); p.focus({ preventScroll: true }); p.scrollIntoView({ block: 'nearest', inline: 'center' }); }
    else if (d.id) ouvrirFiche(chapitres().find((x) => x.sid === d.id));
  });
  return { ouvrir() { M = mesures(); dessiner(); }, fermer() { if (dlg.open) dlg.close(); } };
}
