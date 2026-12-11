/* Page Major System : la table de rappel (0 à 99), des exercices pour la réviser et le suivi des révisions (oral compris). */
(function () {
  'use strict';
  var host = document.getElementById('p-majorsystem');
  if (!host) return;

  var WORDS = ['seau','daim','nain','mont','riz','lion','chat','quille','phô','boa',
    'tasse','tête','tonneau','diamant','Thor','télé','donjon','tank','dauphin','dab',
    'nazi','natto','nián','nem','noir','nouille','nuage','nougat','navet','nappe',
    'maison','mouton','moine','momie','Mario','moulin','mouche','maki','mauve','map',
    'rose','râteau','rune','romain','rire','rallye','ruche','requin','ravin','robot',
    'lasso','lutin','lune','lama','lard','lilas','luge','lac','lave','lapin',
    'shisa','château','chinois','chameau','charriot','chalet','chichi','jonque','Shiva','chapeau',
    'caisse','couteau','canon','camion','cœur','koala','cage','coca','café','guêpe',
    'fusée','photo','veine','fumée','forêt','filet','vache','phoque','fève','vape',
    'poisson','bateau','panneau','pomme','poire','poulet','pêche','bague','pavé','bambou'];
  /* pas d'image dans le PDF pour 83 et 90 ; le drapeau du 20 n'est pas repris sur la page */
  var NOIMG = { 20: 1, 83: 1, 90: 1 };
  var FRAG0 = [71, 99, 66, 88, 97];
  var TARGET = 7;               /* bonnes réponses visées par nombre */
  var KEY = 'ms-progress-v2';
  var DOCPATH = 'ms/progress';  /* document partagé : n0…n99 = {c: bonnes, v: vues} */

  function pad(n) { return n < 10 ? '0' + n : String(n); }
  function src(n) { return 'img/' + pad(n) + '.jpg'; }
  function ph(n, cls) {
    return NOIMG[n]
      ? '<div class="ph none ' + (cls || '') + '">pas d’image</div>'
      : '<div class="ph ' + (cls || '') + '"><img src="' + src(n) + '" alt="' + WORDS[n] + '" loading="lazy"></div>';
  }
  function $(id) { return document.getElementById(id); }
  function fmt(x) { return String(Math.round(x * 2) / 2).replace('.', ','); }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }

  /* ---------- progression : {c: bonnes, v: vues} par nombre ---------- */
  var prog = {}, db = null, ref = null, docExists = false, dirty = {}, writing = false, syncState = 'local';
  try { prog = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { prog = {}; }
  function saveLocal() { try { localStorage.setItem(KEY, JSON.stringify(prog)); } catch (e) { /* ignore */ } }
  function P(n) { return prog[n] || { c: 0, v: 0 }; }
  function wrong(n) { var p = P(n); return Math.max(0, p.v - p.c); }
  function isFrag(n) { var p = P(n); return wrong(n) > p.c || (FRAG0.indexOf(n) >= 0 && p.c < 2); }
  function done(n) { return P(n).c >= TARGET; }
  function weight(n) { var p = P(n); return Math.max(0.15, TARGET - p.c) + (wrong(n) > p.c ? 2 : 0); }

  /* ---------- synchronisation (document partagé) ---------- */
  function setSync(s, msg) {
    syncState = s;
    var el = $('ms-sync'); if (!el) return;
    el.textContent = msg;
    el.className = 'ms-sync ' + s;
  }
  function flush() {
    if (!ref || writing) return;
    var keys = Object.keys(dirty); if (!keys.length) return;
    var body = {}, snapKeys = keys.slice();
    snapKeys.forEach(function (n) { body['n' + n] = { c: P(Number(n)).c, v: P(Number(n)).v }; delete dirty[n]; });
    body.source = 'page';
    writing = true;
    var p = docExists ? ref.update(body) : ref.set(allBody());
    p.then(function () { docExists = true; }, function () {
      snapKeys.forEach(function (n) { dirty[n] = 1; });
      setSync('local', 'Synchronisation interrompue : tes réponses restent sur cet appareil');
    }).then(function () { writing = false; if (Object.keys(dirty).length) flush(); });
  }
  function allBody() {
    var b = {}, n; for (n = 0; n < 100; n++) if (prog[n]) b['n' + n] = { c: prog[n].c, v: prog[n].v };
    b.source = 'page'; return b;
  }
  function fromDoc(data) {
    var out = {}, k, m;
    for (k in data) { m = /^n(\d+)$/.exec(k); if (m && data[k] && typeof data[k] === 'object') out[Number(m[1])] = { c: Number(data[k].c) || 0, v: Number(data[k].v) || 0 }; }
    return out;
  }
  function startSync() {
    if (!window.claude || !claude.use) return;
    var timer = setTimeout(function () { if (syncState === 'wait') setSync('local', 'Synchronisation impossible pour l’instant : cet appareil garde ses réponses'); }, 10000);
    setSync('wait', 'Synchronisation en cours…');
    claude.use('db').then(function (d) {
      if (!d) { clearTimeout(timer); setSync('local', 'Suivi enregistré seulement sur cet appareil'); return; }
      db = d; ref = db.doc(DOCPATH);
      ref.onSnapshot(function (snap) {
        docExists = snap.exists;
        if (!snap.metadata.fromCache) clearTimeout(timer);
        if (writing || Object.keys(dirty).length) return;
        if (snap.exists) { prog = fromDoc(snap.data() || {}); saveLocal(); }
        else if (Object.keys(prog).length) { dirty = {}; Object.keys(prog).forEach(function (n) { dirty[n] = 1; }); flush(); }
        if (!snap.metadata.fromCache) setSync('ok', 'Synchronisé : les révisions à l’oral et sur la page sont au même endroit');
        refreshAll();
      }, function () { clearTimeout(timer); setSync('local', 'Synchronisation impossible : cet appareil garde ses réponses'); });
    }, function () { clearTimeout(timer); setSync('local', 'Suivi enregistré seulement sur cet appareil'); });
  }

  /* ---------- état ---------- */
  var range = 'all', mode = 'recall', cur = null, last = -1, sOk = 0, sMid = 0, sKo = 0, answered = false, resetArmed = false;

  function inRange(n) { return range === 'all' || (range === 'frag' ? isFrag(n) : Math.floor(n / 10) === range); }
  function pool() {
    var out = [], n;
    for (n = 0; n < 100; n++) if (inRange(n)) out.push(n);
    if (mode === 'choose') out = out.filter(function (n) { return !NOIMG[n]; });
    return out;
  }
  function pick() {
    var p = pool();
    if (!p.length) return null;
    var c = p.filter(function (n) { return n !== last; });
    if (!c.length) c = p;
    var tot = 0, i; for (i = 0; i < c.length; i++) tot += weight(c[i]);
    var r = Math.random() * tot;
    for (i = 0; i < c.length; i++) { r -= weight(c[i]); if (r <= 0) break; }
    return c[Math.min(i, c.length - 1)];
  }

  /* ---------- squelette ---------- */

  /* ---------- puces de filtre ---------- */
  function chipSet(el, onPick) {
    var items = [['all', 'Tout'], ['frag', 'Fragiles']], k, html = '';
    for (k = 0; k < 10; k++) items.push([k, (k * 10) + '–' + (k * 10 + 9)]);
    items.forEach(function (it) { html += '<button class="ms-chip" type="button" data-r="' + it[0] + '">' + it[1] + '</button>'; });
    el.innerHTML = html;
    el.addEventListener('click', function (e) {
      var b = e.target.closest('button[data-r]'); if (!b) return;
      var v = b.getAttribute('data-r'); range = (v === 'all' || v === 'frag') ? v : Number(v);
      onPick();
    });
  }
  function syncChips() {
    ['ms-tchips', 'ms-rchips'].forEach(function (id) {
      var bs = $(id).querySelectorAll('button');
      for (var i = 0; i < bs.length; i++) bs[i].setAttribute('aria-pressed', String(range) === bs[i].getAttribute('data-r') ? 'true' : 'false');
    });
  }

  /* ---------- la table ---------- */
  function drawGrid() {
    var g = '', n;
    for (n = 0; n < 100; n++) {
      if (!inRange(n)) continue;
      g += '<button type="button" class="ms-card' + (isFrag(n) ? ' frag' : '') + '" data-n="' + n + '">' + ph(n) +
        '<span class="cap2"><span class="num">' + n + '</span><span class="wd">' + WORDS[n] + '</span><span class="bd' + (done(n) ? ' ok' : '') + '">' + fmt(Math.min(P(n).c, 99)) + '/' + TARGET + '</span></span></button>';
    }
    $('ms-grid').innerHTML = g || '<p class="muted">Aucun nombre fragile pour l’instant.</p>';
    if ($('ms-cover').checked) {
      var cs = $('ms-grid').querySelectorAll('.ms-card');
      for (var i = 0; i < cs.length; i++) cs[i].classList.add('hid');
    }
  }
  $('ms-cover').addEventListener('change', function () {
    $('ms-cwrap').classList.toggle('ms-cover', this.checked); drawGrid();
  });
  $('ms-grid').addEventListener('click', function (e) {
    var c = e.target.closest('.ms-card'); if (c) c.classList.remove('hid');
  });

  /* ---------- suivi ---------- */
  function level(n) {
    var p = P(n);
    if (p.c >= TARGET) return 3;
    if (p.c >= 4) return 2;
    if (p.c > 0) return 1;
    return p.v > 0 ? 0 : -1;
  }
  function drawSuivi() {
    var n, finished = 0, got = 0, seen = 0, never = 0, cells = '';
    for (n = 0; n < 100; n++) {
      var p = P(n);
      if (p.c >= TARGET) finished++;
      got += Math.min(p.c, TARGET); seen += p.v; if (p.v === 0) never++;
      var lv = level(n);
      cells += '<button type="button" class="ms-cell k' + (lv < 0 ? 'n' : lv) + '" data-n="' + n + '" aria-label="' + n + ', ' + WORDS[n] + ', ' + fmt(p.c) + ' bonnes sur ' + p.v + ' vues"><b>' + n + '</b><small>' + fmt(p.c) + '</small></button>';
    }
    $('ms-heat').innerHTML = cells;
    var pct = Math.round(got / (100 * TARGET) * 100);
    $('ms-kpis').innerHTML =
      '<div><small>Terminés</small><b>' + finished + ' / 100</b></div>' +
      '<div><small>Avancement</small><b>' + pct + ' %</b></div>' +
      '<div><small>Pas encore vus</small><b>' + never + '</b></div>';
  }
  $('ms-heat').addEventListener('click', function (e) {
    var c = e.target.closest('.ms-cell'); if (!c) return;
    var n = Number(c.getAttribute('data-n')), p = P(n);
    $('ms-detail').textContent = n + ' · ' + WORDS[n] + ' : ' + fmt(p.c) + ' bonne' + (p.c > 1 ? 's' : '') + ' sur ' + p.v + ' vue' + (p.v > 1 ? 's' : '') +
      (p.c >= TARGET ? ' (terminé)' : ', encore ' + fmt(TARGET - p.c) + ' à réussir');
  });

  /* ---------- exercices ---------- */
  function stage() { return $('ms-stage'); }
  function renderStats() {
    var p = pool(), m = 0, i;
    for (i = 0; i < p.length; i++) if (done(p[i])) m++;
    $('ms-mbar').style.width = (p.length ? Math.round(m / p.length * 100) : 0) + '%';
    $('ms-mlab').textContent = m + ' / ' + p.length + ' terminés (' + TARGET + ' bonnes)';
    $('ms-ses').textContent = 'Séance : ' + sOk + ' bien · ' + sMid + ' hésités · ' + sKo + ' à revoir';
  }
  function refreshAll() { drawGrid(); drawSuivi(); renderStats(); }
  function record(n, pts) {
    var p = prog[n] || { c: 0, v: 0 }; p.v++; p.c += pts; prog[n] = p;
    saveLocal(); dirty[n] = 1; flush();
    if (pts === 1) sOk++; else if (pts > 0) sMid++; else sKo++;
    refreshAll();
  }
  function next() { cur = pick(); if (cur !== null) last = cur; answered = false; renderQ(); }

  function renderQ() {
    var s = stage(), n = cur;
    if (n === null) { s.innerHTML = '<p class="muted">Aucun nombre dans cette sélection. Choisis une autre plage.</p>'; renderStats(); return; }
    var hh = '';
    if (mode === 'recall') {
      hh += '<div class="muted" style="font-size:13px">Quelle image ?</div><div class="ms-q">' + n + '</div>';
      hh += '<p class="ms-hint">Visualise-la avant de révéler.</p>';
      hh += '<div class="ms-row"><button class="btn" type="button" id="ms-rev">Révéler</button></div>';
    } else if (mode === 'choose') {
      hh += '<div class="muted" style="font-size:13px">Quelle image correspond à</div><div class="ms-q">' + n + '</div>';
      var all = [], k;
      for (k = 0; k < 100; k++) if (!NOIMG[k] && k !== n) all.push(k);
      var same = shuffle(all.filter(function (x) { return Math.floor(x / 10) === Math.floor(n / 10) || x % 10 === n % 10; }));
      var rest = shuffle(all.filter(function (x) { return same.indexOf(x) < 0; }));
      var opts = shuffle([n].concat(same.concat(rest).slice(0, 3)));
      hh += '<div class="ms-opts">';
      opts.forEach(function (o) { hh += '<button type="button" class="ms-opt" data-o="' + o + '">' + ph(o) + '<span class="lb">&nbsp;</span></button>'; });
      hh += '</div><div class="ms-fb" id="ms-fb"></div>';
    } else {
      if (NOIMG[n]) hh += '<div class="muted" style="font-size:13px">Quel nombre pour</div><div class="ms-q w">' + WORDS[n] + '</div>';
      else hh += '<div class="muted" style="font-size:13px">Quel nombre pour cette image ?</div><div class="ms-qimg"><img src="' + src(n) + '" alt="image à reconnaître"></div>';
      hh += '<div class="ms-row"><input class="ms-in" id="ms-in" type="text" inputmode="numeric" pattern="[0-9]*" maxlength="2" autocomplete="off" aria-label="Nombre de 0 à 99"><button class="btn" type="button" id="ms-ok" style="flex:0 1 130px">Valider</button></div>';
      hh += '<div class="ms-fb" id="ms-fb"></div>';
    }
    s.innerHTML = hh;
    renderStats();
    var inp = $('ms-in'); if (inp) { try { inp.focus({ preventScroll: true }); } catch (e) { /* ignore */ } }
  }

  function afterAnswer(ok, extra) {
    answered = true;
    var fb = $('ms-fb');
    if (fb) { fb.className = 'ms-fb ' + (ok ? 'ok' : 'ko'); fb.textContent = (ok ? 'Bien' : 'À revoir') + ' : ' + cur + ' = ' + WORDS[cur] + (extra || ''); }
    var row = document.createElement('div'); row.className = 'ms-row';
    row.innerHTML = '<button class="btn" type="button" id="ms-next">Suivant</button>';
    stage().appendChild(row);
    try { $('ms-next').focus({ preventScroll: true }); } catch (e) { /* ignore */ }
  }

  stage().addEventListener('click', function (e) {
    var t = e.target;
    if (t.closest('#ms-rev')) {
      var n = cur;
      var hh = '<div class="ms-q" style="font-size:44px">' + n + '</div>';
      hh += '<div class="ms-reveal">' + ph(n) + '<b>' + WORDS[n] + '</b></div>';
      hh += '<p class="ms-hint">Tu l’avais en tête ? Oubli = 0, hésitation = ½ point, tout de suite = 1 point.</p>';
      hh += '<div class="ms-row ms-row3"><button class="btn ghost ms-ko" type="button" id="ms-no">Oublié</button><button class="btn ghost ms-mid" type="button" id="ms-mid">J’ai hésité</button><button class="btn ghost ms-ok" type="button" id="ms-yes">Je savais</button></div>';
      stage().innerHTML = hh; return;
    }
    if (t.closest('#ms-yes')) { record(cur, 1); next(); return; }
    if (t.closest('#ms-mid')) { record(cur, 0.5); next(); return; }
    if (t.closest('#ms-no')) { record(cur, 0); next(); return; }
    var o = t.closest('.ms-opt');
    if (o && !answered) {
      var pickN = Number(o.getAttribute('data-o')), ok = pickN === cur;
      var os = stage().querySelectorAll('.ms-opt');
      for (var i = 0; i < os.length; i++) {
        var v = Number(os[i].getAttribute('data-o'));
        os[i].querySelector('.lb').textContent = v + ' · ' + WORDS[v];
        if (v === cur) os[i].classList.add('good'); else if (v === pickN) os[i].classList.add('bad');
      }
      record(cur, ok ? 1 : 0); afterAnswer(ok); return;
    }
    if (t.closest('#ms-ok') && !answered) { checkTyped(); return; }
    if (t.closest('#ms-next')) { next(); return; }
  });
  stage().addEventListener('keydown', function (e) {
    if (e.key === 'Enter' && e.target && e.target.id === 'ms-in' && !answered) { e.preventDefault(); checkTyped(); }
  });
  function checkTyped() {
    var inp = $('ms-in'), v = (inp.value || '').replace(/\D/g, '');
    if (v === '') { inp.focus(); return; }
    var ok = Number(v) === cur;
    inp.disabled = true;
    /* sens image → nombre : entraînement libre, ne compte pas dans le suivi */
    afterAnswer(ok, (ok ? '' : ' (tu as écrit ' + Number(v) + ')') + ' · ne compte pas');
  }

  /* ---------- branchements ---------- */
  chipSet($('ms-tchips'), function () { syncChips(); drawGrid(); next(); });
  chipSet($('ms-rchips'), function () { syncChips(); drawGrid(); next(); });
  $('ms-modes').addEventListener('click', function (e) {
    var b = e.target.closest('button[data-m]'); if (!b) return;
    mode = b.getAttribute('data-m');
    var bs = $('ms-modes').querySelectorAll('button');
    for (var i = 0; i < bs.length; i++) bs[i].setAttribute('aria-pressed', bs[i] === b ? 'true' : 'false');
    next();
  });
  $('ms-reset').addEventListener('click', function () {
    var b = this;
    if (!resetArmed) {
      resetArmed = true; b.textContent = 'Confirmer : tout effacer, oral compris';
      setTimeout(function () { resetArmed = false; b.textContent = 'Remettre à zéro'; }, 5000);
      return;
    }
    resetArmed = false; b.textContent = 'Remettre à zéro';
    prog = {}; saveLocal(); sOk = 0; sMid = 0; sKo = 0;
    if (ref) { docExists = false; dirty = {}; writing = true; ref.set({ source: 'reset' }).then(function () { docExists = true; }, function () {}).then(function () { writing = false; }); }
    refreshAll(); next();
  });
  $('ms-modes').querySelector('[data-m="recall"]').setAttribute('aria-pressed', 'true');
  syncChips(); drawGrid(); drawSuivi(); next();
  startSync();
})();
