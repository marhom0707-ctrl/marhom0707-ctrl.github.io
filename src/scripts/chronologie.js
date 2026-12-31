/* Chronologie : cinq vues des mêmes dates (frise, fil, décennies, calendrier, en même temps), filtre par matière et par mot.
   La page est construite au build (src/chronologie.mjs) ; les dates sont relues ici dans la vue « Fil » (li.ch-e). */
(function () {
  'use strict';
  var D = document, $ = function (id) { return D.getElementById(id); };
  var pe = $('p-chronologie'), boite = $('ch-vue'), q = $('ch-q');
  if (!pe || !boite || !q) return;
  var tous = function (s, r) { return Array.prototype.slice.call((r || pe).querySelectorAll(s)); };
  function norm(s) { return String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[’]/g, "'"); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  var MOIS = ['Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin', 'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'];
  var JOURS = [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];

  var EV = tous('.ch-e').map(function (el, i) {
    return { i: i, el: el, k: el.getAttribute('data-k'), a: +el.getAttribute('data-a'), m: +el.getAttribute('data-m') || 0, j: +el.getAttribute('data-j') || 0,
      fait: el.getAttribute('data-fait'), d: el.querySelector('.ch-d').textContent, h: el.innerHTML, n: norm(el.textContent + ' ' + el.getAttribute('data-fait')) };
  });
  var MATS = tous('.ch-mat').map(function (b) { return { k: b.getAttribute('data-k'), nom: b.querySelector('span').textContent, b: b }; });
  var secs = tous(':scope > section'), vide = pe.querySelector('.ch-vide');
  var vue = 'frise', choix = {}, vis = EV, zoom = 0, sel = null, annee = 1969, ouverte = null;

  function fiche(e) { return '<div class="ch-e" data-k="' + e.k + '">' + e.h + '</div>'; }
  function pastille(e) { return '<i data-k="' + e.k + '"></i>'; }
  function parMatiere(l) { return MATS.map(function (m) { return { m: m, l: l.filter(function (e) { return e.k === m.k; }) }; }).filter(function (x) { return x.l.length; }); }

  /* ---------- frise : une ligne par matière ; avant 1850, les dates sont serrées les unes à côté des autres ---------- */
  var DEBUT = 1850, FIN = 2030, PT = 12, PAS = 14, ANC = 22;
  var vieux = EV.map(function (e) { return e.a; }).filter(function (a, i, t) { return a < DEBUT && t.indexOf(a) === i; });
  var X0 = vieux.length * ANC + 24;
  function echelles() {
    var tient = Math.max(4, Math.floor((boite.clientWidth - X0 - 30) / (FIN - DEBUT) * 10) / 10);
    return [tient].concat([8, 14, 26, 44].filter(function (z) { return z > tient * 1.25; }));
  }
  function x(e, px) { return e.a < DEBUT ? 10 + vieux.indexOf(e.a) * ANC : X0 + (e.a - DEBUT + (e.m ? (e.m - 1) / 12 : 0)) * px; }
  function frise() {
    var z = echelles(); zoom = Math.min(zoom, z.length - 1);
    var px = z[zoom], large = Math.max(boite.clientWidth - 2, Math.round(X0 + (FIN - DEBUT) * px + 20)), axe = '', a, pas = px >= 26 ? 5 : 10;
    for (a = DEBUT; a <= FIN; a += pas) axe += '<span style="left:' + (X0 + (a - DEBUT) * px) + 'px">' + a + '</span>';
    axe = '<div class="ch-axe" aria-hidden="true"><span class="anc" style="width:' + (X0 - 16) + 'px">avant 1850</span>' + axe + '</div>';
    var h = '<div class="ch-outils"><button type="button" class="btn ghost" data-z="-1" aria-label="Réduire la frise"' + (zoom ? '' : ' disabled') + '>−</button>' +
      '<button type="button" class="btn ghost" data-z="1" aria-label="Agrandir la frise"' + (zoom < z.length - 1 ? '' : ' disabled') + '>+</button><span>Touche un point pour lire la date.</span></div>' +
      '<div class="ch-fr" tabindex="-1"><div class="ch-fri" style="width:' + large + 'px;--dec:' + 10 * px + 'px;--x0:' + X0 + 'px">' + axe;
    parMatiere(vis).forEach(function (g) {
      var bouts = [], pts = g.l.map(function (e) {
        var gx = x(e, px), r = 0;
        while (bouts[r] !== undefined && gx - bouts[r] < PT + 1) r++;
        bouts[r] = gx;
        return '<button type="button" class="ch-pt" tabindex="-1" data-i="' + e.i + '" style="left:' + gx.toFixed(1) + 'px;top:' + r * PAS + 'px" aria-label="' + esc(e.d + ' : ' + e.fait) + '"></button>';
      }).join('');
      h += '<div class="ch-li" data-k="' + g.m.k + '"><b>' + esc(g.m.nom) + '</b><div style="height:' + (bouts.length * PAS + 2) + 'px">' + pts + '</div></div>';
    });
    boite.innerHTML = h + axe + '<div class="ch-tr" hidden></div></div><div class="ch-bulle" hidden></div></div>' +
      '<div class="ch-fiche"><button type="button" class="btn ghost" data-p="-1" aria-label="Date précédente">‹</button><div aria-live="polite"></div><button type="button" class="btn ghost" data-p="1" aria-label="Date suivante">›</button></div>';
    if (vis.indexOf(sel) < 0) sel = null;
    choisir(sel, false);
  }
  function choisir(e, bouge) {
    var c = boite.querySelector('.ch-fr'), f = boite.querySelector('.ch-fiche > div'), tr = boite.querySelector('.ch-tr');
    sel = e;
    tous('.ch-pt', boite).forEach(function (b, n) {
      var on = !!e && +b.getAttribute('data-i') === e.i;
      b.classList.toggle('on', on); b.tabIndex = on || (!e && !n) ? 0 : -1;
      if (!on) return;
      var gx = parseFloat(b.style.left) + PT / 2;
      tr.style.left = gx + 'px';
      if (bouge === false || gx < c.scrollLeft + 30 || gx > c.scrollLeft + c.clientWidth - 30) c.scrollLeft = gx - c.clientWidth / 2;
    });
    tr.hidden = !e;
    f.innerHTML = e ? fiche(e) : '<p class="ch-aide">Les flèches passent d’une date à l’autre, toutes matières confondues.</p>';
  }
  function voisin(pas) {
    if (!vis.length) return;
    var i = vis.indexOf(sel);
    choisir(i < 0 ? vis[pas > 0 ? 0 : vis.length - 1] : vis[Math.max(0, Math.min(vis.length - 1, i + pas))]);
  }

  /* ---------- décennies : une ligne par décennie, une case par année ---------- */
  function decennies() {
    var par = {}, h = '<div class="ch-dec"><div class="ch-dl ch-dt" aria-hidden="true"><b></b>', a, d;
    vis.forEach(function (e) { (par[e.a] = par[e.a] || []).push(e); });
    function cas(an, montre) {
      var l = par[an];
      return l ? '<button type="button" class="ch-c" data-a="' + an + '" aria-expanded="false" aria-label="' + an + ' : ' + l.length + ' date' + (l.length > 1 ? 's' : '') + '">' + (montre ? '<b>' + an + '</b>' : '') + '<span>' + l.map(pastille).join('') + '</span></button>' : '<span class="ch-c"></span>';
    }
    for (a = 0; a < 10; a++) h += '<span>' + a + '</span>';
    h += '</div>';
    var anc = vieux.filter(function (an) { return par[an]; });
    if (anc.length) h += '<div class="ch-dl ch-anc"><b>Avant</b><div>' + anc.map(function (an) { return cas(an, true); }).join('') + '</div></div>';
    for (d = DEBUT; d < FIN; d += 10) {
      h += '<div class="ch-dl"><b>' + d + '</b>';
      for (a = d; a < d + 10; a++) h += cas(a);
      h += '</div>';
    }
    boite.innerHTML = '<p class="ch-aide">Une ligne par décennie, une case par année, un carré par date. Touche une case pour lire.</p>' + h + '</div>';
    if (ouverte && par[ouverte]) ouvrirAnnee(ouverte); else ouverte = null;
  }
  function ouvrirAnnee(an) {
    var d = boite.querySelector('.ch-det'), b = boite.querySelector('.ch-c[data-a="' + an + '"]');
    if (d) d.remove();
    tous('.ch-c[aria-expanded=true]', boite).forEach(function (o) { o.setAttribute('aria-expanded', 'false'); });
    ouverte = an;
    if (!an || !b) return;
    b.setAttribute('aria-expanded', 'true');
    b.closest('.ch-dl').insertAdjacentHTML('afterend', '<div class="ch-det">' + vis.filter(function (e) { return e.a === an; }).map(fiche).join('') + '</div>');
  }

  /* ---------- calendrier : les anniversaires, quand le cours donne le mois ou le jour ---------- */
  function calendrier() {
    var l = vis.filter(function (e) { return e.m; }), auj = new Date(), mj = (auj.getMonth() + 1) * 100 + auj.getDate();
    var jours = l.filter(function (e) { return e.j; }).sort(function (a, b) { return a.m * 100 + a.j - b.m * 100 - b.j; });
    var pro = jours.filter(function (e) { return e.m * 100 + e.j >= mj; })[0] || jours[0];
    var sans = vis.length - l.length;
    var h = (pro ? '<p class="ch-aide">Prochain anniversaire, le <b>' + esc(pro.d.replace(/ \d{4}$/, '')) + '</b> : ' + esc(pro.fait) + ' (' + pro.a + ').</p>' : '') +
      (sans ? '<p class="ch-sans"><b>' + sans + ' date' + (sans > 1 ? 's' : '') + '</b> sans mois connu : seulement l’année. <button type="button" data-vue="decennies">Voir par année</button></p>' : '') + '<div class="ch-cal">';
    MOIS.forEach(function (nom, i) {
      var du = l.filter(function (e) { return e.m === i + 1; }).sort(function (a, b) { return (a.j || 99) - (b.j || 99) || a.a - b.a; });
      h += '<div class="ch-mo"><h3>' + nom + '</h3><div class="ch-js" aria-hidden="true">';
      for (var j = 1; j <= JOURS[i]; j++) {
        var la = du.filter(function (e) { return e.j === j; });
        h += '<span class="' + (la.length ? 'on' : '') + ((i + 1) * 100 + j === mj ? ' auj' : '') + '">' + la.map(pastille).join('') + '<em>' + j + '</em></span>';
      }
      var pile = du.filter(function (e) { return e.j; }), flou = du.filter(function (e) { return !e.j; });
      h += '</div>' + pile.map(fiche).join('') + (flou.length ? '<div class="ch-flou"><h4>Dans le mois, jour non précisé</h4>' + flou.map(fiche).join('') + '</div>' : '') + '</div>';
    });
    boite.innerHTML = h + '</div>';
  }

  /* ---------- en même temps : ce qui se passe dans chaque matière autour d'une année ---------- */
  function ensemble() {
    boite.innerHTML = '<div class="ch-an"><button type="button" class="btn ghost" data-an="-1" aria-label="Année précédente">‹</button><output for="ch-annee"></output><button type="button" class="btn ghost" data-an="1" aria-label="Année suivante">›</button>' +
      '<input type="range" id="ch-annee" min="' + DEBUT + '" max="2027" step="1" aria-label="Année"></div><div id="ch-ens"></div>';
    autour();
  }
  function autour() {
    var r = $('ch-annee'), h = '', rien = [];
    r.value = annee; boite.querySelector('output').textContent = annee;
    MATS.forEach(function (m) {
      if (Object.keys(choix).length && !choix[m.k]) return;
      var l = vis.filter(function (e) { return e.k === m.k && Math.abs(e.a - annee) <= 2; });
      if (!l.length) { rien.push(m.nom); return; }
      var pres = l.slice().sort(function (a, b) { return Math.abs(a.a - annee) - Math.abs(b.a - annee) || a.i - b.i; }).slice(0, 4).sort(function (a, b) { return a.i - b.i; });
      h += '<div class="ch-em" data-k="' + m.k + '"><h3>' + esc(m.nom) + '</h3>' + pres.map(fiche).join('') + (l.length > 4 ? '<p class="ch-aide">Les 4 plus proches, sur ' + l.length + '.</p>' : '') + '</div>';
    });
    $('ch-ens').innerHTML = '<p class="ch-aide">Deux ans avant, deux ans après : de ' + (annee - 2) + ' à ' + (annee + 2) + '.</p>' + (h ? '<div class="ch-ens">' + h + '</div>' : '') +
      (rien.length ? '<p class="ch-aide">Aucune date dans ces années : ' + esc(rien.join(', ')) + '.</p>' : '');
  }

  /* ---------- filtre et choix de la vue ---------- */
  var VUES = { frise: frise, decennies: decennies, calendrier: calendrier, ensemble: ensemble };
  function rendre() {
    var mots = norm(q.value).split(/\s+/).filter(Boolean), filtre = Object.keys(choix).length > 0;
    vis = EV.filter(function (e) { return (!filtre || choix[e.k]) && mots.every(function (t) { return e.n.indexOf(t) >= 0; }); });
    MATS.forEach(function (m) { m.b.setAttribute('aria-pressed', String(!!choix[m.k])); });
    tous('.ch-vues button').forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-vue') === vue)); });
    $('ch-nb').textContent = vis.length + ' date' + (vis.length > 1 ? 's' : '') + (vis.length < EV.length ? ' sur ' + EV.length : '');
    $('ch-tout').hidden = !filtre && !mots.length;
    vide.hidden = vis.length > 0;
    EV.forEach(function (e) { e.el.hidden = true; });
    vis.forEach(function (e) { e.el.hidden = false; });
    secs.forEach(function (s) { s.hidden = vue !== 'fil' || !s.querySelector('.ch-e:not([hidden])'); });
    boite.innerHTML = '';
    if (vis.length && VUES[vue]) VUES[vue]();
    D.dispatchEvent(new CustomEvent('cours:filtre'));
  }
  function toutVoir() { choix = {}; q.value = ''; }

  q.addEventListener('input', rendre);
  pe.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('button');
    if (!b) return;
    var v = function (n) { return b.getAttribute(n); };
    if (v('data-vue')) { vue = v('data-vue'); rendre(); }
    else if (b.id === 'ch-tout') { toutVoir(); rendre(); q.focus(); }
    else if (b.classList.contains('ch-mat')) { if (choix[v('data-k')]) delete choix[v('data-k')]; else choix[v('data-k')] = true; rendre(); }
    else if (v('data-i')) choisir(EV[+v('data-i')]);
    else if (v('data-p')) voisin(+v('data-p'));
    else if (v('data-a')) ouvrirAnnee(ouverte === +v('data-a') ? null : +v('data-a'));
    else if (v('data-an')) { annee = Math.max(DEBUT, Math.min(2027, annee + +v('data-an'))); autour(); }
    else if (v('data-z')) {
      /* le milieu de la frise reste au milieu */
      var c = boite.querySelector('.ch-fr'), z = echelles(), an = (c.scrollLeft + c.clientWidth / 2 - X0) / z[zoom], s = v('data-z');
      zoom += +s; frise();
      if (!sel) boite.querySelector('.ch-fr').scrollLeft = X0 + an * z[zoom] - c.clientWidth / 2;
      var r = boite.querySelector('[data-z="' + s + '"]'); (r.disabled ? boite.querySelector('[data-z]:not([disabled])') : r).focus();
    }
  });
  boite.addEventListener('input', function (e) { if (e.target.id === 'ch-annee') { annee = +e.target.value; autour(); } });
  boite.addEventListener('keydown', function (e) {
    if (!e.target.classList.contains('ch-pt') || (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight')) return;
    e.preventDefault();
    if (!sel) choisir(EV[+e.target.getAttribute('data-i')]);
    voisin(e.key === 'ArrowRight' ? 1 : -1);
    var on = boite.querySelector('.ch-pt.on'); if (on) on.focus({ preventScroll: true });
  });
  /* souris : le fait au survol d'un point */
  boite.addEventListener('pointerover', function (e) {
    var b = boite.querySelector('.ch-bulle'), p = e.target.closest('.ch-pt');
    if (!b || e.pointerType === 'touch') return;
    b.hidden = !p;
    if (!p) return;
    var ev = EV[+p.getAttribute('data-i')], c = b.parentNode, rp = p.getBoundingClientRect(), rc = c.getBoundingClientRect();
    b.innerHTML = '<b>' + esc(ev.d) + '</b> ' + esc(ev.fait);
    b.style.top = (rp.bottom - rc.top + 6) + 'px';
    b.style.left = (Math.max(4, Math.min(c.clientWidth - b.offsetWidth - 4, rp.left - rc.left - b.offsetWidth / 2)) + c.scrollLeft) + 'px';
  });
  /* un lien vers une période (sommaire, recherche, reprise de lecture) ouvre la vue « Fil » */
  D.addEventListener('cours:section', function (e) {
    var s = e.detail.page === 'chronologie' && e.detail.id && $(e.detail.id);
    if (!s || !s.hidden) return;
    vue = 'fil'; rendre();
    if (s.hidden) { toutVoir(); rendre(); }
  });
  /* la frise a besoin de la largeur de la page : elle est dessinée quand la page s'affiche */
  D.addEventListener('cours:page', function (e) { if (e.detail === 'chronologie') rendre(); });
  var large = 0;
  window.addEventListener('resize', function () { if (vue === 'frise' && !pe.hidden && boite.clientWidth !== large) { large = boite.clientWidth; rendre(); } });
  secs.forEach(function (s) { s.hidden = true; });
  if (!pe.hidden) rendre();
})();
