/* Navigation entre les pages du site (une page par cours, choisie par le # de l'adresse). */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var RM = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  function safe(name, fn) { try { fn(); } catch (e) { if (window.console) console.error('site.js [' + name + ']', e); } }
  /* ------------------------------------------------------------------ */
  /* Navigation entre les pages                                         */
  /* ------------------------------------------------------------------ */
  safe('router', function () {
    var names = ['accueil', 'revisions'].concat((window.SITE && window.SITE.familles || []).map(function (f) { return f.id; }), (window.SITE && window.SITE.cours || []).map(function (c) { return c.id; })), tabs = document.querySelectorAll('.sitebar a'), pausedByRouter = false, current = null;
    function show(name) {
      if (names.indexOf(name) < 0) name = 'accueil';
      current = name;
      document.documentElement.setAttribute('data-page', name);
      names.forEach(function (n) { var p = $('p-' + n); if (p) p.hidden = (n !== name); });
      for (var i = 0; i < tabs.length; i++) {
        if (tabs[i].dataset.page === name || (tabs[i].dataset.also || '').split(' ').indexOf(name) >= 0) tabs[i].setAttribute('aria-current', 'page'); else tabs[i].removeAttribute('aria-current');
      }
      var play = $('play');
      if (play) {
        if (name !== 'automobile') { if (play.textContent === 'Pause') { play.click(); pausedByRouter = true; } }
        else if (pausedByRouter) { if (play.textContent === 'Lecture') play.click(); pausedByRouter = false; }
      }
      try { window.scrollTo(0, 0); } catch (e) { /* ignore */ }
      try { document.dispatchEvent(new CustomEvent('cours:page', { detail: name })); } catch (e) { /* ignore */ }
    }
    /* adresse : #page, ou #page/chapitre pour une séance ouverte (écrite par nav.js) */
    function lireAdresse() { var p = location.hash.slice(1).split('/'); return { page: p[0], id: p[1] || null }; }
    function section(page, id, remplacer) {
      /* cours affiché séance par séance : nav.js montre d'abord la bonne séance (sans chapitre : le programme) */
      try { document.dispatchEvent(new CustomEvent('cours:section', { detail: { page: page, id: id || null, remplacer: !!remplacer } })); } catch (e) { /* ignore */ }
    }
    /* hauteur de lecture de chaque adresse, pour y revenir (retour arrière, rechargement) */
    var PLACES = 'mes-cours-places', places = {}, noter = null;
    try { places = JSON.parse(sessionStorage.getItem(PLACES) || '{}') || {}; } catch (e) { /* ignore */ }
    try { history.scrollRestoration = 'manual'; } catch (e) { /* ignore */ }
    function garder() { clearTimeout(noter); noter = null; try { sessionStorage.setItem(PLACES, JSON.stringify(places)); } catch (e) { /* ignore */ } }
    window.addEventListener('scroll', function () {
      places[location.hash] = Math.round(window.pageYOffset);
      if (!noter) noter = setTimeout(garder, 300);
    }, { passive: true });
    window.addEventListener('pagehide', garder);
    function replacer(y) { if (y) window.scrollTo(0, y); }
    function go(page, id) {
      var change = page !== current;
      if (change) show(page);
      if (lireAdresse().page !== page) { try { location.hash = page; } catch (e) { /* ignore */ } }
      section(page, id, change);
      var t = id && $(id);
      if (t) { try { if (t.hasAttribute('data-haut')) window.scrollTo(0, 0); else t.scrollIntoView({ behavior: 'auto', block: 'start' }); } catch (e) { /* ignore */ } }
    }
    window.addEventListener('hashchange', function () {
      var a = lireAdresse(), y = places[location.hash];
      if (a.page === current && a.page + (a.id ? '/' + a.id : '') === affichee()) return;
      if (a.page !== current) show(a.page);
      if (a.page === current && a.page !== 'revisions') section(a.page, a.id, true);
      replacer(y);
    });
    /* l'adresse de ce qui est à l'écran */
    function affichee() {
      var p = $('p-' + current), s = p && p.classList.contains('en-seance') && p.querySelector(':scope > section:not(.sc-off)');
      return current + (s ? '/' + s.id : '');
    }
    var depart = lireAdresse(), hauteur = places[location.hash];
    show(depart.page);
    /* quand nav.js et les autres scripts ont fini de préparer la page */
    document.addEventListener('DOMContentLoaded', function () {
      if (depart.id && depart.page === current) section(depart.page, depart.id, true);
      replacer(hauteur);
    });
    document.addEventListener('click', function (e) {
      var g = e.target.closest && e.target.closest('a[data-go]');
      if (g) {
        var parts = (g.getAttribute('data-go') || '').split(':');
        if (names.indexOf(parts[0]) >= 0) { e.preventDefault(); go(parts[0], parts[1]); return; }
      }
      var a = e.target.closest && e.target.closest('nav.chips a');
      if (!a) return;
      var t = $((a.getAttribute('href') || '').slice(1));
      if (t) { e.preventDefault(); t.scrollIntoView({ behavior: RM ? 'auto' : 'smooth', block: 'start' }); }
    });
  });
})();
