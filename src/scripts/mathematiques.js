/* Page Mathématiques : outils interactifs sur les nombres complexes. Le texte est dans src/cours/mathematiques.html. */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var nf = function (x, d) { return new Intl.NumberFormat('fr-FR', { maximumFractionDigits: d == null ? 2 : d }).format(x); };
  var A = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  function safe(name, fn) { try { fn(); } catch (e) { if (window.console) console.error('site.js [' + name + ']', e); } }
  function on(id, ev, fn) { var e = $(id); if (e) e.addEventListener(ev, fn); }
  function sgn(n) { return n < 0 ? '−' + Math.abs(n) : String(n); }
  function zs(a, b) {
    var bt = (Math.abs(b) === 1 ? '' : Math.abs(b)) + 'i';
    if (b === 0) return sgn(a);
    if (a === 0) return (b < 0 ? '−' : '') + bt;
    return sgn(a) + (b < 0 ? ' − ' : ' + ') + bt;
  }
  function nn(x) { return (x < 0 ? '−' : '') + nf(Math.abs(x), 2); }
  function zf(a, b) {
    var ra = Math.round(a * 100) / 100, rb = Math.round(b * 100) / 100;
    if (ra === 0) ra = 0;
    if (rb === 0) rb = 0;
    var bt = nf(Math.abs(rb), 2) + 'i';
    if (rb === 0) return nn(ra);
    if (ra === 0) return (rb < 0 ? '−' : '') + bt;
    return nn(ra) + (rb < 0 ? ' − ' : ' + ') + bt;
  }

  /* ------------------------------------------------------------------ */
  /* Calculatrice de complexes                                          */
  /* ------------------------------------------------------------------ */
  safe('calcul', function () {
    function upd() {
      var a = +$('k-a').value, b = +$('k-b').value, c = +$('k-c').value, d = +$('k-d').value;
      $('k-av').textContent = sgn(a); $('k-bv').textContent = sgn(b);
      $('k-cv').textContent = sgn(c); $('k-dv').textContent = sgn(d);
      var re = a * c - b * d, im = a * d + b * c;
      $('k-z1').textContent = zs(a, b); $('k-z2').textContent = zs(c, d);
      $('k-sum').textContent = zs(a + c, b + d); $('k-prod').textContent = zs(re, im);
      var s1 = a * a + b * b, s2 = c * c + d * d;
      var q = function (x) { return x < 0 ? '(' + sgn(x) + ')' : String(x); };
      $('k-expl').textContent = 'Produit : (' + q(a) + '×' + q(c) + ' − ' + q(b) + '×' + q(d) + ') + (' + q(a) + '×' + q(d) + ' + ' + q(b) + '×' + q(c) + ')i = ' + zs(re, im) + '. ' +
        'Contrôle des tailles : |z₁|² = ' + s1 + ', |z₂|² = ' + s2 + ', |z₁z₂|² = ' + (re * re + im * im) + ' = ' + s1 + ' × ' + s2 + '.';
    }
    ['k-a', 'k-b', 'k-c', 'k-d'].forEach(function (id) { on(id, 'input', upd); });
    upd();
  });

  /* ------------------------------------------------------------------ */
  /* Rotation : multiplier par e^(i phi)                                */
  /* ------------------------------------------------------------------ */
  safe('rotation', function () {
    var cx = 150, cy = 150, S = 26;
    function set(id, o) { var e = $(id); for (var k in o) e.setAttribute(k, o[k]); }
    function draw() {
      var r = +$('w-r').value, th = +$('w-t').value, ph = +$('w-f').value;
      $('w-rv').textContent = nf(r, 1); $('w-tv').textContent = th + '°'; $('w-fv').textContent = ph + '°';
      var t1 = th * Math.PI / 180, t2 = (th + ph) * Math.PI / 180, R = r * S;
      var x1 = cx + R * Math.cos(t1), y1 = cy - R * Math.sin(t1), x2 = cx + R * Math.cos(t2), y2 = cy - R * Math.sin(t2);
      set('w-circ', { r: R });
      set('w-v1', { x2: x1, y2: y1 }); set('w-v2', { x2: x2, y2: y2 });
      var L = R + 14;
      set('w-l1', { x: cx + L * Math.cos(t1) - 3, y: cy - L * Math.sin(t1) + 4 });
      set('w-l2', { x: cx + L * Math.cos(t2) - 3, y: cy - L * Math.sin(t2) + 4 });
      var arc = '';
      if (ph > 0 && ph < 360) {
        var ra = 36, ax = cx + ra * Math.cos(t1), ay = cy - ra * Math.sin(t1), bx = cx + ra * Math.cos(t2), by = cy - ra * Math.sin(t2);
        arc = 'M' + ax.toFixed(1) + ',' + ay.toFixed(1) + ' A' + ra + ',' + ra + ' 0 ' + (ph > 180 ? 1 : 0) + ' 0 ' + bx.toFixed(1) + ',' + by.toFixed(1);
      }
      $('w-arc').setAttribute('d', arc);
      var th2 = (th + ph) % 360;
      $('w-z1').textContent = zf(r * Math.cos(t1), r * Math.sin(t1)) + '  (angle ' + th + '°)';
      $('w-z2').textContent = zf(r * Math.cos(t2), r * Math.sin(t2)) + '  (angle ' + th2 + '°)';
      var msg;
      if (ph === 0 || ph === 360) msg = 'Multiplier par 1 (ou faire un tour complet) : rien ne bouge.';
      else if (ph === 90) msg = 'Multiplier par i : un quart de tour (90°) vers la gauche.';
      else if (ph === 180) msg = 'Multiplier par −1 : un demi-tour. z′ = −z.';
      else if (ph === 270) msg = 'Multiplier par −i : trois quarts de tour (270°), soit un quart de tour vers la droite.';
      else msg = 'Rotation de ' + ph + '°.';
      $('w-expl').textContent = msg + ' Angle : ' + th + '° + ' + ph + '° = ' + (th + ph) + '°' + (th + ph >= 360 ? ' (soit ' + th2 + '° après un tour)' : '') + '. Module : ' + nf(r, 1) + ' × 1 = ' + nf(r, 1) + ', inchangé.';
    }
    ['w-r', 'w-t', 'w-f'].forEach(function (id) { on(id, 'input', draw); });
    document.querySelectorAll('#m-polaire [data-f]').forEach(function (b) {
      b.addEventListener('click', function () { $('w-f').value = b.getAttribute('data-f'); draw(); });
    });
    draw();
  });

  /* ------------------------------------------------------------------ */
  /* Nombres complexes + interférence                                   */
  /* ------------------------------------------------------------------ */
  safe('complexes', function () {
    var cx = 150, cy = 150, S = 26, showOpp = false;
    function set(id, o) { var e = $(id); for (var k in o) e.setAttribute(k, o[k]); }
    function draw() {
      var a = +$('z-a').value, b = +$('z-b').value;
      $('z-av').textContent = sgn(a); $('z-bv').textContent = sgn(b);
      var px = cx + S * a, py = cy - S * b;
      set('z-vec', { x2: px, y2: py }); set('z-pt', { cx: px, cy: py });
      set('z-dx', { x1: px, y1: py, x2: px, y2: cy }); set('z-dy', { x1: px, y1: py, x2: cx, y2: py });
      var s = a * a + b * b, r = Math.sqrt(s), deg = Math.atan2(b, a) * 180 / Math.PI; if (deg < 0) deg += 360;
      deg = Math.round(deg);
      var arc = '';
      if (s > 0 && deg > 0) {
        var rad = 24, t = deg * Math.PI / 180, ex = cx + rad * Math.cos(t), ey = cy - rad * Math.sin(t);
        arc = 'M' + (cx + rad) + ',' + cy + ' A' + rad + ',' + rad + ' 0 ' + (deg > 180 ? 1 : 0) + ' 0 ' + ex.toFixed(1) + ',' + ey.toFixed(1);
      }
      $('z-arc').setAttribute('d', arc);
      $('z-t1').textContent = 'z = ' + zs(a, b);
      $('z-t2').textContent = s === 0 ? '0' : '√' + s + (Number.isInteger(r) ? ' = ' + r : ' ≈ ' + nf(r, 2));
      $('z-t3').textContent = s === 0 ? 'aucune' : deg + '°';
      set('z-opp', { x2: cx - S * a, y2: cy + S * b, opacity: showOpp ? 1 : 0 });
      set('z-oppt', { cx: cx - S * a, cy: cy + S * b, opacity: showOpp ? 1 : 0 });
      $('z-t4').textContent = showOpp
        ? 'Bleu : l’opposé −z = ' + zs(-a, -b) + '. Même taille, angle décalé de 180° : z + (−z) = 0, elles s’annulent.'
        : 'Jaune : l’angle (la phase). Pointillés : les parties réelle et imaginaire. Pour 3 + 4i, le module vaut √(9 + 16) = √25 = 5.';
    }
    on('z-a', 'input', draw); on('z-b', 'input', draw);
    on('z-opbtn', 'click', function () {
      showOpp = !showOpp; var b = $('z-opbtn');
      b.setAttribute('aria-pressed', String(showOpp));
      b.textContent = showOpp ? 'Cacher l’opposé −z' : 'Montrer l’opposé −z';
      draw();
    });
    draw();

    /* interférence : deux flèches de 0,5 bout à bout */
    var ox = 30, oy = 130, U = 260;
    function drawI() {
      var dd = +$('i-d').value, d = dd * Math.PI / 180;
      var x1 = ox + 0.5 * U, x2 = x1 + 0.5 * U * Math.cos(d), y2 = oy - 0.5 * U * Math.sin(d);
      set('i-s1', { x1: ox, y1: oy, x2: x1, y2: oy });
      set('i-s2', { x1: x1, y1: oy, x2: x2, y2: y2 });
      set('i-sum', { x1: ox, y1: oy - 10, x2: x2, y2: y2 - 10 });
      var P = (1 + Math.cos(d)) / 2, pc = Math.round(P * 100);
      $('i-dv').textContent = dd + '°'; $('i-p').textContent = pc + ' %';
      $('i-t').textContent = dd === 0
        ? 'Flèches alignées : les amplitudes s’additionnent. (0,5 + 0,5)² = 1, soit 100 %.'
        : dd === 180
          ? 'Flèches opposées : elles s’annulent. (0,5 − 0,5)² = 0, soit 0 %.'
          : 'Entre les deux : la somme est plus courte que 1, donc la probabilité est de ' + pc + ' %.';
    }
    on('i-d', 'input', drawI); drawI();
  });

})();
