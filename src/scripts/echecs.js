/* Page Échecs : les cases de l'échiquier, vers le jeu à l'aveugle. */
(function () {
  'use strict';
  var host = document.getElementById('p-echecs');
  if (!host) return;
  var $ = function (id) { return document.getElementById(id); };
  var F = 'abcdefgh', KEY = 'ec-progress-v1', DOCPATH = 'echecs/progress';

  /* ---------- géométrie (f et r de 0 à 7) ---------- */
  function nm(s) { return F[s.f] + (s.r + 1); }
  function dark(s) { return (s.f + s.r) % 2 === 0; }
  function coul(s) { return dark(s) ? 'noire' : 'blanche'; }
  var QN = ['Dame blanche', 'Roi blanc', 'Dame noire', 'Roi noir'];
  var QR = ['a-d · 1-4', 'e-h · 1-4', 'a-d · 5-8', 'e-h · 5-8'];
  function quart(s) { return (s.r > 3 ? 2 : 0) + (s.f > 3 ? 1 : 0); }
  function sameDiag(a, b) { return Math.abs(a.f - b.f) === Math.abs(a.r - b.r); }
  function knight(a, b) { var x = Math.abs(a.f - b.f), y = Math.abs(a.r - b.r); return x * y === 2; }
  var ALL = [];
  for (var r = 0; r < 8; r++) for (var f = 0; f < 8; f++) ALL.push({ f: f, r: r });
  function rnd(a) { return a[Math.floor(Math.random() * a.length)]; }
  function calc(s) {
    return F[s.f] + ' = ' + (s.f + 1) + ', et ' + (s.f + 1) + ' + ' + (s.r + 1) + ' = ' + (s.f + s.r + 2) + ' (' + (dark(s) ? 'pair' : 'impair') + ')';
  }

  function board(id, side, coords, label) {
    var h = '<div class="ec-board" id="' + id + '" role="group" aria-label="' + label + '">';
    for (var y = 0; y < 8; y++) for (var x = 0; x < 8; x++) {
      var s = side === 'b' ? { f: 7 - x, r: y } : { f: x, r: 7 - y };
      h += '<button type="button" class="ec-sq ' + (dark(s) ? 'd' : 'l') + '" data-s="' + nm(s) + '" aria-label="' + (coords ? nm(s) : 'case ' + (x + 1) + ', ligne ' + (y + 1)) + '">' +
        (coords && x === 0 ? '<i class="rk">' + (s.r + 1) + '</i>' : '') + (coords && y === 7 ? '<i class="fl">' + F[s.f] + '</i>' : '') + '</button>';
    }
    return h + '</div>';
  }
  function parse(n) { return { f: F.indexOf(n[0]), r: +n[1] - 1 }; }

  /* ---------- progression par case : {c: bonnes, v: vues} ---------- */
  var prog = {}, ref = null, timer = null;
  try { prog = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { prog = {}; }
  function P(n) { return prog[n] || { c: 0, v: 0 }; }
  function saveLocal() { try { localStorage.setItem(KEY, JSON.stringify(prog)); } catch (e) { /* ignore */ } }
  function push() {
    if (!ref) return;
    clearTimeout(timer);
    timer = setTimeout(function () { ref.set(prog).then(function () {}, function () { sync('Synchronisation interrompue : suivi gardé sur cet appareil.'); }); }, 800);
  }
  function sync(t) { var e = $('ec-sync'); if (e) e.textContent = t; }
  function record(n, ok) { var p = P(n); prog[n] = { c: p.c + (ok ? 1 : 0), v: p.v + 1 }; saveLocal(); push(); heat(); }
  function pick(last) {
    var w = ALL.map(function (s) { var p = P(nm(s)); return nm(s) === last ? 0 : 1 + 3 * (p.v - p.c) / (p.v + 1) + (p.v ? 0 : 1); });
    var t = w.reduce(function (a, b) { return a + b; }, 0), x = Math.random() * t, i = 0;
    for (; i < w.length - 1; i++) { x -= w[i]; if (x <= 0) break; }
    return ALL[i];
  }

  /* ---------- contenu ---------- */
  function seg(id, labels, label) {
    return '<div class="seg ec-seg" id="' + id + '" role="group" aria-label="' + label + '">' + labels.map(function (l, i) {
      return '<button type="button" class="btn ghost" data-i="' + i + '" aria-pressed="' + (i === 0) + '">' + l + '</button>';
    }).join('') + '</div>';
  }

  $('ec-demo').addEventListener('click', function (e) {
    var b = e.target.closest('.ec-sq'); if (!b) return;
    var s = parse(b.getAttribute('data-s'));
    Array.prototype.forEach.call(this.children, function (x) { x.classList.toggle('sel', x === b); });
    $('ec-info').textContent = nm(s) + ' : ' + coul(s) + ', quart « ' + QN[quart(s)] + ' ». ' + calc(s) + '.';
  });

  function heat() {
    var el = $('ec-heat'); if (!el) return;
    var h = '';
    for (var y = 7; y >= 0; y--) for (var x = 0; x < 8; x++) {
      var n = F[x] + (y + 1), p = P(n), c = !p.v ? '' : (p.c / p.v >= 0.75 ? 'ok' : 'ko');
      h += '<span class="' + c + '" title="' + n + ' : ' + p.c + '/' + p.v + '">' + n + '</span>';
    }
    el.innerHTML = h;
  }

  /* ---------- exercices ---------- */
  var mode = 0, side = 'w', q = null, last = '', ok = 0, tot = 0, done = false, nextT = null, t0 = 0, times = 0, partL = null, partN = null;
  function choices(list) { return '<div class="ec-choices">' + list.map(function (c, i) { return '<button type="button" class="btn ghost" data-a="' + i + '">' + c + '</button>'; }).join('') + '</div>'; }
  function keys(list, k) { return '<div class="ec-keys">' + list.map(function (c) { return '<button type="button" class="btn ghost" data-k="' + k + '" data-v="' + c + '" aria-pressed="false">' + c + '</button>'; }).join('') + '</div>'; }
  function ask() {
    clearTimeout(nextT);
    var s = pick(last), a = nm(s); last = a; done = false; partL = partN = null; q = { s: s };
    var z = '', t = '';
    if (mode === 0) { t = 'De quelle couleur est <b>' + a + '</b> ?'; z = choices(['Noire', 'Blanche']); q.good = dark(s) ? 0 : 1; q.why = calc(s) + '.'; }
    if (mode === 1) { t = 'Dans quel quart est <b>' + a + '</b> ?'; z = choices([QN[2], QN[3], QN[0], QN[1]]); q.good = [2, 3, 0, 1][quart(s)]; q.why = a + ' : ' + QN[quart(s)] + ' (' + QR[quart(s)] + ').'; }
    if (mode === 2) { t = 'Touche <b>' + a + '</b>.'; z = board('ec-play', side, false, 'Échiquier sans coordonnées'); q.why = 'C’était la case en vert.'; }
    if (mode === 3) { t = 'Quel est le nom de la case marquée ?'; z = board('ec-play', side, false, 'Échiquier avec une case marquée') + keys(F.split(''), 'l') + keys(['1', '2', '3', '4', '5', '6', '7', '8'], 'n'); q.why = 'C’était ' + a + '.'; }
    if (mode === 4 || mode === 5) {
      var test = mode === 4 ? sameDiag : knight, want = Math.random() < 0.5;
      var pool = ALL.filter(function (o) { return nm(o) !== a && test(s, o) === want && (want || mode === 4 || (Math.abs(o.f - s.f) <= 2 && Math.abs(o.r - s.r) <= 2)); });
      var o = rnd(pool);
      t = mode === 4 ? '<b>' + a + '</b> et <b>' + nm(o) + '</b> : même diagonale ?' : 'Cavalier en <b>' + a + '</b> : peut-il aller en <b>' + nm(o) + '</b> en un saut ?';
      z = choices(['Oui', 'Non']); q.good = want ? 0 : 1;
      q.why = 'Écart : ' + Math.abs(o.f - s.f) + ' colonne(s), ' + Math.abs(o.r - s.r) + ' rangée(s).';
    }
    $('ec-ask').innerHTML = t; $('ec-zone').innerHTML = z; $('ec-fb').textContent = ''; $('ec-next').hidden = true;
    $('ec-sidew').hidden = !(mode === 2 || mode === 3);
    if (mode === 3) $('ec-play').querySelector('[data-s="' + a + '"]').classList.add('mark');
    t0 = Date.now();
  }
  function answer(good) {
    done = true; tot++; if (good) { ok++; times += Math.min(60000, Date.now() - t0); }
    record(nm(q.s), good);
    $('ec-fb').textContent = (good ? '✅ Juste. ' : '❌ Raté. ') + q.why;
    $('ec-score').textContent = 'Cette série : ' + ok + ' / ' + tot + (ok ? ' · ' + (times / ok / 1000).toFixed(1).replace('.', ',') + ' s par bonne réponse' : '');
    if (good) nextT = setTimeout(ask, 900); else $('ec-next').hidden = false;
  }
  $('ec-zone').addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b || done) return;
    if (b.hasAttribute('data-a')) {
      var i = +b.getAttribute('data-a'), all = b.parentNode.children;
      all[q.good].classList.add('ec-good'); if (i !== q.good) b.classList.add('ec-bad');
      answer(i === q.good);
    } else if (mode === 2 && b.classList.contains('ec-sq')) {
      var t = nm(q.s), hit = b.getAttribute('data-s') === t;
      $('ec-play').querySelector('[data-s="' + t + '"]').classList.add('good');
      if (!hit) b.classList.add('bad');
      answer(hit);
    } else if (b.hasAttribute('data-k')) {
      Array.prototype.forEach.call(b.parentNode.children, function (x) { x.setAttribute('aria-pressed', String(x === b)); });
      if (b.getAttribute('data-k') === 'l') partL = b.getAttribute('data-v'); else partN = b.getAttribute('data-v');
      if (partL && partN) answer(partL + partN === nm(q.s));
    }
  });
  function onSeg(id, fn) {
    $(id).addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      Array.prototype.forEach.call(this.children, function (x) { x.setAttribute('aria-pressed', String(x === b)); });
      fn(+b.getAttribute('data-i'));
    });
  }
  onSeg('ec-mode', function (i) { mode = i; ok = tot = times = 0; $('ec-score').textContent = ''; ask(); });
  onSeg('ec-side', function (i) { side = i ? 'b' : 'w'; ask(); });
  $('ec-next').addEventListener('click', ask);
  /* le chrono repart quand on ouvre la page */
  document.addEventListener('cours:page', function (e) { if (e.detail === 'echecs') t0 = Date.now(); });
  heat(); ask();

  /* ---------- synchronisation entre appareils ---------- */
  if (window.claude && claude.use) {
    claude.use('db').then(function (d) {
      if (!d) return;
      var doc = d.doc(DOCPATH), first = true;
      doc.onSnapshot(function (snap) {
        var data = snap.exists ? snap.data() || {} : {};
        Object.keys(data).forEach(function (n) { if (data[n] && data[n].v > P(n).v) prog[n] = { c: data[n].c, v: data[n].v }; });
        saveLocal(); heat();
        if (!snap.metadata.fromCache) { ref = doc; sync('Suivi synchronisé entre tes appareils.'); if (first) { first = false; if (Object.keys(prog).length) push(); } }
      }, function () { sync('Synchronisation impossible : suivi gardé sur cet appareil.'); });
    }, function () {});
  }
})();
