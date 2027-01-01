/* Panneau « Grand quiz » : nombre de questions, types de questions et matières au choix, avec un record par longueur.
   Les questions viennent des quiz de fin de partie et des questions au hasard ; une question ratée revient dans les révisions. */
import { GENRES, composerQuiz, sansChoix } from '../grand-quiz.mjs';
import { melanger } from '../memoire.mjs';
import { tireur } from '../culture.mjs';
import { fiches, noterFait, rater } from '../culture-page.mjs';
import { QUIZ, idCarteQuiz } from '../quiz-page.mjs';
import { COURS, nomCours } from '../cartes-page.mjs';
import { lire, ecrire, esc, aujourdhui, K_QUIZ } from '../revisions-commun.mjs';
import { htmlMatieres, cliquerMatiere, redessiner, garder, puce, lienCours } from './commun.mjs';

const LONGUEURS = [5, 10, 20, 40];
const PARTS = [['culture', ['ecrites']], ['dates', ['dates']], ['chiffres', ['modeles', 'voitures']], ['noms', ['familles']]];
const cle = (n) => 'grand-' + n;

/* tout ce qui peut donner une question : un quiz de partie, ou un genre de faits d'un chapitre */
function lireSources() {
  const S = [];
  QUIZ.forEach((f) => f.quiz.forEach((z) => S.push({ c: f.cours, genre: 'comprendre', questions: z.questions.map((q) => ({
    id: idCarteQuiz(z.id, q.q), q: q.q, choix: q.choix, bonne: q.bonne, exp: q.explication, sid: q.source, mem: sansChoix(q.q) ? { q: q.q, a: q.choix[q.bonne] } : null,
    noter: (juste) => { if (!juste) rater(idCarteQuiz(z.id, q.q)); },
  })) })));
  fiches().forEach((fiche) => fiche.chapitres.forEach(({ section, ch }) => PARTS.forEach(([genre, parts]) => {
    const t = tireur(fiche.nom, Object.fromEntries(parts.filter((p) => ch[p] && ch[p].length).map((p) => [p, ch[p]])));
    if (t) S.push({ c: fiche.cours, genre, t, sid: section.id });
  })));
  return S.map((s) => ({ ...s, tirer(memoire) {
    if (s.questions) { const L = memoire ? s.questions.filter((q) => q.mem) : s.questions; return L.length ? L[Math.floor(Math.random() * L.length)] : null; }
    const q = s.t();
    return { ...q, id: s.sid + ':' + q.carte.q, sid: s.sid, mem: q.carte, noter: (juste) => noterFait(s.sid, q.carte.q, juste) };
  } }));
}

