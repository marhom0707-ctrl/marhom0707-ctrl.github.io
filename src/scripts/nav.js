/* Navigation du site : accueil, sommaire par séances, chapitre en cours, tiroir, recherche. */
(function () {
  'use strict';
  var D = document;
  var $ = function (id) { return D.getElementById(id); };
  var RM = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var LS = 'mes-cours-reprise';

  var PAGES = [
    { id: 'automobile', label: 'Mécanique auto', ico: '🚗', unit: 'séances', tag: 'Comprendre le moteur et la voiture, séance par séance.' },
    { id: 'moto', label: 'Mécanique moto', ico: '🏍️', unit: 'séances', tag: 'La moto reprise de zéro, avec des parallèles avec la voiture.' },
    { id: 'cryptographie', label: 'Cryptographie', ico: '🔐', unit: 'parties', tag: 'D’Enigma à l’ordinateur quantique : coder, décoder, casser.' },
    { id: 'mathematiques', label: 'Mathématiques', ico: '➗', unit: 'parties', tag: 'Les nombres complexes, repris depuis zéro.' },
    { id: 'mythologie', label: 'Mythologie', ico: '🏛️', unit: 'parties', tag: 'Des origines du monde aux grands héros grecs.' },
    { id: 'majorsystem', label: 'Major System', ico: '🧠', unit: null, tag: 'Ma table de rappel : 100 images de 0 à 99, des personnages pour les centaines, des lieux pour les milliers.' },
    { id: 'solfege', label: 'Solfège', ico: '🎹', unit: null, tag: 'Les notes en couleurs, le piano, la lecture de partitions, des leçons avec quiz.' },
    { id: 'impression3d', label: 'Impression 3D', ico: '🖨️', unit: 'séances', tag: 'À la maison : choisir, installer, réussir ses pièces, dépanner.' },
    { id: 'electronique', label: 'Électronique', ico: '⚡', unit: 'séances', tag: 'Depuis zéro : circuits, composants, montages sûrs et Arduino.' },
    { id: 'echecs', label: 'Échecs', ico: '♟️', unit: null, tag: 'Les 64 cases dans la tête, et des parties à apprendre.' },
    { id: 'glossaire', label: 'Glossaire', ico: '📖', unit: null, hors: true, tag: 'Les mots des cours, chacun avec une phrase du cours et le chapitre où le relire.' }
  ];
  var BYID = {};
  PAGES.forEach(function (p) { BYID[p.id] = p; });

  /* regroupement des chapitres (par id de section) */
  var GROUPS = {
    echecs: [
      ['L’échiquier', ['ec-reperes', 'ec-couleur', 'ec-quarts', 'ec-diag', 'ec-cavalier']],
      ['S’entraîner', ['ec-exo', 'ec-suivi']],
      ['Parties à apprendre', ['ec-parties', 'ec-p-*']],
      ['Sources', ['ec-sources']]
    ],
    automobile: [
      ['Séance 1 · Le moteur à 4 temps', ['configs', 'cycle', 'decalage', 'volant', 'physique', 'revision']],
      ['Séance 2 · La distribution', ['distribution', 'jeu', 'revision2']],
      ['Séance 3 · L’huile', ['huile', 'revision3']],
      ['Séance 4 · Le refroidissement', ['refroidissement', 'revision4']],
      ['Séance 5 · La transmission', ['transmission', 'revision5']],
      ['Séance 6 · Les freins', ['freins', 'revision6']],
      ['Séance 7 · L’alimentation', ['alimentation', 'revision7']],
      ['Séance 8 · Direction et suspension', ['direction', 'suspension', 'revision8']],
      ['Séance 9 · Échappement et électricité', ['echappement', 'electricite', 'revision9']]
    ],
    moto: [
      ['Séance 1 · La moto d’ensemble', ['mo-vue', 'mo-compare', 'mo-transmission', 'mo-revision1']],
      ['Séance 2 · Le moteur quatre-temps', ['mo-moteur', 'mo-cycle', 'mo-regime', 'mo-mono', 'mo-revision2']],
      ['Pour la suite', ['mo-sources']]
    ],
    cryptographie: [
      ['Les chiffres historiques', ['c-enigma', 'c-cesar', 'c-vigenere']],
      ['La cryptographie moderne', ['c-rsa', 'c-quantique', 'c-qubit']],
      ['Réviser', ['c-revision']]
    ],
    mathematiques: [
      ['Les bases', ['m-pourquoi', 'm-calcul']],
      ['La géométrie des complexes', ['m-plan', 'm-polaire', 'm-fleches']],
      ['Aller plus loin', ['m-usages', 'm-revision']]
    ],
    mythologie: [
      ['Les origines', ['my-origines', 'my-titans', 'my-cronos', 'my-guerre']],
      ['Les dieux et les Enfers', ['my-olympe', 'my-enfers', 'my-persephone']],
      ['Les héros', ['my-minos', 'my-thesee', 'my-persee']],
      ['Pour réviser', ['my-romains', 'my-reviser', 'my-sources']]
    ],
    majorsystem: [
      ['Partie 1 · Table de 0 à 99', ['ms-code', 'ms-table', 'ms-exo', 'ms-suivi']],
      ['Partie 2 · Centaines et milliers', ['ms-ck-code', 'ms-ck-exo', 'ms-ck-suivi']]
    ],
    solfege: [
      ['Les notes', ['so-couleurs', 'so-clavier', 'so-gamme']],
      ['Lire une partition', ['so-portee', 'so-sol', 'so-fa', 'so-ut']],
      ['Le rythme', ['so-rythme']],
      ['S’entraîner', ['so-lecture', 'so-final']],
      ['Suivi', ['so-suivi']]
    ],
    glossaire: [
      ['De A à Z', ['gl-*']]
    ],
    electronique: [
      ['Séance 1 · Les bases', ['el-intro', 'el-grandeurs', 'el-ohm', 'el-serie', 'el-revision1']],
      ['Séance 2 · Les composants', ['el-symboles', 'el-code', 'el-condo', 'el-led', 'el-revision2']],
      ['Séance 3 · Commander et mesurer', ['el-transistor', 'el-logique', 'el-capteurs', 'el-revision3']],
      ['Séance 4 · Pratiquer chez toi', ['el-materiel', 'el-bread', 'el-multi', 'el-securite', 'el-souder', 'el-revision4']],
      ['Séance 5 · Programmer', ['el-micro', 'el-programme', 'el-pwm', 'el-depannage', 'el-projets', 'el-revision5', 'el-sources']]
    ],
    impression3d: [
      ['Séance 1 · Comprendre', ['i3-intro', 'i3-machine', 'i3-chaine', 'i3-couches', 'i3-revision1']],
      ['Séance 2 · Choisir', ['i3-familles', 'i3-resine', 'i3-achat', 'i3-materiaux', 'i3-revision2']],
      ['Séance 3 · Installer en sécurité', ['i3-installer', 'i3-securite', 'i3-animaux', 'i3-contact', 'i3-revision3']],
      ['Séance 4 · Réussir', ['i3-modeles', 'i3-slicer', 'i3-supports', 'i3-premiere', 'i3-revision4']],
      ['Séance 5 · Dépanner et budget', ['i3-depannage', 'i3-entretien', 'i3-cout', 'i3-projets', 'i3-revision5', 'i3-sources']]
    ]
  };

  var current = 'accueil';
  var idx = -2;           // chapitre en cours (-1 = avant le premier)
  var secs = [];          // sections de la page courante
  var lastOpener = null;

  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function norm(s) { return String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[’]/g, "'"); }
  function isRev(sec) { return /revis|reviser|^quiz-/.test(sec.id || ''); }
  function titleOf(sec) {
    var h = sec.querySelector('h2');
    return h ? h.textContent.replace(/\s+/g, ' ').trim() : 'Suite';
  }
  function pageEl(id) { return $('p-' + id); }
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
      if (list.length) out.push({ label: g[0], hue: gi % 5, secs: list });
    });
    var rest = all.filter(function (s) { return !used[s.id]; });
    if (rest.length) out.push({ label: 'Pour la suite', hue: 4, secs: rest });
    return out;
  }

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
    var h = '<nav class="toc" aria-label="Sommaire de la page"><p class="eyebrow">Au programme</p><div class="toc-grid">';
    gs.forEach(function (g) {
      h += '<div class="toc-g" data-hue="' + g.hue + '"><h3>' + esc(g.label) + '</h3><ul>';
      g.secs.forEach(function (s) {
        h += '<li><a href="#' + id + '" data-go="' + id + ':' + s.id + '">' + (isRev(s) ? '✏️ ' : '') + esc(titleOf(s)) + '</a></li>';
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
        var t = titleOf(s), txt = s.textContent.replace(/\s+/g, ' ').trim();
        if (txt.indexOf(t) >= 0 && txt.indexOf(t) < 80) txt = txt.slice(txt.indexOf(t) + t.length).trim();
        IDX.push({ p: p, id: s.id, title: t, tn: norm(t), txt: txt, n: norm(txt) });
      });
    });
  }
  function search(q) {
    if (!IDX) buildIdx();
    var toks = norm(q).split(/\s+/).filter(Boolean), res = [];
    IDX.forEach(function (e) {
      var ok = true, score = 0, first = -1;
      toks.forEach(function (t) {
        var k = e.n.indexOf(t);
        if (k < 0) ok = false; else { if (first < 0 || k < first) first = k; if (e.tn.indexOf(t) >= 0) score += 10; }
      });
      if (ok) res.push({ e: e, score: score, first: first });
    });
    res.sort(function (a, b) { return b.score - a.score; });
    return { toks: toks, list: res.slice(0, 30), total: res.length };
  }
  function snippet(r, toks) {
    var t = r.e.txt, a = Math.max(0, r.first - 50), s = t.slice(a, r.first + 110);
    s = esc(s);
    toks.forEach(function (tk) {
      try { s = s.replace(new RegExp('(' + tk.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ')', 'ig'), '<mark>$1</mark>'); } catch (e) { /* ignore */ }
    });
    return (a > 0 ? '… ' : '') + s + ' …';
  }
  function buildHome() {
    var pe = $('p-accueil');
    if (!pe) return;
    var h = '<header class="hm-hero"><p class="eyebrow">Mes cours</p><h1>Qu’est-ce qu’on apprend aujourd’hui ?</h1>' +
      '<p class="lede">Dix cours au même endroit. Choisis une matière, ou cherche un mot : la recherche fouille tous les chapitres.</p>' +
      '<div class="hm-sw"><input id="hm-q" class="hm-search" type="search" placeholder="Chercher : RSA, volant, Zeus, 47…" aria-label="Chercher dans tous les cours" autocomplete="off" enterkeyhint="search"></div></header>';
    var last = lsGet();
    if (last && BYID[last.p] && last.t) {
      h += '<a class="hm-resume" href="#' + last.p + '" data-go="' + last.p + ':' + esc(last.id) + '"><span class="ic">▶️</span><span><small>Reprendre</small><b>' + esc(last.t) + '</b><small>' + esc(BYID[last.p].label) + '</small></span></a>';
    }
    h += '<div id="hm-res" class="hm-res" aria-live="polite"></div>';
    h += '<div class="hm-grid">';
    PAGES.forEach(function (p) {
      var gs = groupsOf(p.id), n = 0;
      gs.forEach(function (g) { n += g.secs.length; });
      var real = (GROUPS[p.id] || []).length;
      var meta = (p.unit && real > 1 ? real + ' ' + p.unit + ' · ' : '') + n + ' chapitre' + (n > 1 ? 's' : '');
      if (p.hors) {
        var mots = D.querySelectorAll('#p-' + p.id + ' dt').length;
        h += '<a class="hm-card" data-g="' + p.id + '" href="#' + p.id + '" data-go="' + p.id + '"><span class="ic">' + p.ico + '</span><h2>' + esc(p.label) + '</h2><p>' + esc(p.tag) + '</p><span class="meta">' + mots + ' mots</span></a>';
        return;
      }
      h += '<a class="hm-card" data-k="' + p.id + '" href="#' + p.id + '" data-go="' + p.id + '"><span class="ic">' + p.ico + '</span><h2>' + esc(p.label) + '</h2><p>' + esc(p.tag) + '</p><span class="meta">' + meta + '</span></a>';
    });
    h += '</div>';
    pe.innerHTML = h;
    var q = $('hm-q'), out = $('hm-res');
    q.addEventListener('input', function () {
      var v = q.value.trim();
      if (v.length < 2) { out.innerHTML = ''; pe.classList.remove('hm-searching'); return; }
      pe.classList.add('hm-searching');
      var r = search(v);
      if (!r.list.length) { out.innerHTML = '<p class="hm-none">Rien trouvé pour « ' + esc(v) + ' ».</p>'; return; }
      out.innerHTML = r.list.map(function (x) {
        return '<a href="#' + x.e.p.id + '" data-go="' + x.e.p.id + ':' + esc(x.e.id) + '"><span class="pg">' + x.e.p.ico + ' ' + esc(x.e.p.label) + '</span><b>' + esc(x.e.title) + '</b><small>' + snippet(x, r.toks) + '</small></a>';
      }).join('') + (r.total > r.list.length ? '<p class="hm-none">Et ' + (r.total - r.list.length) + ' autres chapitres : précise ta recherche.</p>' : '');
    });
  }

  /* ---------- tiroir ---------- */
  var sheet, ov, shBody, shTitle;
  function buildChrome() {
    ov = D.createElement('div'); ov.className = 'sh-ov'; ov.setAttribute('hidden', ''); ov.hidden = true;
    sheet = D.createElement('div'); sheet.className = 'sheet'; sheet.id = 'sheet';
    sheet.setAttribute('role', 'dialog'); sheet.setAttribute('aria-modal', 'true'); sheet.setAttribute('aria-labelledby', 'sh-title');
    sheet.innerHTML = '<div class="sh-head"><h2 id="sh-title">Sommaire</h2><button type="button" class="sh-x" id="sh-x" aria-label="Fermer le sommaire">✕</button></div><div class="sh-body" id="sh-body"></div>';
    D.body.appendChild(ov); D.body.appendChild(sheet);
    shBody = $('sh-body'); shTitle = $('sh-title');
    var fab = D.createElement('button');
    fab.type = 'button'; fab.className = 'fab'; fab.id = 'fab'; fab.setAttribute('aria-label', 'Revenir en haut de la page'); fab.textContent = '↑';
    D.body.appendChild(fab);
    fab.addEventListener('click', function () { try { window.scrollTo({ top: 0, behavior: RM ? 'auto' : 'smooth' }); } catch (e) { window.scrollTo(0, 0); } });
    ov.addEventListener('click', closeSheet);
    $('sh-x').addEventListener('click', closeSheet);
    D.addEventListener('keydown', function (e) { if (e.key === 'Escape' && sheet.classList.contains('on')) closeSheet(); });
    shBody.addEventListener('click', function (e) { if (e.target.closest && e.target.closest('a')) closeSheet(true); });
  }
  function fillSheet() {
    var p = BYID[current];
    shTitle.textContent = 'Sommaire · ' + (p ? p.label : '');
    var cur = idx >= 0 && secs[idx] ? secs[idx].id : null, h = '';
    groupsOf(current).forEach(function (g) {
      h += '<div class="sh-g" data-hue="' + g.hue + '"><h3>' + esc(g.label) + '</h3>';
      g.secs.forEach(function (s) {
        h += '<a href="#' + current + '" data-go="' + current + ':' + s.id + '"' + (s.id === cur ? ' aria-current="true"' : '') + '>' + (isRev(s) ? '✏️ ' : '') + esc(titleOf(s)) + '</a>';
      });
      h += '</div>';
    });
    shBody.innerHTML = h;
  }
  function openSheet() {
    if (current === 'accueil') return;
    lastOpener = D.activeElement;
    fillSheet();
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
  function barH() { var t = D.querySelector('.topbar'); return t ? t.offsetHeight : 120; }
  function update(force) {
    var fab = $('fab'), y = window.pageYOffset || D.documentElement.scrollTop || 0;
    if (fab) fab.classList.toggle('on', y > 600);
    if (current === 'accueil') return;
    var off = barH() + 40, k = -1;
    for (var i = 0; i < secs.length; i++) { if (secs[i].getBoundingClientRect().top <= off) k = i; else break; }
    var prog = D.querySelector('.sb-prog i');
    if (prog) {
      var max = Math.max(1, D.documentElement.scrollHeight - window.innerHeight);
      prog.style.width = Math.min(100, Math.max(0, y / max * 100)) + '%';
    }
    if (k === idx && !force) return;
    idx = k;
    var txt = $('sb-txt');
    if (txt) txt.textContent = k < 0 ? (BYID[current] ? BYID[current].label + ' · sommaire' : 'Sommaire') : titleOf(secs[k]);
    var pv = $('sb-prev'), nx = $('sb-next');
    if (pv) pv.disabled = k < 0;
    if (nx) nx.disabled = k >= secs.length - 1;
    if (k >= 0) lsSet({ p: current, id: secs[k].id, t: titleOf(secs[k]) });
  }
  var ticking = false;
  function onScroll() { if (ticking) return; ticking = true; requestAnimationFrame(function () { ticking = false; update(false); }); }

  function onPage(name) {
    if (name !== 'accueil' && !BYID[name]) name = 'accueil';
    current = name;
    if (sheet && sheet.classList.contains('on')) closeSheet(true);
    var sb = $('subbar');
    if (sb) sb.hidden = (name === 'accueil');
    if (name === 'accueil') { buildHome(); secs = []; }
    else { prepare(name); secs = sectionsOf(name); }
    var bar = D.querySelector('.sitebar'), tab = bar && bar.querySelector('a[data-page="' + name + '"]');
    if (bar && tab) bar.scrollLeft = Math.max(0, tab.offsetLeft - (bar.clientWidth - tab.offsetWidth) / 2);
    idx = -2;
    update(true);
  }

  function init() {
    buildChrome();
    var sb = $('subbar');
    if (sb) {
      $('sb-title').addEventListener('click', openSheet);
      $('sb-prev').addEventListener('click', function () {
        if (idx > 0) jump(secs[idx - 1]);
        else { try { window.scrollTo({ top: 0, behavior: RM ? 'auto' : 'smooth' }); } catch (e) { window.scrollTo(0, 0); } }
      });
      $('sb-next').addEventListener('click', function () { if (idx + 1 < secs.length) jump(secs[idx + 1]); });
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    D.addEventListener('cours:page', function (e) { onPage(e.detail); });
    /* si une page est reconstruite par son propre script, on remet couleurs et sommaire */
    if (window.MutationObserver) {
      PAGES.forEach(function (p) {
        var pe = pageEl(p.id);
        if (!pe) return;
        new MutationObserver(function () { prepare(p.id); if (p.id === current) secs = sectionsOf(p.id); }).observe(pe, { childList: true });
      });
    }
    onPage(D.documentElement.getAttribute('data-page') || 'accueil');
  }
  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', init); else init();
})();
