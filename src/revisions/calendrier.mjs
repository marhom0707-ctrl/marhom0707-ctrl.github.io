/* Panneau « Calendrier » : les révisions faites, celles qui attendent chaque jour, et les réglages du rythme.
   Les dates ne sont que lues. Un réglage changé est annoncé par l'événement revisions:reglages (tableau-de-bord.js refait la séance du jour). */
import { calendrier, faites, prevoir, plusJours, jourDe, estPause, pauseDatee, reprise, ajouterPause, RETENTION, RETENTIONS } from '../memoire.mjs';
import { COURS, cartesAvec, eligible, nomCours, duree } from '../cartes-page.mjs';
import { aujourdhui, lire, ecrire, esc, resteNouvelles, NOUVELLES_PAR_JOUR, K_JOURNAL, K_LUS, K_CARTES, K_REGL } from '../revisions-commun.mjs';
import { htmlMatieres, cliquerMatiere, redessiner, garder, icoCours, ico, pl, puce } from './commun.mjs';

const SEMAINE = ['lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi', 'dimanche'];
const HORIZON = 30;                                    /* jours de l'estimation */
const date = (s) => new Date(s + 'T12:00:00Z');
const dire = (s, options) => date(s).toLocaleDateString('fr-FR', { timeZone: 'UTC', ...options });
const jourLong = (s) => dire(s, { weekday: 'long', day: 'numeric', month: 'long' }).replace(/ 1 /, ' 1er ');
const maj = (s) => s[0].toUpperCase() + s.slice(1);
const minutes = (s) => (s < 60 ? 'moins d’une minute' : 'environ ' + Math.round(s / 60) + ' min');
const somme = (L, f) => L.reduce((n, x) => n + f(x), 0);
const mois = (s) => s.slice(0, 7);
const decaler = (m, n) => { const d = date(m + '-01'); d.setUTCMonth(d.getUTCMonth() + n); return d.toISOString().slice(0, 7); };

