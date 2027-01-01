/* Tableau de bord : sur l'accueil, le nombre de cartes du jour, la synchronisation et la sauvegarde ; dans l'onglet Révisions,
   la séance du jour en répétition espacée (#rv-jour) ; et le suivi des chapitres parcourus.
   Sauvegarde (export / import) de toute la progression. Tout est gardé dans le navigateur (localStorage). */
import { fusionnerTout, vider, K_RAZ } from '../fusion.mjs';
import { htmlSynchro, brancherSynchro, demarrerSynchro } from '../synchro-ui.mjs';
import { suites, souvenir, stabilite, choisirNouvelles, ordonner, limiter, estPause, reprise, jourDe, plusJours } from '../memoire.mjs';
import { texteChapitre, pointsChapitre } from '../explication.mjs';
import { compter } from '../major.mjs';
import { K_COCHES } from '../lecture.mjs';
import { toutesCartes, cartesAvec, eligible, ordreCours, nomCours, duree } from '../cartes-page.mjs';
import { NOTES, aujourdhui, quand, libelleIntervalle, lire, ecrire, esc, htmlMots, htmlEpisodes, resteNouvelles, noterJournal, K_JOURNAL, K_LUS, K_CARTES, K_REGL, K_SERIES } from '../revisions-commun.mjs';

