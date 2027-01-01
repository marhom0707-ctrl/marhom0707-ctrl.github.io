/* Panneau « Points faibles » : cartes qui coincent, séries lentes, quiz sous 80 %, chapitres mesurés C ou D. */
import { faiblesse, memoire, souvenir } from '../memoire.mjs';
import { cartesAvec, nomCours } from '../cartes-page.mjs';
import { chapitres, mesures } from '../chapitres.mjs';
import { SERIES } from '../serie.mjs';
import { QUIZ } from '../quiz-page.mjs';
import { AXES } from '../niveaux.mjs';
import { lire, esc, aujourdhui, K_CARTES, K_QUIZ } from '../revisions-commun.mjs';
import { aExercice } from './entrainer.mjs';
import { htmlMatieres, cliquerMatiere, redessiner, garder, lienCours, pl } from './commun.mjs';

const SEANCE = 20, MONTREES = 30, CHAPITRES = 10;

export default function monter(zone, ctx) {
  const mats = new Set();
  let ids = [];

  function relever() {
    const store = lire(K_CARTES, {}), M = mesures(), sq = lire(K_QUIZ, {}), t = aujourdhui();
    return {
      cartes: cartesAvec(store).map((c) => ({ ...c, st: store[c.id], raison: faiblesse(store[c.id]) })).filter((c) => c.raison)
        .sort((a, b) => (b.st.o || 0) - (a.st.o || 0) || souvenir(a.st, t) - souvenir(b.st, t) || memoire(b.st).difficulty - memoire(a.st).difficulty),
      series: SERIES.map((s) => ({ ...s, c: s.section.closest('.page').id.slice(2), b: s.bilan() })).filter((s) => s.b.rates),
      quiz: QUIZ.flatMap((f) => f.quiz.map((z) => ({ c: f.cours, z, r: sq[z.id] }))).filter((x) => x.r && x.r.total && x.r.best / x.r.total < 0.8),
      chapitres: chapitres().map((x) => ({ ...x, axes: ['m', 'c'].filter((a) => M[x.sid][a] && 'CD'.includes(M[x.sid][a].p)).map((a) => [a, M[x.sid][a].p, M[x.sid][a].score]) })).filter((x) => x.axes.length)
        .sort((a, b) => Math.min(...a.axes.map((y) => y[2])) - Math.min(...b.axes.map((y) => y[2]))),
    };
  }
  function dessiner() {
    const tout = relever(), F = Object.fromEntries(Object.entries(tout).map(([k, l]) => [k, l.filter((x) => garder(mats, x.c))]));
    const dispo = [...new Set(Object.values(tout).flat().map((x) => x.c))];
    mats.forEach((c) => { if (!dispo.includes(c)) mats.delete(c); });
    if (!dispo.length) {
      zone.innerHTML = '<div class="rv-carte"><h2>Rien à signaler</h2><p class="db-mut">Aucune carte ne coince et aucune question n’a été ratée. Ce panneau se remplit tout seul quand tu révises : cartes oubliées, questions ratées, quiz sous 80 %, et chapitres classés C ou D dans tes tier lists.</p></div>';
      return;
    }
    ids = F.cartes.slice(0, SEANCE).map((c) => c.id);
    redessiner(zone, htmlMatieres(mats, dispo) +
      (F.cartes.length ? `<section class="rv-carte"><div class="rv-tete"><h2>Ce que tu oublies <small>${F.cartes.length}</small></h2><button type="button" class="btn" data-seance="1">Retravailler ${ids.length > 1 ? 'ces ' + ids.length + ' cartes' : 'cette carte'}</button></div><ul class="rv-f">` +
        F.cartes.slice(0, MONTREES).map((c) => `<li data-k="${c.c}"><div class="rv-fq">${c.ms ? esc(c.titre) + ' <b>' + esc(c.ms.replace(/\D/, '')) + '</b>' : c.q}</div><p><b class="rv-r">${c.raison}</b> ${esc(nomCours(c.c))} · ${lienCours(c.c, c.sec, 'Relire le passage')}</p></li>`).join('') + '</ul>' +
        (F.cartes.length > MONTREES ? `<p class="db-mut">Et ${F.cartes.length - MONTREES} autres.</p>` : '') + '</section>' : '') +
      (F.chapitres.length ? `<section class="rv-carte"><h2>Chapitres classés C ou D <small>${F.chapitres.length}</small></h2><ul class="rv-f">` +
        F.chapitres.slice(0, CHAPITRES).map((x) => `<li data-k="${x.c}"><div class="rv-fq">${esc(x.titre)}</div><p>${x.axes.map(([a, p]) => `<b class="rv-r">${AXES[a].nom} ${p}</b>`).join(' ')} ${esc(nomCours(x.c))} · ${lienCours(x.c, x.sid, 'Relire')}${aExercice(x) ? ` · <button type="button" class="rv-lien" data-ex="${esc(x.sid)}">M’entraîner</button>` : ''}</p></li>`).join('') + '</ul>' + (F.chapitres.length > CHAPITRES ? `<p class="db-mut">Et ${F.chapitres.length - CHAPITRES} autres, dans « Mes niveaux ».</p>` : '') + '</section>' : '') +
      (F.series.length ? `<section class="rv-carte"><h2>Pas encore automatique <small>${F.series.length}</small></h2><ul class="rv-f">` +
        F.series.map((s) => `<li data-k="${s.c}"><div class="rv-fq">${esc(s.titre)}</div><p><b class="rv-r">${pl(s.b.rates, 'élément')} lent${s.b.rates > 1 ? 's' : ''} ou raté${s.b.rates > 1 ? 's' : ''}</b> ${esc(nomCours(s.c))} · <button type="button" class="rv-lien" data-serie="${esc(s.section.id)}">Refaire une série</button></p></li>`).join('') + '</ul></section>' : '') +
      (F.quiz.length ? `<section class="rv-carte"><h2>Quiz à refaire <small>${F.quiz.length}</small></h2><ul class="rv-f">` +
        F.quiz.map((x) => `<li data-k="${x.c}"><div class="rv-fq">${esc(x.z.titre)}</div><p><b class="rv-r">${x.r.best} sur ${x.r.total}</b> ${esc(nomCours(x.c))} · ${lienCours(x.c, 'quiz-' + x.z.id, 'Refaire le quiz')}</p></li>`).join('') + '</ul></section>' : ''));
  }
  zone.addEventListener('click', (e) => {
    if (cliquerMatiere(e, mats)) { dessiner(); return; }
    const b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.seance) document.dispatchEvent(new CustomEvent('revisions:seance', { detail: ids }));
    else if (b.dataset.ex) ctx.aller('rv-entrainer', { sid: b.dataset.ex });
    else if (b.dataset.serie) ctx.aller('rv-entrainer', { sid: b.dataset.serie, type: 'coeur' });
  });
  return { ouvrir() { mats.clear(); dessiner(); } };
}
