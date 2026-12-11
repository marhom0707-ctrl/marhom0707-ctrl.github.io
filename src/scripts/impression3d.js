/* Page Impression 3D : usage personnel à la maison (choisir, installer, réussir, dépanner). */
(function () {
  'use strict';
  var host = document.getElementById('p-impression3d');
  if (!host) return;
  var D = document;
  var $ = function (id) { return D.getElementById(id); };

  function fig(inner, cap) { return '<figure class="fig">' + inner + '<figcaption class="cap">' + cap + '</figcaption></figure>'; }
  function note(cls, html) { return '<div class="note ' + cls + '"><p>' + html + '</p></div>'; }
  function flow(list) { return '<ol class="flow">' + list.map(function (t) { return '<li>' + t + '</li>'; }).join('') + '</ol>'; }
  function table(head, rows) {
    return '<div class="scroll"><table class="tbl i3-tbl"><thead><tr>' + head.map(function (h) { return '<th>' + h + '</th>'; }).join('') +
      '</tr></thead><tbody>' + rows.map(function (r) { return '<tr>' + r.map(function (c) { return '<td>' + c + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table></div>';
  }
  function seg(id, labels, label) {
    return '<div class="seg" id="' + id + '" role="group" aria-label="' + label + '">' + labels.map(function (l, i) {
      return '<button type="button" class="btn ghost" data-i="' + i + '" aria-pressed="' + (i === 0) + '">' + l + '</button>';
    }).join('') + '</div>';
  }
  function onSeg(id, fn) {
    var g = $(id); if (!g) return;
    g.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      Array.prototype.forEach.call(g.children, function (x) { x.setAttribute('aria-pressed', String(x === b)); });
      fn(+b.getAttribute('data-i'));
    });
    fn(0);
  }

  var FAM = [
    { n: 'Extrusion de matière', k: 'FDM / FFF', p: 'Une buse chauffée dépose un filament ramolli, cordon après cordon.', m: 'Thermoplastiques (PLA, PETG, ABS…), certaines céramiques.', plus: 'La technique la moins chère.', moins: 'État de surface moyen, détails grossiers.', img: 'Un pistolet à colle piloté par ordinateur.' },
    { n: 'Photopolymérisation en cuve', k: 'SLA / DLP', p: 'Un laser ou une lumière projetée durcit couche par couche une résine liquide.', m: 'Résines photopolymères, parfois chargées.', plus: 'Très bons détails, belle surface.', moins: 'Supports nécessaires, vieillissement médiocre.', img: 'La lampe UV du dentiste qui durcit un composite, couche après couche.' },
    { n: 'Fusion sur lit de poudre', k: 'SLS / SLM / EBM', p: 'Un laser, un faisceau d’électrons ou une lampe infrarouge fritte ou fond une poudre étalée en fines couches.', m: 'Plastiques (polyamide), métaux (titane, cobalt-chrome), céramiques.', plus: 'Pièces rigides, large choix de matériaux.', moins: 'Surface rugueuse, faible ductilité.', img: 'Dessiner au fer chaud dans du sable qui se soude.' },
    { n: 'Projection de matière', k: 'PolyJet…', p: 'Des gouttelettes de matériau photosensible sont déposées puis durcies aux UV.', m: 'Résines, cires.', plus: 'Plusieurs matériaux et couleurs, parties souples.', moins: 'Supports à retirer, tient mal la chaleur.', img: 'Une imprimante jet d’encre qui empile ses encres.' },
    { n: 'Projection de liant', k: 'Binder jetting', p: 'Un liquide « colle » est projeté sur un lit de poudre, aux endroits voulus.', m: 'Poudres métalliques, plastiques, céramiques.', plus: 'Rapide, peu coûteux, multicolore, sans supports.', moins: 'Pièces plutôt fragiles.', img: 'Mouiller du sucre goutte à goutte pour le prendre en bloc.' },
    { n: 'Dépôt sous énergie concentrée', k: 'DED', p: 'Une poudre ou un fil est amené par une buse et fondu en même temps par un laser ou un arc plasma.', m: 'Métaux.', plus: 'Permet de réparer des pièces métalliques.', moins: 'Réservé à l’industrie, notamment l’aéronautique.', img: 'De la soudure robotisée qui ajoute de la matière.' },
    { n: 'Stratification de couches', k: 'LOM…', p: 'Des feuilles sont découpées puis collées ou soudées les unes sur les autres.', m: 'Papier, bois, polymères, métaux, composites.', plus: 'Peu coûteux, sans supports.', moins: 'Chutes à retirer.', img: 'Un mille-feuille découpé à la forme.' }
  ];


  var PARTS = [
    { n: 'La bobine', d: 'Le fil (en général 1,75 mm de diamètre) est enroulé sur une bobine. C’est l’« encre » de la machine.', why: 'S’il s’emmêle ou a pris l’humidité, l’impression en souffre.' },
    { n: 'L’extrudeur', d: 'Deux roues dentées agrippent le fil et le poussent vers la tête chaude. Elles le font aussi reculer (la « rétraction ») avant un déplacement à vide.', why: 'Mal serré ou encrassé : il manque de la matière.' },
    { n: 'La tête chaude et la buse', d: 'La tête fait fondre le plastique ; la buse, souvent de 0,4 mm, le dépose. Un capteur de température et une cartouche chauffante la régulent.', why: 'Plus de 200 °C : on ne la touche jamais à chaud.' },
    { n: 'Le plateau', d: 'La surface sur laquelle on imprime, souvent chauffante. La chaleur aide la première couche à accrocher et limite le retrait.', why: 'Gras (traces de doigts) : la pièce se décolle.' },
    { n: 'Les axes et courroies', d: 'Des moteurs déplacent la tête et le plateau selon X (gauche-droite), Y (avant-arrière) et Z (hauteur).', why: 'Courroie détendue : les couches se décalent.' },
    { n: 'La carte et l’écran', d: 'Ils lisent le fichier d’instructions (le G-code) et pilotent températures et moteurs.', why: 'Doivent avoir la protection contre l’emballement thermique.' }
  ];

  var MAT = [
    { n: 'PLA', b: '185 à 235 °C', p: '50 à 60 °C', c: 'non', ok: 'Débuter, décoration, rangements, figurines, gabarits.', ko: 'Se ramollit vers 60 °C : pas dans une voiture au soleil ni près d’une source chaude.', v: 'Celui par lequel commencer.' },
    { n: 'PETG', b: '215 à 270 °C', p: '70 à 90 °C', c: 'non', ok: 'Pièces utiles, plus résistantes à la chaleur et aux chocs, usage près de l’eau.', ko: 'Fait facilement des fils. Prusa conseille un bâton de colle comme couche de séparation sur le plateau.', v: 'Le deuxième à essayer.' },
    { n: 'TPU (souple)', b: '220 à 260 °C', p: '40 à 85 °C', c: 'non', ok: 'Patins, joints, coques, pièces qui plient.', ko: 'Mou, donc délicat à pousser : à imprimer lentement. Prend vite l’humidité.', v: 'Quand tu maîtrises le PLA.' },
    { n: 'ABS / ASA', b: '220 à 275 °C', p: '90 à 110 °C', c: 'recommandé', ok: 'Pièces qui chauffent ; l’ASA est apprécié en extérieur.', ko: 'Se déforme facilement ; l’ABS émet davantage que le PLA.', v: 'Je te le déconseille en appartement avec des animaux.' }
  ];

  var BUGS = [
    { n: 'Ne colle pas', t: 'La première couche ne tient pas', c: ['buse trop haute', 'plateau gras', 'températures inadaptées', 'première couche trop rapide'], s: ['refaire la calibration de première couche', 'nettoyer à l’alcool isopropylique à 90 % ou plus (PLA) ; pas pour le PETG, où l’on met de la colle (vérifie la notice de ton plateau)', 'monter le plateau de 5 à 10 °C', 'ralentir les trois premières couches (environ 75 %)'] },
    { n: 'Coins relevés', t: 'Les coins se soulèvent (« warping »)', c: ['le plastique rétrécit en refroidissant', 'courant d’air froid', 'mauvaise accroche'], s: ['nettoyer le plateau et vérifier sa température', 'éloigner des fenêtres ouvertes en plein souffle', 'ajouter une bordure (« brim ») dans le slicer', 'rester sur le PLA'] },
    { n: 'Des fils', t: 'Des cheveux entre les pièces (« stringing »)', c: ['buse trop chaude', 'rétraction mal réglée', 'matériau qui file (PETG, souples)', 'fil humide'], s: ['baisser la buse de 5 à 10 °C', 'reprendre le profil par défaut du slicer, vérifier la rétraction', 'sécher le fil', 'ramasser les fils tombés (animaux !)'] },
    { n: 'Couches décalées', t: 'La pièce fait un escalier de travers', c: ['courroie ou poulie desserrée', 'débris sur un axe', 'la buse a heurté la pièce', 'quelqu’un (ou une patte) a poussé la machine'], s: ['retendre les courroies (elles doivent sonner grave quand on les pince)', 'serrer les poulies', 'nettoyer les axes', 'protéger l’accès à la machine'] },
    { n: 'Manque de matière', t: 'Trous, couches maigres, pièce fragile', c: ['buse partiellement bouchée', 'extrudeur mal serré ou encrassé', 'réglage du slicer', 'première couche trop écrasée'], s: ['vérifier que la bobine tourne librement', 'nettoyer l’extrudeur', 'revenir au profil par défaut', 'déboucher la buse selon la notice'] },
    { n: 'Boule de plastique', t: 'Un gros amas autour de la buse', c: ['la pièce s’est décollée, souvent au début, et la buse a continué à pousser'], s: ['arrêter l’impression', 'ne pas forcer sur les fils de la tête ; suivre la notice pour dégager à chaud', 'régler l’adhérence avant de relancer', 'surveiller les 5 à 10 premières minutes'] }
  ];

  function li(u, t) { return '<li><a href="' + u + '" target="_blank" rel="noopener">' + t + '</a></li>'; }
  var chips = host.querySelector('nav.chips');
  chips.innerHTML = Array.prototype.map.call(host.querySelectorAll('section'), function (s) { return '<a href="#' + s.id + '">' + s.querySelector('h2').textContent + '</a>'; }).join('');
  /* dôme en couches */
  function dome() {
    var v = +$('i3-h').value, H = 40, n = Math.round(H / v), shown = Math.max(1, Math.round(H / (v * 10)));
    var R = 160, base = 180, cx = 170, step = R / shown, s = '';
    for (var i = 0; i < shown; i++) {
      var y = (i + 0.5) * step, w = Math.sqrt(Math.max(0, R * R - y * y));
      s += '<rect class="i3-layer" x="' + (cx - w).toFixed(1) + '" y="' + (base - (i + 1) * step).toFixed(2) + '" width="' + (2 * w).toFixed(1) + '" height="' + step.toFixed(2) + '"/>';
    }
    s += '<path class="i3-ideal" d="M10 180 A160 160 0 0 1 330 180"/><line class="axis" x1="4" y1="180" x2="336" y2="180"/>';
    $('i3-dome').innerHTML = s;
    var f = function (x) { return x.toLocaleString('fr-FR', { maximumFractionDigits: 2 }); };
    $('i3-ho').textContent = f(v) + ' mm'; $('i3-n').textContent = n; $('i3-t').textContent = '× ' + f(0.2 / v);
  }
  $('i3-h').addEventListener('input', dome); dome();

  /* porte-à-faux */
  function over() {
    var a = +$('i3-a').value, t = Math.tan(a * Math.PI / 180), s = '', need = a > 45;
    for (var i = 0; i < 14; i++) {
      var y = 170 - (i + 1) * 10, x = 40 + i * 10 * Math.min(t, 1.9) * 0.95;
      s += '<rect class="i3-layer" x="' + x.toFixed(1) + '" y="' + y + '" width="46" height="9"/>';
      if (need && i > 0 && i % 2 === 0) s += '<line class="i3-sup" x1="' + (x + 38).toFixed(1) + '" y1="' + (y + 10) + '" x2="' + (x + 38).toFixed(1) + '" y2="170"/>';
    }
    s += '<line class="axis" x1="4" y1="171" x2="336" y2="171"/>';
    $('i3-ov').innerHTML = s;
    $('i3-ao').textContent = a + '°';
    $('i3-amsg').textContent = need ? 'Supports conseillés (en pointillés) : plus de matière, de temps et de finition.' : (a === 45 ? 'À la limite : ça passe souvent, mais la sous-face se dégrade.' : 'Chaque couche repose assez sur la précédente : pas de support.');
  }
  $('i3-a').addEventListener('input', over); over();

  onSeg('i3-fam', function (i) {
    var f = FAM[i];
    $('i3-famtxt').innerHTML = '<strong>' + f.n + '</strong> <span class="tag">' + f.k + '</span><p>' + f.p + '</p><p><b>Matériaux :</b> ' + f.m + '</p><p><b>+</b> ' + f.plus + '<br><b>−</b> ' + f.moins + '</p><p class="muted">Image mentale : ' + f.img + '</p>';
  });

  onSeg('i3-part', function (i) {
    var p = PARTS[i];
    Array.prototype.forEach.call($('i3-pr').querySelectorAll('g[data-p]'), function (g) { g.classList.toggle('on', +g.getAttribute('data-p') === i); });
    $('i3-parttxt').innerHTML = '<strong>' + p.n + '</strong><p>' + p.d + '</p><p class="muted">' + p.why + '</p>';
  });
  onSeg('i3-mat', function (i) {
    var m = MAT[i];
    $('i3-mattxt').innerHTML = '<strong>' + m.n + '</strong><p><b>Buse :</b> ' + m.b + ' · <b>Plateau :</b> ' + m.p + ' · <b>Caisson :</b> ' + m.c + '</p><p><b>Pour :</b> ' + m.ok + '</p><p><b>Limites :</b> ' + m.ko + '</p><p><span class="tag">' + m.v + '</span></p>';
  });
  onSeg('i3-bug', function (i) {
    var b = BUGS[i], l = function (a) { return '<ul>' + a.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul>'; };
    $('i3-bugtxt').innerHTML = '<strong>' + b.t + '</strong><p><b>Causes possibles</b></p>' + l(b.c) + '<p><b>À essayer, dans l’ordre</b></p>' + l(b.s);
  });
  onSeg('i3-z', function (i) {
    var ry = [13, 9, 3.5][i], rx = [11, 17, 22][i], s = '<rect class="i3-box" x="10" y="64" width="320" height="12" rx="2"/>';
    for (var k = 0; k < 9; k++) s += '<ellipse class="i3-layer" cx="' + (34 + k * 34) + '" cy="' + (64 - ry) + '" rx="' + rx + '" ry="' + ry + '"/>';
    $('i3-fl').innerHTML = s;
    $('i3-ztxt').textContent = ['Cordons ronds, séparés, qui se décollent facilement : rapproche la buse.', 'Cordons un peu aplatis qui se touchent, surface régulière : c’est ce qu’on veut.', 'Fil trop écrasé, translucide, bourrelets, parfois rien ne sort : éloigne la buse.'][i];
  });
  function infill() {
    var v = +$('i3-f').value, gap = 300 / Math.max(1, Math.round(v / 3)), s = '<rect class="i3-box" x="20" y="15" width="300" height="140" rx="4"/>';
    for (var x = 20 + gap / 2; x < 320; x += gap) s += '<line class="i3-in" x1="' + x.toFixed(1) + '" y1="23" x2="' + x.toFixed(1) + '" y2="147"/>';
    for (var y = 15 + gap / 2; y < 155; y += gap) s += '<line class="i3-in" x1="28" y1="' + y.toFixed(1) + '" x2="312" y2="' + y.toFixed(1) + '"/>';
    s += '<rect class="i3-wall" x="23" y="18" width="294" height="134" rx="3"/>';
    $('i3-inf').innerHTML = s; $('i3-fo').textContent = v + ' %';
    $('i3-fmsg').textContent = v < 10 ? 'Très léger : objets purement décoratifs, dessus parfois irrégulier.' : v <= 20 ? 'Le réglage courant : suffisant pour la plupart des objets.' : v <= 40 ? 'Pièces sollicitées : plus lourd et plus long.' : 'Beaucoup de matière et de temps ; ajouter des parois est souvent plus efficace.';
  }
  $('i3-f').addEventListener('input', infill); infill();
  function cost() {
    var n = function (id) { return Math.max(0, parseFloat(String($(id).value).replace(',', '.')) || 0); };
    var m = n('i3-g') / 1000 * n('i3-kg'), e = n('i3-hr') * n('i3-w') / 1000 * n('i3-kwh');
    var f = function (x) { return x.toLocaleString('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' €'; };
    $('i3-c1').textContent = f(m); $('i3-c2').textContent = f(e); $('i3-c3').textContent = f(m + e);
  }
  ['i3-g', 'i3-kg', 'i3-hr', 'i3-w', 'i3-kwh'].forEach(function (id) { $(id).addEventListener('input', cost); }); cost();
})();
