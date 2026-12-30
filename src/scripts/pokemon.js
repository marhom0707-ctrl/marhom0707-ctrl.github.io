/* Page Pokémon : table des types, Pokédex par génération et global, exercices (noms, types, points forts et faibles).
   Données : src/pokemon.json, fabriqué par outils/pokemon-donnees.mjs. */
import D from '../pokemon.json';
import { serie, quatre } from '../serie.mjs';

(function () {
  'use strict';
  var host = document.getElementById('p-pokemon');
  if (!host) return;
  var $ = function (id) { return document.getElementById(id); };
  var KEY = 'pk-progress-v1', ACQUIS = 2, LOT = 8, PAGE = 60;
  var T = D.types, X = D.table, L = D.pokemon, G = D.gens, N = T.length;
  var IMG = 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/';

  /* ---------- outils ---------- */
  function rnd(a) { return a[Math.floor(Math.random() * a.length)]; }
  function melange(a) {
    a = a.slice();
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }
  function norm(s) { return s.toLowerCase().replace(/œ/g, 'oe').normalize('NFD').replace(/[^a-z0-9]/g, ''); }
  function ty(i, attrs) { return attrs ? '<button type="button" class="pk-ty" data-t="' + T[i] + '" ' + attrs + '>' + T[i] + '</button>' : '<span class="pk-ty" data-t="' + T[i] + '">' + T[i] + '</span>'; }
  function tys(l) { return l.map(function (i) { return ty(i); }).join(' '); }
  function fois(m) { return '× ' + (m === 0.5 ? '½' : m === 0.25 ? '¼' : m); }
  function effet(m) { return m === 0 ? 'aucun effet' : m < 1 ? 'pas très efficace' : m > 1 ? 'super efficace' : 'dégâts normaux'; }
  function mult(a, def) { return def.reduce(function (m, d) { return m * X[a][d]; }, 1); }
  function tous(f) { var r = []; for (var i = 0; i < N; i++) if (f(i)) r.push(i); return r; }
  function num(id) { return 'n° ' + id; }
  function P(id) { return L[id - 1]; }
  function idsDe(g) {
    var a = g ? G[g - 1].a : 1, b = g ? G[g - 1].b : L.length, r = [];
    for (var i = a; i <= b; i++) r.push(i);
    return r;
  }
  function ligne(titre, l) { return l.length ? '<div class="pk-l"><b>' + titre + '</b><span>' + tys(l) + '</span></div>' : ''; }
  function defense(def) {
    return [[4, 'Très faible (× 4)'], [2, 'Faible (× 2)'], [0.5, 'Résiste (× ½)'], [0.25, 'Résiste beaucoup (× ¼)'], [0, 'Insensible (× 0)']].map(function (x) {
      return ligne(x[1], tous(function (a) { return mult(a, def) === x[0]; }));
    }).join('');
  }
  function image(id, cls, alt, grande) {
    return '<img class="' + cls + '" data-id="' + id + '" src="' + IMG + (grande ? 'other/official-artwork/' : '') + id + '.png" alt="' + alt + '" crossorigin="anonymous" loading="lazy" decoding="async">';
  }
  /* grande image absente : la petite ; petite absente (hors ligne) : un mot à la place */
  host.addEventListener('error', function (e) {
    var i = e.target;
    if (i.tagName !== 'IMG' || !i.getAttribute('data-id')) return;
    if (/official-artwork/.test(i.src)) { i.src = IMG + i.getAttribute('data-id') + '.png'; return; }
    var s = document.createElement('span');
    s.className = i.className + ' pk-vide'; s.textContent = 'Image indisponible hors ligne';
    i.replaceWith(s);
  }, true);
  function presser(box, b) { Array.prototype.forEach.call(box.querySelectorAll('button'), function (x) { x.setAttribute('aria-pressed', String(x === b)); }); }
  function surSeg(id, fn) {
    $(id).addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      presser(this, b); fn(+b.getAttribute('data-i'));
    });
  }

  /* ---------- progression : { n, e, t, f : { élément: { c: bonnes, v: vues, s: bonnes de suite } }, g: génération } ---------- */
  var prog = {};
  try { prog = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { prog = {}; }
  ['n', 'e', 't', 'f'].forEach(function (k) { if (!prog[k]) prog[k] = {}; });
  function garder() { try { localStorage.setItem(KEY, JSON.stringify(prog)); } catch (e) { /* ignore */ } }
  function noter(k, cle, juste, aide) {
    var p = prog[k][cle] || { c: 0, v: 0, s: 0 };
    prog[k][cle] = { c: p.c + (juste ? 1 : 0), v: p.v + 1, s: juste ? p.s + (aide ? 0 : 1) : 0 };
    garder(); bilan();
  }
  function acquis(k, cle) { var p = prog[k][cle]; return !!p && p.s >= ACQUIS; }
  /* un petit lot en cours, complété par les suivants dans l'ordre ; une fois sur cinq, un élément acquis revient */
  function choisir(k, liste, dernier) {
    var su = [], lot = [], neufs = [];
    liste.forEach(function (c) {
      if (acquis(k, c)) su.push(c); else if (prog[k][c]) lot.push(c); else neufs.push(c);
    });
    if (lot.length > LOT) lot = lot.slice(0, LOT); else lot = lot.concat(neufs.slice(0, LOT - lot.length));
    var pas = function (c) { return c !== dernier; };
    su = su.filter(pas); lot = lot.filter(pas);
    if (su.length && (!lot.length || Math.random() < 0.2)) return rnd(su);
    return lot.length ? rnd(lot) : dernier;
  }

  /* ---------- les types ---------- */
  $('pk-choix').innerHTML = T.map(function (t, i) { return ty(i, 'data-i="' + i + '" aria-pressed="false"'); }).join('');
  function fiche(i) {
    var nb = L.filter(function (p) { return p.t.indexOf(i) >= 0; }).length;
    $('pk-fiche').innerHTML = '<div class="row"><strong>' + ty(i) + '</strong><span class="meta">' + nb + ' Pokémon sur ' + L.length + '</span></div>' +
      '<h3>Quand il attaque</h3>' + (ligne('Super efficace (× 2)', tous(function (d) { return X[i][d] === 2; })) || '<p>Super efficace contre aucun type.</p>') +
      ligne('Pas très efficace (× ½)', tous(function (d) { return X[i][d] === 0.5; })) + ligne('Aucun effet (× 0)', tous(function (d) { return X[i][d] === 0; })) +
      '<h3 style="margin-top:14px">Quand il défend</h3>' + defense([i]);
  }
  $('pk-choix').addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) { presser(this, b); fiche(+b.getAttribute('data-i')); } });
  presser($('pk-choix'), $('pk-choix').querySelector('[data-t="Feu"]')); fiche(T.indexOf('Feu'));

  $('pk-table').innerHTML = '<table class="pk-grille"><thead><tr><td></td>' + T.map(function (t, i) { return '<th scope="col">' + ty(i) + '</th>'; }).join('') + '</tr></thead><tbody>' +
    X.map(function (l, a) {
      return '<tr><th scope="row">' + ty(a) + '</th>' + l.map(function (m, d) {
        return '<td><button type="button" class="x' + String(m).replace('.', '') + '" data-a="' + a + '" data-d="' + d + '" aria-label="' + T[a] + ' sur ' + T[d] + ' : ' + effet(m) + '">' + (m === 1 ? '·' : m === 0.5 ? '½' : m) + '</button></td>';
      }).join('') + '</tr>';
    }).join('') + '</tbody></table>';
  $('pk-table').addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    var a = +b.getAttribute('data-a'), d = +b.getAttribute('data-d'), av = this.querySelector('.sel');
    if (av) av.classList.remove('sel');
    b.classList.add('sel');
    $('pk-lue').innerHTML = 'Attaque ' + ty(a) + ' sur ' + ty(d) + ' : ' + effet(X[a][d]) + ' (' + fois(X[a][d]) + ').';
  });

  var d1 = $('pk-d1'), d2 = $('pk-d2');
  var options = T.map(function (t, i) { return '<option value="' + i + '">' + t + '</option>'; }).join('');
  d1.innerHTML = options; d2.innerHTML = '<option value="">Aucun</option>' + options;
  d1.value = T.indexOf('Feu'); d2.value = T.indexOf('Vol');
  function duo() {
    var def = [+d1.value]; if (d2.value !== '' && d2.value !== d1.value) def.push(+d2.value);
    var ex = L.filter(function (p) { return p.t.length === def.length && def.every(function (t) { return p.t.indexOf(t) >= 0; }); }).slice(0, 4).map(function (p) { return p.n; });
    $('pk-duo').innerHTML = '<div class="row"><strong>' + tys(def) + '</strong></div>' + defense(def) +
      '<p style="margin-top:10px">' + (ex.length ? 'Exemples : ' + ex.join(', ') + '.' : 'Aucun Pokémon n’a ces deux types dans sa forme de base.') + '</p>';
  }
  d1.addEventListener('change', duo); d2.addEventListener('change', duo); duo();

  /* ---------- choix de la génération, commun au Pokédex et aux exercices ---------- */
  var gen = prog.g >= 0 && prog.g <= G.length ? prog.g : 1;
  var boites = [$('pk-dex-gen')].concat(Array.prototype.slice.call(host.querySelectorAll('[data-gens]')));
  boites.forEach(function (b) {
    b.className = 'pk-seg'; b.setAttribute('role', 'group'); b.setAttribute('aria-label', 'Génération');
    b.innerHTML = '<button type="button" class="btn ghost" data-g="0">Global</button>' + G.map(function (g, i) { return '<button type="button" class="btn ghost" data-g="' + (i + 1) + '">' + (i + 1) + ' · ' + g.r + '</button>'; }).join('');
    b.addEventListener('click', function (e) {
      var x = e.target.closest('button'); if (!x) return;
      gen = prog.g = +x.getAttribute('data-g'); garder();
      marquerGen(); limite = PAGE; filtrer(); noms.zero(); types.zero(); sNoms.zero(); sTypes.zero(); if (modeForces === 3) forces.zero();
    });
  });
  function marquerGen() { boites.forEach(function (b) { presser(b, b.querySelector('[data-g="' + gen + '"]')); }); }

  /* ---------- Pokédex ---------- */
  var liste = $('pk-liste'), limite = PAGE, ouverte = null;
  liste.innerHTML = L.map(function (p, i) {
    return '<button type="button" data-p="' + (i + 1) + '" aria-expanded="false" hidden>' + image(i + 1, '', '') + '<small>' + num(i + 1) + '</small><span class="pk-nm">' + p.n + '</span><span class="pk-ts">' + tys(p.t) + '</span></button>';
  }).join('');
  var cases = Array.prototype.slice.call(liste.children), cles = L.map(function (p) { return norm(p.n); });
  $('pk-filtre').innerHTML = '<option value="">Tous les types</option>' + options;
  function fermer() {
    if (!ouverte) return;
    ouverte.fiche.remove(); ouverte.b.setAttribute('aria-expanded', 'false'); ouverte = null;
  }
  function filtrer() {
    fermer();
    var q = norm($('pk-cherche').value), t = $('pk-filtre').value, n = 0, min = gen ? G[gen - 1].a : 1, max = gen ? G[gen - 1].b : L.length;
    cases.forEach(function (c, i) {
      var id = i + 1;
      var ok = id >= min && id <= max && (t === '' || L[i].t.indexOf(+t) >= 0) && (!q || (/^\d+$/.test(q) ? id === +q : cles[i].indexOf(q) >= 0));
      if (ok) n++;
      c.hidden = !ok || n > limite;
    });
    $('pk-compte').textContent = n + ' Pokémon' + (gen ? ' · génération ' + gen + ', ' + G[gen - 1].r : ' · Pokédex global') + (n ? '' : '. Rien trouvé : essaie « Global » ou enlève un filtre.');
    $('pk-plus').hidden = n <= limite;
    $('pk-plus').textContent = 'Afficher la suite (' + Math.max(0, n - limite) + ' restants)';
  }
  function famille(id) {
    while (P(id).e) id = P(id).e;
    var etapes = [[id]];
    for (;;) {
      var suite = [], av = etapes[etapes.length - 1];
      L.forEach(function (p, i) { if (av.indexOf(p.e) >= 0) suite.push(i + 1); });
      if (!suite.length) return etapes;
      etapes.push(suite);
    }
  }
  function ouvrir(b) {
    var id = +b.getAttribute('data-p'), p = P(id), deja = ouverte && ouverte.b === b;
    fermer();
    if (deja) return;
    var f = document.createElement('div'), fam = famille(id);
    f.className = 'pk-fi';
    f.innerHTML = '<div class="pk-fi-h">' + image(id, '', '', true) + '<div><h3>' + p.n + '</h3><p>' + num(id) + ' · ' + p.c + '</p>' + tys(p.t) + '</div></div>' +
      '<div class="pk-l"><b>Évolutions</b><span>' + (fam.length > 1 ? fam.map(function (e) { return e.map(function (i) { return i === id ? '<b>' + P(i).n + '</b>' : P(i).n; }).join(', '); }).join(' → ') : 'Aucune') + '</span></div>' +
      defense(p.t) +
      (p.f || []).map(function (r) { return ligne('Forme de ' + r[0], r[1]); }).join('');
    /* la fiche s'ouvre sous la rangée du Pokémon touché */
    var fin = b;
    for (var s = b.nextElementSibling; s; s = s.nextElementSibling) { if (s.hidden) continue; if (s.offsetTop > b.offsetTop) break; fin = s; }
    fin.insertAdjacentElement('afterend', f);
    b.setAttribute('aria-expanded', 'true');
    ouverte = { b: b, fiche: f };
    f.scrollIntoView({ block: 'nearest' });
  }
  liste.addEventListener('click', function (e) { var b = e.target.closest('button[data-p]'); if (b) ouvrir(b); });
  $('pk-cherche').addEventListener('input', function () { limite = PAGE; filtrer(); });
  $('pk-filtre').addEventListener('change', function () { limite = PAGE; filtrer(); });
  $('pk-plus').addEventListener('click', function () { limite += PAGE * 2; filtrer(); });
  $('pk-cacher').addEventListener('change', function () { liste.classList.toggle('pk-sans', this.checked); });

  /* ---------- cadre commun aux exercices ---------- */
  /* poser(ex) prépare ex.q et renvoie le HTML ; ex.fin(juste, texte, enregistrer) termine la question */
  function exercice(id, poser) {
    var box = $(id), zone = box.querySelector('.pk-q'), fb = box.querySelector('.pk-fb'), next = box.querySelector('.pk-next'), score = box.querySelector('.pk-score');
    var ex = { zone: zone, q: null, dernier: null, fini: false, ok: 0, tot: 0 }, minuteur = null;
    ex.suivante = function () {
      clearTimeout(minuteur); ex.fini = false; ex.aide = false;
      zone.innerHTML = poser(ex); fb.textContent = ''; next.hidden = true;
    };
    ex.fin = function (juste, texte) {
      ex.fini = true; ex.tot++; if (juste) ex.ok++;
      fb.innerHTML = (juste ? '✅ Juste. ' : '❌ Raté. ') + texte;
      score.textContent = 'Cette série : ' + ex.ok + ' / ' + ex.tot;
      next.hidden = false;
      if (juste) minuteur = setTimeout(ex.suivante, 1500); else next.focus({ preventScroll: true });
    };
    ex.zero = function () { ex.ok = ex.tot = 0; ex.dernier = null; score.textContent = ''; if (pret) ex.suivante(); };
    next.addEventListener('click', ex.suivante);
    return ex;
  }
  function boutons(l) { return '<div class="pk-choix">' + l.map(function (t, i) { return '<button type="button" class="btn ghost" data-r="' + i + '">' + t + '</button>'; }).join('') + '</div>'; }
  function clicChoix(ex, b, bonne) {
    var i = +b.getAttribute('data-r'), freres = b.parentNode.children;
    freres[bonne].classList.add('pk-ok'); if (i !== bonne) b.classList.add('pk-non');
    return i === bonne;
  }
  function grilleTypes() { return '<div class="pk-tys">' + T.map(function (t, i) { return ty(i, 'data-i="' + i + '" aria-pressed="false"'); }).join('') + '</div><button type="button" class="btn" data-valider>Valider</button>'; }
  /* renvoie les types cochés, et colorie la correction */
  function corriger(zone, bons) {
    var coches = [];
    Array.prototype.forEach.call(zone.querySelectorAll('.pk-tys button'), function (b, i) {
      var c = b.getAttribute('aria-pressed') === 'true', bon = bons.indexOf(i) >= 0;
      if (c) coches.push(i);
      if (bon) b.classList.add('pk-ok'); else if (c) b.classList.add('pk-non');
      b.disabled = true;
    });
    zone.querySelector('[data-valider]').hidden = true;
    return coches.length === bons.length && coches.every(function (i) { return bons.indexOf(i) >= 0; });
  }
  function cocher(b) { b.setAttribute('aria-pressed', String(b.getAttribute('aria-pressed') !== 'true')); }

  /* ---------- exercice : noms ---------- */
  var modeNoms = 0;
  function legende(id) { var p = P(id); return '<b>' + p.n + '</b>, ' + num(id) + ', ' + p.c + '. ' + tys(p.t); }
  var noms = exercice('pk-x-noms', function (ex) {
    var id = choisir(modeNoms ? 'e' : 'n', idsDe(gen), ex.dernier); ex.dernier = id;
    var h = image(id, 'pk-img', 'Pokémon à reconnaître', true);
    if (modeNoms) {
      ex.q = { id: id };
      return h + '<p class="pk-ask">Comment s’appelle-t-il ?</p><form class="pk-ecrit"><input type="text" aria-label="Nom du Pokémon" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false"><div><button type="submit" class="btn">Valider</button><button type="button" class="btn ghost" data-indice>Indice</button><button type="button" class="btn ghost" data-passe>Je ne sais pas</button></div></form>';
    }
    var autres = melange(idsDe(gen).filter(function (i) { return i !== id; })).slice(0, 3), l = melange([id].concat(autres));
    ex.q = { id: id, bonne: l.indexOf(id) };
    return h + '<p class="pk-ask">Comment s’appelle-t-il ?</p>' + boutons(l.map(function (i) { return P(i).n; }));
  });
  /* une seule lettre d'écart */
  function proche(a, b) {
    if (Math.abs(a.length - b.length) > 1) return false;
    var i = 0; while (i < a.length && i < b.length && a[i] === b[i]) i++;
    return a.slice(i + 1) === b.slice(i + 1) || a.slice(i + 1) === b.slice(i) || a.slice(i) === b.slice(i + 1);
  }
  function finEcrit(rep) {
    var id = noms.q.id, bon = cles[id - 1], r = norm(rep || ''), exact = r === bon;
    var presque = !exact && bon.length >= 6 && proche(r, bon) && cles.indexOf(r) < 0;
    Array.prototype.forEach.call(noms.zone.querySelectorAll('input,button'), function (x) { x.disabled = true; });
    noter('e', id, exact || presque, noms.aide);
    noms.fin(exact || presque, (presque ? 'À une lettre près : ' : '') + legende(id));
  }
  noms.zone.addEventListener('submit', function (e) {
    e.preventDefault(); if (noms.fini) return;
    var v = noms.zone.querySelector('input').value; if (norm(v)) finEcrit(v);
  });
  noms.zone.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b || noms.fini) return;
    if (b.hasAttribute('data-r')) {
      var juste = clicChoix(noms, b, noms.q.bonne);
      noter('n', noms.q.id, juste); noms.fin(juste, legende(noms.q.id));
    } else if (b.hasAttribute('data-indice')) {
      var n = P(noms.q.id).n; noms.aide = true;
      $('pk-x-noms').querySelector('.pk-fb').textContent = n.slice(0, 2) + '… (' + n.length + ' caractères), ' + P(noms.q.id).c + '. Avec un indice, la réponse ne compte pas pour l’acquis.';
      noms.zone.querySelector('input').focus();
    } else if (b.hasAttribute('data-passe')) finEcrit('');
  });
  surSeg('pk-mode-noms', function (i) { modeNoms = i; noms.zero(); });

  /* ---------- exercice : types d'un Pokémon ---------- */
  var types = exercice('pk-x-types', function (ex) {
    var id = choisir('t', idsDe(gen), ex.dernier); ex.dernier = id; ex.q = { id: id };
    return image(id, 'pk-img', '', true) + '<p class="pk-ask">Quel est le type de <b>' + P(id).n + '</b> ?</p>' + grilleTypes();
  });
  types.zone.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b || types.fini) return;
    var coches = types.zone.querySelectorAll('.pk-tys [aria-pressed="true"]');
    if (b.hasAttribute('data-valider')) {
      if (!coches.length) return;
      var p = P(types.q.id), juste = corriger(types.zone, p.t);
      noter('t', types.q.id, juste); types.fin(juste, p.n + ' : ' + tys(p.t));
    } else if (b.getAttribute('aria-pressed') === 'true' || coches.length < 2) cocher(b);
  });

  /* ---------- exercice : points forts, points faibles ---------- */
  var modeForces = 0, paires = [], neutres = [];
  for (var k = 0; k < N * N; k++) { /* ordre fixe mais dispersé : deux questions voisines n'ont pas le même attaquant */
    var a = k % N, d = (k * 7 + Math.floor(k / N)) % N;
    (X[a][d] === 1 ? neutres : paires).push(a + '>' + d);
  }
  var forts = tous(function (i) { return X[i].indexOf(2) >= 0; });
  var EFFETS = [2, 1, 0.5, 0];
  function bat(i) { return tous(function (x) { return X[i][x] === 2; }); }
  function craint(i) { return tous(function (x) { return X[x][i] === 2; }); }
  var forces = exercice('pk-x-forces', function (ex) {
    var c;
    if (modeForces === 0) {
      c = Math.random() < 0.2 ? rnd(neutres) : choisir('f', paires, ex.dernier); ex.dernier = c;
      var q = c.split('>').map(Number);
      ex.q = { cle: c, a: q[0], d: q[1], bonne: EFFETS.indexOf(X[q[0]][q[1]]) };
      return '<p class="pk-ask">Attaque ' + ty(q[0]) + ' sur un Pokémon ' + ty(q[1]) + '</p>' + boutons(['Super efficace (× 2)', 'Dégâts normaux (× 1)', 'Pas très efficace (× ½)', 'Aucun effet (× 0)']);
    }
    if (modeForces === 3) {
      var id;
      do { id = rnd(idsDe(gen)); } while (id === ex.dernier);
      ex.dernier = id;
      var def = P(id).t, notes = T.map(function (t, i) { return mult(i, def); }), top = Math.max.apply(null, notes);
      var bon = rnd(tous(function (i) { return notes[i] === top; })), l = melange([bon].concat(melange(tous(function (i) { return notes[i] < top; })).slice(0, 3)));
      ex.q = { id: id, l: l, bonne: l.indexOf(bon) };
      return image(id, 'pk-img', '', true) + '<p class="pk-ask"><b>' + P(id).n + '</b> ' + tys(def) + '<br>Quelle attaque lui fait le plus de dégâts ?</p>' + boutons(l.map(function (i) { return T[i]; }));
    }
    var lettre = modeForces === 1 ? 'a' : 'd';
    c = choisir('f', melangeFixe(modeForces === 1 ? forts : tous(function () { return true; })).map(function (i) { return lettre + i; }), ex.dernier);
    ex.dernier = c; ex.q = { cle: c, i: +c.slice(1) };
    return '<p class="pk-ask">' + (modeForces === 1 ? 'Contre quels types une attaque ' + ty(ex.q.i) + ' est-elle super efficace ?' : 'Quels types d’attaque sont super efficaces contre ' + ty(ex.q.i) + ' ?') + '</p>' + grilleTypes();
  });
  /* on commence par le triangle Plante, Feu, Eau */
  function melangeFixe(l) { return l.slice().sort(function (x, y) { var r = function (i) { var p = [11, 9, 10, 12, 2, 4].indexOf(i); return p < 0 ? 10 + i : p; }; return r(x) - r(y); }); }
  forces.zone.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b || forces.fini) return;
    var q = forces.q, juste;
    if (b.hasAttribute('data-r')) {
      juste = clicChoix(forces, b, q.bonne);
      if (modeForces === 0) { noter('f', q.cle, juste); forces.fin(juste, ty(q.a) + ' sur ' + ty(q.d) + ' : ' + effet(X[q.a][q.d]) + ' (' + fois(X[q.a][q.d]) + ').'); }
      else forces.fin(juste, q.l.map(function (i) { return ty(i) + ' ' + fois(mult(i, P(q.id).t)); }).join(' · '));
    } else if (b.hasAttribute('data-valider')) {
      if (!forces.zone.querySelector('.pk-tys [aria-pressed="true"]')) return;
      var bons = modeForces === 1 ? bat(q.i) : craint(q.i);
      juste = corriger(forces.zone, bons); noter('f', q.cle, juste);
      forces.fin(juste, (modeForces === 1 ? ty(q.i) + ' bat ' : ty(q.i) + ' craint ') + tys(bons));
    } else cocher(b);
  });
  surSeg('pk-mode-forces', function (i) { modeForces = i; forces.zero(); });

  /* ---------- séries rapides : ne comptent pas dans « Mon avancée » ---------- */
  function nomsTypes(id) { return P(id).t.map(function (i) { return T[i]; }).join(' · '); }
  var sNoms = serie($('pk-exo-noms'), { cle: 'pk-noms', titre: 'Le nom de chaque Pokémon de la génération choisie', vise: 3000,
    elements: function () { return idsDe(gen).map(String); }, nom: function (e) { return P(e).n; },
    question: function (e) { var q = quatre(P(e).n, idsDe(gen).map(function (i) { return P(i).n; }), melange); q.html = image(e, '', 'Pokémon à reconnaître'); return q; } });
  var sTypes = serie($('pk-exo-types'), { cle: 'pk-types', titre: 'Le type de chaque Pokémon de la génération choisie', vise: 3500,
    elements: function () { return idsDe(gen).map(String); }, nom: function (e) { return P(e).n + ' = ' + nomsTypes(e); },
    question: function (e) { var q = quatre(nomsTypes(e), idsDe(gen).map(nomsTypes), melange); q.html = image(e, '', '') + '<p class="sr-r">' + P(e).n + '</p>'; return q; } });
  /* l'effet le plus rare n'est pas noyé : tous les effets marqués, et autant de cas neutres qu'il en faut pour ne pas les deviner */
  var DUELS = melange(paires.concat(neutres.filter(function (c, k) { return k % 4 === 0; })));
  serie($('pk-exo-forces'), { cle: 'pk-effets', titre: 'L’effet d’une attaque', vise: 3000, elements: function () { return DUELS; },
    nom: function (e) { var q = e.split('>'); return T[q[0]] + ' sur ' + T[q[1]] + ' ' + fois(X[q[0]][q[1]]); },
    question: function (e) {
      var q = e.split('>');
      return { html: '<p class="pk-ask">Attaque ' + ty(+q[0]) + ' sur ' + ty(+q[1]) + '</p>', choix: ['Super efficace (× 2)', 'Dégâts normaux (× 1)', 'Pas très efficace (× ½)', 'Aucun effet (× 0)'], bonne: EFFETS.indexOf(X[q[0]][q[1]]) };
    } });

  /* ---------- avancée ---------- */
  function barre(titre, n, total) { return '<div class="pk-bl"><span>' + titre + '</span><span>' + n + ' / ' + total + '</span><span class="db-bar"><i style="width:' + Math.round(n / total * 100) + '%"></i></span></div>'; }
  function nbAcquis(k, l) { return l.filter(function (c) { return acquis(k, c); }).length; }
  function bilan() {
    var tout = idsDe(0), h = '<h3>Noms, par génération</h3>';
    G.forEach(function (g, i) { var l = idsDe(i + 1); h += barre((i + 1) + ' · ' + g.r, nbAcquis('n', l), l.length); });
    h += '<h3>Tout le Pokédex</h3>' + barre('Noms choisis', nbAcquis('n', tout), L.length) + barre('Noms écrits', nbAcquis('e', tout), L.length) + barre('Types', nbAcquis('t', tout), L.length);
    h += '<h3>Points forts et points faibles</h3>' + barre('Effets (× 2, × ½, × 0)', nbAcquis('f', paires), paires.length) +
      barre('Points forts', nbAcquis('f', forts.map(function (i) { return 'a' + i; })), forts.length) + barre('Points faibles', nbAcquis('f', T.map(function (t, i) { return 'd' + i; })), N);
    var rates = tout.filter(function (i) { return ['n', 'e'].some(function (k) { var p = prog[k][i]; return p && p.s === 0 && p.c < p.v; }); });
    if (rates.length) h += '<h3>Noms à retravailler</h3><p>' + rates.slice(0, 40).map(function (i) { return P(i).n; }).join(', ') + (rates.length > 40 ? '… et ' + (rates.length - 40) + ' autres' : '') + '.</p>';
    $('pk-bilan').innerHTML = h;
  }

  /* les images viennent d'un autre site : rien n'est demandé tant que la page n'est pas ouverte */
  var pret = false;
  function demarrer() {
    if (pret) return;
    pret = true; filtrer(); noms.suivante(); types.suivante(); forces.suivante();
  }
  marquerGen(); bilan();
  document.addEventListener('cours:page', function (e) { if (e.detail === 'pokemon') demarrer(); });
  if (document.documentElement.getAttribute('data-page') === 'pokemon') demarrer();
})();