(function () {
  'use strict';
  var D = document;
  var $ = function (id) { return D.getElementById(id); };

  var K_QUIZ = 'mes-cours-quiz';        /* { idQuiz: { best, last, total, essais, d } } : écrit par quiz.js */
  /* Toutes les clés qui font partie de la progression : l'export les reprend, l'import n'accepte que celles-ci. */
  var CLES = ['ms-progress-v2', 'ms-ck-progress-v1', 'ec-progress-v1', 'ec-parties-v1', 'ec-notation', 'pk-progress-v1',
    'mes-cours-reprise', 'solfege-progress-v1', 'solfege-last-page', K_LUS, K_CARTES, K_REGL, K_QUIZ, K_SERIES, K_JOURNAL, K_COCHES, K_RAZ];
  var K_AVANT = 'mes-cours-avant-raz';  /* { date, donnees } : copie gardée sur cet appareil avant une remise à zéro, pour l'annuler. Ni sauvegardée ni envoyée */
  var EN_AVANCE = 20;                   /* cartes proposées au plus par « Réviser en avance » */
  var MAITRISEE = 21;                   /* une carte est « maîtrisée » quand sa stabilité atteint 21 jours */
  var SOLFEGE_LECONS = 9;               /* nombre d'exercices de chapitre dans src/scripts/solfege.js (LESSONS) */

  var POKEMON = 1025;                   /* nombre de Pokémon dans src/pokemon.json */

  /* ---------- chapitres parcourus ---------- */
  /* Un chapitre compte comme parcouru quand la page s'arrête sur son bas, dans les trois quarts inférieurs de l'écran :
     les chapitres traversés par un saut ou un défilement rapide ne comptent pas, ni celui dont la fin dépasse à peine en haut. */
  function suivreLecture() {
    var page = D.documentElement.getAttribute('data-page');
    if (!page || page === 'accueil' || page === 'revisions') return;
    var pe = $('p-' + page);
    if (!pe || pe.hidden) return;
    var lus = lire(K_LUS, {}), H = window.innerHeight, change = false, t = aujourdhui();
    for (var i = 0; i < pe.children.length; i++) {
      var s = pe.children[i];
      if (s.tagName !== 'SECTION' || !s.id || s.classList.contains('quiz')) continue;
      var r = s.getBoundingClientRect();
      if (r.bottom > H / 4 && r.bottom <= H + 40 && r.top < H) {
        if (!lus[page]) lus[page] = {};
        if (!lus[page][s.id]) { lus[page][s.id] = t; change = true; }
      }
    }
    if (change) ecrire(K_LUS, lus);
  }
  var PAUSE = 600, attente = null;      /* millisecondes sans défiler */
  function surDefilement() { clearTimeout(attente); attente = setTimeout(suivreLecture, PAUSE); }

  /* ---------- thèmes choisis ---------- */
  /* regl.choix : { cours: [] (tout le cours) ou [parties choisies] } ; vide ou absent = tous les cours */
  function choisie(carte, choix) {
    if (!choix || !Object.keys(choix).length) return true;
    var g = choix[carte.c];
    return !!g && (!g.length || g.indexOf(carte.g) >= 0);
  }

  function etat() {
    var ordre = ordreCours(), lus = lire(K_LUS, {}), regl = lire(K_REGL, {}), store = lire(K_CARTES, {}), t = aujourdhui();
    var rang = {};
    ordre.forEach(function (c, i) { rang[c] = i; });
    var dues = [], nouvelles = [], avance = [], actives = 0, horsChoix = 0, prochaine = null, themes = {};
    cartesAvec(store).forEach(function (c) {
      var st = store[c.id], ok = !!st || eligible(c, lus, regl), due = st && st.d <= t;
      var th = themes[c.c] = themes[c.c] || { actives: 0, dues: 0, g: {} };
      if (ok) { th.actives++; if (c.g) th.g[c.g] = (th.g[c.g] || 0) + (due ? 1 : 0); }
      if (due) th.dues++;
      if (!ok) return;
      if (!choisie(c, regl.choix)) { if (due) horsChoix++; return; }
      actives++;
      if (due) dues.push(c);
      else if (st) {
        if (st.l !== t) avance.push(c);
        if (!prochaine || st.d < prochaine) prochaine = st.d;
      } else nouvelles.push(c);
    });
    avance.sort(function (a, b) { return souvenir(store[a.id], t) - souvenir(store[b.id], t); });
    var aInserer = choisirNouvelles(nouvelles, resteNouvelles(regl, t));
    return { lus: lus, regl: regl, store: store, rang: rang, dues: dues, nouvelles: aInserer, reste: nouvelles.length - aInserer.length,
      seance: limiter(dues, aInserer, regl.temps || 0, duree, function (c) { return souvenir(store[c.id], t); }),
      avance: avance.slice(0, EN_AVANCE), actives: actives, horsChoix: horsChoix, themes: themes, prochaine: prochaine && jourDe(prochaine, t, regl),
      pause: estPause(regl, t) ? reprise(regl, plusJours(t, 1)) : '' };      /* en pause aujourd'hui : le jour de reprise */
  }

  /* ---------- séance de révision ---------- */
  var S = null; /* { file, pos, total, revu, rep, ... } */

  function enregistrer(carte, r, relance) {
    var store = lire(K_CARTES, {}), regl = lire(K_REGL, {}), t = aujourdhui();
    if (!relance) {
      var neuve = !store[carte.id];
      store[carte.id] = suites(store[carte.id], t, carte.id, regl.retention)[r];
      ecrire(K_CARTES, store);
      noterJournal(carte.c, r);
      if (carte.ms) compter(carte.ms, r);
      if (neuve) {
        regl.intro = (regl.intro && regl.intro.d === t) ? { d: t, n: regl.intro.n + 1 } : { d: t, n: 1 };
        ecrire(K_REGL, regl);
      }
    }
  }

  function afficherSeance() {
    var box = $('db-seance');
    if (!box) return;
    if (!S) { box.hidden = true; box.innerHTML = ''; return; }
    box.hidden = false;
    if (S.pos >= S.file.length) {
      var e = etat();
      box.innerHTML = '<div class="db-fin"><h3>Séance terminée</h3><p>' + S.revu + ' carte' + (S.revu > 1 ? 's' : '') + ' vue' + (S.revu > 1 ? 's' : '') +
        (S.rep ? ', dont ' + S.rep + ' à revoir bientôt' : '') + '.</p>' +
        '<p class="db-mut">' + (e.prochaine ? 'Prochaine révision : ' + quand(e.prochaine) + '.' : 'Aucune autre révision prévue.') + '</p>' +
        '<button type="button" class="btn" id="db-ferme">Terminer</button></div>';
      $('db-ferme').addEventListener('click', function () { S = null; rendre(); });
      return;
    }
    var c = S.file[S.pos], st = lire(K_CARTES, {})[c.id];
    var pct = Math.round(S.pos / S.file.length * 100);
    var h = '<div class="db-top"><span class="db-mut">' + esc(nomCours(c.c)) + (c.rec ? ' · récit ' : c.exp ? ' · explication ' : ' · carte ') + (S.pos + 1) + ' sur ' + S.file.length + '</span>' +
      '<button type="button" class="db-quit" id="db-quit">Quitter</button></div>' +
      '<div class="db-bar"><i style="width:' + pct + '%"></i></div>' +
      (c.exp || c.ms ? '<p class="eyebrow db-exp">' + (c.rec ? 'Raconte de mémoire' : c.exp ? 'Explique avec tes mots' : c.titre) + '</p>' : '') + '<div class="db-q">' + c.q + '</div>';
    if (!S.montre) {
      if (c.rec) h += '<p class="db-mut">Raconte l’histoire avec ces mots-clés. À voix haute, sur papier ou ici.</p>' + htmlMots(c.rec) + '<textarea class="xp-in" id="db-brouillon" rows="5" aria-label="Mon récit (facultatif, non enregistré)" placeholder="Facultatif. Ce texte n’est pas enregistré.">' + esc(S.brouillon) + '</textarea>';
      else if (c.exp) h += '<p class="db-mut">Comme à quelqu’un qui n’y connaît rien. À voix haute, sur papier ou ici.</p><textarea class="xp-in" id="db-brouillon" rows="5" aria-label="Mon explication (facultatif, non enregistrée)" placeholder="Facultatif. Ce texte n’est pas enregistré.">' + esc(S.brouillon) + '</textarea>';
      h += '<button type="button" class="btn db-show" id="db-show">' + (c.exp ? 'Comparer avec le cours' : 'Montrer la réponse') + '</button>';
    } else {
      h += c.exp ? htmlComparer(c) : '<div class="db-a">' + c.a + '</div>';
      h += '<div class="db-rate" role="group" aria-label="Comment était-ce ?">';
      var s = suites(st, aujourdhui(), c.id, lire(K_REGL, {}).retention);
      for (var r = 0; r < 4; r++) {
        h += '<button type="button" class="db-r db-r' + r + '" data-r="' + r + '"><b>' + NOTES[r] + '</b><small>' + (S.relance ? '' : libelleIntervalle(s[r].i)) + '</small></button>';
      }
      h += '</div>';
    }
    box.innerHTML = h;
    $('db-quit').addEventListener('click', function () { S = null; rendre(); });
    var br = $('db-brouillon');
    if (br) br.addEventListener('input', function () { S.brouillon = br.value; });
    var show = $('db-show');
    if (show) { show.addEventListener('click', function () { S.montre = true; afficherSeance(); focusRate(); }); show.focus(); }
    Array.prototype.forEach.call(box.querySelectorAll('.db-r'), function (b) {
      b.addEventListener('click', function () { noter(+b.getAttribute('data-r')); });
    });
  }
  function htmlComparer(c) {
    var pts = c.rec || pointsChapitre(c.exp);
    return (S.brouillon.trim() ? '<p class="xp-moi">' + esc(S.brouillon.trim()) + '</p>' : '') +
      (c.rec ? '<p class="db-mut">As-tu raconté tous ces épisodes, dans cet ordre ?</p>' + htmlEpisodes(c.rec) : pts.length ? '<p class="db-mut">As-tu parlé de ces points du chapitre ?</p><ul class="xp-pts">' + pts.map(function (p) { return '<li>' + esc(p) + '</li>'; }).join('') + '</ul>' : '') +
      '<details class="xp-cours"' + (pts.length ? '' : ' open') + '><summary>Relire le texte du chapitre</summary><div class="db-a">' + texteChapitre(c.exp).innerHTML + '</div></details>';
  }
  function focusRate() { var b = D.querySelector('#db-seance .db-r2'); if (b) b.focus(); }
  function noter(r) {
    var c = S.file[S.pos];
    enregistrer(c, r, S.relance);
    var encore = S.relances[S.pos] === true;
    if (!encore) S.revu++;
    if (r === 0) {
      if (!encore) S.rep++;
      S.file.push(c); S.relances[S.file.length - 1] = true;
    }
    S.pos++; S.montre = false; S.brouillon = ''; S.relance = !!S.relances[S.pos];
    afficherSeance();
    var s = $('db-show'); if (s) s.focus();
  }
  function demarrer(enAvance) {
    var e = etat();
    lancer(enAvance ? ordonner(e.avance, [], e.regl.ordre, e.rang) : ordonner(e.seance.dues, e.seance.nouvelles, e.regl.ordre, e.rang), {});
  }
  function lancer(file, relances) {
    if (!file.length) return;
    S = { file: file, pos: 0, montre: false, revu: 0, rep: 0, relances: relances, relance: !!relances[0], brouillon: '' };
    rendre();
    var b = $('db-seance'); if (b && b.scrollIntoView) b.scrollIntoView({ block: 'center' });
  }
  /* séance demandée par un autre panneau (points faibles) : une carte déjà vue aujourd'hui se retravaille sans changer sa date */
  D.addEventListener('revisions:seance', function (ev) {
    var store = lire(K_CARTES, {}), t = aujourdhui(), ids = ev.detail, file, libres = {};
    file = cartesAvec(store).filter(function (c) { return ids.indexOf(c.id) >= 0; }).sort(function (a, b) { return ids.indexOf(a.id) - ids.indexOf(b.id); });
    file.forEach(function (c, i) { if (store[c.id] && store[c.id].l === t) libres[i] = 'libre'; });
    lancer(file, libres);
  });
  /* un réglage a changé dans le calendrier */
  /* retour sur « Aujourd'hui » : les cartes ont pu changer dans un autre panneau ; une séance en cours continue */
  D.addEventListener('revisions:jour', rendre);
  D.addEventListener('revisions:reglages', function () { S = null; rendre(); });
  D.addEventListener('keydown', function (e) {
    if (!S || S.pos >= S.file.length || !$('db-seance') || !$('db-seance').offsetParent) return;
    var tg = e.target && e.target.tagName;
    if (tg === 'INPUT' || tg === 'TEXTAREA' || tg === 'SELECT') return;
    if (!S.montre && (e.key === ' ' || e.key === 'Enter')) {
      if (tg === 'BUTTON') return; /* le bouton réagit déjà tout seul */
      e.preventDefault(); S.montre = true; afficherSeance(); focusRate();
    } else if (S.montre && e.key >= '1' && e.key <= '4') { e.preventDefault(); noter(+e.key - 1); }
    else if (e.key === 'Escape') { S = null; rendre(); }
  });

  /* ---------- progression par cours ---------- */
  function sectionsDe(c) {
    var pe = $('p-' + c), out = [];
    if (!pe) return out;
    for (var i = 0; i < pe.children.length; i++) if (pe.children[i].tagName === 'SECTION' && pe.children[i].id && !pe.children[i].classList.contains('quiz')) out.push(pe.children[i].id);
    return out;
  }
  function compte(obj, cond) { var n = 0; for (var k in obj) if (cond(obj[k], k)) n++; return n; }
  function pctDe(n, t) { return t ? Math.round(n / t * 100) : 0; }

  function statsCours(c, e) {
    var secs = sectionsDe(c), lus = e.lus[c] || {}, lu = 0;
    secs.forEach(function (id) { if (lus[id]) lu++; });
    var res = { lu: lu, total: secs.length, extra: null, quiz: null };
    var qs = D.querySelectorAll('#p-' + c + ' section.quiz');
    if (qs.length) {
      var sq = lire(K_QUIZ, {}), reussis = 0;
      Array.prototype.forEach.call(qs, function (q) { var r = sq[q.getAttribute('data-quiz')]; if (r && r.total && r.best / r.total >= 0.8) reussis++; });
      res.quiz = { t: 'Quiz réussis (80 % ou plus) : ' + reussis + '/' + qs.length, n: reussis, total: qs.length };
    }
    if (c === 'majorsystem') {
      var t1 = compte(lire('ms-progress-v2', {}), function (p) { return p && p.c >= 7; });
      var t2 = compte(lire('ms-ck-progress-v1', {}), function (p) { return p && p.c >= 5; });
      res.extra = { t: 'Table : ' + t1 + '/100 · centaines et milliers : ' + t2 + '/20', n: t1 + t2, total: 120 };
    } else if (c === 'echecs') {
      var n = compte(lire('ec-progress-v1', {}), function (p) { return p && p.v > 0 && p.c / p.v >= 0.75; });
      res.extra = { t: 'Cases réussies : ' + n + '/64', n: n, total: 64 };
    } else if (c === 'pokemon') {
      var pk = compte(lire('pk-progress-v1', {}).n || {}, function (p) { return p && p.s >= 2; });
      res.extra = { t: 'Noms acquis : ' + pk + '/' + POKEMON, n: pk, total: POKEMON };
    } else if (c === 'solfege') {
      var s = lire('solfege-progress-v1', {}), l = compte(s.completed || {}, function (v) { return !!v; });
      res.extra = { t: 'Exercices terminés : ' + Math.min(l, SOLFEGE_LECONS) + '/' + SOLFEGE_LECONS, n: Math.min(l, SOLFEGE_LECONS), total: SOLFEGE_LECONS };
    } else {
      var mine = toutesCartes().filter(function (x) { return x.c === c; });
      if (mine.length) {
        var maitrisees = mine.filter(function (x) { var st = e.store[x.id]; return st && stabilite(st) >= MAITRISEE; }).length;
        res.extra = { t: 'Cartes maîtrisées : ' + maitrisees + '/' + mine.length, n: maitrisees, total: mine.length };
      }
    }
    return res;
  }
  function barre(p) { return '<span class="db-bar"><i style="width:' + p + '%"></i></span>'; }

  function enrichirCartesCours(e) {
    Array.prototype.forEach.call(D.querySelectorAll('.hm-card[data-k]'), function (a) {
      var c = a.getAttribute('data-k'), anc = a.querySelector('.db-prog');
      if (anc) anc.parentNode.removeChild(anc);
      var s = statsCours(c, e);
      var h = '<span class="db-prog"><span class="db-ligne"><span>Parcouru : ' + s.lu + '/' + s.total + '</span>' + barre(pctDe(s.lu, s.total)) + '</span>';
      var l = window.LECTURE && window.LECTURE(c);
      if (l && l.n) h += '<span class="db-ligne"><span>Coché lu : ' + l.n + '/' + l.total + '</span>' + barre(pctDe(l.n, l.total)) + '</span>';
      if (s.extra) h += '<span class="db-ligne"><span>' + esc(s.extra.t) + '</span>' + barre(pctDe(s.extra.n, s.extra.total)) + '</span>';
      if (s.quiz) h += '<span class="db-ligne"><span>' + esc(s.quiz.t) + '</span>' + barre(pctDe(s.quiz.n, s.quiz.total)) + '</span>';
      h += '</span>';
      a.insertAdjacentHTML('beforeend', h);
    });
  }

  /* ---------- sauvegarde ---------- */
  function exporter() {
    var data = {};
    CLES.forEach(function (k) { var v = null; try { v = localStorage.getItem(k); } catch (e) { /* ignore */ } if (v !== null) data[k] = v; });
    var fichier = { app: 'mes-cours', version: 1, date: new Date().toISOString(), donnees: data };
    var blob = new Blob([JSON.stringify(fichier, null, 1)], { type: 'application/json' });
    var url = URL.createObjectURL(blob), a = D.createElement('a');
    a.href = url; a.download = 'mes-cours-' + aujourdhui() + '.json';
    D.body.appendChild(a); a.click(); D.body.removeChild(a);
    setTimeout(function () { URL.revokeObjectURL(url); }, 2000);
    message('Fichier enregistré : ' + Object.keys(data).length + ' éléments de progression.', false);
  }
  function message(t, erreur) {
    var m = $('db-msg');
    if (!m) return;
    m.textContent = t; m.className = 'db-msg' + (erreur ? ' err' : '');
  }
  function lireTout() {
    var o = {};
    CLES.forEach(function (k) { try { var v = localStorage.getItem(k); if (v !== null) o[k] = v; } catch (e) { /* ignore */ } });
    return o;
  }
  /* ajoute des données à celles de l'appareil. Une remise à zéro faite entre-temps ne les vide pas : c'est une restauration voulue */
  function ajouter(donnees) {
    var locales = lireTout(), d = Object.assign({}, donnees);
    delete d[K_RAZ];
    if (locales[K_RAZ]) d[K_RAZ] = locales[K_RAZ];
    var fusion = fusionnerTout(locales, d, CLES);
    Object.keys(fusion).forEach(function (k) { try { localStorage.setItem(k, fusion[k]); } catch (e) { /* ignore */ } });
  }
  /* ---------- remise à zéro de tous les cours, sauf Major System et Pokémon ---------- */
  function remettreAZero() {
    if (!window.confirm('Remettre à zéro la progression de tous les cours, sauf Major System et Pokémon ? Tes autres appareils connectés seront remis à zéro aussi.')) return;
    var avant = lireTout();
    /* deuxième remise à zéro : la copie garde aussi ce que contenait la première */
    var copie = Object.assign({}, avant), c = lire(K_AVANT, null);
    delete copie[K_RAZ];
    if (c && c.donnees) copie = Object.assign(copie, fusionnerTout(copie, c.donnees, CLES));
    try { localStorage.setItem(K_AVANT, JSON.stringify({ date: new Date().toISOString(), donnees: copie })); }
    catch (e) { messageRaz('Pas assez de place pour garder une copie : rien n’a été effacé. Enregistre d’abord un fichier de sauvegarde.', true); return; }
    var apres = vider(avant);
    apres[K_RAZ] = JSON.stringify({ t: Date.now() });
    Object.keys(apres).forEach(function (k) { if (apres[k] !== avant[k]) localStorage.setItem(k, apres[k]); });
    window.location.reload();
  }
  function annulerRaz() {
    var c = lire(K_AVANT, null);
    if (!c || !c.donnees || !window.confirm('Remettre la progression d’avant la remise à zéro ? Ce que tu as fait depuis est gardé.')) return;
    ajouter(c.donnees);
    try { localStorage.removeItem(K_AVANT); } catch (e) { /* ignore */ }
    window.location.reload();
  }
  function messageRaz(t, erreur) { var m = $('db-raz-msg'); m.textContent = t; m.className = 'db-msg' + (erreur ? ' err' : ''); }
  function htmlRaz() {
    var c = lire(K_AVANT, null);
    return '<details class="db-det" id="db-raz"><summary>Remettre à zéro</summary>' +
      '<p class="db-mut">Efface le suivi de tous les cours : chapitres parcourus et cochés, cartes de révision, quiz, séries, échecs, solfège. Major System, Pokémon et les réglages ne changent pas. Une copie est gardée sur cet appareil pour pouvoir annuler.</p>' +
      '<div class="db-actions"><button type="button" class="btn ghost" id="db-raz-ok">Tout remettre à zéro sauf Major System et Pokémon</button>' +
      (c ? '<button type="button" class="btn ghost" id="db-raz-non">Annuler la remise à zéro du ' + new Date(c.date).toLocaleDateString('fr-FR') + '</button>' : '') + '</div>' +
      '<p id="db-raz-msg" class="db-msg" role="status"></p></details>';
  }
  function importer(fichier) {
    var lect = new FileReader();
    lect.onerror = function () { message('Le fichier n’a pas pu être lu.', true); };
    lect.onload = function () {
      var obj;
      try { obj = JSON.parse(lect.result); } catch (e) { message('Ce fichier n’est pas une sauvegarde valide.', true); return; }
      if (!obj || obj.app !== 'mes-cours' || obj.version !== 1 || !obj.donnees || typeof obj.donnees !== 'object') {
        message('Ce fichier n’est pas une sauvegarde de ce site.', true); return;
      }
      var retenues = {}, n = 0;
      CLES.forEach(function (k) {
        var v = obj.donnees[k];
        if (typeof v !== 'string') return;
        try { JSON.parse(v); } catch (e) { return; }
        retenues[k] = v; n++;
      });
      if (!n) { message('La sauvegarde ne contient aucune donnée reconnue.', true); return; }
      var quand_ = obj.date ? new Date(obj.date).toLocaleDateString('fr-FR') : 'date inconnue';
      if (!window.confirm('Ajouter la progression de la sauvegarde du ' + quand_ + ' (' + n + ' éléments) à celle de cet appareil ? Rien n’est effacé : pour chaque élément, on garde ce qui est le plus avancé.')) return;
      ajouter(retenues);
      message('Progression fusionnée. Rechargement…', false);
      setTimeout(function () { window.location.reload(); }, 600);
    };
    lect.readAsText(fichier);
  }

  /* ---------- affichage du tableau de bord ---------- */
  function puce(attr, actif, texte, n) {
    return '<button type="button" class="db-puce" ' + attr + ' aria-pressed="' + (actif ? 'true' : 'false') + '">' + texte + (n ? ' <small>' + n + '</small>' : '') + '</button>';
  }
  function htmlThemes(e, choix) {
    var cs = ordreCours().filter(function (c) { return e.themes[c]; }), alea = e.regl.ordre !== 'theme', tous = !Object.keys(choix).length;
    var h = '<div class="db-choix"><p class="db-lab" id="db-l1">Thèmes à réviser</p><div class="db-puces" role="group" aria-labelledby="db-l1">' + puce('data-tous', tous, 'Tous');
    cs.forEach(function (c) { h += puce('data-th="' + c + '"', !!choix[c], esc(nomCours(c)), e.themes[c].dues); });
    h += '</div>';
    cs.forEach(function (c) {
      var gs = Object.keys(e.themes[c].g);
      if (!choix[c] || gs.length < 2) return;
      h += '<p class="db-lab">' + esc(nomCours(c)) + '</p><div class="db-puces db-parties" role="group" aria-label="Parties : ' + esc(nomCours(c)) + '">' + puce('data-pc="' + c + '" data-pa=""', !choix[c].length, 'Tout le cours');
      gs.forEach(function (g) { h += puce('data-pc="' + c + '" data-pa="' + esc(g) + '"', choix[c].indexOf(g) >= 0, esc(g), e.themes[c].g[g]); });
      h += '</div>';
    });
    return h + '<p class="db-lab" id="db-l2">Ordre des cartes</p><div class="db-puces" role="group" aria-labelledby="db-l2">' +
      puce('data-ordre="hasard"', alea, 'Aléatoire') + puce('data-ordre="theme"', !alea, 'Thème par thème') + '</div></div>';
  }
  /* active ou désactive toutes les cartes d'un cours ; la date du changement sert à la synchronisation (fusion.mjs) */
  function activer(r, c, oui) {
    r.tout = r.tout || {}; r.toutMaj = r.toutMaj || {};
    if (oui) r.tout[c] = true; else delete r.tout[c];
    r.toutMaj[c] = Date.now();
  }
  function regler(modif) { var r = lire(K_REGL, {}); modif(r); ecrire(K_REGL, r); S = null; rendre(); }
  function basculer(liste, x) { var i = liste.indexOf(x); if (i >= 0) liste.splice(i, 1); else liste.push(x); return liste; }
  function brancherThemes(bloc) {
    bloc.querySelectorAll('.db-puce').forEach(function (b) {
      b.addEventListener('click', function () {
        var d = b.dataset, sel = '.db-puce' + ['tous', 'th', 'pc', 'pa', 'ordre', 'temps'].map(function (k) { return k in d ? '[data-' + k + '="' + d[k].replace(/"/g, '\\"') + '"]' : ''; }).join('');
        regler(function (r) {
          var ch = r.choix = r.choix || {};
          if ('ordre' in d) r.ordre = d.ordre;
          else if ('temps' in d) r.temps = +d.temps;
          else if ('tous' in d) r.choix = {};
          else if ('th' in d) { if (ch[d.th]) delete ch[d.th]; else ch[d.th] = []; }
          else ch[d.pc] = d.pa ? basculer(ch[d.pc] || [], d.pa) : [];
        });
        var n = D.querySelector(sel); if (n) n.focus();
      });
    });
  }

  /* combien de cartes aujourd'hui, et pourquoi : la même phrase sur l'accueil et dans l'onglet */
  function htmlCompte(e, nb, accueil) {
    var aFaire = e.dues.length + e.nouvelles.length, filtre = Object.keys(e.regl.choix || {}).length > 0;
    if (e.pause) return '<p class="eyebrow">Révisions du jour</p><p class="db-n">En pause</p><p class="db-mut">Reprise ' + quand(e.pause) + '.' +
      (e.dues.length ? ' ' + e.dues.length + ' carte' + (e.dues.length > 1 ? 's' : '') + ' à revoir t’attend' + (e.dues.length > 1 ? 'ent' : '') + ', rien n’est perdu.' : '') + '</p>';
    var h = '<p class="eyebrow">Révisions du jour</p><p class="db-n"><b>' + nb + '</b> carte' + (nb > 1 ? 's' : '') + '</p><p class="db-mut">';
    if (aFaire) {
      var d = accueil ? e.dues : e.seance.dues, n = accueil ? e.nouvelles : e.seance.nouvelles;
      h += d.length + ' à revoir · ' + n.length + ' nouvelle' + (n.length > 1 ? 's' : '') + (accueil ? '' : ' · ' + tempsEstime(d.concat(n))) +
        (!accueil && nb < aFaire ? ' · ' + (aFaire - nb) + ' autre' + (aFaire - nb > 1 ? 's' : '') + ' ensuite' : '') +
        (nb === aFaire && e.reste > 0 ? ' · ' + e.reste + ' autre' + (e.reste > 1 ? 's' : '') + ' les jours suivants' : '');
    } else if (e.actives) h += 'Rien à réviser aujourd’hui.' + (e.prochaine ? ' Prochaine révision : ' + quand(e.prochaine) + '.' : '');
    else if (filtre) h += 'Les cartes de ce thème ne sont pas encore actives. Parcours ses chapitres, ou active-les tout de suite.';
    else h += 'Aucune carte active. Parcours les chapitres d’un cours jusqu’à ses questions de révision, ou coche un cours ' + (accueil ? 'dans l’onglet Révisions.' : 'ci-dessous.');
    h += '</p>';
    if (e.horsChoix) h += '<p class="db-mut">' + e.horsChoix + ' autre' + (e.horsChoix > 1 ? 's' : '') + ' à revoir dans les thèmes non choisis.</p>';
    return h;
  }
  function tempsEstime(file) {
    var m = Math.round(file.reduce(function (t, c) { return t + duree(c); }, 0) / 60);
    return m < 1 ? 'moins d’une minute' : 'environ ' + m + ' min';
  }
  function garderOuverts(bloc) {
    var ouverts = Array.prototype.map.call(bloc.querySelectorAll('.db-det'), function (d) { return d.open; });
    return function () { Array.prototype.forEach.call(bloc.querySelectorAll('.db-det'), function (d, i) { if (ouverts[i]) d.open = true; }); };
  }
  var jourAffiche = '';
  function rendre() {
    var e = etat();
    jourAffiche = aujourdhui();
    rendreAccueil(e);
    rendreJour(e);
  }

  function rendreAccueil(e) {
    var pe = $('p-accueil');
    if (!pe || !pe.querySelector('.hm-grid')) return;
    var bloc = $('db');
    if (!bloc) {
      bloc = D.createElement('section');
      bloc.id = 'db'; bloc.className = 'db'; bloc.setAttribute('aria-label', 'Tableau de bord');
      var ancre = pe.querySelector('#hm-res');
      pe.insertBefore(bloc, ancre || pe.querySelector('.hm-grid'));
    }
    var rouvrir = garderOuverts(bloc), nb = e.dues.length + e.nouvelles.length;
    bloc.innerHTML = '<div class="db-jour"><div>' + htmlCompte(e, nb, true) + '</div><a class="btn" id="db-vers" href="#revisions" data-go="revisions">' + (nb && !e.pause ? 'Réviser' : 'Ouvrir les révisions') + '</a></div>' +
      htmlSynchro() +
      '<details class="db-det"><summary>Sauvegarde de ma progression</summary>' +
      '<p class="db-mut">La progression est gardée dans ce navigateur. Le fichier de sauvegarde permet de la copier sur un autre appareil ou de la remettre après un effacement. À la restauration, les deux progressions sont fusionnées : rien n’est effacé, on garde pour chaque élément ce qui est le plus avancé.</p>' +
      '<div class="db-actions"><button type="button" class="btn ghost" id="db-exp">Enregistrer un fichier</button>' +
      '<label class="btn ghost db-imp">Fusionner un fichier<input type="file" id="db-imp" accept="application/json,.json" hidden></label></div>' +
      '<p id="db-msg" class="db-msg" role="status"></p></details>' + htmlRaz();
    brancherSynchro(bloc, CLES);
    rouvrir();
    $('db-raz-ok').addEventListener('click', remettreAZero);
    if ($('db-raz-non')) $('db-raz-non').addEventListener('click', annulerRaz);
    $('db-exp').addEventListener('click', exporter);
    $('db-imp').addEventListener('change', function (ev) { if (ev.target.files && ev.target.files[0]) importer(ev.target.files[0]); ev.target.value = ''; });
    enrichirCartesCours(e);
  }

  function rendreJour(e) {
    var bloc = $('rv-jour');
    if (!bloc) return;
    var rouvrir = garderOuverts(bloc), nb = e.seance.dues.length + e.seance.nouvelles.length;
    var choix = e.regl.choix || {}, filtre = Object.keys(choix).length > 0, temps = e.regl.temps || 0;
    var h = '<div class="db-jour"><div>' + htmlCompte(e, nb, false) + '</div>';
    if (!nb && e.avance.length) h += '<button type="button" class="btn" id="db-avance">Réviser en avance</button>';
    else if (!e.actives && filtre) h += '<button type="button" class="btn" id="db-activer">Activer ces cartes</button>';
    else h += '<button type="button" class="btn" id="db-go"' + (nb ? '' : ' disabled') + '>' + (!nb ? 'Terminé' : e.pause ? 'Réviser quand même' : 'Commencer') + '</button>';
    h += '</div><div id="db-seance" class="db-seance" hidden></div>' +
      '<div class="db-choix"><p class="db-lab" id="db-l0">J’ai combien de temps ?</p><div class="db-puces" role="group" aria-labelledby="db-l0">' +
      [5, 10, 20, 0].map(function (m) { return puce('data-temps="' + m + '"', temps === m, m ? m + ' min' : 'Tout faire'); }).join('') + '</div></div>' + htmlThemes(e, choix);

    /* cours qui ont des cartes : choix de les activer d'un coup */
    var parCours = {};
    toutesCartes().forEach(function (c) { (parCours[c.c] = parCours[c.c] || []).push(c); });
    var lignes = '';
    ordreCours().forEach(function (c) {
      if (!parCours[c]) return;
      var tot = parCours[c].length, act = parCours[c].filter(function (x) { return e.store[x.id] || eligible(x, e.lus, e.regl); }).length;
      var mai = parCours[c].filter(function (x) { return e.store[x.id] && stabilite(e.store[x.id]) >= MAITRISEE; }).length;
      lignes += '<label class="db-cours"><input type="checkbox" data-c="' + c + '"' + (e.regl.tout && e.regl.tout[c] ? ' checked' : '') + '> <span><b>' + esc(nomCours(c)) +
        '</b><small>' + tot + ' cartes · ' + act + ' actives · ' + mai + ' maîtrisées</small></span></label>';
    });
    h += '<details class="db-det"><summary>Activer un cours sans l’avoir parcouru</summary><p class="db-mut">Une carte devient active quand tu as parcouru son chapitre de révision. Cocher un cours active toutes ses cartes d’un coup.</p>' + lignes + '</details>';

    h += '<p class="db-mut">Nombre de nouvelles cartes par jour, mémoire visée, pauses, jours à venir : <a class="xlink" href="#revisions" data-go="revisions:rv-calendrier">ouvrir le calendrier</a>.</p>';
    bloc.innerHTML = h;
    rouvrir();

    var clic = function (id, f) { if ($(id)) $(id).addEventListener('click', f); };
    clic('db-go', function () { demarrer(false); });
    clic('db-avance', function () { demarrer(true); });
    clic('db-activer', function () { regler(function (r) { Object.keys(r.choix).forEach(function (c) { activer(r, c, true); }); }); });
    brancherThemes(bloc);
    Array.prototype.forEach.call(bloc.querySelectorAll('.db-cours input'), function (i) {
      i.addEventListener('change', function () {
        var r = lire(K_REGL, {});
        activer(r, i.getAttribute('data-c'), i.checked);
        ecrire(K_REGL, r); rendre();
      });
    });
    if (S) afficherSeance();
  }

  /* page restée ouverte : au changement de jour, les cartes du jour sont recalculées (une séance en cours va à son terme) */
  function nouveauJour() {
    if (S || D.visibilityState === 'hidden' || jourAffiche === aujourdhui()) return;
    rendre();
    D.dispatchEvent(new CustomEvent('revisions:nouveau-jour'));
  }
  D.addEventListener('visibilitychange', nouveauJour);
  window.addEventListener('pageshow', nouveauJour);
  setInterval(nouveauJour, 60000);
  /* recharger la page ne fait rien perdre : accueil, ou séance du jour pas commencée (synchro-ui.mjs) */
  function calme() {
    var page = D.documentElement.getAttribute('data-page'), a = D.activeElement;
    if (S || (a && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)) || D.documentElement.classList.contains('sh-open')) return false;
    return page === 'accueil' || (page === 'revisions' && !$('rv-aujourdhui').hidden);
  }

  function surFamille(id) { return ((window.SITE && window.SITE.familles) || []).some(function (f) { return f.id === id; }); }
  function demarrage() { rendre(); if (surFamille(D.documentElement.getAttribute('data-page'))) enrichirCartesCours(etat()); }
  function apresAccueil() { S = null; rendre(); }
  D.addEventListener('cours:page', function (ev) {
    if (ev.detail === 'accueil' || ev.detail === 'revisions') apresAccueil();
    else if (surFamille(ev.detail)) enrichirCartesCours(etat());
    else surDefilement();
  });
  D.addEventListener('cours:section', surDefilement);
  window.addEventListener('scroll', surDefilement, { passive: true });
  /* nav.js construit l'accueil au chargement : on complète juste après */
  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', demarrage); else demarrage();
  demarrerSynchro(CLES, function () { rendre(); }, calme);
})();
