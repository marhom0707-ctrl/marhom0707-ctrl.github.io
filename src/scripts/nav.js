/* Navigation du site : accueil, barre latérale, sommaire par séances, chapitre en cours, tiroir, recherche, barre du bas. */
(function () {
  'use strict';
  var D = document;
  var $ = function (id) { return D.getElementById(id); };
  var RM = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var LS = 'mes-cours-reprise';

  /* Les cours, leurs accroches et leurs regroupements de chapitres : src/cours.json, transmis par index.astro (window.SITE). */
  var PAGES = (window.SITE && window.SITE.cours) || [];
  var BYID = {};
  PAGES.forEach(function (p) { BYID[p.id] = p; });

  /* regroupement des chapitres (par id de section) */
  var GROUPS = {};
  PAGES.forEach(function (p) { GROUPS[p.id] = p.groupes || []; });

  /* Familles (src/familles.json) : Mécanique > Auto ou Moto > une rubrique par cours */
  var FAM = (window.SITE && window.SITE.familles) || [], FAMID = {}, PLACE = {};
  FAM.forEach(function (f) {
    FAMID[f.id] = f;
    f.branches.forEach(function (b) { b.rubriques.forEach(function (r) { if (r.cours) PLACE[r.cours] = { f: f, b: b, r: r }; }); });
  });

  var current = 'accueil';
  var idx = -2;           // chapitre en cours (-1 = avant le premier)
  var secs = [];          // sections de la page courante
  var lastOpener = null;

  function ic(n) { return '<svg class="ico" aria-hidden="true" focusable="false"><use href="#i-' + n + '"/></svg>'; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function norm(s) { return String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/œ/g, 'oe').replace(/æ/g, 'ae').replace(/[’]/g, "'"); }
  /* mot déjà passé par norm() → expression qui le retrouve dans le texte d'origine, avec ses accents et ses œ */
  var VARIANTES = { a: 'aàâä', c: 'cç', e: 'eéèêë', i: 'iîï', n: 'nñ', o: 'oôö', u: 'uùûü', y: 'yÿ' };
  function motif(t) {
    return t.replace(/oe|ae|[\s\S]/g, function (x) {
      if (x === 'oe') return '(?:œ|[oôö][eéèêë])';
      if (x === 'ae') return '(?:æ|[aàâä][eéèêë])';
      if (x === "'") return "['’]";
      return VARIANTES[x] ? '[' + VARIANTES[x] + ']' : x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    });
  }
  function isRev(sec) { return /revis|reviser|^quiz-/.test(sec.id || ''); }
  function titleOf(sec) {
    var h = sec.querySelector('h2');
    return h ? h.textContent.replace(/\s+/g, ' ').trim() : 'Suite';
  }
  function pageEl(id) { return $('p-' + id); }
  function parSeance(id) { return !!(BYID[id] && BYID[id].vue === 'seances'); }
  function sectionsOf(id) {
    var pe = pageEl(id);
    if (!pe) return [];
    var out = [];
    for (var i = 0; i < pe.children.length; i++) if (pe.children[i].tagName === 'SECTION') out.push(pe.children[i]);
    return out;
  }
  function lsGet() { try { return JSON.parse(localStorage.getItem(LS) || 'null'); } catch (e) { return null; } }
  function lsSet(v) { try { localStorage.setItem(LS, JSON.stringify(v)); } catch (e) { /* ignore */ } }

  /* groupes d'une page : [{label, hue, secs}] ; ce qui n'est listé nulle part tombe dans « Pour la suite » */
  function groupsOf(id) {
    var all = sectionsOf(id), byId = {}, used = {}, out = [];
    all.forEach(function (s, i) { if (!s.id) s.id = id + '-s' + i; byId[s.id] = s; });
    (GROUPS[id] || []).forEach(function (g, gi) {
      var list = [];
      g[1].forEach(function (sid) {
        if (sid.slice(-1) === '*') { all.forEach(function (s) { if (s.id.indexOf(sid.slice(0, -1)) === 0 && !used[s.id]) { list.push(s); used[s.id] = true; } }); }
        else if (byId[sid]) {
          list.push(byId[sid]); used[sid] = true;
          /* un quiz se range juste après la section qu'il suit */
          all.forEach(function (q) { if (q.getAttribute('data-apres') === sid && !used[q.id]) { list.push(q); used[q.id] = true; } });
        }
      });
      if (list.length) out.push({ label: g[0], bloc: g[2] || '', hue: gi % 5, secs: list });
    });
    var rest = all.filter(function (s) { return !used[s.id]; });
    if (rest.length) out.push({ label: 'Pour la suite', bloc: '', hue: 4, secs: rest });
    if (parSeance(id)) blocsOf(out).forEach(function (b, i) { b.items.forEach(function (x) { x.g.hue = i % 5; }); });   /* une couleur par bloc */
    return out;
  }

  /* ---------- cours affiché séance par séance ("vue": "seances" dans cours.json) ----------
     La page montre soit le programme (seance = -1), soit une seule séance. Les autres sections restent dans la page, cachées. */
  var seance = -1;
  /* séances rangées par bloc : [{label, items:[{g, k}]}], k = numéro de la séance dans groupsOf */
  function blocsOf(gs) {
    var out = [];
    gs.forEach(function (g, k) {
      var b = out[out.length - 1];
      if (!b || b.label !== g.bloc) { b = { label: g.bloc, items: [] }; out.push(b); }
      b.items.push({ g: g, k: k });
    });
    return out;
  }
  /* repères de lecture, remplis par lecture.js : coche d'un chapitre, compte d'un groupe */
  function luM(s) { return '<i class="lu-m" data-s="' + s.id + '"></i>'; }
  function luG(g) { return '<i class="lu-g" data-s="' + g.secs.map(function (s) { return s.id; }).join(' ') + '"></i>'; }
  function sommaireEcrit() { D.dispatchEvent(new CustomEvent('cours:sommaire')); }
  function lienSec(id, s, cls) { return '<a' + (cls ? ' class="' + cls + '"' : '') + ' href="#' + id + '" data-go="' + id + ':' + s.id + '"'; }
  function programme(id, gs) {
    return '<div class="pr">' + blocsOf(gs).map(function (b, bi) {
      return '<div class="pr-b" data-hue="' + (bi % 5) + '">' + (b.label ? '<h2>' + esc(b.label) + '</h2>' : '') + '<ul>' + b.items.map(function (x) {
        var t = x.g.secs.filter(function (s) { return !isRev(s); }).map(titleOf);
        return '<li>' + lienSec(id, x.g.secs[0]) + '><b>' + esc(x.g.label) + '</b><small>' + t.map(function (y) { return '<span>' + esc(y) + '</span>'; }).join('') + '</small>' + luG(x.g) + '</a></li>';
      }).join('') + '</ul></div>';
    }).join('') + '</div>';
  }
  function montrerSeance(id, k) {
    var pe = pageEl(id), gs = groupsOf(id), haut = pe.querySelector(':scope > .sc-haut'), bas = pe.querySelector(':scope > .sc-bas');
    seance = gs[k] ? k : -1;
    pe.classList.toggle('en-seance', seance >= 0);
    gs.forEach(function (g, i) { g.secs.forEach(function (s) { s.classList.toggle('sc-off', i !== seance); }); });
    if (!haut) {
      haut = D.createElement('div'); haut.className = 'sc-haut';
      bas = D.createElement('nav'); bas.className = 'sc-bas'; bas.setAttribute('aria-label', 'Séance précédente ou suivante');
      pe.insertBefore(haut, pe.querySelector(':scope > section')); pe.appendChild(bas);
    }
    gs.forEach(function (g) { g.secs[0].setAttribute('data-haut', ''); });   /* lien vers ce chapitre : haut de la page (aiguillage.js) */
    if (seance < 0) { haut.innerHTML = bas.innerHTML = ''; return; }
    var g = gs[k], av = gs[k - 1], ap = gs[k + 1];
    haut.innerHTML = '<a href="#' + id + '" data-go="' + id + '">‹ Tout le programme</a>' + (g.bloc ? '<p>' + esc(g.bloc) + '</p>' : '') + '<h1>' + esc(g.label) + '</h1>';
    bas.innerHTML = (av ? lienSec(id, av.secs[0], 'av') + '><small>Avant</small>' + esc(av.label) + '</a>' : '') +
      (ap ? lienSec(id, ap.secs[0], 'ap') + '><small>Ensuite</small>' + esc(ap.label) + '</a>' : '');
  }
  function visibles(id) { return sectionsOf(id).filter(function (s) { return !s.hidden && !s.classList.contains('sc-off'); }); }

  /* couleurs des sections, sommaire dans la page ; idempotent */
  function prepare(id) {
    var pe = pageEl(id);
    if (!pe) return;
    var gs = groupsOf(id);
    gs.forEach(function (g) {
      g.secs.forEach(function (s) { s.setAttribute('data-hue', isRev(s) ? '5' : String(g.hue)); });
    });
    var hd = null;
    for (var i = 0; i < pe.children.length; i++) if (pe.children[i].tagName === 'HEADER') { hd = pe.children[i]; break; }
    var has = false;
    for (var j = 0; j < pe.children.length; j++) if (pe.children[j].classList && pe.children[j].classList.contains('toc')) has = true;
    if (has || !hd || !gs.length) return;
    if (parSeance(id)) {
      hd.insertAdjacentHTML('afterend', '<nav class="toc" aria-label="Programme du cours">' + programme(id, gs) + '</nav>');
      montrerSeance(id, -1);
      return;
    }
    var h = '<nav class="toc" aria-label="Sommaire de la page"><p class="eyebrow">Au programme</p><div class="toc-grid">';
    gs.forEach(function (g) {
      h += '<div class="toc-g" data-hue="' + g.hue + '"><h3>' + esc(g.label) + luG(g) + '</h3><ul>';
      g.secs.forEach(function (s) {
        h += '<li><a href="#' + id + '" data-go="' + id + ':' + s.id + '">' + (isRev(s) ? '<span class="rv">' + ic('pencil') + '</span>' : '') + esc(titleOf(s)) + luM(s) + '</a></li>';
      });
      h += '</ul></div>';
    });
    h += '</div>';
    var see = hd.querySelectorAll('nav.chips a[data-go]');
    if (see.length) {
      h += '<p class="toc-see">Voir aussi : ';
      var parts = [];
      Array.prototype.forEach.call(see, function (a) {
        parts.push('<a class="xlink" href="' + esc(a.getAttribute('href') || '#') + '" data-go="' + esc(a.getAttribute('data-go')) + '">' + esc(a.textContent.trim()) + '</a>');
      });
      h += parts.join(' · ') + '</p>';
    }
    h += '</nav>';
    hd.insertAdjacentHTML('afterend', h);
  }

  /* ---------- accueil ---------- */
  var IDX = null;
  function buildIdx() {
    IDX = [];
    PAGES.forEach(function (p) {
      prepare(p.id);
      sectionsOf(p.id).forEach(function (s) {
        if (s.classList.contains('quiz')) return; /* les choix du quiz ne doivent pas sortir dans la recherche */
        var c = s.cloneNode(true);
        Array.prototype.forEach.call(c.querySelectorAll('.ex, .xp, .cg, .sr, .savoir, .lu'), function (x) { x.remove(); }); /* idem pour les exercices et « Explique avec tes mots » */
        var t = titleOf(s), txt = c.textContent.replace(/\s+/g, ' ').trim();
        if (txt.indexOf(t) >= 0 && txt.indexOf(t) < 80) txt = txt.slice(txt.indexOf(t) + t.length).trim();
        IDX.push({ p: p, id: s.id, title: t, tn: norm(t), txt: txt, n: norm(txt) });
      });
    });
  }
  function search(q) {
    if (!IDX) buildIdx();
    var toks = norm(q).split(/\s+/).filter(Boolean), res = [];
    IDX.forEach(function (e) {
      var ok = true, score = 0;
      toks.forEach(function (t) {
        if (e.n.indexOf(t) < 0) ok = false; else if (e.tn.indexOf(t) >= 0) score += 10;
      });
      if (ok) res.push({ e: e, score: score });
    });
    res.sort(function (a, b) { return b.score - a.score; });
    return { toks: toks, list: res.slice(0, 30), total: res.length };
  }
  function snippet(r, toks) {
    var re = new RegExp('(' + toks.slice().sort(function (x, y) { return y.length - x.length; }).map(motif).join('|') + ')', 'i');
    var t = r.e.txt, first = Math.max(0, t.search(re)), a = Math.max(0, first - 50);
    var s = t.slice(a, first + 110).split(new RegExp(re.source, 'ig')).map(function (x, i) { return i % 2 ? '<mark>' + esc(x) + '</mark>' : esc(x); }).join('');
    return (a > 0 ? '… ' : '') + s + ' …';
  }
  function resHtml(r, v) {
    if (!r.list.length) return '<p class="hm-none">Rien trouvé pour « ' + esc(v) + ' ».</p>';
    return r.list.map(function (x) {
      return '<a href="#' + x.e.p.id + '" data-go="' + x.e.p.id + ':' + esc(x.e.id) + '" data-k="' + x.e.p.id + '"><span class="pg">' + ic(x.e.p.icone) + esc(x.e.p.label) + '</span><b>' + esc(x.e.title) + '</b><small>' + snippet(x, r.toks) + '</small></a>';
    }).join('') + (r.total > r.list.length ? '<p class="hm-none">Et ' + (r.total - r.list.length) + ' autres chapitres : précise ta recherche.</p>' : '');
  }
  function meta(p) {
    var n = groupsOf(p.id).reduce(function (a, g) { return a + g.secs.length; }, 0), gs = GROUPS[p.id] || [];
    var real = (p.vue ? gs.filter(function (g) { return g[2]; }) : gs).length;   /* par séance : les sources n'ont pas de bloc, elles ne comptent pas */
    return (p.unit && (real > 1 || p.vue) ? real + ' ' + (real > 1 ? p.unit : p.unit.replace(/s$/, '')) + ' · ' : '') + n + ' chapitre' + (n > 1 ? 's' : '');
  }
  function carte(p, titre) {
    return '<a class="hm-card" data-k="' + p.id + '" href="#' + p.id + '" data-go="' + p.id + '"><span class="ic">' + ic(p.icone) + '</span><h2>' + esc(titre || p.label) + '</h2><p>' + esc(p.tag) + '</p><span class="meta">' + meta(p) + '</span></a>';
  }
  /* page d'une famille : une colonne par branche ; une rubrique sans cours est annoncée « à venir » */
  function buildFamilles() {
    FAM.forEach(function (f) {
      var pe = pageEl(f.id);
      if (!pe || pe.innerHTML) return;
      pe.innerHTML = '<header><h1>' + esc(f.label) + '</h1><p class="lede">' + esc(f.tag) + '</p></header><div class="fam">' + f.branches.map(function (b) {
        return '<div class="fam-b"><h2>' + ic(b.icone) + esc(b.nom) + '</h2>' + b.rubriques.map(function (r) {
          return r.cours && BYID[r.cours] ? carte(BYID[r.cours], r.nom) : '<p class="fam-v">' + esc(r.nom) + '<small>à venir</small></p>';
        }).join('') + '</div>';
      }).join('') + '</div>';
    });
  }
  function filAriane(id) {
    var x = PLACE[id], pe = pageEl(id);
    if (!x || pe.querySelector(':scope > .fil')) return;
    pe.insertAdjacentHTML('afterbegin', '<nav class="fil" aria-label="Où suis-je"><a href="#' + x.f.id + '" data-go="' + x.f.id + '">' + esc(x.f.label) + '</a><span>' + esc(x.b.nom) + '</span><span>' + esc(x.r.nom) + '</span></nav>');
  }
  function buildHome() {
    var pe = $('p-accueil');
    if (!pe) return;
    var nb = PAGES.filter(function (p) { return !p.hors; }).length;
    var h = '<header class="hm-hero"><h1>Mes cours</h1>' +
      '<p class="lede">' + nb + ' cours au même endroit. La recherche fouille tous les chapitres.</p>' +
      '<div class="hm-sw">' + ic('search') + '<input id="hm-q" class="hm-search" type="search" placeholder="Chercher : RSA, volant, Zeus, 47…" aria-label="Chercher dans tous les cours" autocomplete="off" enterkeyhint="search"></div></header>';
    var last = lsGet();
    if (last && BYID[last.p] && last.t) {
      h += '<a class="hm-resume" data-k="' + last.p + '" href="#' + last.p + '" data-go="' + last.p + ':' + esc(last.id) + '"><span class="ic">' + ic('play') + '</span><span><small>Reprendre · ' + esc(BYID[last.p].label) + '</small><b>' + esc(last.t) + '</b></span></a>';
    }
    h += '<div id="hm-res" class="hm-res" aria-live="polite"></div>';
    h += '<h2 class="hm-h">Les cours</h2><div class="hm-grid">';
    var faites = {};
    PAGES.forEach(function (p) {
      if (PLACE[p.id]) {   /* une seule carte pour toute la famille */
        var f = PLACE[p.id].f;
        if (!faites[f.id]) h += '<a class="hm-card" data-f="' + f.id + '" href="#' + f.id + '" data-go="' + f.id + '"><span class="ic">' + ic(f.icone) + '</span><h2>' + esc(f.label) + '</h2><p>' + esc(f.tag) + '</p><span class="meta">' + f.branches.map(function (b) { return esc(b.nom); }).join(' · ') + '</span></a>';
        faites[f.id] = true;
        return;
      }
      if (!p.hors) { h += carte(p); return; }
      h += '<a class="hm-card" data-g="' + p.id + '" href="#' + p.id + '" data-go="' + p.id + '"><span class="ic">' + ic(p.icone) + '</span><h2>' + esc(p.label) + '</h2><p>' + esc(p.tag) + '</p><span class="meta">' + D.querySelectorAll('#p-' + p.id + ' ' + p.compte[0]).length + ' ' + p.compte[1] + '</span></a>';
    });
    h += '</div>';
    pe.innerHTML = h;
    var q = $('hm-q'), out = $('hm-res');
    q.addEventListener('input', function () {
      var v = q.value.trim();
      if (v.length < 2) { out.innerHTML = ''; pe.classList.remove('hm-searching'); return; }
      pe.classList.add('hm-searching');
      out.innerHTML = resHtml(search(v), v);
    });
  }

  /* ---------- tiroir : sommaire du cours ou liste des cours ---------- */
  var sheet, ov, shBody, shTitle, shMode = 'toc';
  var sov, spanel, sin, sout, sopener = null;
  function buildChrome() {
    ov = D.createElement('div'); ov.className = 'sh-ov'; ov.setAttribute('hidden', ''); ov.hidden = true;
    sheet = D.createElement('div'); sheet.className = 'sheet'; sheet.id = 'sheet';
    sheet.setAttribute('role', 'dialog'); sheet.setAttribute('aria-modal', 'true'); sheet.setAttribute('aria-labelledby', 'sh-title');
    sheet.innerHTML = '<div class="sh-head"><h2 id="sh-title">Sommaire</h2><button type="button" class="sh-x" id="sh-x" aria-label="Fermer">' + ic('x') + '</button></div><div class="sh-body" id="sh-body"></div>';
    D.body.appendChild(ov); D.body.appendChild(sheet);
    shBody = $('sh-body'); shTitle = $('sh-title');
    var fab = D.createElement('button');
    fab.type = 'button'; fab.className = 'fab'; fab.id = 'fab'; fab.setAttribute('aria-label', 'Revenir en haut de la page'); fab.innerHTML = ic('up');
    D.body.appendChild(fab);
    fab.addEventListener('click', function () { try { window.scrollTo({ top: 0, behavior: RM ? 'auto' : 'smooth' }); } catch (e) { window.scrollTo(0, 0); } });
    ov.addEventListener('click', closeSheet);
    $('sh-x').addEventListener('click', closeSheet);
    shBody.addEventListener('click', function (e) { if (e.target.closest && e.target.closest('a')) closeSheet(true); });

    /* recherche partout : écran plein sur téléphone, palette au centre sur ordinateur */
    sov = D.createElement('div'); sov.className = 'srch-ov'; sov.setAttribute('hidden', ''); sov.hidden = true;
    spanel = D.createElement('div'); spanel.className = 'srch'; spanel.id = 'srch';
    spanel.setAttribute('role', 'dialog'); spanel.setAttribute('aria-modal', 'true'); spanel.setAttribute('aria-label', 'Recherche dans tous les cours'); spanel.hidden = true;
    spanel.innerHTML = '<div class="srch-top">' + ic('search') + '<input id="srch-in" class="srch-in" type="search" placeholder="Chercher dans tous les cours" aria-label="Chercher dans tous les cours" autocomplete="off" enterkeyhint="search"><button type="button" class="srch-x" id="srch-x">Fermer</button></div><div class="srch-out" id="srch-out" aria-live="polite"></div>';
    D.body.appendChild(sov); D.body.appendChild(spanel);
    sin = $('srch-in'); sout = $('srch-out');
    sov.addEventListener('click', closeSearch);
    $('srch-x').addEventListener('click', closeSearch);
    sin.addEventListener('input', function () {
      var v = sin.value.trim();
      if (v.length < 2) { sout.innerHTML = '<p class="hm-none">Tape au moins deux lettres.</p>'; return; }
      sout.innerHTML = resHtml(search(v), v);
    });
    sin.addEventListener('keydown', function (e) {
      if (e.key !== 'Enter') return;
      var a = sout.querySelector('a'); if (a) a.click();
    });
    sout.addEventListener('click', function (e) { if (e.target.closest && e.target.closest('a')) closeSearch(true); });

    D.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        if (spanel.classList.contains('on')) closeSearch();
        else if (sheet.classList.contains('on')) closeSheet();
        return;
      }
      var t = e.target, typing = t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT' || t.isContentEditable);
      if ((e.key === '/' && !typing && !e.ctrlKey && !e.metaKey && !e.altKey) || ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k')) { e.preventDefault(); openSearch(); }
    });
    var ss = $('side-search'); if (ss) ss.addEventListener('click', openSearch);
    var tb = $('tabbar');
    if (tb) tb.addEventListener('click', function (e) {
      var b = e.target.closest && e.target.closest('button[data-tab]');
      if (!b) return;
      var k = b.getAttribute('data-tab');
      if (k === 'cours') openSheet('cours');
      else if (k === 'search') openSearch();
    });
  }
  function openSearch() {
    if (sheet.classList.contains('on')) closeSheet(true);
    sopener = D.activeElement;
    sov.hidden = false; sov.removeAttribute('hidden'); spanel.hidden = false;
    sov.classList.add('on'); spanel.classList.add('on');
    D.documentElement.classList.add('sh-open');
    if (!sout.innerHTML) sout.innerHTML = '<p class="hm-none">Cherche un mot : RSA, volant, Zeus, 47…</p>';
    setTimeout(function () { sin.focus(); sin.select(); }, 20);
  }
  function closeSearch(noFocus) {
    sov.classList.remove('on'); spanel.classList.remove('on'); spanel.hidden = true; sov.hidden = true;
    D.documentElement.classList.remove('sh-open');
    if (noFocus !== true && sopener && sopener.focus) { try { sopener.focus(); } catch (e) { /* ignore */ } }
  }
  function fillSheet() {
    var h = '';
    if (shMode === 'cours') {
      shTitle.textContent = 'Cours';
      h = '<div class="sh-courses">';
      FAM.forEach(function (f) {
        f.branches.forEach(function (b) {
          h += '<h3>' + esc(f.label) + ' · ' + esc(b.nom) + '</h3>';
          b.rubriques.forEach(function (r) { if (BYID[r.cours]) h += '<a href="#' + r.cours + '" data-go="' + r.cours + '" data-k="' + r.cours + '"' + (r.cours === current ? ' aria-current="page"' : '') + '>' + ic(BYID[r.cours].icone) + '<span>' + esc(r.nom) + '</span></a>'; });
        });
      });
      if (FAM.length) h += '<h3>Autres cours</h3>';
      PAGES.forEach(function (p) {
        if (PLACE[p.id]) return;
        h += '<a href="#' + p.id + '" data-go="' + p.id + '" data-k="' + p.id + '"' + (p.id === current ? ' aria-current="page"' : '') + '>' + ic(p.icone) + '<span>' + esc(p.label) + '</span></a>';
      });
      h += '</div>';
      shBody.innerHTML = h;
      return;
    }
    var p = BYID[current];
    shTitle.textContent = 'Sommaire · ' + (p ? p.label : '');
    var cur = idx >= 0 && secs[idx] ? secs[idx].id : null;
    groupsOf(current).forEach(function (g, k) {
      if (parSeance(current) && k !== seance) {   /* les autres séances : un seul lien chacune */
        h += '<div class="sh-g sh-s" data-hue="' + g.hue + '">' + lienSec(current, g.secs[0]) + '>' + esc(g.label) + luG(g) + '</a></div>';
        return;
      }
      h += '<div class="sh-g" data-hue="' + g.hue + '"><h3>' + esc(g.label) + luG(g) + '</h3>';
      g.secs.forEach(function (s) {
        h += '<a href="#' + current + '" data-go="' + current + ':' + s.id + '"' + (s.id === cur ? ' aria-current="true"' : '') + '>' + (isRev(s) ? '<span class="rv">' + ic('pencil') + '</span>' : '') + esc(titleOf(s)) + luM(s) + '</a>';
      });
      h += '</div>';
    });
    if (parSeance(current) && seance >= 0) h = '<div class="sh-g sh-s"><a href="#' + current + '" data-go="' + current + '">‹ Tout le programme</a></div>' + h;
    shBody.innerHTML = h;
    sommaireEcrit();
  }
  function openSheet(mode) {
    shMode = mode === 'cours' ? 'cours' : 'toc';
    if (shMode === 'toc' && !BYID[current]) return;
    if (spanel.classList.contains('on')) closeSearch(true);
    lastOpener = D.activeElement;
    fillSheet();
    sheet.setAttribute('data-k', shMode === 'toc' ? current : 'accueil');
    ov.hidden = false; ov.removeAttribute('hidden');
    requestAnimationFrame(function () { ov.classList.add('on'); sheet.classList.add('on'); });
    D.documentElement.classList.add('sh-open');
    var t = $('sb-title'); if (t) t.setAttribute('aria-expanded', 'true');
    var cur = shBody.querySelector('[aria-current]');
    if (cur) { try { cur.scrollIntoView({ block: 'center' }); } catch (e) { /* ignore */ } }
    setTimeout(function () { var x = $('sh-x'); if (x) x.focus(); }, 30);
  }
  function closeSheet(noFocus) {
    ov.classList.remove('on'); sheet.classList.remove('on');
    D.documentElement.classList.remove('sh-open');
    setTimeout(function () { if (!ov.classList.contains('on')) ov.hidden = true; }, 250);
    var t = $('sb-title'); if (t) t.setAttribute('aria-expanded', 'false');
    if (noFocus !== true && lastOpener && lastOpener.focus) { try { lastOpener.focus(); } catch (e) { /* ignore */ } }
  }

  /* ---------- chapitre en cours, progression ---------- */
  function jump(sec) {
    try { sec.scrollIntoView({ behavior: RM ? 'auto' : 'smooth', block: 'start' }); } catch (e) { sec.scrollIntoView(); }
  }
  function barH() { var t = $('subbar'); return t && !t.hidden ? t.offsetHeight : 56; }
  function update(force) {
    var fab = $('fab'), y = window.pageYOffset || D.documentElement.scrollTop || 0;
    if (fab) fab.classList.toggle('on', y > 600);
    if (!BYID[current]) return;
    var off = barH() + 40, k = -1;
    for (var i = 0; i < secs.length; i++) { if (secs[i].getBoundingClientRect().top <= off) k = i; else break; }
    if (k < 0 && secs.length && parSeance(current)) k = 0;   /* le titre de la séance compte avec son premier chapitre */
    var prog = D.querySelector('.sb-prog i');
    if (prog) {
      var max = Math.max(1, D.documentElement.scrollHeight - window.innerHeight);
      prog.style.width = Math.min(100, Math.max(0, y / max * 100)) + '%';
    }
    if (k === idx && !force) return;
    idx = k;
    var txt = $('sb-txt');
    if (txt) txt.textContent = k < 0 ? (parSeance(current) && seance < 0 ? 'Programme' : 'Sommaire') : titleOf(secs[k]);
    var pv = $('sb-prev'), nx = $('sb-next');
    if (pv) pv.disabled = k < 0 && !(parSeance(current) && seance >= 0);
    if (nx) nx.disabled = k >= secs.length - 1 && !(parSeance(current) && groupsOf(current)[seance + 1]);
    markSide(k >= 0 ? secs[k].id : null);
    if (k >= 0) lsSet({ p: current, id: secs[k].id, t: titleOf(secs[k]) });
  }
  /* liste des chapitres sous le cours ouvert, dans la barre latérale */
  function buildSide(name) {
    var box = $('side-chap'), link = D.querySelector('.sitebar a[data-page="' + name + '"]');
    if (!box || !link) return;
    if (name === 'accueil' || !BYID[name]) { box.hidden = true; box.innerHTML = ''; return; }
    var h = '';
    if (parSeance(name)) {
      blocsOf(groupsOf(name)).forEach(function (b) {
        if (b.label) h += '<h4>' + esc(b.label) + '</h4>';
        b.items.forEach(function (x) {
          h += lienSec(name, x.g.secs[0], x.k === seance ? 'sc on' : 'sc') + '>' + esc(x.g.label) + luG(x.g) + '</a>';
          if (x.k === seance) x.g.secs.forEach(function (s) { h += lienSec(name, s, 'ch' + (isRev(s) ? ' rev' : '')) + ' data-sec="' + s.id + '">' + esc(titleOf(s)) + luM(s) + '</a>'; });
        });
      });
    } else groupsOf(name).forEach(function (g) {
      h += '<h4>' + esc(g.label) + luG(g) + '</h4>';
      g.secs.forEach(function (s) {
        h += '<a href="#' + name + '" data-go="' + name + ':' + s.id + '" data-sec="' + s.id + '"' + (isRev(s) ? ' class="rev"' : '') + '>' + esc(titleOf(s)) + luM(s) + '</a>';
      });
    });
    box.innerHTML = h;
    link.insertAdjacentElement('afterend', box);
    box.hidden = false;
    sommaireEcrit();
  }
  function markSide(id) {
    var box = $('side-chap'), side = $('side');
    if (!box || box.hidden) return;
    var on = null;
    Array.prototype.forEach.call(box.querySelectorAll('a[data-sec]'), function (a) {
      var is = a.getAttribute('data-sec') === id;
      if (is) { a.setAttribute('aria-current', 'true'); on = a; } else a.removeAttribute('aria-current');
    });
    if (on && side && side.offsetParent !== null) {
      var r = on.getBoundingClientRect(), sr = side.getBoundingClientRect();
      if (r.top < sr.top + 60 || r.bottom > sr.bottom - 20) side.scrollTop += r.top - sr.top - sr.height / 3;
    }
  }
  /* change de séance (-1 : le programme) et remonte en haut. La séance est notée dans l'adresse (#moto/mt-freins, son premier chapitre) :
     le retour arrière et le rechargement la retrouvent (aiguillage.js). remplacer : sans ajouter d'étape à l'historique */
  function allerSeance(k, remplacer) {
    montrerSeance(current, k);
    var g = groupsOf(current)[seance], h = '#' + current + (g ? '/' + g.secs[0].id : '');
    if (location.hash !== h) { try { history[remplacer ? 'replaceState' : 'pushState'](null, '', h); } catch (e) { /* ignore */ } }
    secs = visibles(current);
    buildSide(current);
    try { window.scrollTo(0, 0); } catch (e) { /* ignore */ }
    idx = -2; update(true);
  }
  var ticking = false;
  function onScroll() { if (ticking) return; ticking = true; requestAnimationFrame(function () { ticking = false; update(false); }); }

  function onPage(name) {
    if (name !== 'accueil' && name !== 'revisions' && !BYID[name] && !FAMID[name]) name = 'accueil';
    current = name;
    if (sheet && sheet.classList.contains('on')) closeSheet(true);
    var sb = $('subbar');
    if (sb) sb.hidden = !BYID[name];
    if (name === 'accueil') { buildHome(); secs = []; }
    else if (FAMID[name] || name === 'revisions') secs = [];
    else { filAriane(name); prepare(name); if (parSeance(name)) montrerSeance(name, -1); secs = visibles(name); }
    var crs = $('sb-crs'); if (crs) crs.textContent = BYID[name] ? BYID[name].label : '';
    Array.prototype.forEach.call(D.querySelectorAll('#tabbar a[data-tab]'), function (a) {
      if (a.getAttribute('data-tab') === name) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    });
    buildSide(name);
    idx = -2;
    update(true);
  }

  function init() {
    buildChrome();
    var sb = $('subbar');
    if (sb) {
      $('sb-title').addEventListener('click', function () { openSheet('toc'); });
      $('sb-prev').addEventListener('click', function () {
        if (idx > 0) jump(secs[idx - 1]);
        else if (parSeance(current)) allerSeance(seance - 1);
        else { try { window.scrollTo({ top: 0, behavior: RM ? 'auto' : 'smooth' }); } catch (e) { window.scrollTo(0, 0); } }
      });
      $('sb-next').addEventListener('click', function () { if (idx + 1 < secs.length) jump(secs[idx + 1]); else if (parSeance(current)) allerSeance(seance + 1); });
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    D.addEventListener('cours:page', function (e) { onPage(e.detail); });
    /* une page a caché ou montré des chapitres elle-même (glossaire.js, chronologie.js) */
    D.addEventListener('cours:filtre', function () { if (BYID[current]) { secs = visibles(current); idx = -2; update(true); } });
    D.addEventListener('cours:section', function (e) {
      if (!parSeance(e.detail.page) || e.detail.page !== current) return;
      var k = -1;
      groupsOf(current).forEach(function (g, i) { if (g.secs.some(function (s) { return s.id === e.detail.id; })) k = i; });
      if (k !== seance || k < 0) allerSeance(k, e.detail.remplacer);
    });
    /* le nom du cours déjà ouvert, dans la barre latérale, ramène au programme */
    var side = $('side');
    if (side) side.addEventListener('click', function (e) {
      var a = e.target.closest && e.target.closest('a[data-page]');
      if (a && a.getAttribute('data-page') === current && parSeance(current)) { e.preventDefault(); allerSeance(-1); }
    });
    /* si une page est reconstruite par son propre script, on remet couleurs et sommaire */
    if (window.MutationObserver) {
      PAGES.forEach(function (p) {
        var pe = pageEl(p.id);
        if (!pe) return;
        new MutationObserver(function () { prepare(p.id); if (p.id === current) secs = visibles(p.id); }).observe(pe, { childList: true });
      });
    }
    buildFamilles();
    onPage(D.documentElement.getAttribute('data-page') || 'accueil');
  }
  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', init); else init();
})();
