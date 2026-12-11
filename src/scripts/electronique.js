/* Page Électronique : cinq séances, depuis zéro, avec schémas manipulables. */
(function () {
  'use strict';
  var D = document;
  var host = D.getElementById('p-electronique');
  if (!host) return;
  var $ = function (id) { return D.getElementById(id); };
  var nf = function (x, d) { return x.toLocaleString('fr-FR', { maximumFractionDigits: d == null ? 1 : d }); };

  function fig(inner, cap) { return '<figure class="fig">' + inner + '<figcaption class="cap">' + cap + '</figcaption></figure>'; }
  function svg(id, vb, label, inner) { return '<svg' + (id ? ' id="' + id + '"' : '') + ' viewBox="' + vb + '" role="img" aria-label="' + label + '">' + (inner || '') + '</svg>'; }
  function note(cls, html) { return '<div class="note ' + cls + '"><p>' + html + '</p></div>'; }
  function flow(list) { return '<ol class="flow">' + list.map(function (t) { return '<li>' + t + '</li>'; }).join('') + '</ol>'; }
  function table(head, rows) {
    return '<div class="scroll"><table class="tbl el-tbl"><thead><tr>' + head.map(function (h) { return '<th>' + h + '</th>'; }).join('') +
      '</tr></thead><tbody>' + rows.map(function (r) { return '<tr>' + r.map(function (c) { return '<td>' + c + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table></div>';
  }
  function seg(id, labels, label, first) {
    return '<div class="seg" id="' + id + '" role="group" aria-label="' + label + '">' + labels.map(function (l, i) {
      return '<button type="button" class="btn ghost" data-i="' + i + '" aria-pressed="' + (i === (first || 0)) + '">' + l + '</button>';
    }).join('') + '</div>';
  }
  function onSeg(id, fn, first) {
    var g = $(id); if (!g) return;
    g.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      Array.prototype.forEach.call(g.children, function (x) { x.setAttribute('aria-pressed', String(x === b)); });
      fn(+b.getAttribute('data-i'));
    });
    fn(first || 0);
  }
  function range(id, label, min, max, step, val) {
    return '<div class="lab"><label for="' + id + '">' + label + '</label><output id="' + id + 'o"></output></div><div class="ctrl"><input type="range" id="' + id + '" min="' + min + '" max="' + max + '" step="' + step + '" value="' + val + '"></div>';
  }
  function msg(id) { return '<div class="x-msg" id="' + id + '" aria-live="polite"></div>'; }
  function txt(x, y, s, cls, anchor) { return '<text class="t ' + (cls || '') + '" x="' + x + '" y="' + y + '" text-anchor="' + (anchor || 'middle') + '">' + s + '</text>'; }

  var COL = [['noir', '#111111'], ['marron', '#7A4A21'], ['rouge', '#D32F2F'], ['orange', '#F57C00'], ['jaune', '#FBC02D'], ['vert', '#2E7D32'], ['bleu', '#1565C0'], ['violet', '#7B1FA2'], ['gris', '#8A8F94'], ['blanc', '#F5F5F5']];
  function ohms(v) { return v >= 1e6 ? nf(v / 1e6, 2) + ' MΩ' : v >= 1000 ? nf(v / 1000, 2) + ' kΩ' : nf(v, 1) + ' Ω'; }

  var BUGS = [
    ['Rien ne s’allume', ['Alimentation présente ? Mesure-la.', 'Circuit fermé, masse reliée ?', 'LED dans le bon sens ?', 'Pattes dans les bonnes rangées ?']],
    ['Ça chauffe', ['<b>Coupe l’alimentation tout de suite.</b>', 'Cherche un court-circuit entre + et −.', 'Composant à l’envers ou résistance oubliée ?']],
    ['Le téléversement échoue', ['Bon type de carte et bon port dans le logiciel ?', 'Câble USB capable de transférer des données ?', 'Rien de branché sur les broches 0 et 1 ?']],
    ['Valeurs de capteur folles', ['Masse commune oubliée ?', 'Fil mal enfoncé ?', 'Entrée laissée « en l’air », reliée à rien ?']]];
  function li(u, t) { return '<li><a href="' + u + '" target="_blank" rel="noopener">' + t + '</a></li>'; }
  var chips = host.querySelector('nav.chips');
  chips.innerHTML = Array.prototype.map.call(host.querySelectorAll('section'), function (s) { return '<a href="#' + s.id + '">' + s.querySelector('h2').textContent + '</a>'; }).join('');

  /* circuit ouvert / fermé */
  onSeg('el-loops', function (i) {
    $('el-sw').setAttribute('y2', i ? 30 : 6);
    $('el-sw').setAttribute('x2', i ? 200 : 196);
    $('el-loopf').style.display = i ? '' : 'none';
    $('el-lamp').style.fill = i ? 'var(--compress)' : '';
    $('el-loopm').textContent = i ? 'Circuit fermé : le courant circule, la lampe brille.' : 'Circuit ouvert : aucun courant, la lampe reste éteinte.';
  });

  /* loi d'Ohm */
  var RS = [100, 220, 330, 470, 1000, 2200, 4700, 10000];
  function ohm() {
    var u = +$('el-u').value, r = RS[+$('el-r').value], i = u / r, p = u * i;
    $('el-uo').textContent = u + ' V'; $('el-ro').textContent = ohms(r);
    $('el-i').textContent = nf(i * 1000, 1) + ' mA';
    $('el-p').textContent = nf(p * 1000, 0) + ' mW';
    $('el-ohmf').style.setProperty('--spd', Math.min(6, Math.max(0.25, 0.012 / i)).toFixed(2) + 's');
    $('el-ohmm').textContent = p > 0.25 ? 'Attention : plus de 0,25 W. Une résistance courante de 1/4 W surchaufferait.' : 'Une résistance courante de 1/4 W (250 mW) supporte cette puissance.';
  }
  $('el-u').addEventListener('input', ohm); $('el-r').addEventListener('input', ohm); ohm();

  /* série / parallèle */
  function box(x, y, w, hh, label) { return '<rect class="el-c" x="' + x + '" y="' + y + '" width="' + w + '" height="' + hh + '" rx="3"/>' + txt(x + w / 2, y + hh / 2 + 4, label, 'tb'); }
  var PILE = '<path class="el-s" d="M30 66 H70 M40 84 H60"/>' + txt(78, 80, '9 V', 'tm', 'start');
  onSeg('el-mont', function (i) {
    var d = i ? 'M50 66 V25 H300 V125 H50 V84 M200 25 V125' : 'M50 66 V25 H300 V125 H50 V84';
    var s = '<path class="el-w" d="' + d + '"/><path class="el-f" d="' + d + '"/>' + PILE;
    s += i ? box(172, 55, 56, 40, 'R1') + box(272, 55, 56, 40, 'R2') : box(110, 12, 66, 26, 'R1') + box(210, 12, 66, 26, 'R2');
    $('el-sp').innerHTML = s;
    $('el-spm').innerHTML = i ? '<b>R totale ≈ 667 Ω.</b> Chaque résistance reçoit 9 V : 9 mA dans R1, 4,5 mA dans R2, 13,5 mA sortent de la pile.' : '<b>R totale = 3 kΩ.</b> Un seul courant : 3 mA. La tension se partage : 3 V sur R1, 6 V sur R2.';
  });

  /* code couleur */
  function res() {
    var a = +$('el-s0').value, b = +$('el-s1').value, m = +$('el-s2').value, v = (10 * a + b) * Math.pow(10, m);
    [a, b, m].forEach(function (c, i) { $('el-b' + i).setAttribute('fill', COL[c][1]); });
    $('el-resm').innerHTML = '<b>' + ohms(v) + ' ± 5 %</b>, soit entre ' + ohms(v * 0.95) + ' et ' + ohms(v * 1.05) + '.';
  }
  ['el-s0', 'el-s1', 'el-s2'].forEach(function (id) { $(id).addEventListener('change', res); }); res();

  /* charge RC */
  function rc() {
    var r = +$('el-cr').value, c = +$('el-cc').value, tau = r * 1000 * c / 1e6, p = 'M30 140';
    for (var k = 1; k <= 100; k++) { var t = k / 5; p += ' L' + (30 + k * 3).toFixed(0) + ' ' + (140 - 120 * (1 - Math.exp(-t / tau))).toFixed(1); }
    var s = '<line class="axis" x1="30" y1="140" x2="332" y2="140"/><line class="axis" x1="30" y1="14" x2="30" y2="140"/><line class="meanl" x1="30" y1="20" x2="330" y2="20"/><line class="lead" x1="30" y1="64.1" x2="330" y2="64.1"/>' +
      txt(26, 23, '5 V', 'tm ts', 'end') + txt(26, 67, '63 %', 'tm ts', 'end') + txt(30, 156, '0 s', 'tm ts') + txt(180, 156, '10 s', 'tm ts') + txt(320, 156, '20 s', 'tm ts') + '<path class="curve" d="' + p + '"/>';
    if (tau <= 20) { var x = 30 + tau * 15; s += '<line class="lead" x1="' + x + '" y1="64.1" x2="' + x + '" y2="140"/><circle cx="' + x + '" cy="64.1" r="4" fill="var(--power)"/>' + txt(x, 168, 'τ', 'tb'); }
    $('el-rc').innerHTML = s;
    $('el-cro').textContent = r + ' kΩ'; $('el-cco').textContent = c + ' µF';
    $('el-rcm').textContent = 'τ = ' + nf(tau, 1) + ' s ; presque plein (5 τ) en ' + nf(5 * tau, 1) + ' s.';
  }
  $('el-cr').addEventListener('input', rc); $('el-cc').addEventListener('input', rc); rc();

  /* résistance de LED */
  var E12 = [10, 12, 15, 18, 22, 27, 33, 39, 47, 56, 68, 82];
  function up(r) { for (var m = 1; m < 1e6; m *= 10) for (var i = 0; i < E12.length; i++) if (E12[i] * m >= r - 0.001) return E12[i] * m; return r; }
  function led() {
    var va = +$('el-va').value, vf = +$('el-vf').value, i = +$('el-il').value / 1000, r = (va - vf) / i, c = up(r);
    $('el-rc1').textContent = ohms(r); $('el-rc2').textContent = ohms(c); $('el-rc3').textContent = nf((va - vf) / c * 1000, 1) + ' mA';
    $('el-ledm').textContent = va - vf < 0.5 ? 'Marge très faible entre l’alimentation et la LED : la luminosité sera instable, préfère une tension plus haute.' : 'Tension aux bornes de la résistance : ' + nf(va - vf, 1) + ' V.';
  }
  ['el-va', 'el-vf', 'el-il'].forEach(function (id) { $(id).addEventListener('change', led); }); led();

  /* transistor */
  onSeg('el-tr', function (i) {
    $('el-trf').style.display = i ? '' : 'none'; $('el-trb').style.display = i ? '' : 'none';
    $('el-trl').style.fill = i ? 'var(--compress)' : '';
    $('el-trm').textContent = i ? 'Courant de base ≈ (5 − 0,7) ÷ 1 000 = 4,3 mA. Le transistor conduit : la charge est alimentée.' : 'Pas de courant de base : le transistor bloque, la charge est éteinte.';
  });

  /* portes logiques */
  var gate = 0, A = 0, B = 0;
  function logic() {
    var o = [A & B, A | B, A ^ B, A ? 0 : 1][gate];
    $('el-ga').textContent = 'A = ' + A; $('el-gb').textContent = 'B = ' + B;
    $('el-ga').setAttribute('aria-pressed', String(!!A)); $('el-gb').setAttribute('aria-pressed', String(!!B));
    $('el-gb').hidden = gate === 3;
    $('el-gl').classList.toggle('on', !!o);
    $('el-gm').innerHTML = '<b>Sortie = ' + o + '.</b> ' + ['1 seulement si A et B valent 1.', '1 si au moins une entrée vaut 1.', '1 si les deux entrées sont différentes.', 'La sortie est l’inverse de A.'][gate];
  }
  $('el-ga').addEventListener('click', function () { A ^= 1; logic(); });
  $('el-gb').addEventListener('click', function () { B ^= 1; logic(); });
  onSeg('el-gate', function (i) { gate = i; logic(); });

  /* pont diviseur */
  function div() {
    var l = +$('el-lx').value, r = 100000 * Math.pow(0.01, l / 100), v = 5 * 10000 / (r + 10000);
    $('el-lxo').textContent = l + ' %'; $('el-d1').textContent = ohms(r); $('el-d2').textContent = nf(v, 2) + ' V';
    $('el-d3').textContent = Math.min(1023, Math.floor(v / 5 * 1024)); $('el-dv').textContent = 'sortie : ' + nf(v, 2) + ' V';
  }
  $('el-lx').addEventListener('input', div); div();

  /* platine d'essai */
  onSeg('el-bb', function (z) {
    var s = '<rect class="el-c" x="10" y="6" width="320" height="178" rx="8"/>' + txt(22, 27, '+', 'tb') + txt(22, 172, '−', 'tb') + '<rect x="20" y="97" width="300" height="10" fill="var(--surface2)"/>';
    function hole(x, y, on) { s += '<circle class="el-hole' + (on ? ' on' : '') + '" cx="' + x + '" cy="' + y + '" r="3.5"/>'; }
    for (var c = 0; c < 17; c++) {
      var x = 42 + c * 16.5;
      hole(x, 23, z === 1); hole(x, 168, false);
      for (var k = 0; k < 5; k++) { hole(x, 42 + k * 12, (z === 0 || z === 2) && c === 5); hole(x, 115 + k * 9.5, false); }
    }
    if (z === 2) s += '<rect x="20" y="97" width="300" height="10" fill="var(--compress)"/>';
    $('el-bbs').innerHTML = s;
    $('el-bbm').textContent = ['Les 5 trous d’une même demi-rangée (dessinée ici à la verticale), d’un côté de la rainure, sont reliés entre eux.', 'Un rail relie les trous sur toute la longueur : on y amène le + ou le −.', 'La rainure sépare les deux moitiés : le haut n’est pas relié au bas. On y pose les puces à cheval.'][z];
  });

  /* multimètre */
  var MM = [
    ['V ⎓ (continu)', 'Circuit <b>alimenté</b>, pointes <b>aux bornes</b> de l’élément (en parallèle). Choisis un calibre au-dessus de la valeur attendue. Une pile AA neuve donne environ 1,5 à 1,6 V.'],
    ['Ω', 'Circuit <b>hors tension</b>, idéalement composant sorti du montage. Ne touche pas les deux pointes avec les doigts.'],
    ['symbole son ou diode', 'Circuit <b>hors tension</b>. Un bip indique que les deux points sont reliés : parfait pour trouver un fil coupé ou vérifier un fusible.'],
    ['mA ⎓', 'On <b>ouvre le circuit</b> et on insère l’appareil <b>en série</b>. Jamais directement entre + et − : c’est un court-circuit à travers le multimètre, et son fusible saute.']];
  onSeg('el-mm', function (i) { $('el-mmm').innerHTML = '<b>Position : ' + MM[i][0] + '</b><p>' + MM[i][1] + '</p>'; });

  /* clignotement */
  var on = false, timer = null;
  function tick() { on = !on; $('el-blink').classList.toggle('on', on); timer = setTimeout(tick, +$('el-bl').value); }
  function bl() { var v = $('el-bl').value; $('el-blo').textContent = v + ' ms'; $('el-d_a').textContent = v; $('el-d_b').textContent = v; }
  $('el-bl').addEventListener('input', bl); bl(); tick();

  /* PWM */
  function pwm() {
    var d = +$('el-du').value, p = 'M10 90';
    for (var i = 0; i < 4; i++) {
      var x = 10 + i * 80, w = 80 * d / 100;
      if (d === 0) p += ' H' + (x + 80); else if (d === 100) p += ' L' + x + ' 30 H' + (x + 80); else p += ' V30 H' + (x + w) + ' V90 H' + (x + 80);
    }
    var my = 90 - 60 * d / 100;
    $('el-pw').innerHTML = '<line class="axis" x1="10" y1="90" x2="330" y2="90"/><path class="curve" d="' + p + '"/><line class="meanl" x1="10" y1="' + my + '" x2="330" y2="' + my + '"/>' + txt(10, 20, '5 V', 'tm ts', 'start') + txt(10, 108, '0 V', 'tm ts', 'start') + txt(330, 108, 'pointillés : moyenne', 'tm ts', 'end');
    $('el-duo').textContent = d + ' %'; $('el-p1').textContent = Math.round(255 * d / 100); $('el-p2').textContent = nf(5 * d / 100, 2) + ' V';
  }
  $('el-du').addEventListener('input', pwm); pwm();

  onSeg('el-bug', function (i) { $('el-bugm').innerHTML = '<strong>' + BUGS[i][0] + '</strong><ul>' + BUGS[i][1].map(function (t) { return '<li>' + t + '</li>'; }).join('') + '</ul>'; });
})();
