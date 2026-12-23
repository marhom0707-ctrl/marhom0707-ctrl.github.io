/* Tableau de bord de l'accueil : chapitres parcourus, révisions du jour en répétition espacée,
   sauvegarde (export / import) de toute la progression. Tout est gardé dans le navigateur (localStorage). */
import { fusionnerTout } from '../fusion.mjs';
import { htmlSynchro, brancherSynchro, demarrerSynchro } from '../synchro-ui.mjs';

(function () {
  'use strict';
  var D = document;
  var $ = function (id) { return D.getElementById(id); };

  var K_LUS = 'mes-cours-lus';          /* { cours: { idSection: 'AAAA-MM-JJ' } } */
  var K_CARTES = 'mes-cours-cartes';    /* { idCarte: { n, ef, i, d, l } } : cartes déjà travaillées */
  var K_QUIZ = 'mes-cours-quiz';        /* { idQuiz: { best, last, total, essais, d } } : écrit par quiz.js */
  var K_REGL = 'mes-cours-reglages';    /* { nouvelles, tout: { cours: true }, intro: { d, n } } */
  /* Toutes les clés qui font partie de la progression : l'export les reprend, l'import n'accepte que celles-ci. */
  var CLES = ['ms-progress-v2', 'ms-ck-progress-v1', 'ec-progress-v1', 'ec-parties-v1', 'ec-notation', 'pk-progress-v1',
    'mes-cours-reprise', 'solfege-progress-v1', 'solfege-last-page', K_LUS, K_CARTES, K_REGL, K_QUIZ];
  var NOUVELLES_PAR_JOUR = 10;
  var MAITRISEE = 21;                   /* une carte est « maîtrisée » quand son intervalle atteint 21 jours */
  var SOLFEGE_LECONS = 9;               /* nombre d'exercices de chapitre dans src/scripts/solfege.js (LESSONS) */

  var POKEMON = 1025;                   /* nombre de Pokémon dans src/pokemon.json */

  /* ---------- stockage ---------- */
  function lire(cle, defaut) {
    try { var v = JSON.parse(localStorage.getItem(cle)); return v == null ? defaut : v; } catch (e) { return defaut; }
  }
  function ecrire(cle, v) { try { localStorage.setItem(cle, JSON.stringify(v)); } catch (e) { /* ignore */ } }

  /* ---------- dates (jour local, AAAA-MM-JJ) ---------- */
  function pad(n) { return n < 10 ? '0' + n : String(n); }
  function jour(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function aujourdhui() { return jour(new Date()); }
  function plusJours(s, n) { var p = s.split('-'); var d = new Date(+p[0], +p[1] - 1, +p[2] + n); return jour(d); }
  function ecart(a, b) { /* jours entre a et b (b - a) */
    var pa = a.split('-'), pb = b.split('-');
    return Math.round((new Date(+pb[0], +pb[1] - 1, +pb[2]) - new Date(+pa[0], +pa[1] - 1, +pa[2])) / 86400000);
  }
  function quand(s) {
    var n = ecart(aujourdhui(), s);
    if (n <= 0) return 'aujourd’hui';
    if (n === 1) return 'demain';
    if (n < 7) return 'dans ' + n + ' jours';
    var p = s.split('-');
    return 'le ' + (+p[2]) + '/' + (+p[1]);
  }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  /* ---------- chapitres parcourus ---------- */
  /* Un chapitre compte comme parcouru quand son bas est passé à l'écran. */
  function suivreLecture() {
    var page = D.documentElement.getAttribute('data-page');
    if (!page || page === 'accueil') return;
    var pe = $('p-' + page);
    if (!pe || pe.hidden) return;
    var lus = lire(K_LUS, {}), H = window.innerHeight, change = false, t = aujourdhui();
    for (var i = 0; i < pe.children.length; i++) {
      var s = pe.children[i];
      if (s.tagName !== 'SECTION' || !s.id || s.classList.contains('quiz')) continue;
      var r = s.getBoundingClientRect();
      if (r.bottom > 0 && r.bottom <= H + 40 && r.top < H) {
        if (!lus[page]) lus[page] = {};
        if (!lus[page][s.id]) { lus[page][s.id] = t; change = true; }
      }
    }
    if (change) ecrire(K_LUS, lus);
  }
  var attente = false;
  function surDefilement() {
    if (attente) return;
    attente = true;
    requestAnimationFrame(function () { attente = false; suivreLecture(); });
  }

  /* ---------- cartes de révision : les questions « Questions de révision » des cours ---------- */
  var cartes = null, ordreCours = [];
  function empreinte(s) {
    var h = 2166136261;
    for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
    return (h >>> 0).toString(36);
  }
  function listerCartes() {
    cartes = [];
    ordreCours = Array.prototype.map.call(D.querySelectorAll('.hm-card[data-k]'), function (a) { return a.getAttribute('data-k'); });
    ordreCours.forEach(function (c) {
      var pe = $('p-' + c), vus = {};
      if (!pe) return;
      Array.prototype.forEach.call(pe.querySelectorAll('details'), function (d) {
        var q = d.querySelector(':scope > summary'), a = d.querySelector(':scope > .ans');
        if (!q || !a) return;
        var sec = d.closest('section');
        while (sec && sec.parentElement !== pe) sec = sec.parentElement && sec.parentElement.closest('section');
        var base = c + ':' + empreinte(q.textContent.trim()), id = base, k = 1;
        while (vus[id]) id = base + '-' + (++k);
        vus[id] = 1;
        cartes.push({ id: id, c: c, sec: sec ? sec.id : '', q: q.innerHTML, a: a.innerHTML });
      });
    });
  }
  function nomCours(c) {
    var h = D.querySelector('.hm-card[data-k="' + c + '"] h2');
    return h ? h.textContent : c;
  }
  function eligible(carte, lus, regl) {
    if (regl.tout && regl.tout[carte.c]) return true;
    return !!(lus[carte.c] && carte.sec && lus[carte.c][carte.sec]);
  }

  /* ---------- répétition espacée ---------- */
  /* r : 0 à revoir, 1 difficile, 2 bien, 3 facile. Calcul proche de SM-2, avec des intervalles de départ courts. */
  function suite(st, r) {
    var n = st ? st.n : 0, ef = st ? st.ef : 2.5, i = st ? st.i : 0;
    if (r === 0) return { n: 0, ef: Math.max(1.3, ef - 0.2), i: 1 };
    n += 1;
    if (r === 1) { i = n === 1 ? 1 : Math.max(i + 1, Math.round(i * 1.2)); ef = Math.max(1.3, ef - 0.15); }
    else if (r === 2) { i = n === 1 ? 1 : n === 2 ? 4 : Math.round(i * ef); }
    else { i = n === 1 ? 3 : n === 2 ? 7 : Math.round(i * ef * 1.3); ef += 0.1; }
    return { n: n, ef: ef, i: Math.max(1, i) };
  }
  function libelleIntervalle(i) {
    if (i <= 1) return 'demain';
    if (i < 60) return i + ' j';
    return Math.round(i / 30) + ' mois';
  }

  function etat() {
    if (!cartes) listerCartes();
    var lus = lire(K_LUS, {}), regl = lire(K_REGL, {}), store = lire(K_CARTES, {}), t = aujourdhui();
    var rang = {};
    ordreCours.forEach(function (c, i) { rang[c] = i; });
    var dues = [], nouvelles = [], actives = 0;
    cartes.forEach(function (c) {
      var st = store[c.id], ok = eligible(c, lus, regl);
      if (st) { actives++; if (st.d <= t) dues.push(c); }
      else if (ok) { actives++; nouvelles.push(c); }
    });
    dues.sort(function (a, b) { return store[a.id].d < store[b.id].d ? -1 : store[a.id].d > store[b.id].d ? 1 : rang[a.c] - rang[b.c]; });
    var plafond = (regl.nouvelles || NOUVELLES_PAR_JOUR) - (regl.intro && regl.intro.d === t ? regl.intro.n : 0);
    var aInserer = nouvelles.slice(0, Math.max(0, plafond));
    var prochaine = null;
    cartes.forEach(function (c) { var st = store[c.id]; if (st && st.d > t && (!prochaine || st.d < prochaine)) prochaine = st.d; });
    return { lus: lus, regl: regl, store: store, dues: dues, nouvelles: aInserer, reste: nouvelles.length - aInserer.length, actives: actives, prochaine: prochaine };
  }

  /* ---------- séance de révision ---------- */
  var S = null; /* { file, pos, total, revu, rep, ... } */

  function enregistrer(carte, r, relance) {
    var store = lire(K_CARTES, {}), regl = lire(K_REGL, {}), t = aujourdhui();
    if (!relance) {
      var neuve = !store[carte.id];
      var nv = suite(store[carte.id], r);
      store[carte.id] = { n: nv.n, ef: nv.ef, i: nv.i, d: plusJours(t, nv.i), l: t };
      ecrire(K_CARTES, store);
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
        (S.rep ? ', dont ' + S.rep + ' à revoir demain' : '') + '.</p>' +
        '<p class="db-mut">' + (e.prochaine ? 'Prochaine révision : ' + quand(e.prochaine) + '.' : 'Aucune autre révision prévue.') + '</p>' +
        '<button type="button" class="btn" id="db-ferme">Retour au tableau de bord</button></div>';
      $('db-ferme').addEventListener('click', function () { S = null; rendre(); });
      return;
    }
    var c = S.file[S.pos], st = lire(K_CARTES, {})[c.id];
    var pct = Math.round(S.pos / S.file.length * 100);
    var h = '<div class="db-top"><span class="db-mut">' + esc(nomCours(c.c)) + ' · carte ' + (S.pos + 1) + ' sur ' + S.file.length + '</span>' +
      '<button type="button" class="db-quit" id="db-quit">Quitter</button></div>' +
      '<div class="db-bar"><i style="width:' + pct + '%"></i></div>' +
      '<div class="db-q">' + c.q + '</div>';
    if (!S.montre) {
      h += '<button type="button" class="btn db-show" id="db-show">Montrer la réponse</button>';
    } else {
      h += '<div class="db-a">' + c.a + '</div><div class="db-rate" role="group" aria-label="Comment était-ce ?">';
      var noms = ['À revoir', 'Difficile', 'Bien', 'Facile'];
      for (var r = 0; r < 4; r++) {
        h += '<button type="button" class="db-r db-r' + r + '" data-r="' + r + '"><b>' + noms[r] + '</b><small>' + (S.relance ? '' : libelleIntervalle(suite(st, r).i)) + '</small></button>';
      }
      h += '</div>';
    }
    box.innerHTML = h;
    $('db-quit').addEventListener('click', function () { S = null; rendre(); });
    var show = $('db-show');
    if (show) { show.addEventListener('click', function () { S.montre = true; afficherSeance(); focusRate(); }); show.focus(); }
    Array.prototype.forEach.call(box.querySelectorAll('.db-r'), function (b) {
      b.addEventListener('click', function () { noter(+b.getAttribute('data-r')); });
    });
  }
  function focusRate() { var b = D.querySelector('#db-seance .db-r2'); if (b) b.focus(); }
  function noter(r) {
    var c = S.file[S.pos];
    enregistrer(c, r, S.relance);
    S.revu = S.relance ? S.revu : S.revu + 1;
    if (r === 0) {
      if (!S.relance) S.rep++;
      S.file.push(c); S.relances[S.file.length - 1] = true;
    }
    S.pos++; S.montre = false; S.relance = !!S.relances[S.pos];
    afficherSeance();
    var s = $('db-show'); if (s) s.focus();
  }
  function demarrer() {
    var e = etat();
    var file = e.dues.concat(e.nouvelles);
    if (!file.length) return;
    S = { file: file.slice(), pos: 0, montre: false, revu: 0, rep: 0, relances: {}, relance: false };
    rendre();
    var b = $('db-seance'); if (b && b.scrollIntoView) b.scrollIntoView({ block: 'center' });
  }
  D.addEventListener('keydown', function (e) {
    if (!S || S.pos >= S.file.length) return;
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
      var mine = cartes.filter(function (x) { return x.c === c; });
      if (mine.length) {
        var maitrisees = mine.filter(function (x) { var st = e.store[x.id]; return st && st.i >= MAITRISEE; }).length;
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
      var locales = {};
      CLES.forEach(function (k) { try { var v = localStorage.getItem(k); if (v !== null) locales[k] = v; } catch (e) { /* ignore */ } });
      var fusion = fusionnerTout(locales, retenues, CLES);
      Object.keys(fusion).forEach(function (k) { try { localStorage.setItem(k, fusion[k]); } catch (e) { /* ignore */ } });
      message('Progression fusionnée. Rechargement…', false);
      setTimeout(function () { window.location.reload(); }, 600);
    };
    lect.readAsText(fichier);
  }

  /* ---------- affichage du tableau de bord ---------- */
  function rendre() {
    var pe = $('p-accueil');
    if (!pe || !pe.querySelector('.hm-grid')) return;
    if (!cartes) listerCartes();
    var e = etat(), t = aujourdhui();
    var bloc = $('db');
    if (!bloc) {
      bloc = D.createElement('section');
      bloc.id = 'db'; bloc.className = 'db'; bloc.setAttribute('aria-label', 'Tableau de bord');
      var ancre = pe.querySelector('#hm-res');
      pe.insertBefore(bloc, ancre || pe.querySelector('.hm-grid'));
    }
    var ouverts = Array.prototype.map.call(bloc.querySelectorAll('.db-det'), function (d) { return d.open; });
    var aFaire = e.dues.length + e.nouvelles.length;
    var h = '<div class="db-jour"><div><p class="eyebrow">Révisions du jour</p>';
    if (aFaire) {
      h += '<p class="db-n"><b>' + aFaire + '</b> carte' + (aFaire > 1 ? 's' : '') + '</p><p class="db-mut">' +
        e.dues.length + ' à revoir · ' + e.nouvelles.length + ' nouvelle' + (e.nouvelles.length > 1 ? 's' : '') +
        (e.reste > 0 ? ' · ' + e.reste + ' autres les jours suivants' : '') + '</p>';
    } else if (e.actives) {
      h += '<p class="db-n"><b>0</b> carte</p><p class="db-mut">Rien à réviser aujourd’hui.' +
        (e.prochaine ? ' Prochaine révision : ' + quand(e.prochaine) + '.' : '') + '</p>';
    } else {
      h += '<p class="db-n"><b>0</b> carte</p><p class="db-mut">Aucune carte active. Parcours les chapitres d’un cours jusqu’à ses questions de révision, ou coche un cours ci-dessous.</p>';
    }
    h += '</div><button type="button" class="btn" id="db-go"' + (aFaire ? '' : ' disabled') + '>' + (aFaire ? 'Commencer' : 'Terminé') + '</button></div>';
    h += '<div id="db-seance" class="db-seance" hidden></div>';

    /* cours qui ont des cartes : choix de les activer d'un coup */
    var parCours = {};
    cartes.forEach(function (c) { (parCours[c.c] = parCours[c.c] || []).push(c); });
    var lignes = '';
    ordreCours.forEach(function (c) {
      if (!parCours[c]) return;
      var tot = parCours[c].length, act = parCours[c].filter(function (x) { return e.store[x.id] || eligible(x, e.lus, e.regl); }).length;
      var mai = parCours[c].filter(function (x) { return e.store[x.id] && e.store[x.id].i >= MAITRISEE; }).length;
      lignes += '<label class="db-cours"><input type="checkbox" data-c="' + c + '"' + (e.regl.tout && e.regl.tout[c] ? ' checked' : '') + '> <span><b>' + esc(nomCours(c)) +
        '</b><small>' + tot + ' cartes · ' + act + ' actives · ' + mai + ' maîtrisées</small></span></label>';
    });
    h += '<details class="db-det"><summary>Choisir les cours à réviser</summary><p class="db-mut">Une carte devient active quand tu as parcouru son chapitre de révision. Cocher un cours active toutes ses cartes d’un coup. Au plus ' +
      (e.regl.nouvelles || NOUVELLES_PAR_JOUR) + ' nouvelles cartes par jour.</p>' + lignes + '</details>';

    h += htmlSynchro();
    h += '<details class="db-det"><summary>Sauvegarde de ma progression</summary>' +
      '<p class="db-mut">La progression est gardée dans ce navigateur. Le fichier de sauvegarde permet de la copier sur un autre appareil ou de la remettre après un effacement. À la restauration, les deux progressions sont fusionnées : rien n’est effacé, on garde pour chaque élément ce qui est le plus avancé.</p>' +
      '<div class="db-actions"><button type="button" class="btn ghost" id="db-exp">Enregistrer un fichier</button>' +
      '<label class="btn ghost db-imp">Fusionner un fichier<input type="file" id="db-imp" accept="application/json,.json" hidden></label></div>' +
      '<p id="db-msg" class="db-msg" role="status"></p></details>';
    bloc.innerHTML = h;
    brancherSynchro(bloc, CLES);
    Array.prototype.forEach.call(bloc.querySelectorAll('.db-det'), function (d, i) { if (ouverts[i]) d.open = true; });

    $('db-go').addEventListener('click', demarrer);
    Array.prototype.forEach.call(bloc.querySelectorAll('.db-cours input'), function (i) {
      i.addEventListener('change', function () {
        var r = lire(K_REGL, {}); r.tout = r.tout || {};
        if (i.checked) r.tout[i.getAttribute('data-c')] = true; else delete r.tout[i.getAttribute('data-c')];
        ecrire(K_REGL, r); rendre();
      });
    });
    $('db-exp').addEventListener('click', exporter);
    $('db-imp').addEventListener('change', function (ev) { if (ev.target.files && ev.target.files[0]) importer(ev.target.files[0]); ev.target.value = ''; });
    if (S) afficherSeance();
    enrichirCartesCours(e);
  }

  function apresAccueil() { S = null; rendre(); }
  D.addEventListener('cours:page', function (ev) {
    if (ev.detail === 'accueil') apresAccueil();
    else setTimeout(suivreLecture, 400);
  });
  window.addEventListener('scroll', surDefilement, { passive: true });
  /* nav.js construit l'accueil au chargement : on complète juste après */
  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', function () { rendre(); }); else rendre();
  demarrerSynchro(CLES, function () { rendre(); });
})();
