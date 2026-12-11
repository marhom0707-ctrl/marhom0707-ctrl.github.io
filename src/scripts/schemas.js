/* Schémas interactifs ajoutés aux cours.
   Aucun texte de cours n'est recopié ici : les phrases affichées sont relues dans la page, au moment de l'affichage,
   à partir de leur début (fonction phrase). Si un début n'est plus trouvé, la phrase est simplement omise
   et un avertissement est écrit dans la console. */
(function () {
  'use strict';
  var D = document;
  var $ = function (id) { return D.getElementById(id); };
  function safe(name, fn) { try { fn(); } catch (e) { if (window.console) console.error('schemas.js [' + name + ']', e); } }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function sp(s) { return String(s).replace(/\s+/g, ' ').trim(); }

  /* texte d'une section sans nos propres blocs, avec une espace entre les éléments */
  function texte(sec) {
    var c = sec.cloneNode(true), i, x;
    x = c.querySelectorAll('.nd');
    for (i = 0; i < x.length; i++) x[i].parentNode.removeChild(x[i]);
    x = c.querySelectorAll('p,li,td,th,h2,h3,div,dt,dd,figcaption,text,summary,tr');
    for (i = 0; i < x.length; i++) x[i].appendChild(D.createTextNode(' '));
    return sp(c.textContent);
  }
  /* phrase du cours : de `debut` jusqu'au premier point (ou jusqu'à `fin`, si donné) dans la section `sid`.
     Si `debut` se termine déjà par un point, la phrase est `debut` lui-même. */
  function phrase(sid, debut, fin) {
    var s = $(sid);
    if (!s) return null;
    var t = texte(s), a = t.indexOf(debut);
    if (a < 0) { if (window.console) console.warn('schemas.js : début introuvable', sid, debut); return null; }
    if (fin) {
      var b = t.indexOf(fin, a);
      if (b < 0) { if (window.console) console.warn('schemas.js : fin introuvable', sid, fin); return null; }
      return t.slice(a, b + fin.length);
    }
    if (/[.!?]$/.test(debut)) return debut;
    var m = /[.!?](?=\s|$)/.exec(t.slice(a + debut.length));
    return m ? t.slice(a, a + debut.length + m.index + 1) : t.slice(a);
  }
  function bloc(id, titre, html) {
    var d = D.createElement('div');
    d.className = 'nd'; d.id = id;
    d.innerHTML = (titre ? '<h3 class="nd-t">' + esc(titre) + '</h3>' : '') + html;
    return d;
  }
  function lien(page, sid, texte) {
    return '<a class="xlink" href="#' + page + '" data-go="' + page + ':' + sid + '">' + esc(texte) + '</a>';
  }
  /* rangées de boutons exclusifs : onChoix(clé) */
  function boutons(conteneur, onChoix) {
    conteneur.addEventListener('click', function (e) {
      var b = e.target.closest && e.target.closest('button[data-k]');
      if (!b || !conteneur.contains(b)) return;
      Array.prototype.forEach.call(conteneur.querySelectorAll('button[data-k]'), function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
      onChoix(b.getAttribute('data-k'), b);
    });
  }

  /* ============ 1. Automobile : toucher une pièce du moteur ============ */
  safe('pieces', function () {
    var svg = $('eng');
    if (!svg) return;
    var dl = svg.closest('section').querySelector('dl.parts');
    if (!dl) return;
    var NS = 'http://www.w3.org/2000/svg';
    function zone(x, y, w, h) {
      var r = D.createElementNS(NS, 'rect');
      r.setAttribute('x', x); r.setAttribute('y', y); r.setAttribute('width', w); r.setAttribute('height', h);
      r.setAttribute('fill', 'transparent'); svg.appendChild(r); return r;
    }
    var bougie = svg.querySelector('rect[x="176"][y="14"]');
    var parts = [
      { nom: 'Piston', els: [$('piston')] },
      { nom: 'Bielle', els: [$('rod'), $('rod2'), $('wp')] },
      { nom: 'Vilebrequin', els: [$('disc'), $('big')] },
      { nom: 'Soupapes', els: [$('vIn'), $('vEx')], cibles: [zone(138, 20, 24, 56), zone(198, 20, 24, 56)] },
      { nom: 'Bougie', els: [bougie], cibles: [zone(170, 12, 20, 62)] }
    ];
    var dts = dl.querySelectorAll('dt'), dds = dl.querySelectorAll('dd'), cur = -1;
    function choisir(i) {
      cur = (cur === i) ? -1 : i;
      parts.forEach(function (p, k) {
        p.els.forEach(function (el) { if (el) el.classList.toggle('nd-sel', k === cur); });
        if (dts[k]) { dts[k].classList.toggle('nd-on', k === cur); dds[k].classList.toggle('nd-on', k === cur); dts[k].setAttribute('aria-pressed', k === cur ? 'true' : 'false'); }
      });
    }
    function activer(el, k) {
      el.addEventListener('click', function () { choisir(k); });
      el.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); choisir(k); } });
    }
    parts.forEach(function (p, k) {
      var cibles = (p.cibles || []).concat(p.els.filter(Boolean));
      cibles.forEach(function (el, j) {
        el.style.cursor = 'pointer';
        el.addEventListener('click', function () { choisir(k); });
        if (j === 0) {
          el.setAttribute('tabindex', '0'); el.setAttribute('role', 'button'); el.setAttribute('aria-label', p.nom);
          el.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); choisir(k); } });
        }
      });
      if (dts[k]) {
        dts[k].setAttribute('tabindex', '0'); dts[k].setAttribute('role', 'button'); dts[k].setAttribute('aria-pressed', 'false'); dts[k].classList.add('nd-dt');
        activer(dts[k], k);
      }
    });
    var aide = D.createElement('p');
    aide.className = 'nd-aide'; aide.textContent = 'Touche une pièce du schéma, ou un mot de la liste, pour la repérer.';
    svg.closest('figure').insertAdjacentElement('afterend', aide);
  });

  /* ============ 2. Automobile : vue d'ensemble de la voiture ============ */
  safe('voiture', function () {
    var pe = $('p-automobile'), hd = pe && pe.querySelector('header');
    if (!hd) return;
    var SYS = [
      { k: 'configs', n: 'Moteur', z: 'moteur', debut: 'Un moteur porte le nom de la disposition de ses cylindres.' },
      { k: 'distribution', n: 'Distribution', z: 'moteur', debut: 'Les soupapes ne s’ouvrent pas toutes seules.' },
      { k: 'huile', n: 'Huile', z: 'moteur', debut: 'L’huile moteur a cinq rôles' },
      { k: 'refroidissement', n: 'Refroidissement', z: 'moteur', debut: 'La combustion monte à plus de 2 000 °C' },
      { k: 'alimentation', n: 'Alimentation', z: 'moteur', debut: 'Quand tu appuies sur l’accélérateur' },
      { k: 'transmission', n: 'Transmission', z: 'boite', debut: 'Le moteur produit de la puissance, mais il ne peut ni s’arrêter' },
      { k: 'freins', n: 'Freins', z: 'roues', debut: 'Un frein fait deux choses' },
      { k: 'direction', n: 'Direction', z: 'avant', debut: 'Le volant tourne beaucoup, les roues très peu.' },
      { k: 'suspension', n: 'Suspension', z: 'roues', debut: 'Sans suspension, chaque bosse de la route', fin: 'la roue décollerait du sol' },
      { k: 'echappement', n: 'Échappement', z: 'echap', debut: 'Quand une soupape d’échappement s’ouvre' },
      { k: 'electricite', n: 'Électricité', z: 'bat', debut: 'Trois pièces, trois rôles.', fin: 'alimente le démarreur.' }
    ];
    var h = '<figure class="fig nd-voit"><svg viewBox="0 0 320 180" role="img" aria-label="Voiture vue de dessus, l’avant à gauche : moteur, boîte, direction, roues, échappement et batterie">' +
      '<g class="nd-roue" data-z="roues"><rect x="62" y="22" width="48" height="16" rx="4"/><rect x="62" y="142" width="48" height="16" rx="4"/><rect x="214" y="22" width="48" height="16" rx="4"/><rect x="214" y="142" width="48" height="16" rx="4"/></g>' +
      '<rect class="nd-caisse" x="24" y="34" width="276" height="112" rx="44"/>' +
      '<rect class="nd-z" data-z="moteur" x="40" y="50" width="76" height="80" rx="14"/><text class="t tm ts" x="78" y="96" text-anchor="middle">moteur</text>' +
      '<rect class="nd-z" data-z="boite" x="124" y="72" width="56" height="36" rx="8"/><text class="t tm ts" x="152" y="94" text-anchor="middle">boîte</text>' +
      '<line class="nd-z nd-l" data-z="avant" x1="86" y1="30" x2="86" y2="150"/>' +
      '<rect class="nd-z" data-z="bat" x="46" y="54" width="24" height="12" rx="3"/>' +
      '<path class="nd-z nd-l" data-z="echap" d="M116 118 H200 V132 H292" fill="none"/>' +
      '<line class="nd-ax" x1="180" y1="90" x2="238" y2="90"/>' +
      '<text class="t tm ts" x="28" y="172">avant</text></svg>' +
      '<figcaption class="cap">Choisis un système : la zone concernée s’allume et une phrase du cours s’affiche.</figcaption></figure>' +
      '<div class="nd-opts" role="group" aria-label="Systèmes de la voiture">' +
      SYS.map(function (s) { return '<button type="button" class="nd-b" data-k="' + s.k + '" aria-pressed="false">' + esc(s.n) + '</button>'; }).join('') +
      '</div><div class="nd-out" aria-live="polite"><p class="nd-ph">Choisis un système.</p></div>';
    var b = bloc('nd-voiture', 'Vue d’ensemble de la voiture', h);
    hd.appendChild(b);
    var out = b.querySelector('.nd-out'), zs = b.querySelectorAll('[data-z]');
    boutons(b.querySelector('.nd-opts'), function (k) {
      var s = SYS.filter(function (x) { return x.k === k; })[0];
      Array.prototype.forEach.call(zs, function (z) { z.classList.toggle('nd-on', z.getAttribute('data-z') === s.z); });
      var t = phrase(s.k, s.debut, s.fin);
      out.innerHTML = '<p class="nd-ph">' + (t ? esc(t) : '') + '</p><p class="nd-lk">' + lien('automobile', s.k, 'Ouvrir le chapitre : ' + s.n) + '</p>';
    });
  });

  /* ============ 3. Automobile : ce que tu constates, la cause (d'après les tableaux du cours) ============ */
  safe('symptomes', function () {
    ['refroidissement', 'electricite'].forEach(function (sid) {
      var s = $(sid);
      if (!s) return;
      var table = Array.prototype.filter.call(s.querySelectorAll('table'), function (t) { return /constates/i.test(t.textContent); })[0];
      if (!table) return;
      var ths = table.querySelectorAll('th'), rows = Array.prototype.slice.call(table.querySelectorAll('tbody tr'));
      var libCause = ths.length > 1 ? sp(ths[1].textContent) : 'Cause probable';
      var h = '<p class="nd-q">Ce que tu constates :</p><div class="nd-opts nd-col" role="group">' +
        rows.map(function (r, i) { return '<button type="button" class="nd-b" data-k="' + i + '" aria-pressed="false">' + esc(sp(r.cells[0].textContent)) + '</button>'; }).join('') +
        '</div><div class="nd-out" aria-live="polite"><p class="nd-ph">Choisis ce que tu constates : la ligne correspondante du tableau s’allume.</p></div>';
      var b = bloc('nd-sym-' + sid, null, h);
      var ancre = table.closest('.scroll') || table;
      ancre.parentNode.insertBefore(b, ancre);
      var out = b.querySelector('.nd-out');
      boutons(b.querySelector('.nd-opts'), function (k) {
        rows.forEach(function (r, i) { r.classList.toggle('nd-hl', i === +k); });
        out.innerHTML = '<p class="nd-ph"><b>' + esc(libCause) + ' : </b>' + rows[+k].cells[1].innerHTML + '</p>';
      });
    });
  });

  /* ============ 4. Cryptographie : Vigenère pas à pas ============ */
  safe('vigenere', function () {
    var kin = $('v-key'), min = $('v-in');
    if (!kin || !min) return;
    function lettres(s) { return s.normalize('NFD').replace(/[̀-ͯ]/g, '').toUpperCase().replace(/[^A-Z]/g, ''); }
    var A = 65, pas = 0;
    var b = bloc('nd-vig', 'Pas à pas', '<div class="nd-vstrip" id="nd-vs" aria-hidden="true"></div><div class="nd-out" id="nd-vo" aria-live="polite"></div>' +
      '<div class="ctrl"><button type="button" class="btn ghost" id="nd-vp">Précédent</button><button type="button" class="btn" id="nd-vn">Suivant</button><button type="button" class="btn ghost" id="nd-vr">Recommencer</button></div>');
    kin.closest('figure').insertAdjacentElement('afterend', b);
    function rendre() {
      var key = lettres(kin.value), msg = lettres(min.value), vs = $('nd-vs'), vo = $('nd-vo');
      if (!key || !msg) { vs.innerHTML = ''; vo.innerHTML = '<p class="nd-ph">Entre un mot-clé et un message plus haut.</p>'; $('nd-vp').disabled = true; $('nd-vn').disabled = true; return; }
      if (pas > msg.length) pas = msg.length;
      var h = '', i;
      for (i = 0; i < msg.length; i++) {
        var r = (msg.charCodeAt(i) - A + key.charCodeAt(i % key.length) - A) % 26;
        h += '<span class="nd-vl' + (i === pas - 1 ? ' nd-cur' : '') + '"><i>' + msg.charAt(i) + '</i><u>' + key.charAt(i % key.length) + '</u><b>' + (i < pas ? String.fromCharCode(A + r) : '·') + '</b></span>';
      }
      vs.innerHTML = h;
      if (pas === 0) vo.innerHTML = '<p class="nd-ph">Message en haut, lettre de la clé au milieu, lettre codée en bas. Appuie sur Suivant.</p>';
      else {
        var j = pas - 1, m2 = msg.charCodeAt(j) - A, c2 = key.charCodeAt(j % key.length) - A, s2 = m2 + c2, r2 = s2 % 26;
        vo.innerHTML = '<p class="nd-ph">Lettre ' + pas + ' sur ' + msg.length + ' : <b>' + msg.charAt(j) + '</b> (' + m2 + '). Clé : <b>' + key.charAt(j % key.length) + '</b> = ' + c2 + ' crans. ' +
          msg.charAt(j) + ' + ' + c2 + ' = ' + s2 + (s2 > 25 ? ', moins 26 : ' + r2 : '') + ' → <b>' + String.fromCharCode(A + r2) + '</b>.</p>';
      }
      $('nd-vp').disabled = pas === 0; $('nd-vn').disabled = pas >= msg.length;
    }
    $('nd-vn').addEventListener('click', function () { pas++; rendre(); });
    $('nd-vp').addEventListener('click', function () { if (pas > 0) pas--; rendre(); });
    $('nd-vr').addEventListener('click', function () { pas = 0; rendre(); });
    [kin, min].forEach(function (el) { el.addEventListener('input', function () { pas = 0; rendre(); }); });
    rendre();
  });

  /* ============ 5. Cryptographie : frise des dates ============ */
  safe('frise', function () {
    var pe = $('p-cryptographie'), hd = pe && pe.querySelector('header');
    if (!hd) return;
    var EV = [
      { d: 'César', s: 'c-cesar', debut: 'César utilisait ce décalage de 3' },
      { d: 'IXe s.', s: 'c-cesar', debut: 'Au IXe siècle, le savant arabe Al-Kindi' },
      { d: 'XVIe s.', s: 'c-vigenere', debut: 'Dans le chiffre de Vigenère (XVIe siècle)' },
      { d: '1854', s: 'c-vigenere', debut: 'Charles Babbage le casse vers 1854' },
      { d: '1863', s: 'c-vigenere', debut: 'Charles Babbage le casse vers 1854' },
      { d: '1932', s: 'c-enigma', debut: 'Marian Rejewski reconstitue le câblage interne d’Enigma' },
      { d: '1938', s: 'c-enigma', debut: 'Les Polonais construisent une machine pour tester les réglages' },
      { d: 'Été 1939', s: 'c-enigma', debut: 'Ils transmettent leurs travaux aux Français et aux Britanniques.' },
      { d: '1939-1940', s: 'c-enigma', debut: 'Alan Turing, avec Gordon Welchman' },
      { d: '1977', s: 'c-rsa', debut: 'RSA porte les initiales de ses inventeurs' },
      { d: '1994', s: 'c-quantique', debut: 'En 1994, le mathématicien Peter Shor' },
      { d: '2024', s: 'c-quantique', debut: 'D’où la course à la cryptographie post-quantique' }
    ];
    var h = '<div class="nd-opts" role="group" aria-label="Dates">' +
      EV.map(function (e, i) { return '<button type="button" class="nd-b" data-k="' + i + '" aria-pressed="false">' + esc(e.d) + '</button>'; }).join('') +
      '</div><div class="nd-out" aria-live="polite"><p class="nd-ph">Choisis une date.</p></div>';
    var b = bloc('nd-frise', 'Les dates à retenir', h);
    hd.appendChild(b);
    var out = b.querySelector('.nd-out');
    boutons(b.querySelector('.nd-opts'), function (k) {
      var e = EV[+k], t = phrase(e.s, e.debut);
      out.innerHTML = '<p class="nd-ph"><b>' + esc(e.d) + ' : </b>' + (t ? esc(t) : '') + '</p><p class="nd-lk">' + lien('cryptographie', e.s, 'Relire le chapitre') + '</p>';
    });
  });

  /* ============ 6. Mythologie : arbre cliquable ============ */
  safe('arbre', function () {
    var pe = $('p-mythologie'), hd = pe && pe.querySelector('header');
    if (!hd) return;
    function carte(nom) {
      var cs = D.querySelectorAll('#my-olympe .my-card'), i;
      for (i = 0; i < cs.length; i++) {
        var h3 = cs[i].querySelector('h3');
        if (h3 && sp(h3.childNodes[0].textContent) === nom) return sp(cs[i].querySelector('.dom').textContent) + '. ' + sp(cs[i].querySelectorAll('p')[1].textContent);
      }
      return null;
    }
    var N = {
      chaos: ['Chaos', 'my-origines', 'Au départ, il y a le Chaos'],
      gaia: ['Gaïa', 'my-origines', 'Gaïa, la Terre'],
      tartare: ['Tartare', 'my-origines', 'Tartare, les profondeurs sous la terre'],
      eros: ['Éros', 'my-origines', 'Éros, le désir'],
      ouranos: ['Ouranos', 'my-origines', 'Gaïa fait ensuite naître toute seule Ouranos'],
      titans: ['Titans', 'my-titans', 'Les Titans sont les six garçons'],
      cyclopes: ['Cyclopes', 'my-origines', 'les trois Cyclopes', 'au milieu du front'],
      hecato: ['Hécatonchires', 'my-origines', 'les trois Hécatonchires'],
      cronos: ['Cronos', 'my-cronos', 'Alors il prend les devants'],
      rhea: ['Rhéa', 'my-titans', 'Sœur et épouse de Cronos'],
      hestia: ['Hestia', 'my-olympe', null, null, 'Hestia'],
      demeter: ['Déméter', 'my-olympe', null, null, 'Déméter'],
      hera: ['Héra', 'my-olympe', null, null, 'Héra'],
      hades: ['Hadès', 'my-olympe', 'Il est frère de Zeus, mais il vit aux Enfers'],
      poseidon: ['Poséidon', 'my-olympe', null, null, 'Poséidon'],
      zeus: ['Zeus', 'my-olympe', null, null, 'Zeus'],
      styx: ['Styx', 'my-enfers', 'Pour y entrer, les morts traversent le Styx'],
      charon: ['Charon', 'my-enfers', 'Le passeur Charon se fait payer'],
      cerbere: ['Cerbère', 'my-enfers', 'À l’entrée, Cerbère'],
      elysees: ['Champs Élysées', 'my-enfers', 'Les justes vont aux Champs Élysées.'],
      asphodeles: ['Prairies d’Asphodèles', 'my-enfers', 'La grande majorité, les gens ordinaires']
    };
    var ROWS = [
      ['Au départ', ['chaos']], ['', ['gaia', 'tartare', 'eros']], ['', ['ouranos']], ['Leurs enfants', ['titans', 'cyclopes', 'hecato']],
      ['Parmi les Titans', ['cronos', 'rhea']], ['Les enfants de Cronos et Rhéa', ['hestia', 'demeter', 'hera', 'hades', 'poseidon', 'zeus']],
      ['Les Enfers', ['styx', 'charon', 'cerbere', 'elysees', 'asphodeles']]
    ];
    var h = '<div class="nd-arbre">' + ROWS.map(function (r, i) {
      return (i ? '<div class="nd-fl" aria-hidden="true">↓</div>' : '') + '<div class="nd-rang">' + (r[0] ? '<span class="nd-rl">' + esc(r[0]) + '</span>' : '') +
        '<div class="nd-opts">' + r[1].map(function (k) { return '<button type="button" class="nd-b" data-k="' + k + '" aria-pressed="false">' + esc(N[k][0]) + '</button>'; }).join('') + '</div></div>';
    }).join('') + '</div><div class="nd-out" aria-live="polite"><p class="nd-ph">Choisis un nom.</p></div>';
    var b = bloc('nd-arbre', 'L’arbre des dieux', h);
    hd.appendChild(b);
    var out = b.querySelector('.nd-out');
    boutons(b.querySelector('.nd-arbre'), function (k) {
      var n = N[k], t = n[4] ? carte(n[4]) : phrase(n[1], n[2], n[3]);
      out.innerHTML = '<p class="nd-ph"><b>' + esc(n[0]) + ' : </b>' + (t ? esc(t) : '') + '</p><p class="nd-lk">' + lien('mythologie', n[1], 'Relire le chapitre') + '</p>';
    });
  });

  /* ============ 7. Mythologie : noms grecs et noms romains (d'après le tableau du cours) ============ */
  safe('romains', function () {
    var s = $('my-romains'), table = s && s.querySelector('table');
    if (!table) return;
    var paires = [];
    Array.prototype.forEach.call(table.querySelectorAll('tbody tr'), function (r) {
      var c = r.cells;
      for (var i = 0; i + 1 < c.length; i += 2) paires.push([sp(c[i].textContent), sp(c[i + 1].textContent)]);
    });
    if (paires.length < 4) return;
    var N = 8, st;
    s.appendChild(bloc('nd-romains', 'Nom grec, nom romain', '<div id="nd-rq"></div>'));
    function melange(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
    function debut() { st = { liste: melange(paires).slice(0, N), i: 0, ok: 0, rep: false }; rendre(); }
    function rendre() {
      var z = $('nd-rq');
      if (st.i >= N) {
        z.innerHTML = '<p class="nd-ph"><b>' + st.ok + ' bonnes réponses sur ' + N + '.</b></p><div class="ctrl"><button type="button" class="btn" id="nd-rr">Rejouer</button></div>';
        $('nd-rr').addEventListener('click', debut); return;
      }
      var p = st.liste[st.i];
      var uniq = [];
      melange(paires).forEach(function (x) { if (x[1] !== p[1] && uniq.indexOf(x[1]) < 0) uniq.push(x[1]); });
      var choix = melange([p[1]].concat(uniq.slice(0, 3)));
      z.innerHTML = '<p class="nd-n">Question ' + (st.i + 1) + ' sur ' + N + '</p><p class="nd-ph">Nom romain de <b>' + esc(p[0]) + '</b> ?</p><div class="nd-opts" id="nd-rc">' +
        choix.map(function (c) { return '<button type="button" class="nd-b" data-c="' + esc(c) + '">' + esc(c) + '</button>'; }).join('') + '</div><div id="nd-rf" aria-live="polite"></div>';
      st.rep = false;
      $('nd-rc').addEventListener('click', function (e) {
        var bt = e.target.closest('button[data-c]');
        if (!bt || st.rep) return;
        st.rep = true;
        var bon = bt.getAttribute('data-c') === p[1];
        if (bon) st.ok++;
        Array.prototype.forEach.call($('nd-rc').querySelectorAll('button'), function (x) { x.disabled = true; if (x.getAttribute('data-c') === p[1]) x.classList.add('nd-ok'); else if (x === bt) x.classList.add('nd-ko'); });
        $('nd-rf').innerHTML = '<p class="nd-ph">' + (bon ? 'Exact.' : 'Non : ' + esc(p[0]) + ' devient ' + esc(p[1]) + '.') + '</p><div class="ctrl"><button type="button" class="btn" id="nd-rs">' + (st.i + 1 >= N ? 'Résultat' : 'Question suivante') + '</button></div>';
        $('nd-rs').addEventListener('click', function () { st.i++; rendre(); });
      });
    }
    debut();
  });

  /* ============ 8. Mythologie : Perséphone, deux versions ============ */
  safe('persephone', function () {
    var s = $('my-persephone');
    if (!s) return;
    var h = '<div class="nd-opts" role="group"><button type="button" class="nd-b" data-k="4" aria-pressed="false">Un tiers de l’année</button><button type="button" class="nd-b" data-k="6" aria-pressed="false">La moitié de l’année</button></div>' +
      '<div class="nd-annee" id="nd-an" aria-hidden="true"></div><div class="nd-out" aria-live="polite"><p class="nd-ph">Choisis une version.</p></div>';
    var b = bloc('nd-persephone', 'Combien de temps aux Enfers ?', h);
    s.appendChild(b);
    var an = b.querySelector('#nd-an'), out = b.querySelector('.nd-out');
    boutons(b.querySelector('.nd-opts'), function (k) {
      var n = +k, i, x = '';
      for (i = 0; i < 12; i++) x += '<i class="' + (i < n ? 'nd-h' : 'nd-d') + '"></i>';
      an.innerHTML = x;
      var t = phrase('my-persephone', 'La part de l’année passée aux Enfers change selon les auteurs');
      var sais = phrase('my-persephone', 'C’est l’explication mythique des saisons');
      out.innerHTML = '<p class="nd-lg"><i class="nd-h"></i> chez Hadès <i class="nd-d"></i> chez Déméter</p><p class="nd-ph">' + (t ? esc(t) : '') + '</p><p class="nd-ph">' + (sais ? esc(sais) : '') + '</p>';
    });
  });
})();
