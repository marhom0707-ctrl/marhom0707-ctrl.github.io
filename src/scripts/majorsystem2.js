/* Page Major System, partie 2 : centaines (personnages) et milliers (lieux).
   Tables, exercices pour identifier un chiffre à partir d'un personnage ou d'un lieu (et l'inverse), suivi local. */
import { CENT, MILL, EVENEMENT } from '../major.mjs';
import { serie } from '../serie.mjs';
import { melanger } from '../memoire.mjs';

(function () {
  'use strict';
  var host = document.getElementById('p-majorsystem');
  if (!host) return;

  var SND = ['s · z', 't · d', 'n', 'm', 'r', 'l', 'ch · j', 'k · g', 'f · v', 'p · b'];
  var TARGET = 5;                       /* bonnes réponses visées par élément */
  var KEY = 'ms-ck-progress-v1';        /* {c0…c9, k0…k9} = {c: points, v: vues} */
  var KIND = { c: { one: 'centaine', many: 'Centaines', what: 'personnage' }, k: { one: 'millier', many: 'Milliers', what: 'lieu' } };

  function $(id) { return document.getElementById(id); }
  function fmt(x) { return String(Math.round(x * 2) / 2).replace('.', ','); }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function name(t, d) { return t === 'c' ? CENT[d] : MILL[d].w; }
  function emo(t, d) { return t === 'k' ? '<span class="ck-emo" aria-hidden="true">' + MILL[d].e + '</span>' : ''; }
  function html(t, d) { return emo(t, d) + name(t, d); }
  function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }

  /* ---------- progression locale ---------- */
  var prog = {};
  try { prog = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { prog = {}; }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(prog)); } catch (e) { /* ignore */ } }
  function P(k) { return prog[k] || { c: 0, v: 0 }; }
  function wrongs(k) { var p = P(k); return Math.max(0, p.v - p.c); }
  function done(k) { return P(k).c >= TARGET; }
  function weight(k) { var p = P(k); return Math.max(0.15, TARGET - p.c) + (wrongs(k) > p.c ? 2 : 0); }

  /* ---------- état ---------- */
  var range = 'both', mode = 'recall', cur = null, last = '', answered = false, resetArmed = false, sOk = 0, sMid = 0, sKo = 0;
  function keys() {
    var out = [], d;
    if (range !== 'k') for (d = 0; d < 10; d++) out.push('c' + d);
    if (range !== 'c') for (d = 0; d < 10; d++) out.push('k' + d);
    return out;
  }
  function pick() {
    var p = keys().filter(function (k) { return k !== last; }), tot = 0, i;
    if (!p.length) return null;
    for (i = 0; i < p.length; i++) tot += weight(p[i]);
    var r = Math.random() * tot;
    for (i = 0; i < p.length; i++) { r -= weight(p[i]); if (r <= 0) break; }
    return p[Math.min(i, p.length - 1)];
  }

  /* ---------- squelette ---------- */

  /* ---------- table : cacher / révéler ---------- */
  $('ck-cover').addEventListener('change', function () {
    var tb = $('ck-table'), cs = tb.querySelectorAll('.ck-cell'), i;
    tb.classList.toggle('ck-hide', this.checked);
    for (i = 0; i < cs.length; i++) cs[i].classList.remove('on');
  });
  $('ck-table').addEventListener('click', function (e) {
    var c = e.target.closest('.ck-cell'); if (c) c.classList.add('on');
  });

  /* ---------- puces ---------- */
  (function () {
    var items = [['both', 'Les deux'], ['c', 'Centaines'], ['k', 'Milliers']], x = '';
    items.forEach(function (it) { x += '<button class="ms-chip" type="button" data-r="' + it[0] + '">' + it[1] + '</button>'; });
    $('ck-rchips').innerHTML = x;
    $('ck-rchips').addEventListener('click', function (e) {
      var b = e.target.closest('button[data-r]'); if (!b) return;
      range = b.getAttribute('data-r'); syncChips(); next();
    });
  })();
  function syncChips() {
    var bs = $('ck-rchips').querySelectorAll('button'), i;
    for (i = 0; i < bs.length; i++) bs[i].setAttribute('aria-pressed', bs[i].getAttribute('data-r') === range ? 'true' : 'false');
    bs = $('ck-modes').querySelectorAll('button');
    for (i = 0; i < bs.length; i++) bs[i].setAttribute('aria-pressed', bs[i].getAttribute('data-m') === mode ? 'true' : 'false');
  }
  $('ck-modes').addEventListener('click', function (e) {
    var b = e.target.closest('button[data-m]'); if (!b) return;
    mode = b.getAttribute('data-m'); syncChips(); next();
  });

  /* ---------- suivi ---------- */
  function level(k) {
    var p = P(k);
    if (p.c >= TARGET) return 3;
    if (p.c >= 3) return 2;
    if (p.c > 0) return 1;
    return p.v > 0 ? 0 : -1;
  }
  function drawSuivi() {
    var t, d, finished = 0, got = 0, never = 0, hc = '', hk = '';
    ['c', 'k'].forEach(function (tt) {
      for (d = 0; d < 10; d++) {
        var k = tt + d, p = P(k), lv = level(k);
        if (p.c >= TARGET) finished++;
        got += Math.min(p.c, TARGET); if (p.v === 0) never++;
        var cell = '<button type="button" class="ms-cell k' + (lv < 0 ? 'n' : lv) + '" data-k="' + k + '" aria-label="' + KIND[tt].one + ' ' + d + ', ' + name(tt, d) + ', ' + fmt(p.c) + ' point(s) sur ' + p.v + ' vue(s)"><b>' + d + '</b><small>' + fmt(p.c) + '</small></button>';
        if (tt === 'c') hc += cell; else hk += cell;
      }
    });
    $('ck-heat-c').innerHTML = hc; $('ck-heat-k').innerHTML = hk;
    $('ck-kpis').innerHTML =
      '<div><small>Terminés</small><b>' + finished + ' / 20</b></div>' +
      '<div><small>Avancement</small><b>' + Math.round(got / (20 * TARGET) * 100) + ' %</b></div>' +
      '<div><small>Pas encore vus</small><b>' + never + '</b></div>';
  }
  function detail(e) {
    var c = e.target.closest('.ms-cell'); if (!c) return;
    var k = c.getAttribute('data-k'), t = k.charAt(0), d = Number(k.slice(1)), p = P(k);
    $('ck-detail').textContent = cap(KIND[t].one) + ' ' + d + ' · ' + name(t, d) + ' : ' + fmt(p.c) + ' point' + (p.c > 1 ? 's' : '') + ' sur ' + p.v + ' vue' + (p.v > 1 ? 's' : '') +
      (p.c >= TARGET ? ' (terminé)' : ', encore ' + fmt(TARGET - p.c) + ' à gagner');
  }
  $('ck-heat-c').addEventListener('click', detail);
  $('ck-heat-k').addEventListener('click', detail);

  function renderStats() {
    var ks = keys(), m = 0, i;
    for (i = 0; i < ks.length; i++) if (done(ks[i])) m++;
    $('ck-mbar').style.width = Math.round(m / ks.length * 100) + '%';
    $('ck-mlab').textContent = m + ' / ' + ks.length + ' terminés (' + TARGET + ' points)';
    $('ck-ses').textContent = 'Séance : ' + sOk + ' bien · ' + sMid + ' hésités · ' + sKo + ' à revoir';
  }
  function record(k, pts) {
    var p = prog[k] || { c: 0, v: 0 }; p.v++; p.c += pts; prog[k] = p; save();
    if (pts === 1) sOk++; else if (pts > 0) sMid++; else sKo++;
    drawSuivi(); renderStats();
  }

  /* note donnée dans les révisions de l'accueil */
  document.addEventListener(EVENEMENT, function (e) {
    var k = e.detail.cle;
    if (!/^[ck]\d$/.test(k)) return;
    var p = prog[k] || { c: 0, v: 0 }; p.v++; p.c += e.detail.points; prog[k] = p;
    save(); drawSuivi(); renderStats();
  });

  /* ---------- exercices ---------- */
  function stage() { return $('ck-stage'); }
  function next() {
    cur = pick(); if (cur) last = cur; answered = false;
    renderQ();
  }
  function parts(k) { return { t: k.charAt(0), d: Number(k.slice(1)) }; }

  function renderQ() {
    var s = stage(), x = '';
    if (!cur) { s.innerHTML = '<p class="muted">Rien à réviser dans cette sélection.</p>'; renderStats(); return; }
    var q = parts(cur), t = q.t, d = q.d;
    if (mode === 'recall') {
      x += '<div class="muted" style="font-size:13px">' + cap(KIND[t].one) + ' : quel ' + KIND[t].what + ' ?</div><div class="ms-q">' + d + '</div>';
      x += '<p class="ms-hint">Visualise-le avant de révéler.</p>';
      x += '<div class="ms-row"><button class="btn" type="button" id="ck-rev">Révéler</button></div>';
    } else if (mode === 'choose') {
      x += '<div class="muted" style="font-size:13px">' + cap(KIND[t].one) + ' : quel ' + KIND[t].what + ' ?</div><div class="ms-q">' + d + '</div>';
      var others = shuffle([0, 1, 2, 3, 4, 5, 6, 7, 8, 9].filter(function (z) { return z !== d; })).slice(0, 3);
      var opts = shuffle([d].concat(others));
      x += '<div class="ck-opts">';
      opts.forEach(function (o) { x += '<button type="button" class="ck-opt" data-o="' + o + '">' + html(t, o) + '</button>'; });
      x += '</div><div class="ms-fb" id="ck-fb"></div>';
    } else {
      x += '<div class="muted" style="font-size:13px">Quel est le chiffre ?</div><div class="ck-big">' + html(t, d) + '</div>';
      x += '<div class="ck-digits">';
      for (var z = 0; z < 10; z++) x += '<button type="button" class="ck-dig" data-g="' + z + '" aria-label="' + z + '">' + z + '</button>';
      x += '</div><div class="ms-fb" id="ck-fb"></div>';
    }
    s.innerHTML = x;
    renderStats();
  }

  function afterAnswer(ok) {
    answered = true;
    var q = parts(cur), fb = $('ck-fb');
    if (fb) {
      fb.className = 'ms-fb ' + (ok ? 'ok' : 'ko');
      fb.textContent = (ok ? 'Bien' : 'À revoir') + ' : ' + q.d + ' = ' + name(q.t, q.d) + ' (' + KIND[q.t].one + ', son ' + SND[q.d] + ')';
    }
    var row = document.createElement('div'); row.className = 'ms-row';
    row.innerHTML = '<button class="btn" type="button" id="ck-next">Suivant</button>';
    stage().appendChild(row);
    try { $('ck-next').focus({ preventScroll: true }); } catch (e) { /* ignore */ }
  }

  stage().addEventListener('click', function (e) {
    var tg = e.target, q = cur ? parts(cur) : null, i;
    if (tg.closest('#ck-rev')) {
      var x = '<div class="ms-q" style="font-size:44px">' + q.d + '</div>';
      x += '<div class="ms-reveal"><b class="ck-big">' + html(q.t, q.d) + '</b><span class="muted">' + cap(KIND[q.t].one) + ' · son ' + SND[q.d] + '</span></div>';
      x += '<p class="ms-hint">Tu l’avais en tête ? Oubli = 0, hésitation = ½ point, tout de suite = 1 point.</p>';
      x += '<div class="ms-row ms-row3"><button class="btn ghost ms-ko" type="button" id="ck-no">Oublié</button><button class="btn ghost ms-mid" type="button" id="ck-mid">J’ai hésité</button><button class="btn ghost ms-ok" type="button" id="ck-yes">Je savais</button></div>';
      stage().innerHTML = x; return;
    }
    if (tg.closest('#ck-yes')) { record(cur, 1); next(); return; }
    if (tg.closest('#ck-mid')) { record(cur, 0.5); next(); return; }
    if (tg.closest('#ck-no')) { record(cur, 0); next(); return; }
    var o = tg.closest('.ck-opt');
    if (o && !answered) {
      var ch = Number(o.getAttribute('data-o')), ok = ch === q.d, os = stage().querySelectorAll('.ck-opt');
      for (i = 0; i < os.length; i++) {
        var v = Number(os[i].getAttribute('data-o'));
        if (v === q.d) os[i].classList.add('good'); else if (v === ch) os[i].classList.add('bad');
      }
      record(cur, ok ? 1 : 0); afterAnswer(ok); return;
    }
    var g = tg.closest('.ck-dig');
    if (g && !answered) {
      var gn = Number(g.getAttribute('data-g')), gok = gn === q.d, gs = stage().querySelectorAll('.ck-dig');
      for (i = 0; i < gs.length; i++) {
        var w = Number(gs[i].getAttribute('data-g'));
        if (w === q.d) gs[i].classList.add('good'); else if (w === gn) gs[i].classList.add('bad');
      }
      record(cur, gok ? 1 : 0); afterAnswer(gok); return;
    }
    if (tg.closest('#ck-next')) { next(); return; }
  });

  $('ck-reset').addEventListener('click', function () {
    var b = this;
    if (!resetArmed) {
      resetArmed = true; b.textContent = 'Confirmer : tout effacer';
      setTimeout(function () { resetArmed = false; b.textContent = 'Remettre à zéro'; }, 5000);
      return;
    }
    resetArmed = false; b.textContent = 'Remettre à zéro';
    prog = {}; save(); sOk = 0; sMid = 0; sKo = 0;
    drawSuivi(); next();
  });

  syncChips(); drawSuivi(); next();

  /* ---------- série rapide : ne compte pas dans le suivi ---------- */
  var ORDRE = melanger([0, 1, 2, 3, 4, 5, 6, 7, 8, 9].reduce(function (l, d) { return l.concat('c' + d, 'k' + d); }, []));
  serie($('ms-ck-exo'), { cle: 'major-ck', titre: 'Centaines et milliers, de mémoire', vise: 3000, elements: function () { return ORDRE; },
    nom: function (e) { return KIND[e[0]].one + ' ' + e[1] + ' = ' + name(e[0], +e[1]); },
    question: function (e) { return { html: '<p class="sr-m">' + cap(KIND[e[0]].one) + '</p><p class="sr-g">' + e[1] + '</p>', reponse: html(e[0], +e[1]) }; } });
})();