export default function monter(zone) {
  const S = lireSources(), mats = new Set(), genres = new Set(Object.keys(GENRES));
  let n = 10, memoire = false, E = null;
  const choisies = () => S.filter((s) => garder(mats, s.c) && genres.has(s.genre));

  function reglages() {
    E = null;
    const rec = lire(K_QUIZ, {}), r = rec[cle(n)], dispo = COURS.map((c) => c.id).filter((c) => S.some((s) => s.c === c && genres.has(s.genre)));
    mats.forEach((c) => { if (!dispo.includes(c)) mats.delete(c); });
    redessiner(zone, '<p class="db-lab">Combien de questions ?</p><div class="rv-puces" role="group" aria-label="Nombre de questions">' + LONGUEURS.map((x) => puce(`data-n="${x}"`, x === n, x)).join('') + '</div>' +
      '<p class="db-lab">Quels types de questions ?</p><div class="rv-genres" role="group" aria-label="Types de questions">' + Object.entries(GENRES).map(([k, g]) => `<button type="button" class="rv-puce" data-genre="${k}" aria-pressed="${genres.has(k)}"><b>${g.nom}</b><small>${g.but}</small></button>`).join('') + '</div>' +
      '<p class="db-lab">Comment répondre ?</p><div class="rv-puces" role="group" aria-label="Façon de répondre">' + puce('data-mem="0"', !memoire, 'Quatre choix') + puce('data-mem="1"', memoire, 'De mémoire, sans choix') + '</div>' +
      '<p class="db-lab">Quelles matières ?</p>' + htmlMatieres(mats, dispo) +
      `<div class="rv-depart"><button type="button" class="btn" data-go-quiz="1">Lancer le quiz</button><p>${r ? `Record à battre : <b>${r.best} sur ${r.total}</b>` : 'Pas encore de record pour ' + n + ' questions.'}</p></div>`);
  }
  function lancer() {
    const L = composerQuiz(choisies().map((s) => ({ ...s, tirer: () => s.tirer(memoire) })), n);
    if (!L.length) return;
    L.forEach((q) => { q.ordre = melanger(q.choix.map((_, k) => k)); });
    E = { L, i: 0, ok: 0, rates: [], par: {}, memoire };
    question();
  }
  function question() {
    const q = E.L[E.i];
    zone.innerHTML = `<div class="rv-scene" data-k="${q.c}"><div class="rv-scene-t"><span class="db-mut">Question ${E.i + 1} sur ${E.L.length} · ${E.ok} juste${E.ok > 1 ? 's' : ''}</span><button type="button" class="db-quit" data-quitter="1">Quitter</button></div><span class="qz-bar" aria-hidden="true"><i style="width:${Math.round(E.i / E.L.length * 100)}%"></i></span>` +
      `<p class="eyebrow">${esc(nomCours(q.c))} · ${GENRES[q.genre].nom}</p><p class="qz-q" tabindex="-1">${esc(E.memoire ? q.mem.q : q.q)}</p>` +
      (E.memoire ? '<button type="button" class="btn db-show" data-montrer="1">Montrer la réponse</button>' : '<div class="qz-choix" role="group" aria-label="Réponses">' + q.ordre.map((k) => `<button type="button" class="qz-c" data-c="${k}">${esc(q.choix[k])}</button>`).join('') + '</div>') +
      '<div class="qz-fb" role="status"></div></div>';
    zone.querySelector('.qz-q').focus({ preventScroll: true });
    zone.scrollIntoView({ block: 'nearest' });
  }
  function compter(juste) {
    const q = E.L[E.i], p = E.par[q.c] = E.par[q.c] || { ok: 0, n: 0 };
    p.n++;
    if (juste) { E.ok++; p.ok++; } else E.rates.push(q);
    q.noter(juste);
  }
  const suite = () => `<button type="button" class="btn" data-suite="1">${E.i === E.L.length - 1 ? 'Voir le score' : 'Question suivante'}</button>`;
  function repondre(k) {
    const q = E.L[E.i], juste = k === q.bonne;
    compter(juste);
    zone.querySelectorAll('.qz-c').forEach((b) => {
      const m = +b.dataset.c;
      b.disabled = true;
      if (m === q.bonne) { b.classList.add('ok'); b.insertAdjacentHTML('afterbegin', '<span class="qz-m" aria-hidden="true">✔ </span>'); }
      else if (m === k) { b.classList.add('ko'); b.insertAdjacentHTML('afterbegin', '<span class="qz-m" aria-hidden="true">✘ </span>'); }
    });
    zone.querySelector('.qz-fb').innerHTML = `<p><b>${juste ? 'Exact.' : 'Ce n’est pas la bonne réponse.'}</b> ${esc(q.exp)}</p>` + suite();
    zone.querySelector('[data-suite]').focus({ preventScroll: true });
  }
  function fin() {
    const tot = E.L.length, tout = lire(K_QUIZ, {}), a = tout[cle(tot)] || {}, record = LONGUEURS.includes(tot);
    if (record) { tout[cle(tot)] = { best: Math.max(a.best || 0, E.ok), last: E.ok, total: tot, essais: (a.essais || 0) + 1, d: aujourdhui() }; ecrire(K_QUIZ, tout); }
    zone.innerHTML = `<div class="rv-carte"><p class="qz-score" tabindex="-1"><b>${E.ok}</b> sur ${tot}</p><p>${!record ? 'Il n’y avait pas assez de questions différentes pour aller plus loin.' : a.best === undefined ? 'Premier score : c’est ton record à battre.' : E.ok > a.best ? `Nouveau record. L’ancien était ${a.best}.` : `Ton record reste ${a.best}.`}</p>` +
      '<ul class="rv-par">' + COURS.filter((c) => E.par[c.id]).map((c) => `<li data-k="${c.id}"><span>${esc(c.label)}</span><b>${E.par[c.id].ok} sur ${E.par[c.id].n}</b></li>`).join('') + '</ul>' +
      (E.rates.length ? '<h3>À revoir</h3><p class="db-mut">Ces questions reviendront demain dans tes révisions.</p><ul class="rv-f">' + E.rates.map((q) => `<li data-k="${q.c}"><div class="rv-fq">${esc(q.mem ? q.mem.q : q.q)}</div><p><b>${esc(q.mem ? q.mem.a : q.choix[q.bonne])}</b> · ${lienCours(q.c, q.sid, 'Relire le passage')}</p></li>`).join('') + '</ul>' : '') +
      '<div class="rc-b"><button type="button" class="btn" data-go-quiz="1">Rejouer</button><button type="button" class="btn ghost" data-quitter="1">Changer les réglages</button></div></div>';
    zone.querySelector('.qz-score').focus({ preventScroll: true });
    zone.scrollIntoView({ block: 'start' });
  }
  zone.addEventListener('click', (e) => {
    if (!E && cliquerMatiere(e, mats)) { reglages(); return; }
    const b = e.target.closest('button');
    if (!b) return;
    const d = b.dataset;
    if (d.n) { n = +d.n; reglages(); }
    else if (d.genre) { if (!genres.has(d.genre)) genres.add(d.genre); else if (genres.size > 1) genres.delete(d.genre); reglages(); }
    else if (d.mem) { memoire = d.mem === '1'; reglages(); }
    else if (d.goQuiz) lancer();
    else if (d.quitter) reglages();
    else if (d.c) repondre(+d.c);
    else if (d.montrer) {
      const q = E.L[E.i];
      b.remove();
      zone.querySelector('.qz-fb').innerHTML = `<div class="db-a"><b>${esc(q.mem.a)}</b></div><p>C’est bien ce que tu avais en tête ?</p><div class="rc-b"><button type="button" class="btn" data-su="1">Oui</button><button type="button" class="btn ghost" data-su="0">Non</button></div>`;
      zone.querySelector('[data-su]').focus({ preventScroll: true });
    } else if (d.su) { compter(d.su === '1'); E.i++; if (E.i < E.L.length) question(); else fin(); }
    else if (d.suite) { E.i++; if (E.i < E.L.length) question(); else fin(); }
  });
  return { ouvrir: reglages, fermer() { E = null; } };
}
