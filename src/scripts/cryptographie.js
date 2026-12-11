/* Page Cryptographie : schémas et exercices interactifs (Enigma, César, Vigenère, RSA, Shor, qubit). Le texte est dans src/cours/cryptographie.html. */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var nf = function (x, d) { return new Intl.NumberFormat('fr-FR', { maximumFractionDigits: d == null ? 2 : d }).format(x); };
  var A = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  function norm(s) { return String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').toUpperCase(); }
  function letters(s) { return norm(s).replace(/[^A-Z]/g, ''); }
  function safe(name, fn) { try { fn(); } catch (e) { if (window.console) console.error('site.js [' + name + ']', e); } }
  function on(id, ev, fn) { var e = $(id); if (e) e.addEventListener(ev, fn); }
  function caesar(s, k) { return s.replace(/[A-Z]/g, function (c) { return A[(A.indexOf(c) + k) % 26]; }); }
  function counts(s) { var c = []; for (var i = 0; i < 26; i++) c.push(0); for (var j = 0; j < s.length; j++) { var x = A.indexOf(s[j]); if (x >= 0) c[x]++; } return c; }
  function gcd(a, b) { while (b) { var t = a % b; a = b; b = t; } return a; }
  /* ------------------------------------------------------------------ */
  /* Enigma : le crib glisse sur le message                             */
  /* ------------------------------------------------------------------ */
  safe('enigma', function () {
    var CT = 'SSMBHBREJNERDSJRVFDSSUGLDRWCSB', CR = 'WETTERBERICHT';
    var NO = CT.length - CR.length + 1, n = CT.length, cw = 22, gap = 2, off = 2;
    function clash(o) { var c = []; for (var i = 0; i < CR.length; i++) if (CT[o + i] === CR[i]) c.push(i); return c; }
    var okAll = [], elim = 0;
    for (var o = 0; o < NO; o++) { var ok = clash(o).length === 0; okAll.push(ok); if (!ok) elim++; }
    var slider = $('c-eoff');
    slider.max = NO - 1;
    var offs = $('c-eoffs'), bh = '';
    for (var k = 0; k < NO; k++) bh += '<button type="button" class="ob ' + (okAll[k] ? 'ok' : 'no') + '" data-o="' + k + '" aria-pressed="false" aria-label="Position ' + k + ' : ' + (okAll[k] ? 'possible' : 'impossible') + '"><span>' + k + '</span><span>' + (okAll[k] ? '✓' : '✗') + '</span></button>';
    offs.innerHTML = bh;
    function draw() {
      var cl = clash(off), h1 = '', h2 = '';
      for (var i = 0; i < n; i++) {
        var inC = i >= off && i < off + CR.length, kk = i - off, bad = inC && cl.indexOf(kk) >= 0;
        h1 += '<div class="lc' + (bad ? ' bad' : '') + '">' + CT[i] + '</div>';
        h2 += inC ? '<div class="lc ' + (bad ? 'bad' : 'cr') + '">' + CR[kk] + '</div>' : '<div class="lc e"></div>';
      }
      var tpl = 'grid-template-columns:repeat(' + n + ',' + cw + 'px)';
      $('c-ect').style.cssText = tpl; $('c-ecr').style.cssText = tpl + ';margin-top:4px';
      $('c-ect').innerHTML = h1; $('c-ecr').innerHTML = h2;
      slider.value = off; $('c-eoffv').textContent = off;
      $('c-estat').textContent = cl.length
        ? 'Position ' + off + ' : impossible. La lettre ' + CR[cl[0]] + ' du crib tombe sur un ' + CT[off + cl[0]] + ' du message codé, or Enigma ne chiffre jamais une lettre en elle-même.'
        : 'Position ' + off + ' : possible. Aucune lettre ne tombe sur elle-même, il reste à la tester.';
      $('c-ecount').textContent = elim + ' positions sur ' + NO + ' sont éliminées d’un coup, sans aucun calcul de machine.';
      var btns = offs.querySelectorAll('.ob');
      for (var b = 0; b < btns.length; b++) btns[b].setAttribute('aria-pressed', String(+btns[b].dataset.o === off));
      $('c-escroll').scrollLeft = Math.max(0, off * (cw + gap) - 20);
    }
    slider.addEventListener('input', function (e) { off = +e.target.value; draw(); });
    offs.addEventListener('click', function (e) { var b = e.target.closest('.ob'); if (!b) return; off = +b.dataset.o; draw(); });
    draw();
  });

  /* ------------------------------------------------------------------ */
  /* César + analyse de fréquence                                       */
  /* ------------------------------------------------------------------ */
  var RAW = 'La cryptographie est l’art de rendre un message illisible pour tous ceux qui ne connaissent pas le secret. Pendant des siècles, les messagers ont remplacé chaque lettre par une autre, en espérant que personne ne remarquerait la règle. Mais les lettres d’une langue ne sont pas distribuées au hasard : certaines reviennent sans cesse, d’autres presque jamais. Cette régularité est la faiblesse des chiffrements les plus simples, et c’est elle que les savants arabes ont exploitée pour déchiffrer des messages secrets, des siècles avant l’arrivée des machines.';

  function bars(el, c, label) {
    var tot = c.reduce(function (a, b) { return a + b; }, 0) || 1, mx = Math.max.apply(null, c) || 1, hi = c.indexOf(Math.max.apply(null, c));
    var h = '<svg viewBox="0 0 360 132" role="img" aria-label="' + label + '"><line class="axis" x1="6" y1="104" x2="354" y2="104"/>';
    for (var i = 0; i < 26; i++) {
      var bh = c[i] / mx * 80, x = 8 + i * 13.5;
      h += '<rect x="' + x.toFixed(1) + '" y="' + (104 - bh).toFixed(1) + '" width="10" height="' + bh.toFixed(1) + '" rx="2" fill="var(' + (i === hi ? '--power' : '--intake') + ')" opacity="' + (i === hi ? 1 : 0.55) + '"/>';
      h += '<text class="t ts ' + (i === hi ? 'tb' : 'tm') + '" x="' + (x + 5).toFixed(1) + '" y="118" text-anchor="middle">' + A[i] + '</text>';
    }
    var px = 8 + hi * 13.5 + 5, pct = Math.round(c[hi] / tot * 100);
    h += '<text class="t tb" x="' + Math.min(Math.max(px, 30), 330).toFixed(1) + '" y="' + (104 - c[hi] / mx * 80 - 6).toFixed(1) + '" text-anchor="middle">' + A[hi] + ' : ' + pct + ' %</text></svg>';
    el.innerHTML = h;
    return { hi: hi, pct: pct };
  }

  safe('cesar', function () {
    function draw() {
      var k = +$('c-k').value, t = norm($('c-in').value), top = '', bot = '';
      $('c-kv').textContent = k;
      for (var i = 0; i < 26; i++) { top += '<span>' + A[i] + '</span>'; bot += '<span>' + A[(i + k) % 26] + '</span>'; }
      $('c-a1').innerHTML = top; $('c-a2').innerHTML = bot;
      $('c-out').textContent = caesar(t, k) || '…';
      $('c-kt').textContent = k === 0
        ? 'Décalage 0 : rien ne change.'
        : 'Décalage ' + k + ' : A devient ' + A[k % 26] + ', B devient ' + A[(1 + k) % 26] + ', et ainsi de suite. Après Z, on revient à A.';
    }
    on('c-k', 'input', draw); on('c-in', 'input', draw); draw();
  });

  safe('frequence', function () {
    var plain = norm(RAW);
    function draw() {
      var sk = +$('c-sk').value; $('c-skv').textContent = sk;
      var cipher = caesar(plain, sk), r = bars($('c-fq'), counts(cipher), 'Fréquence de chaque lettre dans le texte codé');
      var guess = (r.hi - 4 + 26) % 26;
      $('c-fres').textContent = 'Lettre la plus fréquente : ' + A[r.hi] + ' (' + r.pct + ' %). Si c’est un E, le décalage est ' + guess + ' (de E à ' + A[r.hi] + ' : ' + guess + ' crans).';
      $('c-fcipher').textContent = cipher.slice(0, 80) + '…';
      $('c-fplain').textContent = caesar(cipher, (26 - guess) % 26).slice(0, 80) + '…';
    }
    on('c-sk', 'input', draw); draw();
  });

  /* ------------------------------------------------------------------ */
  /* Vigenère                                                           */
  /* ------------------------------------------------------------------ */
  safe('vigenere', function () {
    function vig(s, key) {
      var out = [];
      for (var i = 0; i < s.length; i++) {
        var kl = key[i % key.length], sh = A.indexOf(kl);
        out.push({ p: s[i], k: kl, s: sh, c: A[(A.indexOf(s[i]) + sh) % 26] });
      }
      return out;
    }
    function draw() {
      var key = letters($('v-key').value), txt = letters($('v-in').value);
      var longL = letters(RAW);
      var k2 = key || 'LOUP';
      if (!key) { $('v-tbl').innerHTML = ''; $('v-sum').textContent = 'Entre un mot-clé (des lettres uniquement).'; }
      else {
        var list = vig(txt, key);
        if (!list.length) { $('v-tbl').innerHTML = ''; $('v-sum').textContent = 'Entre un message.'; }
        else {
          var rows = [['Message', function (o) { return o.p; }], ['Clé', function (o) { return o.k; }], ['Décalage', function (o) { return o.s; }], ['Codé', function (o) { return o.c; }]];
          var h = '<table class="vt"><tbody>';
          rows.forEach(function (r, ri) {
            h += '<tr><th scope="row">' + r[0] + '</th>';
            list.forEach(function (o) { h += '<td' + ((o.p === 'E' && (ri === 0 || ri === 3)) ? ' class="hl"' : '') + '>' + r[1](o) + '</td>'; });
            h += '</tr>';
          });
          $('v-tbl').innerHTML = h + '</tbody></table>';
          var es = list.filter(function (o) { return o.p === 'E'; }), seen = {};
          es.forEach(function (o) { seen[o.c] = 1; });
          var ds = Object.keys(seen);
          $('v-sum').textContent = es.length
            ? 'Le E apparaît ' + es.length + ' fois dans ce message et devient ' + ds.join(', ') + ' (' + ds.length + (ds.length > 1 ? ' lettres différentes' : ' lettre') + ').'
            : 'Il n’y a pas de E dans ce message : essaie d’en ajouter pour voir le mécanisme.';
        }
      }
      var r1 = bars($('v-c1'), counts(caesar(longL, 3)), 'Fréquences des lettres avec un chiffre de César');
      var r2 = bars($('v-c2'), counts(vig(longL, k2).map(function (o) { return o.c; }).join('')), 'Fréquences des lettres avec un chiffre de Vigenère');
      $('v-c1t').textContent = 'Une lettre domine nettement (' + A[r1.hi] + ' : ' + r1.pct + ' %).';
      $('v-c2h').textContent = 'Vigenère, clé ' + k2;
      $('v-c2t').textContent = 'Les barres sont plus égales (la plus haute : ' + A[r2.hi] + ', ' + r2.pct + ' %).';
    }
    on('v-key', 'input', draw); on('v-in', 'input', draw); draw();
  });

  /* ------------------------------------------------------------------ */
  /* RSA : facile à multiplier, dur à factoriser                        */
  /* ------------------------------------------------------------------ */
  safe('rsa', function () {
    function isPrime(m) { if (m < 2) return false; if (m % 2 === 0) return m === 2; for (var i = 3; i * i <= m; i += 2) if (m % i === 0) return false; return true; }
    function randPrime(d) { var lo = Math.pow(10, d - 1), hi = Math.pow(10, d) - 1, v; do { v = lo + Math.floor(Math.random() * (hi - lo)); } while (!isPrime(v)); return v; }
    var p, q;
    function gen() {
      var d = +$('r-d').value; $('r-dv').textContent = d;
      p = randPrime(d); do { q = randPrime(d); } while (q === p);
      $('r-pq').textContent = nf(p, 0) + ' × ' + nf(q, 0);
      $('r-n').textContent = nf(p * q, 0);
      $('r-res').textContent = 'Clique sur « Retrouver p et q » : on ne connaît que le produit, il faut retrouver les deux nombres.';
    }
    function fact() {
      var N = p * q, t0 = (window.performance || Date).now(), tries = 0, f = 0;
      for (var i = 3; i * i <= N; i += 2) { tries++; if (N % i === 0) { f = i; break; } }
      var ms = (window.performance || Date).now() - t0;
      $('r-res').textContent = 'Trouvé : ' + nf(N, 0) + ' = ' + nf(f, 0) + ' × ' + nf(N / f, 0) + ', après ' + nf(tries, 0) + ' essais' + (ms < 1 ? ' (moins d’une milliseconde).' : ' (' + nf(ms, 0) + ' ms).') + ' Monte à 7 chiffres et regarde le nombre d’essais.';
    }
    on('r-d', 'input', gen); on('r-new', 'click', gen); on('r-fact', 'click', fact); gen();
  });

  /* ------------------------------------------------------------------ */
  /* Shor, version N = 15                                               */
  /* ------------------------------------------------------------------ */
  safe('shor', function () {
    var N = 15, list = [2, 4, 7, 8, 11, 13, 14], cur = 7, h = '';
    list.forEach(function (a) { h += '<button type="button" class="btn ghost" data-a="' + a + '" aria-pressed="false">a = ' + a + '</button>'; });
    $('s-btns').innerHTML = h;
    function run() {
      var seq = [], v = 1, r = 0, k;
      for (k = 1; k <= 8; k++) { v = (v * cur) % N; seq.push(v); if (v === 1 && !r) r = k; }
      var ch = '';
      seq.forEach(function (x, i) { ch += '<div class="chip2' + (x === 1 ? ' one' : '') + '"><small>k=' + (i + 1) + '</small>' + x + '</div>'; });
      $('s-seq').innerHTML = ch;
      var t = 'La suite revient à 1 au bout de r = ' + r + ' étapes : c’est la période. ';
      if (r % 2) t += 'r est impair : pas de chance, on change de a.';
      else {
        var H = Math.pow(cur, r / 2);
        if (H % N === N - 1) t += cur + '^' + (r / 2) + ' vaut −1 modulo 15 : ça ne marche pas, on change de a.';
        else {
          var f1 = gcd(H - 1, N), f2 = gcd(H + 1, N);
          t += 'Calcul : ' + cur + '^' + (r / 2) + ' = ' + H + '. Puis pgcd(' + (H - 1) + ', 15) = ' + f1 + ' et pgcd(' + (H + 1) + ', 15) = ' + f2 + '. Donc 15 = ' + f1 + ' × ' + f2 + '.';
        }
      }
      $('s-res').textContent = t;
      var bs = $('s-btns').querySelectorAll('button');
      for (var i = 0; i < bs.length; i++) bs[i].setAttribute('aria-pressed', String(+bs[i].dataset.a === cur));
    }
    $('s-btns').addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; cur = +b.dataset.a; run(); });
    run();
  });

  /* ------------------------------------------------------------------ */
  /* Qubit : sphère de Bloch                                            */
  /* ------------------------------------------------------------------ */
  safe('bloch', function () {
    var R = 95, cx = 160, cy = 125, E = 25 * Math.PI / 180, sE = Math.sin(E), cE = Math.cos(E);
    function set(id, o) { var e = $(id); for (var k in o) e.setAttribute(k, o[k]); }
    var p0 = 0.5;
    function draw() {
      var thd = +$('q-th').value, phd = +$('q-ph').value, th = thd * Math.PI / 180, ph = phd * Math.PI / 180;
      var x = Math.sin(th) * Math.cos(ph), y = Math.sin(th) * Math.sin(ph), z = Math.cos(th);
      var sx = cx + R * x, sy = cy - R * (z * cE + y * sE), ey = cy - R * (y * sE);
      set('bl-vec', { x2: sx, y2: sy }); set('bl-proj', { x2: sx, y2: ey });
      set('bl-drop', { x1: sx, y1: ey, x2: sx, y2: sy });
      set('bl-pt', { cx: sx, cy: sy }); set('bl-ptp', { cx: sx, cy: ey });
      p0 = Math.pow(Math.cos(th / 2), 2);
      var P0 = Math.round(p0 * 100), P1 = 100 - P0;
      $('q-thv').textContent = thd + '°'; $('q-phv').textContent = phd + '°';
      $('q-a0').textContent = 'taille ' + nf(Math.cos(th / 2), 2);
      $('q-a1').textContent = 'taille ' + nf(Math.sin(th / 2), 2) + (thd > 0 && thd < 180 ? ', angle ' + phd + '°' : '');
      $('q-p0').textContent = P0 + ' %'; $('q-p1').textContent = P1 + ' %';
      $('q-b0').style.width = P0 + '%'; $('q-b1').style.width = P1 + '%';
    }
    on('q-th', 'input', draw); on('q-ph', 'input', draw);
    document.querySelectorAll('#c-qubit [data-th]').forEach(function (b) {
      b.addEventListener('click', function () { $('q-th').value = b.dataset.th; $('q-ph').value = b.dataset.ph; draw(); });
    });
    on('q-meas', 'click', function () {
      var n0 = 0; for (var i = 0; i < 100; i++) if (Math.random() < p0) n0++;
      $('q-mres').textContent = 'Sur 100 mesures : ' + n0 + ' fois « 0 » et ' + (100 - n0) + ' fois « 1 ». Chaque mesure donne 0 ou 1, jamais un mélange' + (n0 > 0 && n0 < 100 ? ', et le résultat change un peu d’un essai à l’autre.' : '.');
    });
    draw();
  });

})();
