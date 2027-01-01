/* Panneau « Mes niveaux » : tier list (paliers S à D, apprentissage et compréhension) et carte de la mémoire.
   Un palier choisi par Marine est en trait plein ; un palier proposé d'après ses révisions est en pointillé, il ne s'enregistre pas. */
import { PALIERS, AXES, ETATS, choisi, choisir, palierMoyen, etatMemoire, seComprend, scoreDe } from '../niveaux.mjs';
import { chapitres, mesures } from '../chapitres.mjs';
import { COURS, nomCours } from '../cartes-page.mjs';
import { lire, ecrire, esc, K_NIVEAUX } from '../revisions-commun.mjs';
import { aExercice } from './entrainer.mjs';
import { redessiner, puce, icoCours, lienCours, pl } from './commun.mjs';

export default function monter(zone, ctx) {
  const dlg = document.createElement('dialog');
  dlg.className = 'rv-dlg'; dlg.setAttribute('aria-labelledby', 'rv-dlg-t');
  zone.parentElement.appendChild(dlg);
  let vue = 'tier', axe = 'm', cours = '', M = {}, file = [], fiche = null;

  const niveaux = () => lire(K_NIVEAUX, {});
  const concerne = (x, a) => a === 'm' || (x.chapitres ? x.chapitres.some((y) => seComprend(y.types)) : seComprend(x.types));
  const COURS_ = COURS.map((c) => ({ id: c.id, c: c.id, titre: c.label, chapitres: chapitres().filter((x) => x.c === c.id) })).filter((c) => c.chapitres.length);
  const CHAPS = chapitres().map((x) => ({ ...x, id: x.sid }));
  const trouver = (id) => COURS_.find((c) => c.id === id) || CHAPS.find((x) => x.id === id);
  /* palier proposé : la mesure d'un chapitre ; pour un cours, la moyenne de ses chapitres (classés ou mesurés) */
  function propose(x, a, N) {
    if (!x.chapitres) return (M[x.id][a] && M[x.id][a].p) || null;
    return palierMoyen(x.chapitres.filter((y) => concerne(y, a)).map((y) => choisi(N, y.sid, a) || (M[y.sid][a] && M[y.sid][a].p)));
  }
  function pourquoi(x, a, N) {
    if (!x.chapitres) return M[x.id][a].sur.join(', ');
    const n = x.chapitres.filter((y) => concerne(y, a) && (choisi(N, y.sid, a) || M[y.sid][a])).length;
    return 'moyenne de ' + pl(n, 'chapitre');
  }
  const visibles = () => (cours ? CHAPS.filter((x) => x.c === cours) : COURS_).filter((x) => concerne(x, axe));

  /* ---------- tier list ---------- */
  function htmlTier() {
    const N = niveaux(), L = visibles().map((x) => ({ x, p: choisi(N, x.id, axe), q: propose(x, axe, N) })), reste = L.filter((l) => !l.p);
    const jeton = (l) => `<button type="button" class="rv-ch${l.p ? '' : ' rv-prop'}" draggable="true" data-id="${esc(l.x.id)}" data-k="${l.x.c}">${cours ? '' : icoCours(l.x.c)}<span>${esc(l.x.titre)}</span>${!l.p && l.q ? '<span class="rv-vh">, palier proposé</span>' : ''}</button>`;
    const rangee = (p) => { const R = L.filter((l) => (l.p || l.q) === p); return `<div class="rv-rang" data-p="${p}" role="group" aria-label="Palier ${p}"><b>${p}</b><div>${R.map(jeton).join('') || '<span class="rv-vide">Rien ici pour l’instant</span>'}</div></div>`; };
    const sans = L.filter((l) => !l.p && !l.q);
    return '<div class="rv-puces" role="group" aria-label="Ce que tu juges">' + Object.keys(AXES).map((a) => puce(`data-axe="${a}"`, a === axe, AXES[a].nom)).join('') + '</div>' +
      `<p class="rv-expl">${AXES[axe].question}</p>` +
      '<label class="rv-sel"><span>Classer</span><select data-cours="1"><option value="">les matières</option>' + COURS_.filter((c) => concerne(c, axe)).map((c) => `<option value="${c.id}"${c.id === cours ? ' selected' : ''}>les chapitres : ${esc(c.titre)}</option>`).join('') + '</select></label>' +
      '<div class="rv-tier">' + PALIERS.map(rangee).join('') + `<div class="rv-rang" data-p="" role="group" aria-label="À classer"><b>?</b><div>${sans.map(jeton).join('') || '<span class="rv-vide">Tout est placé</span>'}</div></div></div>` +
      (reste.length ? `<button type="button" class="btn" data-suite="1">Classer ${reste.length > 1 ? 'les ' + reste.length + ' restants' : 'le dernier'} un par un</button>` : '') +
      '<p class="db-mut rv-note">Trait plein : ton choix. Pointillé : proposé d’après tes révisions. Touche une étiquette pour la classer ; sur ordinateur, tu peux aussi la faire glisser. Tes paliers ne changent pas les dates de révision.</p>';
  }
  /* ---------- carte de la mémoire ---------- */
  function htmlCarte() {
    const N = {}, lignes = COURS_.map((c) => `<div class="rv-cm" data-k="${c.id}"><h3>${icoCours(c.id)}${esc(c.titre)}</h3><div>` + c.chapitres.map((x) => {
      const e = etatMemoire(M[x.sid].m); N[e] = (N[e] || 0) + 1;
      return `<button type="button" class="rv-case" data-etat="${e}" data-id="${esc(x.sid)}" title="${esc(x.titre)} : ${ETATS[e].nom.toLowerCase()}" aria-label="${esc(x.titre)} : ${ETATS[e].nom.toLowerCase()}"><i style="height:${ETATS[e].hauteur}%"></i></button>`;
    }).join('') + '</div></div>').join('');
    return '<p class="rv-expl">Une case par chapitre, d’après tes réponses. Plus la case est remplie, plus le souvenir est solide.</p><ul class="rv-leg">' +
      Object.entries(ETATS).map(([k, e]) => `<li><span class="rv-case" data-etat="${k}"><i style="height:${e.hauteur}%"></i></span>${e.nom} <b>${N[k] || 0}</b></li>`).join('') + '</ul>' + lignes;
  }
  function dessiner() {
    redessiner(zone, '<div class="rv-puces" role="group" aria-label="Vue">' + puce('data-vue="tier"', vue === 'tier', 'Ma tier list') + puce('data-vue="carte"', vue === 'carte', 'Carte de ma mémoire') + '</div>' +
      (vue === 'tier' ? htmlTier() : htmlCarte()));
  }

  /* ---------- fiche d'un chapitre ou d'un cours ---------- */
  function ouvrirFiche(x) {
    fiche = x;
    const N = niveaux(), i = file.indexOf(x);
    const bloc = (a) => {
      const p = choisi(N, x.id, a), q = propose(x, a, N), loin = p && q && Math.abs(scoreDe(p) - scoreDe(q)) >= 2;
      return `<fieldset class="rv-axe"><legend>${AXES[a].nom}</legend><p>${AXES[a].question}</p><div>` + PALIERS.map((k) => `<button type="button" class="rv-pal" data-p="${k}" data-a="${a}" aria-pressed="${p === k}"><b>${k}</b><span>${AXES[a].sens[k]}</span></button>`).join('') + '</div>' +
        (q ? `<p class="rv-avis${loin ? ' loin' : ''}">${loin ? 'Écart à regarder : tes' : 'Tes'} révisions donnent plutôt <b>${q}</b> (${pourquoi(x, a, N)}).</p>` : '') +
        (p ? `<button type="button" class="rv-lien" data-retirer="${a}">Retirer mon choix</button>` : '') + '</fieldset>';
    };
    redessiner(dlg, `<div class="rv-dlg-h" data-k="${x.c}"><p class="eyebrow">${x.chapitres ? 'Matière' : esc(nomCours(x.c))}${i >= 0 ? ` · ${i + 1} sur ${file.length}` : ''}</p><button type="button" class="sh-x" data-fermer="1" aria-label="Fermer"><svg class="ico" aria-hidden="true"><use href="#i-x"/></svg></button><h2 id="rv-dlg-t">${esc(x.titre)}</h2></div>` +
      ['m', 'c'].filter((a) => concerne(x, a)).map(bloc).join('') +
      '<p class="rv-dlg-l">' + (x.chapitres ? `<button type="button" class="rv-lien" data-voir="${x.id}">Classer ses chapitres</button>` : lienCours(x.c, x.sid, 'Relire le chapitre') + (aExercice(x) ? ` · <button type="button" class="rv-lien" data-ex="${esc(x.sid)}">M’entraîner dessus</button>` : '')) + '</p>' +
      `<div class="rv-dlg-b">${i >= 0 && i < file.length - 1 ? '<button type="button" class="btn" data-suivant="1">Suivant</button>' : '<button type="button" class="btn" data-fermer="2">Terminé</button>'}</div>`);
    if (!dlg.open) dlg.showModal();
  }
  function enregistrer(id, a, p) { ecrire(K_NIVEAUX, choisir(niveaux(), id, a, p)); dessiner(); }

  dlg.addEventListener('click', (e) => {
    if (e.target === dlg) { dlg.close(); return; }                       /* clic à côté de la fiche */
    if (e.target.closest('a[data-go]')) { dlg.close(); return; }
    const b = e.target.closest('button');
    if (!b) return;
    const d = b.dataset;
    if (d.fermer) dlg.close();
    else if (d.p) { enregistrer(fiche.id, d.a, d.p); ouvrirFiche(fiche); }
    else if (d.retirer) { enregistrer(fiche.id, d.retirer, null); ouvrirFiche(fiche); }
    else if (d.suivant) { ouvrirFiche(file[file.indexOf(fiche) + 1]); dlg.scrollTop = 0; }
    else if (d.voir) { dlg.close(); vue = 'tier'; cours = d.voir; dessiner(); }
    else if (d.ex) { dlg.close(); ctx.aller('rv-entrainer', { sid: d.ex }); }
  });
  dlg.addEventListener('close', () => { file = []; const b = fiche && zone.querySelector(`[data-id="${CSS.escape(fiche.id)}"]`); if (b) b.focus({ preventScroll: true }); });

  zone.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    const d = b.dataset;
    if (d.vue) { vue = d.vue; dessiner(); }
    else if (d.axe) { axe = d.axe; if (cours && !concerne(trouver(cours), axe)) cours = ''; dessiner(); }
    else if (d.id) { file = []; ouvrirFiche(trouver(d.id)); }
    else if (d.suite) { const N = niveaux(); file = visibles().filter((x) => !choisi(N, x.id, axe)); ouvrirFiche(file[0]); }
  });
  zone.addEventListener('change', (e) => { if (e.target.dataset.cours) { cours = e.target.value; dessiner(); } });
  /* glisser une étiquette dans une rangée */
  zone.addEventListener('dragstart', (e) => { const b = e.target.closest && e.target.closest('.rv-ch'); if (b) { e.dataTransfer.setData('text/plain', b.dataset.id); e.dataTransfer.effectAllowed = 'move'; } });
  const cible = (e) => e.target.closest && e.target.closest('.rv-rang');
  zone.addEventListener('dragover', (e) => { const r = cible(e); if (r) { e.preventDefault(); r.classList.add('vise'); } });
  zone.addEventListener('dragleave', (e) => { const r = cible(e); if (r && !r.contains(e.relatedTarget)) r.classList.remove('vise'); });
  zone.addEventListener('drop', (e) => { const r = cible(e), x = r && trouver(e.dataTransfer.getData('text/plain')); if (x) { e.preventDefault(); enregistrer(x.id, axe, r.dataset.p || null); } });

  return { ouvrir() { M = mesures(); dessiner(); }, fermer() { if (dlg.open) dlg.close(); } };
}