export default function monter(zone, ctx) {
  const choix = new Set();
  let E = null, M = '', jour = '';

  function charger() {
    const t = aujourdhui(), store = lire(K_CARTES, {}), regl = lire(K_REGL, {}), lus = lire(K_LUS, {}), vues = [], neuves = [];
    cartesAvec(store).forEach((c) => { if (store[c.id]) vues.push({ ...c, st: store[c.id], j: jourDe(store[c.id].d, t, regl), duree: duree(c) }); else if (eligible(c, lus, regl)) neuves.push({ id: c.id, c: c.c, duree: duree(c) }); });
    if (E && E.t !== t) jour = '';      /* nouveau jour : on revient à aujourd'hui */
    E = { t, regl, vues, neuves, faites: faites(lire(K_JOURNAL, {}), vues.map((c) => ({ c: c.c, l: c.st.l })), t) };
    if (!jour) { jour = t; M = mois(t); }
  }
  const visibles = () => E.vues.filter((c) => garder(choix, c.c));
  const duJour = (L, j) => L.filter((c) => c.j === j);

  /* révisions faites un jour donné, dans les matières choisies : [cours, { v, s }] */
  const fait = (j) => Object.entries(E.faites[j] || {}).filter(([c]) => garder(choix, c));
  const nbFait = (j) => somme(fait(j), ([, x]) => x.v);

  function htmlResume(L, cal) {
    if (!E.vues.length && !E.neuves.length) return '<p class="rv-expl">Aucune carte pour l’instant. Le calendrier se remplit dès que tu parcours un chapitre ou que tu fais une révision.</p>';
    if (!L.length) return '<p class="rv-expl">Aucune carte déjà révisée' + (choix.size ? ' dans ces matières' : '') + '. Les dates apparaissent après ta première séance.</p>';
    const S = Array.from({ length: 7 }, (_, i) => plusJours(E.t, i)), n = somme(S, (j) => cal.jours[j] || 0);
    const fort = S.reduce((a, j) => ((cal.jours[j] || 0) > (cal.jours[a] || 0) ? j : a), S[0]);
    return '<p class="rv-expl"><b>' + pl(n, 'carte') + '</b> à revoir dans les 7 prochains jours' + (n ? ', ' + minutes(somme(S.flatMap((j) => duJour(L, j)), (c) => c.duree)) + ' en tout. Jour le plus chargé : ' + (fort === E.t ? 'aujourd’hui' : jourLong(fort)) + ' (' + cal.jours[fort] + ').' : '.') + '</p>';
  }
  function htmlMois(L, cal) {
    const premier = Object.keys(E.faites).sort()[0] || E.t, dernier = L.map((c) => c.j).concat((E.regl.pauses || []).map((p) => p.f)).reduce((a, j) => (j > a ? j : a), E.t), max = Math.max(1, ...Object.keys(cal.jours).filter((j) => j !== E.t).map((j) => cal.jours[j]));      /* sans aujourd'hui, où s'ajoutent les retards */
    const debut = M + '-01', vide = (date(debut).getUTCDay() + 6) % 7, n = new Date(Date.UTC(+M.slice(0, 4), +M.slice(5), 0)).getUTCDate();
    const cases = Array(vide).fill('<td></td>');
    for (let i = 0; i < n; i++) {
      const j = plusJours(debut, i), passe = j < E.t, pause = !passe && estPause(E.regl, j), k = passe ? nbFait(j) : cal.jours[j] || 0, auj = j === E.t ? ' aria-current="date"' : '';
      cases.push('<td>' + (passe && !k ? `<div class="rv-jr passe"><span>${i + 1}</span><b></b></div>`
        : `<button type="button" class="rv-jr${passe ? ' fait' : pause ? ' pause' : ''}" data-jour="${j}" data-f="${k && !passe ? Math.min(3, Math.ceil(k / max * 3)) : 0}" aria-pressed="${j === jour}"${auj} aria-label="${jourLong(j)} : ${k ? pl(k, 'carte') + (passe ? ' vue' + (k > 1 ? 's' : '') : ' à revoir') : pause ? 'pause' : 'rien'}"><span>${i + 1}</span>${pause ? '<small>pause</small>' : `<b>${k || ''}</b>`}</button>`) + '</td>');
    }
    while (cases.length % 7) cases.push('<td></td>');
    const lignes = [];
    for (let i = 0; i < cases.length; i += 7) lignes.push('<tr>' + cases.slice(i, i + 7).join('') + '</tr>');
    return '<div class="rv-carte"><div class="rv-mois">' +
      `<button type="button" data-mois="-1" aria-label="Mois précédent"${M <= mois(premier) ? ' disabled' : ''}>${ico('left')}</button><h2 aria-live="polite">${maj(dire(debut, { month: 'long', year: 'numeric' }))}</h2>` +
      `<button type="button" data-mois="1" aria-label="Mois suivant"${M >= mois(dernier) ? ' disabled' : ''}><svg class="ico" aria-hidden="true" style="transform:scaleX(-1)"><use href="#i-left"/></svg></button></div>` +
      '<table class="rv-cal"><thead><tr>' + SEMAINE.map((s) => `<th scope="col" abbr="${s}">${maj(s.slice(0, 3))}</th>`).join('') + '</tr></thead><tbody>' + lignes.join('') + '</tbody></table><ul class="rv-leg"><li><span class="rv-cle fait"></span>Déjà fait</li><li><span class="rv-cle"></span>À venir, plus marqué quand il y a plus de cartes</li><li><span class="rv-cle pause"></span>Pause</li></ul></div>';
  }
  function htmlFait(titre) {
    const F = fait(jour), n = nbFait(jour), vague = F.some(([, x]) => x.s === undefined);
    return (titre ? `<h2>${titre}</h2>` : '') + `<p>${vague ? 'Au moins ' : ''}${pl(n, 'carte')} vue${n > 1 ? 's' : ''}${vague ? '' : ', dont ' + somme(F, ([, x]) => x.s) + ' sue' + (somme(F, ([, x]) => x.s) > 1 ? 's' : '')}.</p>` +
      '<ul class="rv-faits">' + COURS.filter((c) => F.some(([x]) => x === c.id)).map((c) => { const x = E.faites[jour][c.id]; return `<li data-k="${c.id}">${icoCours(c.id)}<b>${esc(nomCours(c.id))}</b><small>${x.s === undefined ? pl(x.v, 'carte') : x.s + ' sue' + (x.s > 1 ? 's' : '') + ' sur ' + x.v}</small></li>`; }).join('') + '</ul>';
  }
  function htmlJour(L, cal) {
    if (jour < E.t) return '<div class="rv-jour-d">' + (nbFait(jour) ? htmlFait(maj(jourLong(jour))) : `<h2>${maj(jourLong(jour))}</h2><p>Aucune révision notée ce jour-là.</p>`) + '</div>';
    const J = duJour(L, jour), auj = jour === E.t;
    if (estPause(E.regl, jour)) {
      const p = pauseDatee(E.regl, jour), n = L.filter((c) => c.st.d <= jour && (auj || c.st.d === jour)).length, rep = reprise(E.regl, jour);
      return `<div class="rv-jour-d"><h2>${auj ? 'Aujourd’hui' : maj(jourLong(jour))}</h2><p>En pause. Reprise ${jourLong(rep)}.${n ? ' ' + pl(n, 'carte') + (n > 1 ? ' prévues attendront' : ' prévue attendra') + ' ce jour-là.' : ''}</p>` +
        (p ? `<button type="button" class="btn ghost" data-enlever="${p.d}">Enlever cette pause</button>` : `<p class="db-mut">Le ${SEMAINE[(date(jour).getUTCDay() + 6) % 7]} est un jour de pause chaque semaine. Tu peux le changer plus bas.</p>`) + (auj && nbFait(jour) ? htmlFait('Déjà fait aujourd’hui') : '') + '</div>';
    }
    const neuves = auj ? Math.min(resteNouvelles(E.regl, E.t), E.neuves.filter((c) => garder(choix, c.c)).length) : 0;
    let h = `<div class="rv-jour-d"><h2>${auj ? 'Aujourd’hui' : maj(jourLong(jour))}</h2><p>` + (J.length ? pl(J.length, 'carte') + ' à revoir, ' + minutes(somme(J, (c) => c.duree)) + '.' : 'Rien à revoir ce jour-là.') +
      (auj && cal.retard ? ' ' + cal.retard + (cal.retard > 1 ? ' attendaient' : ' attendait') + ' déjà avant aujourd’hui.' : '') + (neuves ? ' Et jusqu’à ' + neuves + ' nouvelle' + (neuves > 1 ? 's' : '') + '.' : '') + '</p>';
    COURS.forEach((c) => {
      const Q = J.filter((x) => x.c === c.id);
      if (Q.length) h += `<details class="rv-liste" data-k="${c.id}"><summary>${icoCours(c.id)}<b>${esc(nomCours(c.id))}</b><small>${Q.length}</small></summary><ul>` +
        Q.map((x) => `<li class="rv-q">${x.ms ? esc(x.titre) + ' ' : x.exp ? (x.rec ? 'Raconter : ' : 'Expliquer : ') : ''}${x.q}</li>`).join('') + '</ul></details>';
    });
    if (auj && (J.length || neuves)) h += '<button type="button" class="btn" data-reviser="1">Aller à la séance du jour</button>';
    h += '<button type="button" class="btn ghost" data-pauser="1">Mettre ce jour en pause</button>';
    if (auj && nbFait(jour)) h += htmlFait('Déjà fait aujourd’hui');
    return h + '</div>';
  }
  function htmlPauses() {
    const R = E.regl.repos || [], P = (E.regl.pauses || []).filter((p) => p.f >= E.t), d = jour < E.t ? E.t : jour;
    const court = (j) => dire(j, { weekday: 'short', day: 'numeric', month: 'long' });
    return '<div class="rv-carte rv-pauses"><h2>Mettre en pause</h2><p class="db-mut">Pendant une pause, le site ne te demande rien. Les cartes prévues ces jours-là attendent la reprise, et tu peux toujours réviser si tu en as envie.</p>' +
      '<p class="db-lab" id="rv-l-sem">Chaque semaine</p><div class="rv-puces" role="group" aria-labelledby="rv-l-sem">' + SEMAINE.map((s, i) => puce(`data-repos="${i}"`, R.includes(i), maj(s), !R.includes(i) && R.length >= 6 ? ' disabled' : '')).join('') + '</div>' +
      '<p class="db-lab">Vacances, examens…</p><div class="rv-du"><label>Du <input type="date" id="rv-du" min="' + E.t + '" value="' + d + '"></label><label>au <input type="date" id="rv-au" min="' + d + '" value="' + plusJours(d, 6) + '"></label><button type="button" class="btn" data-pause-dates="1">Ajouter la pause</button></div><p class="rv-ret rv-non" id="rv-pause-msg" role="alert"></p>' +
      (P.length ? '<ul class="rv-lp">' + P.map((p) => `<li><span>${p.d === p.f ? maj(court(p.d)) : 'Du ' + court(p.d) + ' au ' + court(p.f)}</span><button type="button" class="rv-lien" data-enlever="${p.d}" aria-label="Enlever la pause du ${jourLong(p.d)}">Enlever</button></li>`).join('') + '</ul>' : '') + '</div>';
  }
  function htmlReglages() {
    const r = E.regl, ret = RETENTIONS.includes(r.retention) ? r.retention : RETENTION, nv = r.nouvelles || NOUVELLES_PAR_JOUR;
    const option = (v, actuel, texte) => `<option value="${v}"${v === actuel ? ' selected' : ''}>${texte}</option>`;
    const choixNv = [5, 10, 15, 20, 30]; if (!choixNv.includes(nv)) choixNv.push(nv);
    const P = prevoir(E.vues, E.neuves, E.t, HORIZON, { retention: ret, nouvelles: nv, aujourdhui: resteNouvelles(r, E.t), reglages: r });
    const actifs = P.filter((x, i) => !estPause(r, plusJours(E.t, i))).length || 1;
    const c = Math.round(somme(P, (x) => x.cartes) / actifs), s = somme(P, (x) => x.secondes) / actifs;
    return '<div class="rv-carte"><h2>Régler le rythme</h2>' +
      '<label class="db-regl"><span><b>Nouvelles cartes par jour</b><small>Au plus, tous cours confondus.</small></span><select id="db-nouv">' + choixNv.map((n) => option(n, nv, n)).join('') + '</select></label>' +
      '<label class="db-regl"><span><b>Mémoire visée</b><small>Part des cartes dont tu veux te souvenir le jour où elles reviennent. Plus c’est haut, plus elles reviennent souvent. S’applique aux prochaines réponses.</small></span><select id="db-ret">' +
      option(0.85, ret, '85 % · moins de cartes') + option(0.9, ret, '90 % · équilibré') + option(0.95, ret, '95 % · plus de cartes') + '</select></label>' +
      '<p class="rv-prev" role="status">' + (E.vues.length || E.neuves.length ? `Avec ces réglages : <b>environ ${pl(c, 'carte')} par jour</b> sur les 30 prochains jours, ${minutes(s)} par jour. Estimation pour toutes tes matières, si tu révises chaque jour${actifs < HORIZON ? ' hors pauses' : ''} et que tu réponds « Moyen ».` : 'L’estimation du nombre de cartes par jour apparaîtra avec tes premières cartes.') + '</p></div>';
  }
  function dessiner() {
    const L = visibles(), cal = calendrier(L.map((c) => c.st.d), E.t, E.regl), dispo = COURS.map((c) => c.id).filter((id) => E.vues.some((c) => c.c === id));
    redessiner(zone, htmlResume(L, cal) + (dispo.length > 1 ? htmlMatieres(choix, dispo) : '') + htmlMois(L, cal) +
      '<p class="db-mut rv-note">Pour les jours à venir, le nombre va augmenter : les cartes que tu révises d’ici là recevront une nouvelle date.</p>' +
      htmlJour(L, cal) + htmlPauses() + htmlReglages());
  }
  function regler(modif) {
    const r = lire(K_REGL, {});
    modif(r); ecrire(K_REGL, r);
    document.dispatchEvent(new CustomEvent('revisions:reglages'));
    charger(); dessiner();
  }
  const pauser = (modif) => regler((r) => { modif(r); r.pauseMaj = Date.now(); });

  zone.addEventListener('click', (e) => {
    if (cliquerMatiere(e, choix)) { dessiner(); return; }
    const b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.jour) { jour = b.dataset.jour; dessiner(); }
    else if (b.dataset.mois) { M = decaler(M, +b.dataset.mois); jour = M === mois(E.t) ? E.t : M < mois(E.t) ? Object.keys(E.faites).filter((j) => mois(j) === M).sort().pop() || M + '-01' : M + '-01'; dessiner(); }
    else if (b.dataset.repos) pauser((r) => { const i = +b.dataset.repos, R = r.repos || []; r.repos = R.includes(i) ? R.filter((x) => x !== i) : R.concat(i).sort(); });
    else if (b.dataset.pauser) { pauser((r) => { r.pauses = ajouterPause(r.pauses, jour, jour, E.t); }); zone.querySelector(`[data-jour="${jour}"]`).focus({ preventScroll: true }); }
    else if (b.dataset.enlever) { pauser((r) => { r.pauses = (r.pauses || []).filter((p) => p.d !== b.dataset.enlever); }); const c = zone.querySelector(`[data-jour="${jour}"]`); if (c) c.focus({ preventScroll: true }); }
    else if (b.dataset.pauseDates) {
      const d = zone.querySelector('#rv-du').value, f = zone.querySelector('#rv-au').value;
      if (!d || !f || d < E.t || f < d) { zone.querySelector('#rv-pause-msg').textContent = 'Choisis une date de début, puis une date de fin qui ne la précède pas.'; return; }
      jour = d; M = mois(d);
      pauser((r) => { r.pauses = ajouterPause(r.pauses, d, f, E.t); });
    }
    else if (b.dataset.reviser) ctx.aller('rv-aujourdhui');
  });
  zone.addEventListener('change', (e) => {
    if (e.target.id === 'rv-du') { const au = zone.querySelector('#rv-au'); au.min = e.target.value; if (au.value < e.target.value) au.value = e.target.value; }
    const cle = { 'db-ret': 'retention', 'db-nouv': 'nouvelles' }[e.target.id];
    if (!cle) return;
    regler((r) => { r[cle] = +e.target.value; });
    document.getElementById(e.target.id).focus({ preventScroll: true });
  });
  return { ouvrir() { charger(); dessiner(); } };
}
