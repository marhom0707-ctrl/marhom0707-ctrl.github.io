/* Page Moto : cours de mécanique moto (séance 1 : la moto d'ensemble, séance 2 : le moteur quatre-temps). */
(function () {
  'use strict';
  var host = document.getElementById('p-moto');
  if (!host) return;
  var D = document;

  /* ---------- petits outils ---------- */
  function fig(svg, cap) {
    return '<figure class="fig">' + svg + '<figcaption class="cap">' + cap + '</figcaption></figure>';
  }
  function note(cls, html) {
    return '<div class="note ' + cls + '"><p>' + html + '</p></div>';
  }
  /* ================= SÉANCE 1 ================= */

  // Schéma 1 : la moto en cinq ensembles
  var ZONES = [
    { n: 1, t: 'Le cadre', d: 'Le squelette. Il porte le moteur, le réservoir, la selle, et relie la fourche à la roue arrière. Sur beaucoup de motos, le moteur est boulonné dans le cadre et le rigidifie.' },
    { n: 2, t: 'Suspensions et roues', d: 'Fourche à l’avant, amortisseur et bras oscillant à l’arrière, plus les deux roues. C’est le seul lien avec la route : deux petites surfaces de contact, chacune grande comme une paume.' },
    { n: 3, t: 'Le moteur', d: 'Il produit la puissance. Sur ta 125, un seul cylindre refroidi par liquide, avec sa culasse, son piston et son vilebrequin.' },
    { n: 4, t: 'La transmission', d: 'Elle amène la puissance du moteur à la roue arrière : embrayage, boîte de vitesses, puis la chaîne visible à l’extérieur.' },
    { n: 5, t: 'Freins et électricité', d: 'Un disque et un étrier à chaque roue, et le circuit électrique (batterie, bobine, bougie, éclairage) qui fait vivre le tout.' }
  ];
  // Schéma 2 : transmission, de la manivelle à la roue
  /* ================= SÉANCE 2 ================= */

  // Schéma 3 : le cycle, piston animé par l'angle du vilebrequin
  // Schéma 4 : combien d'explosions sur 720°
  // Schéma 5 : étincelle perdue
  // Schéma 6 : régimes
  /* ================= PAGE ================= */


  /* ---------- interaction : les cinq ensembles ---------- */
  (function () {
    var svg = D.getElementById('mo-bike'), st = D.getElementById('mo-zst');
    if (!svg) return;
    var tt = D.getElementById('mo-zt'), dd = D.getElementById('mo-zd'), cur = 0;
    var btns = host.querySelectorAll('.mo-zb');
    function pick(n) {
      cur = (cur === n) ? 0 : n;
      if (cur) svg.setAttribute('data-sel', String(cur)); else svg.removeAttribute('data-sel');
      Array.prototype.forEach.call(btns, function (b) { b.setAttribute('aria-pressed', String(Number(b.getAttribute('data-zb')) === cur)); });
      if (cur) { tt.textContent = cur + ' · ' + ZONES[cur - 1].t; dd.textContent = ZONES[cur - 1].d; }
      else { tt.textContent = 'Les cinq ensembles'; dd.textContent = 'Le cadre, les suspensions et les roues, le moteur, la transmission, puis les freins et l’électricité.'; }
    }
    Array.prototype.forEach.call(btns, function (b) { b.addEventListener('click', function () { pick(Number(b.getAttribute('data-zb'))); }); });
    Array.prototype.forEach.call(svg.querySelectorAll('.mo-mk'), function (m) {
      m.style.cursor = 'pointer';
      m.addEventListener('click', function () { pick(Number(m.getAttribute('data-m'))); });
    });
  })();

  /* ---------- interaction : le cycle ---------- */
  (function () {
    var $ = function (id) { return D.getElementById(id); };
    var ang = $('mo-ang');
    if (!ang) return;
    var R = 30, L = 72, CX = 170, CY = 240, PH = 30;
    var PH_DATA = [
      { n: 'Admission', tag: 'Consomme de l’énergie', c: 'var(--intake)', gas: .32,
        d: 'Le piston descend, la soupape d’admission est ouverte : le mélange air-essence est aspiré dans le cylindre.' },
      { n: 'Compression', tag: 'Consomme de l’énergie', c: 'var(--compress)', gas: .6,
        d: 'Les deux soupapes sont fermées. Le piston remonte et comprime le mélange, qui chauffe.' },
      { n: 'Combustion-détente', tag: 'Temps moteur', c: 'var(--power)', gas: .65,
        d: 'La bougie fait son étincelle un peu avant le haut. Le mélange brûle et la pression repousse le piston : c’est le seul temps qui produit de l’énergie.' },
      { n: 'Échappement', tag: 'Consomme de l’énergie', c: 'var(--exhaust)', gas: .5,
        d: 'Le piston remonte, la soupape d’échappement est ouverte : les gaz brûlés sont chassés.' }
    ];
    var els = {
      gas: $('mo-gas'), pisr: $('mo-pisr'), ring: $('mo-ring'), pin: $('mo-pin'), rod: $('mo-rod'), web: $('mo-web'), cp: $('mo-cp'),
      vin: $('mo-vin'), vex: $('mo-vex'), ain: $('mo-ain'), aex: $('mo-aex'), spark: $('mo-spark'),
      pn: $('mo-pn'), pt: $('mo-pt'), pm: $('mo-pm'), pd: $('mo-pd'), av: $('mo-angv')
    };
    var btns = host.querySelectorAll('#mo-ph .pbtn'), play = $('mo-play'), raf = 0, last = 0, angle = 0;
    function set(deg) {
      angle = ((deg % 720) + 720) % 720;
      var t = angle * Math.PI / 180, s = Math.sin(t), c = Math.cos(t);
      var px = CX + R * s, py = CY - R * c;                         // maneton
      var pinY = py - Math.sqrt(L * L - (R * s) * (R * s));         // axe de piston
      var top = pinY - 18, k = Math.floor(angle / 180);
      els.pisr.setAttribute('y', top); els.pisr.setAttribute('height', PH);
      els.ring.setAttribute('d', 'M121 ' + (top + 6) + ' H219 M121 ' + (top + 11) + ' H219');
      els.pin.setAttribute('cy', pinY + 0);
      els.rod.setAttribute('x1', CX); els.rod.setAttribute('y1', pinY); els.rod.setAttribute('x2', px); els.rod.setAttribute('y2', py);
      els.web.setAttribute('x2', px); els.web.setAttribute('y2', py);
      els.cp.setAttribute('cx', px); els.cp.setAttribute('cy', py);
      els.gas.setAttribute('height', Math.max(0, top - 96));
      els.gas.style.fill = PH_DATA[k].c; els.gas.style.opacity = PH_DATA[k].gas;
      var inOpen = k === 0, exOpen = k === 3;
      els.vin.setAttribute('transform', 'translate(0 ' + (inOpen ? 8 : 0) + ')');
      els.vex.setAttribute('transform', 'translate(0 ' + (exOpen ? 8 : 0) + ')');
      els.ain.setAttribute('opacity', inOpen ? 1 : .25);
      els.aex.setAttribute('opacity', exOpen ? 1 : .25);
      els.spark.setAttribute('opacity', (angle >= 348 && angle <= 372) ? 1 : 0);
      els.pn.textContent = PH_DATA[k].n;
      els.pt.textContent = PH_DATA[k].tag; els.pt.className = 'tag' + (k === 2 ? ' prod' : '');
      els.pd.textContent = PH_DATA[k].d;
      var dir = (angle % 360 < 180) ? 'descend' : 'monte';
      els.pm.textContent = 'tour ' + (angle < 360 ? 1 : 2) + ' sur 2 · piston qui ' + dir + ' · admission ' + (inOpen ? 'ouverte' : 'fermée') + ' · échappement ' + (exOpen ? 'ouvert' : 'fermé');
      els.av.textContent = Math.round(angle) + '°';
      ang.value = Math.min(719, Math.round(angle));
      Array.prototype.forEach.call(btns, function (b, i) { b.setAttribute('aria-pressed', String(i === k)); });
    }
    function tick(ts) {
      if (!last) last = ts;
      var dt = Math.min(64, ts - last); last = ts;
      set(angle + dt * 0.09);                 // 90°/s : un temps toutes les 2 s
      raf = requestAnimationFrame(tick);
    }
    function stop() { if (raf) cancelAnimationFrame(raf); raf = 0; last = 0; play.textContent = 'Lecture'; }
    function start() { play.textContent = 'Pause'; last = 0; raf = requestAnimationFrame(tick); }
    play.addEventListener('click', function () { if (raf) stop(); else start(); });
    ang.addEventListener('input', function () { stop(); set(Number(ang.value)); });
    Array.prototype.forEach.call(btns, function (b) { b.addEventListener('click', function () { stop(); set(Number(b.getAttribute('data-a'))); }); });
    D.addEventListener('cours:page', function (e) { if (e.detail !== 'moto' && raf) stop(); });
    set(0);
  })();
})();
