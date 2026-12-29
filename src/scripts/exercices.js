/* Exercices variés et comparaisons entre cours.
   Données : src/exercices/<cours>.json (schéma muet, remise en ordre, panne à diagnostiquer, trouver l'erreur,
   aides qui s'effacent) et src/comparaisons.json. Rien n'est enregistré.
   Les blocs sont ajoutés en fin de section (classe « nd ex »), ils ne créent pas de chapitre.
   Ce script s'exécute après ceux des cours : les schémas muets sont des copies des schémas déjà dessinés. */
import COMPARAISONS from '../comparaisons.json';
var FICHIERS = import.meta.glob('../exercices/*.json', { eager: true, import: 'default' });

(function () {
  'use strict';
  var D = document, NS = 'http://www.w3.org/2000/svg';
  var FORMATS = [
    { type: 'muet', nom: 'Schéma muet', aide: 'Les noms ont disparu du schéma : retrouve-les.' },
    { type: 'ordre', nom: 'Remise en ordre', aide: 'Touche les étapes dans le bon ordre.' },
    { type: 'panne', nom: 'Panne à diagnostiquer', aide: 'Demande le moins d’indices possible, puis conclus.' },
    { type: 'erreur', nom: 'Trouver l’erreur', aide: 'Une phrase est fausse. Laquelle ?' }
  ];
  var NIVEAUX = ['1 · Exemple résolu', '2 · À compléter', '3 · Sans aide'];

  function $(id) { return D.getElementById(id); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function sp(s) { return String(s).replace(/\s+/g, ' ').trim(); }
  function maj(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
  function tous(el, sel) { return Array.prototype.slice.call(el.querySelectorAll(sel)); }
  function melange(a) {
    var b = a.slice();
    for (var i = b.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = b[i]; b[i] = b[j]; b[j] = t; }
    return b;
  }
  function titreDe(id) { var s = $(id), h = s && s.querySelector('h2'); return h ? sp(h.textContent) : id; }
  function nomCours(id) {
    var c = ((window.SITE && window.SITE.cours) || []).filter(function (x) { return x.id === id; })[0];
    return c ? c.label : id;
  }
  function relire(cours, sid) {
    return '<p class="nd-lk"><a class="xlink" href="#' + cours + '" data-go="' + cours + ':' + sid + '">Relire : ' + esc(titreDe(sid)) + '</a></p>';
  }
  function cite(t) { return '<p class="nd-ph ex-cite"><small>Dans le cours</small>« ' + esc(maj(t)) + ' »</p>'; }
  function clic(el, sel, fn) {
    el.addEventListener('click', function (e) {
      var b = e.target.closest && e.target.closest(sel);
      if (b && el.contains(b) && !b.disabled) fn(b);
    });
  }
  function bouton(cls, texte, fantome) { return '<button type="button" class="btn' + (fantome ? ' ghost' : '') + ' ' + cls + '">' + esc(texte) + '</button>'; }
  function viser(el) { if (el) { try { el.focus({ preventScroll: true }); el.scrollIntoView({ block: 'nearest' }); } catch (e) { el.focus(); } } }

  /* ---------- réponses écrites ---------- */
  function norm(s) {
    return sp(String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/œ/g, 'oe').replace(/[^a-z0-9]+/g, ' '))
      .replace(/\b(le|la|les|l|un|une|des|du|de|d) /g, '');
  }
  function ecart(a, b) { /* nombre de fautes de frappe entre deux mots */
    var p = [], i, j;
    for (j = 0; j <= b.length; j++) p[j] = j;
    for (i = 1; i <= a.length; i++) {
      var g = p[0]; p[0] = i;
      for (j = 1; j <= b.length; j++) { var h = p[j]; p[j] = Math.min(p[j] + 1, p[j - 1] + 1, g + (a[i - 1] === b[j - 1] ? 0 : 1)); g = h; }
    }
    return p[b.length];
  }
  function memeMot(saisie, piece) {
    var s = norm(saisie);
    return !!s && [piece.nom].concat(piece.aussi || []).some(function (n) { n = norm(n); return s === n || (n.length > 5 && ecart(s, n) <= (n.length > 9 ? 2 : 1)); });
  }
  function brut(s) { return String(s).replace(/[\s  ]/g, '').replace(/[−–]/g, '-').replace(/,/g, '.').toLowerCase(); }
  function complexe(s) { /* « 5 + 5i », « 8 − i » → [5, 5], [8, -1] ; null si ce n'est pas un nombre */
    s = brut(s);
    var re = /([+-]?)(\d*\.?\d*)(i?)/y, r = 0, im = 0, lu = 0;
    if (!s) return null;
    while (re.lastIndex < s.length) {
      var a = re.lastIndex, m = re.exec(s);
      if (!m || !m[0] || (!m[2] && !m[3]) || (a > 0 && !m[1])) return null;
      var v = (m[2] ? parseFloat(m[2]) : 1) * (m[1] === '-' ? -1 : 1);
      if (isNaN(v)) return null;
      if (m[3]) im += v; else r += v;
      lu++;
    }
    return lu ? [r, im] : null;
  }
  function memeNombre(saisie, attendu, unite) {
    var t = brut(saisie), u = brut(unite || '');
    if (u && t.slice(-u.length) === u) t = t.slice(0, -u.length);
    var a = complexe(t), b = complexe(attendu);
    if (!a || !b) return false;
    function pres(x, y) { return Math.abs(x - y) <= Math.abs(y) * 0.02 + 1e-9; } /* 2 % : l'arrondi n'est pas une faute */
    return pres(a[0], b[0]) && pres(a[1], b[1]);
  }

  /* ---------- schéma muet ---------- */
  function muet(z, x, cours, apres) {
    var original = $(x.schema), mode = 'liste', ordre, i, rates, marques;
    if (!original) return;
    function copier() {
      var svg = original.cloneNode(true);
      svg.setAttribute('aria-label', x.titre + ' : schéma sans les noms des pièces, repérées par des numéros');
      tous(svg, '[tabindex]').forEach(function (e) { e.removeAttribute('tabindex'); e.removeAttribute('role'); e.removeAttribute('aria-label'); });
      tous(svg, '.nd-sel').forEach(function (e) { e.classList.remove('nd-sel'); });
      /* les id de la copie deviennent data-id : un id reste unique dans la page */
      svg.removeAttribute('id');
      tous(svg, '[id]').forEach(function (e) { e.setAttribute('data-id', e.id); e.removeAttribute('id'); });
      if (x.cadre) svg.setAttribute('viewBox', x.cadre);
      return svg;
    }
    /* centre d'un élément, dans le repère du schéma */
    function centre(svg, el) {
      var b = el.getBBox(), pt = svg.createSVGPoint();
      pt.x = b.x + b.width / 2; pt.y = b.y + b.height / 2;
      return pt.matrixTransform(svg.getScreenCTM().inverse().multiply(el.getScreenCTM()));
    }
    function monter() {
      var svg = copier(), textes;
      z.innerHTML = '<div class="nd-opts ex-mode" role="group" aria-label="Façon de répondre">' +
        '<button type="button" class="nd-b" data-m="liste" aria-pressed="' + (mode === 'liste') + '">Avec la liste</button>' +
        '<button type="button" class="nd-b" data-m="memoire" aria-pressed="' + (mode === 'memoire') + '">De mémoire</button></div>' +
        '<figure class="fig ex-fig"></figure><div class="ex-q" aria-live="polite"></div>';
      z.querySelector('.ex-fig').appendChild(svg);
      textes = tous(svg, 'text');
      marques = x.pieces.map(function (p, n) {
        var t = textes.filter(function (e) { return sp(e.textContent) === p.texte; })[0];
        var g = D.createElementNS(NS, 'g'), c = D.createElementNS(NS, 'circle'), l = D.createElementNS(NS, 'text');
        /* le numéro prend la place du nom, sauf si le fichier dit où le mettre : « pos », ou « sur » une pièce (qui peut bouger) */
        var o = p.pos ? { x: p.pos[0], y: p.pos[1] } : centre(svg, p.sur ? svg.querySelector('[data-id="' + p.sur + '"]') : t);
        var cx = o.x + (p.decal ? p.decal[0] : 0), cy = o.y + (p.decal ? p.decal[1] : 0);
        g.setAttribute('class', 'ex-mk'); g.setAttribute('data-n', n + 1);
        c.setAttribute('cx', cx); c.setAttribute('cy', cy); c.setAttribute('r', 10);
        l.setAttribute('x', cx); l.setAttribute('y', cy + 4); l.setAttribute('text-anchor', 'middle'); l.textContent = n + 1;
        g.appendChild(c); g.appendChild(l); svg.appendChild(g);
        t.style.display = 'none';
        return g;
      });
      textes.forEach(function (t) { if ((x.masquer || []).indexOf(sp(t.textContent)) >= 0) t.style.display = 'none'; });
      tous(z, '.ex-mode button').forEach(function (b) { b.addEventListener('click', function () { mode = b.getAttribute('data-m'); demarrer(); viser(z.querySelector('.ex-mode [aria-pressed=true]')); }); });
    }
    function demarrer(seulement) {
      ordre = melange(seulement || x.pieces.map(function (p, n) { return n; })); i = 0; rates = [];
      monter(); question();
    }
    function question(focus) {
      var n = ordre[i], p = x.pieces[n], q = z.querySelector('.ex-q'), fini = false;
      marques.forEach(function (m, k) { m.classList.toggle('ex-cur', k === n); });
      q.innerHTML = '<p class="nd-n">Pièce ' + (i + 1) + ' sur ' + ordre.length + '</p><p class="nd-q">Que montre le numéro ' + (n + 1) + ' ?</p>' +
        (mode === 'liste'
          ? '<div class="nd-opts" role="group" aria-label="Noms possibles">' + x.pieces.map(function (o, k) { return { o: o, k: k }; })
            .sort(function (a, b) { return a.o.nom.localeCompare(b.o.nom, 'fr'); })
            .map(function (o) { return '<button type="button" class="nd-b" data-p="' + o.k + '">' + esc(maj(o.o.nom)) + '</button>'; }).join('') + '</div>'
          : '<form class="ex-form"><input class="field" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Nom de la pièce ' + (n + 1) + '"><button type="submit" class="btn">Valider</button></form>') +
        '<div class="ex-fb"></div>';
      function repondre(juste, b) {
        if (fini) return;
        fini = true;
        if (!juste) rates.push(n);
        marques[n].classList.remove('ex-cur'); marques[n].classList.add(juste ? 'ex-ok' : 'ex-ko');
        tous(q, '[data-p],input,[type=submit]').forEach(function (e) {
          e.disabled = true;
          if (e.getAttribute('data-p') === String(n)) e.classList.add('nd-ok'); else if (e === b) e.classList.add('nd-ko');
        });
        q.querySelector('.ex-fb').innerHTML = '<div class="nd-out"><p class="nd-ph"><b>' + (juste ? 'Exact' : 'Non') + ' :</b> le ' + (n + 1) + ' montre « ' + esc(p.nom) + ' ».</p></div><div class="ctrl">' +
          bouton('ex-next', i + 1 < ordre.length ? 'Pièce suivante' : 'Voir le résultat') + '</div>';
        var s = q.querySelector('.ex-next');
        s.addEventListener('click', function () { i++; if (i < ordre.length) question(true); else fin(); });
        viser(s);
      }
      clic(q, '[data-p]', function (b) { repondre(+b.getAttribute('data-p') === n, b); });
      var f = q.querySelector('form');
      if (f) {
        f.addEventListener('submit', function (e) { e.preventDefault(); var v = f.querySelector('input').value; if (v.trim()) repondre(memeMot(v, p)); });
        if (focus) f.querySelector('input').focus({ preventScroll: true });
      }
    }
    function fin() {
      var q = z.querySelector('.ex-q'), bons = ordre.length - rates.length;
      q.innerHTML = '<div class="nd-out"><p class="nd-ph"><b>' + bons + ' sur ' + ordre.length + '.</b>' +
        (rates.length ? ' À revoir : ' + rates.map(function (k) { return esc(x.pieces[k].nom) + ' (' + (k + 1) + ')'; }).join(', ') + '.' : mode === 'liste' ? ' Essaie maintenant de mémoire, sans la liste.' : ' Tout de mémoire, sans la liste.') + '</p>' +
        (rates.length ? relire(cours, x.source) : '') + '</div><div class="ctrl">' +
        (rates.length ? bouton('ex-rates', 'Refaire les ratées') : '') + bouton('ex-re', 'Recommencer', true) + (apres ? bouton('ex-suiv', 'Schéma suivant', true) : '') + '</div>';
      clic(q, '.ex-rates', function () { demarrer(rates.slice()); });
      clic(q, '.ex-re', function () { demarrer(); });
      clic(q, '.ex-suiv', apres);
      viser(q.querySelector('.btn'));
    }
    demarrer();
  }

  /* ---------- remise en ordre ---------- */
  function ordre(z, x, cours, apres) {
    var N = x.etapes.length, pool = melange(x.etapes.map(function (e, k) { return k; })), mis = [], essais = 0;
    if (pool.every(function (k, n) { return k === n; })) pool.reverse();
    function rendre(verifie) {
      var bons = mis.filter(function (k, n) { return k === n; }).length, gagne = verifie && bons === N;
      z.innerHTML = '<p class="nd-q">' + esc(x.consigne) + '</p><ol class="ex-ol" aria-label="Ton ordre">' +
        x.etapes.map(function (e, n) {
          if (mis[n] === undefined) return '<li class="ex-vide">' + (n === mis.length ? 'Touche l’étape ' + (n + 1) : '') + '</li>';
          var c = verifie ? (mis[n] === n ? ' nd-ok' : ' nd-ko') : '';
          return '<li><button type="button" class="nd-b' + c + '" data-r="' + n + '"' + (gagne ? ' disabled' : ' aria-label="Retirer : ' + esc(x.etapes[mis[n]]) + '"') + '>' + esc(x.etapes[mis[n]]) + '</button></li>';
        }).join('') + '</ol>' +
        (mis.length < N ? '<div class="nd-opts ex-pool" role="group" aria-label="Étapes à placer">' + pool.filter(function (k) { return mis.indexOf(k) < 0; }).map(function (k) { return '<button type="button" class="nd-b" data-a="' + k + '">' + esc(x.etapes[k]) + '</button>'; }).join('') + '</div>' : '') +
        '<div class="ex-fb" aria-live="polite">' + (!verifie ? '' : '<div class="nd-out"><p class="nd-ph"><b>' + (gagne ? 'Tout est dans l’ordre' + (essais === 1 ? ', du premier coup.' : ', en ' + essais + ' essais.') : bons + ' sur ' + N + ' à la bonne place.') + '</b>' +
          (gagne ? '' : ' Les étapes encadrées en rouge sont mal placées.') + '</p>' + (gagne ? relire(cours, x.source) : '') + '</div>') + '</div>' +
        '<div class="ctrl">' + (gagne ? bouton('ex-re', 'Recommencer', true) + (apres ? bouton('ex-suiv', 'Exercice suivant') : '')
          : verifie ? bouton('ex-corr', 'Reprendre à la première erreur') + bouton('ex-sol', 'Voir l’ordre', true)
            : mis.length === N ? bouton('ex-ver', 'Vérifier') : '') + '</div>';
    }
    /* un seul écouteur : le contenu de la zone est refait à chaque geste */
    z.onclick = function (e) {
      var b = e.target.closest && e.target.closest('button');
      if (!b || b.disabled) return;
      if (b.hasAttribute('data-a')) { mis.push(+b.getAttribute('data-a')); rendre(); viser(z.querySelector('.ex-ver') || z.querySelector('[data-a]')); }
      else if (b.hasAttribute('data-r')) { mis.splice(+b.getAttribute('data-r'), 1); rendre(); viser(z.querySelector('[data-a]')); }
      else if (b.classList.contains('ex-ver')) { essais++; rendre(true); viser(z.querySelector('.ex-corr') || z.querySelector('.ex-suiv') || z.querySelector('.ex-re')); }
      else if (b.classList.contains('ex-corr')) {
        /* on garde le début juste : les étapes placées après une erreur changent de place */
        var k = 0; while (mis[k] === k) k++;
        mis = mis.slice(0, k); rendre(); viser(z.querySelector('[data-a]'));
      }
      else if (b.classList.contains('ex-sol')) {
        z.innerHTML = '<p class="nd-q">' + esc(x.consigne) + '</p><ol class="ex-ol ex-solu">' + x.etapes.map(function (t) { return '<li><span class="nd-b nd-ok">' + esc(t) + '</span></li>'; }).join('') + '</ol>' + relire(cours, x.source) +
          '<div class="ctrl">' + bouton('ex-re', 'Recommencer') + (apres ? bouton('ex-suiv', 'Exercice suivant', true) : '') + '</div>';
        viser(z.querySelector('.ex-re'));
      }
      else if (b.classList.contains('ex-re')) { mis = []; essais = 0; pool = melange(pool); rendre(); viser(z.querySelector('[data-a]')); }
      else if (b.classList.contains('ex-suiv')) apres();
    };
    rendre();
  }

  /* ---------- panne à diagnostiquer ---------- */
  function panne(z, x, cours, apres, seul) {
    var vus = 0, choix = melange(x.choix.map(function (c, k) { return k; })), T = x.indices.length;
    z.innerHTML = '<p class="nd-q">' + esc(x.cas) + '</p><ol class="ex-ind" aria-live="polite"></ol><div class="ctrl ex-dem">' + bouton('ex-ind-b', 'Demander un indice', true) + '</div>' +
      '<p class="nd-n ex-concl">Ta conclusion</p><div class="nd-opts nd-col" role="group" aria-label="Conclusions possibles">' +
      choix.map(function (k) { return '<button type="button" class="nd-b" data-c="' + k + '">' + esc(x.choix[k]) + '</button>'; }).join('') + '</div><div class="ex-fb" aria-live="polite"></div>';
    var liste = z.querySelector('.ex-ind'), dem = z.querySelector('.ex-ind-b');
    function etat() { dem.textContent = vus < T ? (vus ? 'Un autre indice' : 'Demander un indice') + ' (' + (T - vus) + ')' : 'Plus d’indice : à toi de conclure'; dem.disabled = vus >= T; }
    etat();
    dem.addEventListener('click', function () { liste.insertAdjacentHTML('beforeend', '<li>' + esc(x.indices[vus]) + '</li>'); vus++; etat(); });
    clic(z, '[data-c]', function (b) {
      var bon = +b.getAttribute('data-c') === x.bonne, utilises = vus;
      tous(z, '[data-c]').forEach(function (e) { e.disabled = true; if (+e.getAttribute('data-c') === x.bonne) e.classList.add('nd-ok'); else if (e === b) e.classList.add('nd-ko'); });
      while (vus < T) { liste.insertAdjacentHTML('beforeend', '<li>' + esc(x.indices[vus]) + '</li>'); vus++; }
      z.querySelector('.ex-dem').hidden = true;
      z.querySelector('.ex-fb').innerHTML = '<div class="nd-out"><p class="nd-ph"><b>' + (bon ? 'Exact, ' + (utilises ? 'avec ' + utilises + ' indice' + (utilises > 1 ? 's' : '') : 'sans aucun indice') + '.' : 'Ce n’est pas ça : ' + esc(x.choix[x.bonne].charAt(0).toLowerCase() + x.choix[x.bonne].slice(1)) + '.') + '</b>' +
        (utilises < T ? ' Tous les indices sont affichés : vérifie qu’ils confirment la conclusion.' : '') + '</p>' + cite(x.cours) + relire(cours, x.source) + '</div>' +
        '<div class="ctrl">' + bouton('ex-suiv', seul ? 'Recommencer' : 'Panne suivante') + '</div>';
      var s = z.querySelector('.ex-suiv'); s.addEventListener('click', apres); viser(s);
    });
  }

  /* ---------- trouver l'erreur ---------- */
  function erreur(z, x, cours, apres, seul) {
    var rates = 0;
    z.innerHTML = '<p class="nd-n">' + esc(x.titre) + '</p><p class="nd-q">Touche la phrase fausse.</p><div class="nd-opts nd-col" role="group" aria-label="Phrases">' +
      x.phrases.map(function (p, k) { return '<button type="button" class="nd-b" data-f="' + k + '">' + esc(p) + '</button>'; }).join('') + '</div><div class="ex-fb" aria-live="polite"></div>';
    var fb = z.querySelector('.ex-fb');
    clic(z, '[data-f]', function (b) {
      if (+b.getAttribute('data-f') !== x.fausse) {
        rates++; b.disabled = true; b.classList.add('ex-vraie');
        fb.innerHTML = '<div class="nd-out"><p class="nd-ph">Cette phrase est juste. Cherche encore.</p></div>';
        return;
      }
      tous(z, '[data-f]').forEach(function (e) { e.disabled = true; });
      b.classList.add('nd-ko');
      fb.innerHTML = '<div class="nd-out"><p class="nd-ph"><b>C’est bien celle-ci' + (rates ? '' : ', du premier coup') + '.</b> Corrige-la dans ta tête, puis affiche la correction.</p></div><div class="ctrl">' + bouton('ex-corr', 'Afficher la correction') + '</div>';
      var c = fb.querySelector('.ex-corr');
      c.addEventListener('click', function () {
        fb.innerHTML = '<div class="nd-out">' + cite(x.cours) + relire(cours, x.source) + '</div><div class="ctrl">' + bouton('ex-suiv', seul ? 'Recommencer' : 'Erreur suivante') + '</div>';
        var s = fb.querySelector('.ex-suiv'); s.addEventListener('click', apres); viser(s);
      });
      viser(c);
    });
  }

  /* ---------- aides qui s'effacent ---------- */
  function guide(z, x, cours) {
    var niv = 0;
    z.innerHTML = '<div class="nd-opts ex-niv" role="group" aria-label="Niveau d’aide">' + NIVEAUX.map(function (n, k) { return '<button type="button" class="nd-b" data-v="' + k + '" aria-pressed="false">' + n + '</button>'; }).join('') + '</div><div class="ex-z"></div>';
    var zone = z.querySelector('.ex-z');
    function ouvrir(k) {
      niv = k;
      tous(z, '[data-v]').forEach(function (b) { b.setAttribute('aria-pressed', String(+b.getAttribute('data-v') === k)); });
      var p = x.problemes[k], n = 0, der = p.etapes.length - 1, vues = 0;
      zone.innerHTML = '<p class="nd-q">' + esc(p.enonce) + '</p><ol class="ex-et" aria-live="polite"></ol><div class="ex-act"></div>';
      var ol = zone.querySelector('.ex-et'), act = zone.querySelector('.ex-act');
      function ligne(e, cls) { ol.insertAdjacentHTML('beforeend', '<li' + (cls ? ' class="' + cls + '"' : '') + '><span>' + esc(e.consigne) + '</span><b>' + esc(e.ligne) + '</b></li>'); }
      function fin(texte) {
        act.innerHTML = '<div class="nd-out"><p class="nd-ph"><b>' + texte + '</b></p>' + (k === 2 ? relire(cours, x.source) : '') + '</div><div class="ctrl">' +
          (k < 2 ? bouton('ex-plus', 'Passer au niveau ' + (k + 2)) : bouton('ex-deb', 'Revoir l’exemple', true)) + '</div>';
        var b = act.querySelector('.btn'); b.addEventListener('click', function () { ouvrir(k < 2 ? k + 1 : 0); viser(zone.querySelector('input,.btn')); }); viser(b);
      }
      /* une réponse à écrire ; deux essais, puis la solution */
      function saisir(e, consigne, suite, aide) {
        var essais = 0;
        act.innerHTML = '<form class="ex-form"><label><span>' + esc(consigne) + '</span><span class="ex-in"><input class="field" type="text" autocomplete="off" inputmode="' + (/[i-]/.test(e.reponse) ? 'text' : 'decimal') + '">' + (e.unite ? '<i>' + esc(e.unite) + '</i>' : '') + '</span></label><div class="ctrl"><button type="submit" class="btn">Valider</button>' + (aide ? bouton('ex-aide', 'Voir une étape', true) : '') + '</div></form><div class="ex-fb" aria-live="polite"></div>';
        var f = act.querySelector('form'), inp = f.querySelector('input');
        f.addEventListener('submit', function (ev) {
          ev.preventDefault();
          if (!inp.value.trim()) return;
          var ok = memeNombre(inp.value, e.reponse, e.unite); essais++;
          if (ok || essais > 1) suite(ok);
          else { act.querySelector('.ex-fb').innerHTML = '<p class="nd-ph">Pas encore. Vérifie ton calcul, tu as un deuxième essai.</p>'; inp.select(); }
        });
        if (aide) act.querySelector('.ex-aide').addEventListener('click', aide);
        return inp;
      }
      function resolu() { /* niveau 1 : on lit, étape par étape */
        ligne(p.etapes[n]); n++;
        if (n > der) { fin('Refais ce raisonnement dans ta tête, puis passe à la suite.'); return; }
        act.innerHTML = '<div class="ctrl">' + bouton('ex-et-b', 'Étape suivante') + '</div>';
        act.querySelector('.btn').addEventListener('click', function () { resolu(); viser(act.querySelector('.btn')); });
      }
      var fautes = 0;
      function completer(focus) { /* niveau 2 : la méthode est écrite, le calcul est à faire */
        if (n > der) { fin(fautes ? 'Terminé. ' + fautes + ' étape' + (fautes > 1 ? 's' : '') + ' à revoir, en rouge.' : 'Toutes les étapes sont justes.'); return; }
        var e = p.etapes[n];
        if (!e.reponse) { ligne(e); n++; completer(focus); return; }
        var inp = saisir(e, e.consigne, function (ok) { if (!ok) fautes++; ligne(e, ok ? 'ex-ok' : 'ex-ko'); n++; completer(true); });
        if (focus) viser(inp);
      }
      function seul(focus) { /* niveau 3 : seulement le résultat, une étape à la demande */
        var e = p.etapes[der];
        var inp = saisir(e, 'Ta réponse', function (ok) {
          ol.innerHTML = ''; p.etapes.forEach(function (s) { ligne(s); });
          fin(ok ? 'Exact' + (vues ? ', avec ' + vues + ' étape' + (vues > 1 ? 's' : '') + ' d’aide.' : ', sans aide.') : 'Ce n’est pas ça. Compare ton calcul avec les étapes.');
        }, vues < der ? function () { ligne(p.etapes[vues]); vues++; seul(true); } : null);
        if (focus) viser(inp);
      }
      if (k === 0) resolu(); else if (k === 1) completer(); else seul();
    }
    clic(z, '[data-v]', function (b) { ouvrir(+b.getAttribute('data-v')); });
    ouvrir(niv);
  }

  /* ---------- blocs ---------- */
  function bloc(section, id, titre, aide) {
    var d = D.createElement('div');
    d.className = 'nd ex'; d.id = id;
    d.innerHTML = '<h3 class="nd-t">' + esc(titre) + '</h3>' + (aide ? '<p class="ex-aide-t">' + esc(aide) + '</p>' : '') + '<div class="ex-corps"></div>';
    /* avant la liste des sources, quand la section en contient une */
    var src = section.querySelector(':scope > .src');
    if (src) { while (src.previousElementSibling && /^H[23]$/.test(src.previousElementSibling.tagName)) src = src.previousElementSibling; section.insertBefore(d, src); }
    else section.appendChild(d);
    return d.querySelector('.ex-corps');
  }
  var JEUX = { muet: muet, ordre: ordre, panne: panne, erreur: erreur };
  function monterSection(cours, sid, liste) {
    var s = $(sid);
    if (!s) return;
    liste.filter(function (x) { return x.type === 'guide'; }).forEach(function (x) {
      var c = bloc(s, 'ex-' + x.id, x.titre, 'Un exemple résolu, un calcul à compléter, puis un exercice sans aide.');
      c.innerHTML = bouton('ex-go', 'Commencer');
      c.querySelector('.ex-go').addEventListener('click', function () { guide(c, x, cours); viser(c.querySelector('.ex-act .btn')); });
    });
    var dispo = FORMATS.filter(function (f) { return liste.some(function (x) { return x.type === f.type; }); });
    if (!dispo.length) return;
    var corps = bloc(s, 'ex-' + sid, 'S’entraîner autrement', '');
    corps.innerHTML = '<div class="nd-opts ex-formats" role="group" aria-label="Type d’exercice">' + dispo.map(function (f) { return '<button type="button" class="nd-b" data-t="' + f.type + '" aria-pressed="false">' + esc(f.nom) + '</button>'; }).join('') + '</div><div class="ex-jeu"></div>';
    var jeu = corps.querySelector('.ex-jeu');
    clic(corps, '[data-t]', function (b) {
      var f = dispo.filter(function (x) { return x.type === b.getAttribute('data-t'); })[0], L = liste.filter(function (x) { return x.type === f.type; }), n = 0;
      if (f.type === 'panne' || f.type === 'erreur') L = melange(L);
      tous(corps, '[data-t]').forEach(function (e) { e.setAttribute('aria-pressed', String(e === b)); });
      function lancer(defile) {
        var x = L[n], titre = f.type === 'muet' || f.type === 'ordre' ? x.titre : '';
        jeu.innerHTML = '<p class="ex-aide-t">' + esc(f.aide) + '</p>' + (titre || L.length > 1 ? '<p class="nd-n">' + esc(titre) + (L.length > 1 ? (titre ? ' · ' : '') + (n + 1) + ' sur ' + L.length : '') + '</p>' : '') + '<div class="ex-z"></div>';
        var suite = function () { n = (n + 1) % L.length; lancer(true); };
        JEUX[f.type](jeu.querySelector('.ex-z'), x, cours, L.length > 1 || f.type === 'panne' || f.type === 'erreur' ? suite : null, L.length === 1);
        if (defile) { jeu.scrollIntoView({ block: 'nearest' }); viser(jeu.querySelector('.ex-z button:not(:disabled)')); }
      }
      lancer();
    });
  }

  /* ---------- comparaisons entre cours ---------- */
  function comparaison(c) {
    c.cotes.forEach(function (ici, n) {
      var s = $(ici.section);
      if (!s) return;
      var corps = bloc(s, 'comp-' + c.id + '-' + ici.cours, 'Comparer : ' + c.titre.charAt(0).toLowerCase() + c.titre.slice(1), '');
      corps.innerHTML = '<p class="nd-q">' + esc(c.question) + '</p><p class="ex-aide-t">Réponds dans ta tête, puis compare.</p><div class="ctrl">' + bouton('ex-comp', 'Comparer') + '</div>';
      corps.querySelector('.ex-comp').addEventListener('click', function () {
        corps.innerHTML = '<p class="nd-q">' + esc(c.question) + '</p><div class="ex-vs">' + c.cotes.map(function (k, m) {
          return '<div data-k="' + k.cours + '"><h4>' + esc(nomCours(k.cours)) + '</h4><p>« ' + esc(maj(k.phrase)) + ' »</p>' + (m === n ? '' : relire(k.cours, k.section)) + '</div>';
        }).join('') + '</div><dl class="ex-pc"><dt>Pareil</dt><dd>' + esc(c.pareil) + '</dd><dt>Différent</dt><dd>' + esc(c.change) + '</dd></dl>';
      });
    });
  }
  /* voiture ou moto : les lignes du tableau de comparaison du cours moto, relues dans la page */
  function voitureOuMoto() {
    var s = $('mo-revision1'), cartes = [];
    tous(D, '#mo-compare .mo-row').forEach(function (r) {
      ['moto', 'voiture'].forEach(function (k) {
        var p = r.querySelector(k === 'moto' ? '.mo-m' : '.mo-v'), c = p && p.cloneNode(true);
        if (!c) return;
        tous(c, 'span').forEach(function (e) { e.remove(); });
        cartes.push({ theme: sp(r.querySelector('h3').textContent), texte: sp(c.textContent), k: k });
      });
    });
    if (!s || cartes.length < 4) return;
    var corps = bloc(s, 'ex-voiture-moto', 'Voiture ou moto ?', 'Chaque phrase vient du tableau de comparaison.'), L, i, ok, N = 8;
    function debut() { L = melange(cartes).slice(0, N); i = ok = 0; question(); }
    function question() {
      if (i >= L.length) {
        corps.innerHTML = '<div class="nd-out"><p class="nd-ph"><b>' + ok + ' sur ' + L.length + '.</b></p>' + relire('moto', 'mo-compare') + '</div><div class="ctrl">' + bouton('ex-re', 'Recommencer') + '</div>';
        corps.querySelector('.ex-re').addEventListener('click', debut); viser(corps.querySelector('.ex-re')); return;
      }
      var c = L[i];
      corps.innerHTML = '<p class="nd-n">' + esc(c.theme) + ' · ' + (i + 1) + ' sur ' + L.length + '</p><p class="nd-q">' + esc(c.texte) + '</p><div class="nd-opts" role="group"><button type="button" class="nd-b" data-v="voiture">Voiture</button><button type="button" class="nd-b" data-v="moto">Moto</button></div><div class="ex-fb" aria-live="polite"></div>';
      tous(corps, '[data-v]').forEach(function (b) {
        b.addEventListener('click', function () {
          var bon = b.getAttribute('data-v') === c.k, autre = cartes.filter(function (o) { return o.theme === c.theme && o.k !== c.k; })[0];
          if (bon) ok++;
          tous(corps, '[data-v]').forEach(function (e) { e.disabled = true; if (e.getAttribute('data-v') === c.k) e.classList.add('nd-ok'); else if (e === b) e.classList.add('nd-ko'); });
          corps.querySelector('.ex-fb').innerHTML = '<div class="nd-out"><p class="nd-ph"><b>' + (bon ? 'Exact.' : 'Non, c’est la ' + c.k + '.') + '</b> ' + (c.k === 'moto' ? 'Voiture' : 'Moto') + ' : ' + esc(autre.texte.charAt(0).toLowerCase() + autre.texte.slice(1)) + '.</p></div><div class="ctrl">' + bouton('ex-next', i + 1 < L.length ? 'Suivant' : 'Voir le résultat') + '</div>';
          var s2 = corps.querySelector('.ex-next'); s2.addEventListener('click', function () { i++; question(); viser(corps.querySelector('[data-v]')); }); viser(s2);
        });
      });
    }
    corps.innerHTML = bouton('ex-go', 'Commencer');
    corps.querySelector('.ex-go').addEventListener('click', debut);
  }

  function sur(nom, fn) { try { fn(); } catch (e) { if (window.console) console.error('exercices.js [' + nom + ']', e); } }
  Object.keys(FICHIERS).sort().forEach(function (k) {
    var f = FICHIERS[k], parSection = {};
    if (!$('p-' + f.cours)) return;
    f.exercices.forEach(function (x) { (parSection[x.section] = parSection[x.section] || []).push(x); });
    Object.keys(parSection).forEach(function (sid) { sur(sid, function () { monterSection(f.cours, sid, parSection[sid]); }); });
  });
  sur('voiture ou moto', voitureOuMoto);
  COMPARAISONS.forEach(function (c) { sur(c.id, function () { comparaison(c); }); });
})();
