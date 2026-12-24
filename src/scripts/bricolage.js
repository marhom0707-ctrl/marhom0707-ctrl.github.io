/* Page Bricolage maison : exercice de tri, chasse d'eau, tableau électrique, chevilles, porte, dépannage. */
(function () {
  'use strict';
  var host = document.getElementById('p-bricolage');
  if (!host) return;
  var $ = function (id) { return document.getElementById(id); };

  function onSeg(id, fn) {
    var g = $(id); if (!g) return;
    g.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      Array.prototype.forEach.call(g.children, function (x) { x.setAttribute('aria-pressed', String(x === b)); });
      fn(+b.getAttribute('data-i'));
    });
    fn(0);
  }
  /* espace insécable avant les signes doubles : ils ne passent pas seuls à la ligne */
  function ins(t) { return t.replace(/ (?=[:;?!»])/g, '\u00a0'); }
  function ol(a) { return '<ol>' + a.map(function (x) { return '<li>' + ins(x) + '</li>'; }).join('') + '</ol>'; }
  function texte(x, y, t, ancre) { return '<text class="t tm ts" x="' + x + '" y="' + y + '"' + (ancre ? ' text-anchor="' + ancre + '"' : '') + '>' + t + '</text>'; }

  /* ---------- Je m'en occupe ou j'appelle ? (r : 0 = moi, 1 = professionnel) ---------- */
  var TRI = [
    { q: 'L’évier se vide très lentement.', r: 0, e: 'Zone verte. Ventouse, puis siphon : au pire, tu mouilles le sol.' },
    { q: 'Une odeur de gaz dans la cuisine.', r: 1, e: 'Zone rouge. Tu sors et tu appelles de dehors le 0 800 47 33 33.' },
    { q: 'Le mitigeur de la salle de bains goutte.', r: 0, e: 'Zone orange. Eau coupée, tu remplaces la cartouche.' },
    { q: 'Le tableau électrique sent le brûlé.', r: 1, e: 'Zone rouge. Coupe le courant au disjoncteur général et appelle un électricien.' },
    { q: 'Un radiateur est froid en haut et chaud en bas.', r: 0, e: 'Zone verte. Il y a de l’air dedans : une purge suffit.' },
    { q: 'Une fissure en escalier s’élargit sur un mur.', r: 1, e: 'Zone rouge. Le mur bouge : il faut un avis avant de reboucher.' },
    { q: 'La porte du placard est de travers.', r: 0, e: 'Zone verte. Les vis de la charnière servent à la régler.' },
    { q: 'Tu veux ajouter une prise dans la chambre.', r: 1, e: 'Remplacer à l’identique est possible. Tirer une nouvelle ligne demande un électricien.' },
    { q: 'La chasse d’eau coule sans arrêt.', r: 0, e: 'Zone verte ou orange. Eau coupée, tu nettoies ou remplaces le joint du clapet, ou tu règles le flotteur.' },
    { q: 'Le micro-ondes ne chauffe plus.', r: 1, e: 'Zone rouge. Son boîtier ne s’ouvre pas : une charge mortelle peut y rester, même débranché.' }
  ];
  (function () {
    var z = $('br-tri'), i = 0, ok = 0;
    function poser() {
      var t = TRI[i];
      z.innerHTML = '<p class="br-n">Situation ' + (i + 1) + ' sur ' + TRI.length + '</p><p class="br-q">' + t.q + '</p><div class="x-btnrow"><button type="button" class="btn ghost" data-r="0">Je m’en occupe</button><button type="button" class="btn ghost" data-r="1">J’appelle</button></div><div aria-live="polite"></div>';
    }
    function repondre(r) {
      var t = TRI[i], juste = r === t.r; if (juste) ok++;
      z.querySelector('.x-btnrow').remove();
      z.querySelector('[aria-live]').innerHTML = '<div class="x-msg"><strong>' + (juste ? 'Oui.' : 'Non.') + '</strong> ' + ins(t.e) + '</div><button type="button" class="btn" data-n>' + (i + 1 < TRI.length ? 'Suivante' : 'Voir le résultat') + '</button>';
      z.querySelector('[data-n]').focus({ preventScroll: true });
    }
    z.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      if (b.hasAttribute('data-r')) return repondre(+b.getAttribute('data-r'));
      if (b.hasAttribute('data-re')) { i = 0; ok = 0; return poser(); }
      i++;
      if (i < TRI.length) return poser();
      z.innerHTML = '<p class="br-q">' + ok + ' bonnes réponses sur ' + TRI.length + '</p><p>' + (ok === TRI.length ? 'Tu sais où t’arrêter : c’est la compétence la plus utile du cours.' : 'Reprends le tableau des trois zones, puis recommence.') + '</p><button type="button" class="btn" data-re>Recommencer</button>';
    });
    poser();
  })();

  /* ---------- Gouttes ---------- */
  function gouttes() {
    var n = +$('br-g').value, j = n * 1440 / 20 / 1000;
    var f = function (x, d) { return x.toLocaleString('fr-FR', { maximumFractionDigits: d }); };
    $('br-go').textContent = n;
    $('br-gj').textContent = f(j, 1) + ' L';
    $('br-ga').textContent = f(Math.round(j * 365 / 10) * 10, 0) + ' L';
  }
  $('br-g').addEventListener('input', gouttes); gouttes();

  /* ---------- Chasse d'eau : y = niveau de l'eau (haut du trop-plein : 72) ---------- */
  var WC = [
    { y: 86, t: 'Tout va bien', d: 'Le réservoir est plein. Le flotteur a fermé l’arrivée, le clapet bouche le fond. Aucun bruit, aucun filet d’eau dans la cuvette.' },
    { y: 140, leve: 1, rempli: 1, t: 'La chasse est tirée', d: 'Le bouton soulève le clapet, l’eau descend d’un coup. Le flotteur descend avec elle et ouvre l’arrivée. Quand le réservoir est presque vide, le clapet retombe et le remplissage recommence.' },
    { y: 100, fuite: 1, rempli: 1, ko: 'clapet', t: 'L’eau file sous le clapet', d: 'Le niveau reste sous le trop-plein et le réservoir se remplit sans fin. Joint du clapet durci ou entartré : nettoie-le, sinon change-le.' },
    { y: 70, trop: 1, rempli: 1, ko: 'flotteur', t: 'L’eau passe par le trop-plein', d: 'L’arrivée ne se ferme pas à temps. Baisse le flotteur avec sa vis de réglage. Si l’eau continue de couler, le robinet flotteur est entartré ou usé.' },
    { y: 164, ko: 'flotteur', haut: 1, t: 'Le réservoir reste vide', d: 'Vérifie d’abord que le robinet d’arrêt est ouvert. Ensuite, regarde si le flotteur est coincé en haut ou si l’arrivée est bouchée par le calcaire.' }
  ];
  onSeg('br-wcs', function (i) {
    var s = WC[i], fy = s.haut ? 86 : s.y, ko = function (n) { return s.ko === n ? ' br-ko' : ''; };
    var h = '<rect class="br-metal" x="70" y="34" width="200" height="142" rx="4"/>' +
      '<rect class="br-niv" x="72" y="' + s.y + '" width="196" height="' + (174 - s.y) + '"/>' +
      /* trop-plein : tube creux relié à la sortie */
      '<rect class="br-vide" x="118" y="72" width="14" height="104"/>' +
      '<path class="br-metal" d="M112 176 H200 V200 H112 Z"/>' +
      /* clapet et tige */
      '<path class="br-lig" d="M176 34 V' + (s.leve ? 146 : 164) + '"/><rect class="br-piece' + ko('clapet') + '" x="156" y="' + (s.leve ? 146 : 166) + '" width="40" height="10" rx="3"/>' +
      '<rect class="br-piece" x="166" y="24" width="20" height="10" rx="3"/>' +
      /* arrivée et flotteur */
      '<path class="br-lig" d="M300 52 H248 V' + (fy - 4) + '"/><rect class="br-piece' + ko('flotteur') + '" x="232" y="' + (fy - 8) + '" width="32" height="18" rx="6"/>';
    if (s.rempli) h += '<path class="br-jet" d="M222 58 V' + Math.max(66, s.y - 4) + '"/><path class="br-lig" d="M248 52 H222"/>';
    if (s.leve) h += '<path class="br-jet" d="M150 206 V228 M166 206 V230 M182 206 V228"/>';
    if (s.fuite) h += '<path class="br-jet" d="M176 180 V226" stroke-dasharray="3 8"/>';
    if (s.trop) h += '<path class="br-jet" d="M108 70 H125 V226" stroke-dasharray="3 8"/>';
    h += texte(64, 78, 'trop-plein', 'end') + '<path class="lead" d="M66 75 H118"/>' + texte(64, 174, 'clapet', 'end') + '<path class="lead" d="M66 171 H' + (s.leve ? 112 : 156) + '"/>' +
      texte(276, 100, 'flotteur') + texte(276, 44, 'arrivée d’eau') + texte(192, 22, 'bouton') + texte(208, 216, 'vers la cuvette');
    $('br-wcd').innerHTML = h;
    $('br-wct').innerHTML = '<strong>' + s.t + '</strong><p>' + s.d + '</p>';
  });

  /* ---------- Tableau électrique : un circuit en défaut fait couper le différentiel ---------- */
  (function () {
    var C = ['Prises du salon', 'Prises de la cuisine', 'Éclairage', 'Lave-linge', 'Four', 'Chambre'];
    var on, dif, faute = -1, trouve;
    var z = $('br-tab');
    function neuf() {
      var f; do { f = Math.floor(Math.random() * C.length); } while (f === faute);
      faute = f; on = C.map(function () { return true; }); dif = false; trouve = false;
      dessiner('Le différentiel est baissé : plus rien ne marche dans le logement.');
    }
    function levier(attr, nom, haut) {
      return '<button type="button" class="br-sw' + (attr === 'dif' ? ' br-dif' : '') + '" data-c="' + attr + '" aria-pressed="' + haut + '"><span>' + nom + '<small>' + (haut ? 'levé' : 'baissé') + '</small></span><i aria-hidden="true"></i></button>';
    }
    function dessiner(msg) {
      z.innerHTML = levier('dif', 'Interrupteur différentiel 30 mA', dif) + '<div class="br-circ">' + C.map(function (c, i) { return levier(i, c, on[i]); }).join('') + '</div>' +
        '<div class="x-msg" aria-live="polite">' + msg + '</div>' + (trouve ? '<div class="x-btnrow"><button type="button" class="btn" data-c="neuf">Nouvelle panne</button></div>' : '');
    }
    z.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      var c = b.getAttribute('data-c'), msg;
      if (c === 'neuf') { neuf(); return; }
      if (c === 'dif') {
        if (dif) { dif = false; msg = 'Tu as baissé le différentiel.'; }
        else if (on[faute]) msg = 'Il retombe aussitôt : le circuit en défaut est encore levé. ' + (on.every(Boolean) ? 'Commence par baisser tous les circuits.' : 'Baisse aussi les circuits encore levés.');
        else { dif = true; msg = 'Le différentiel tient. Remonte maintenant les circuits, un par un.'; }
      } else {
        var i = +c; on[i] = !on[i];
        if (on[i] && dif && i === faute) {
          dif = false; trouve = true; on[i] = false;
          msg = '<strong>Trouvé : ' + C[i] + '.</strong> Le différentiel a coupé quand tu as remonté ce circuit. Laisse-le baissé, relève le différentiel et les autres circuits, puis débranche les appareils de ce circuit.';
        } else if (dif) msg = on[i] ? C[i] + ' : le différentiel tient, ce circuit va bien.' : C[i] + ' est coupé.';
        else if (on.some(Boolean)) msg = on[i] ? 'Le différentiel est baissé : remonter un circuit ne montre rien pour l’instant.' : 'Continue : baisse tous les circuits.';
        else msg = 'Tous les circuits sont baissés. Relève le différentiel.';
      }
      dessiner(msg);
      var r = z.querySelector('[data-c="' + c + '"]'); if (r) r.focus({ preventScroll: true });
    });
    neuf();
  })();

  /* ---------- Chevilles : [mur][charge] ---------- */
  var MUR = [
    { n: 'Plaque de plâtre', c: ['Cheville autoforeuse', 'Cheville métallique à expansion (type Molly)', 'Plusieurs chevilles Molly, espacées d’au moins 30 cm', 'Fixation dans l’ossature ou le mur porteur'],
      d: ['Elle se visse directement dans la plaque, sans perçage préalable.', 'Ses pattes s’ouvrent derrière la plaque. Une pince à expansion la pose proprement.', 'Répartis le poids, et visse dans les montants métalliques chaque fois que c’est possible.', 'La plaque seule ne suffit pas. Il faut un renfort derrière, ou traverser jusqu’au mur porteur : demande un avis.'] },
    { n: 'Brique ou parpaing creux', c: ['Cheville nylon universelle', 'Cheville nylon à déformation', 'Scellement chimique avec tamis', 'Scellement chimique avec tamis'],
      d: ['Prends un modèle qui se noue dans le vide.', 'Elle se noue dans l’alvéole. Perce sans percussion pour ne pas casser les cloisons de la brique.', 'Le tamis retient la résine, qui durcirait sinon au fond du vide.', 'Demande un avis avant de poser : la brique elle-même peut casser.'] },
    { n: 'Béton, brique pleine, pierre', c: ['Cheville nylon', 'Cheville nylon à expansion', 'Cheville à expansion longue, ou à frapper', 'Goujon d’ancrage ou scellement chimique'],
      d: ['Un petit diamètre suffit, 5 à 6 mm.', 'Elle gonfle quand la vis avance et serre les bords du trou.', 'Compte 6 à 8 mm de diamètre. Perce avec percussion et aspire bien la poussière.', 'Le mur est solide, la pose doit l’être aussi : respecte la profondeur et le temps de prise du fabricant.'] },
    { n: 'Carreau de plâtre, béton cellulaire', c: ['Cheville nylon longue', 'Cheville à visser pour matériau friable', 'Cheville spéciale béton cellulaire, ou scellement chimique', 'Avis d’un professionnel'],
      d: ['Plus elle est longue, plus elle trouve de matière.', 'Son grand filetage mord dans la matière tendre sans l’écraser. Perce sans percussion.', 'Vérifie que l’emballage cite bien ton matériau.', 'Le matériau s’effrite sous une forte charge.'] }
  ];
  var mur = 0, kg = 0;
  function dessinMur() {
    var h = '', creux = mur === 0 || mur === 1, g = 90, d;
    if (mur === 0) { d = 24; h += '<rect class="br-plein" x="90" y="12" width="24" height="126"/><rect class="br-vide" x="114" y="12" width="110" height="126"/>' + texte(102, 148, 'plaque', 'middle') + texte(190, 132, 'vide', 'middle'); }
    else if (mur === 1) { d = 18; h += '<rect class="br-plein" x="90" y="12" width="170" height="126"/><rect class="br-vide" x="108" y="22" width="60" height="106"/><rect class="br-vide" x="182" y="22" width="60" height="106"/>' + texte(138, 122, 'vide', 'middle'); }
    else {
      h += '<rect class="' + (mur === 2 ? 'br-plein' : 'br-metal') + '" x="90" y="12" width="170" height="126"/>';
      for (var k = 0; k < 26; k++) h += '<circle class="br-vide" cx="' + (100 + (k * 47) % 152) + '" cy="' + (20 + (k * 29) % 110) + '" r="' + (mur === 2 ? 1.5 : 3) + '"/>';
    }
    if (mur === 0 && kg === 3) h += '<rect class="br-plein" x="224" y="12" width="60" height="126"/>' + texte(254, 104, 'mur porteur', 'middle') + '<rect class="br-chev" x="222" y="69" width="42" height="12" rx="3"/><path class="br-vis" d="M60 75 H262"/>';
    else if (creux && kg >= 2 && mur === 1) h += '<rect class="br-chev" x="90" y="66" width="76" height="18" rx="4"/><path class="br-vis" d="M60 75 H160"/>';
    else if (mur === 0 && kg === 0) h += '<path class="br-chev" d="M88 64 H116 L138 75 L116 86 H88 Z"/><path class="br-vis" d="M60 75 H134"/>';
    else if (creux) {
      (mur === 0 && kg === 2 ? [45, 105] : [75]).forEach(function (y) {
        h += '<rect class="br-chev" x="' + (g - 3) + '" y="' + (y - 6) + '" width="' + (d + 5) + '" height="12" rx="2"/>' +
          '<path class="br-chl" d="M' + (g + d + 3) + ' ' + (y - 5) + ' L' + (g + d + 9) + ' ' + (y - 22) + ' L' + (g + d + 42) + ' ' + (y - 3) + ' M' + (g + d + 3) + ' ' + (y + 5) + ' L' + (g + d + 9) + ' ' + (y + 22) + ' L' + (g + d + 42) + ' ' + (y + 3) + '"/>' +
          '<path class="br-vis" d="M60 ' + y + ' H' + (g + d + 48) + '"/>';
      });
    } else {
      var L = [44, 58, 80, 100][kg], e = [5, 6, 8, 9][kg];
      h += '<path class="br-chev" d="M90 ' + (75 - e) + ' H' + (90 + L * .5) + ' L' + (90 + L) + ' ' + (75 - e - 5) + ' V' + (75 + e + 5) + ' L' + (90 + L * .5) + ' ' + (75 + e) + ' H90 Z"/><path class="br-vis" d="M60 75 H' + (86 + L) + '"/>';
    }
    h += (mur === 0 && kg === 2 ? [45, 105] : [75]).map(function (y) { return '<rect class="br-piece" x="54" y="' + (y - 8) + '" width="7" height="16" rx="2"/>'; }).join('') + texte(48, 78, 'vis', 'end');
    $('br-mud').innerHTML = h;
    $('br-mut').innerHTML = '<strong>' + MUR[mur].c[kg] + '</strong> <span class="tag">' + MUR[mur].n + '</span><p>' + MUR[mur].d[kg] + '</p>';
  }
  onSeg('br-mur', function (i) { mur = i; dessinMur(); });
  onSeg('br-kg', function (i) { kg = i; dessinMur(); });

  /* ---------- Porte ---------- */
  var PORTE = [
    { z: '<path class="br-kol" d="M150 200 H206"/><circle class="br-ko" cx="112" cy="52" r="7"/>', t: 'Elle frotte en bas', s: ['Resserrer les vis du gond du haut.', 'Si elles tournent dans le vide, refaire le trou (voir plus bas).', 'Glisser une rondelle sur chaque gond pour remonter la porte. Dégonde-la à deux.', 'En dernier recours, poncer ou raboter la partie qui frotte.'] },
    { z: '<path class="br-kol" d="M208 30 V92"/><circle class="br-ko" cx="112" cy="52" r="7"/>', t: 'Elle frotte contre le cadre', s: ['Resserrer les vis des gonds.', 'Repérer l’endroit exact : du papier carbone, ou une trace de crayon gras, marque la zone.', 'Poncer un peu à cet endroit, dans le sens du bois, et réessayer souvent.', 'Repeindre ou vernir le bois mis à nu, sinon il reprendra l’humidité.'] },
    { z: '<circle class="br-ko" cx="112" cy="52" r="7"/><circle class="br-ko" cx="112" cy="168" r="7"/>', t: 'Elle grince', s: ['Soulever un peu la porte, à deux.', 'Nettoyer l’axe des gonds avec un chiffon.', 'Mettre un peu de graisse ou de lubrifiant, puis ouvrir et fermer plusieurs fois.'] },
    { z: '<rect class="br-ko" x="207" y="100" width="9" height="26" rx="2"/>', t: 'Elle ne reste pas fermée', s: ['Regarder si le pêne (la languette) tombe en face du trou de la gâche (la plaque du cadre).', 'Colorer le pêne au crayon gras et fermer : la trace montre le décalage.', 'Desserrer la gâche, la déplacer, la revisser. Pour un ou deux millimètres, limer le trou.', 'Si le décalage est en hauteur, vérifier d’abord les gonds.'] }
  ];
  onSeg('br-ps', function (i) {
    var p = PORTE[i];
    $('br-pd').innerHTML = '<path class="br-lig" d="M104 206 V20 H216 V206"/><path class="axis" d="M20 208 H320" style="stroke:var(--metal-edge)"/><rect class="br-metal" x="112" y="28" width="96" height="172"/><circle class="br-piece" cx="196" cy="113" r="5"/><rect class="br-piece" x="106" y="44" width="10" height="16" rx="2"/><rect class="br-piece" x="106" y="160" width="10" height="16" rx="2"/>' + p.z +
      texte(94, 55, 'gond du haut', 'end') + texte(94, 171, 'gond du bas', 'end') + texte(186, 116, 'poignée', 'end') + texte(224, 116, 'gâche');
    $('br-pt').innerHTML = '<strong>' + p.t + '</strong>' + ol(p.s);
  });

  /* ---------- Dépannage ---------- */
  var BUGS = [
    { n: 'Plus de courant', z: 'o', s: ['Regarder si les voisins ont du courant : sinon, c’est une panne du réseau.', 'Au tableau, chercher la manette baissée.', 'Un circuit seul : débrancher ses appareils, relever une fois.', 'Le différentiel : baisser tous les circuits, le relever, remonter un par un.', 'S’il ne tient pas avec tout débranché, appeler un électricien.'] },
    { n: 'Fuite d’eau', z: 'o', s: ['Fermer le robinet d’arrêt ou le robinet général.', 'Couper le courant si l’eau approche d’une prise.', 'Sécher, puis passer un papier absorbant sur chaque raccord : le premier mouillé est la source.', 'Resserrer doucement le raccord, sinon changer le joint.', 'Fuite dans un mur ou un plafond : appeler.'] },
    { n: 'Évier bouché', z: 'v', s: ['Boucher le trop-plein, utiliser la ventouse.', 'Démonter et nettoyer le siphon, un seau dessous.', 'Passer le furet dans le tuyau du mur.', 'Si plusieurs appareils se bouchent ensemble, la canalisation commune est en cause : prévenir le syndic ou appeler.'] },
    { n: 'WC qui coulent', z: 'v', s: ['Ouvrir le réservoir et regarder le niveau.', 'Eau au niveau du trop-plein : baisser le flotteur.', 'Eau plus basse : nettoyer ou changer le joint du clapet.', 'Pièces cassées : remplacer le mécanisme complet.'] },
    { n: 'Plus d’eau chaude', z: 'o', s: ['Vérifier le disjoncteur du chauffe-eau.', 'Mettre le contacteur heures creuses en marche forcée.', 'Attendre quelques heures.', 'Chaudière : lire la pression et le code affiché, puis la notice.', 'Toujours froid : appeler.'] },
    { n: 'Radiateur froid', z: 'v', s: ['Vérifier que le robinet est ouvert.', 'Froid en haut : purger.', 'Froid partout, seul dans ce cas : débloquer l’axe du robinet thermostatique.', 'Tous froids : regarder la chaudière et sa pression.'] },
    { n: 'Prise morte', z: 'o', s: ['Essayer un autre appareil.', 'Vérifier le disjoncteur du circuit.', 'Prise noircie ou chaude : couper le circuit et appeler.', 'Sinon : couper au général, mesurer l’absence de tension, resserrer les fils ou remplacer la prise.'] },
    { n: 'Clé cassée', z: 'o', s: ['Ne pas insérer le double : il pousserait le morceau au fond.', 'Remettre le cylindre dans la position où la clé entre et sort.', 'Tirer le morceau avec une pince fine s’il dépasse.', 'Sinon, appeler un serrurier et demander le prix avant qu’il se déplace.'] }
  ];
  $('br-bug').innerHTML = BUGS.map(function (b, i) { return '<button type="button" class="btn ghost" data-i="' + i + '" aria-pressed="' + (i === 0) + '">' + b.n + '</button>'; }).join('');
  var ZONES = { v: 'Zone verte', o: 'Zone orange' };
  onSeg('br-bug', function (i) {
    var b = BUGS[i];
    $('br-bugt').innerHTML = '<strong>' + b.n + '</strong> <span class="tag"><span class="br-z ' + b.z + '">' + ZONES[b.z] + '</span></span>' + ol(b.s);
  });
})();
