/* Cases « Lu » : une par chapitre (titre et fin du texte) et une par sous-partie (h3 du cours).
   S'exécute avant les autres scripts : les seuls h3 présents sont alors ceux du texte, et la case de fin se place avant les exercices.
   Les coches sont reportées dans les sommaires (repères .lu-m et .lu-g écrits par nav.js). Calcul : src/lecture.mjs. */
import { K_COCHES, aLire, clesDe, etatDe, cocher } from '../lecture.mjs';
import { K_LUS, aujourdhui, lire, ecrire } from '../revisions-commun.mjs';

(function () {
  'use strict';
  var D = document, CH = {};      /* { section: { c: cours, cles, cases: [{ el, cles }] } } */
  var COURS = ((window.SITE && window.SITE.cours) || []).filter(function (c) { return !c.hors; });
  function tous(sel, r) { return Array.prototype.slice.call((r || D).querySelectorAll(sel)); }
  function propre(t) { return t.replace(/\s+/g, ' ').trim(); }

  function creer(cls, nom, texte) {
    var l = D.createElement('label');
    l.className = 'lu ' + cls;
    l.innerHTML = '<input type="checkbox"><span></span>';
    if (nom) l.firstChild.setAttribute('aria-label', nom);
    if (texte) l.lastChild.textContent = texte;
    return l;
  }
  function poser(c, s) {
    var h2 = s.querySelector('h2');
    if (!h2 || CH[s.id] || s.classList.contains('quiz') || !aLire(s.id)) return;
    var h3 = tous('h3', s), cles = clesDe(s.id, h3.map(function (h) { return h.textContent; })), ch = CH[s.id] = { c: c, cles: cles, cases: [] };
    function ajouter(l, ks) {
      var el = l.firstChild;
      ch.cases.push({ el: el, cles: ks });
      el.addEventListener('change', function () { changer(s.id, ks, el.checked); });
      return l;
    }
    /* les libellés des titres sont vides : le texte d'un titre, relu par d'autres scripts, ne change pas */
    h3.forEach(function (h, i) { var t = propre(h.textContent); h.appendChild(ajouter(creer('lu-h3', 'Lu : ' + t), [cles[i]])); });
    var titre = propre(h2.textContent);
    h2.appendChild(ajouter(creer('lu-h2', 'Chapitre lu : ' + titre), cles));
    s.appendChild(ajouter(creer('lu-fin', '', 'J’ai lu ce chapitre'), cles));
  }
  function changer(sid, cles, lu) {
    var ch = CH[sid], tout = lire(K_COCHES, {});
    tout[ch.c] = cocher(tout[ch.c] || {}, cles, lu, Date.now());
    ecrire(K_COCHES, tout);
    /* un chapitre lu en entier compte aussi comme parcouru : ses cartes de révision s'activent */
    if (etatDe(ch.cles, tout[ch.c]) === 'oui') {
      var lus = lire(K_LUS, {});
      if (!lus[ch.c]) lus[ch.c] = {};
      if (!lus[ch.c][sid]) { lus[ch.c][sid] = aujourdhui(); ecrire(K_LUS, lus); }
    }
    montrer();
  }

  function montrer() {
    var tout = lire(K_COCHES, {});
    function etat(sid) { return CH[sid] ? etatDe(CH[sid].cles, tout[CH[sid].c]) : ''; }
    Object.keys(CH).forEach(function (sid) {
      CH[sid].cases.forEach(function (k) {
        var e = etatDe(k.cles, tout[CH[sid].c]);
        k.el.checked = e === 'oui'; k.el.indeterminate = e === 'partie';
      });
    });
    tous('.lu-m').forEach(function (m) {
      var e = etat(m.getAttribute('data-s'));
      m.setAttribute('data-e', e);
      if (e) { m.setAttribute('role', 'img'); m.setAttribute('aria-label', e === 'oui' ? 'Lu' : 'Lu en partie'); } else { m.removeAttribute('role'); m.removeAttribute('aria-label'); }
    });
    tous('.lu-g').forEach(function (m) {
      var l = m.getAttribute('data-s').split(' ').filter(function (x) { return CH[x]; });
      var n = l.filter(function (x) { return etat(x) === 'oui'; }).length, debut = l.some(etat);
      m.textContent = debut ? n + '/' + l.length + ' lu' + (n > 1 ? 's' : '') : '';
      m.setAttribute('data-e', !debut ? '' : n === l.length ? 'oui' : 'partie');
    });
  }
  /* pour l'accueil : { n: chapitres lus, total } */
  window.LECTURE = function (c) {
    var coches = lire(K_COCHES, {})[c], ids = Object.keys(CH).filter(function (x) { return CH[x].c === c; });
    return { n: ids.filter(function (x) { return etatDe(CH[x].cles, coches) === 'oui'; }).length, total: ids.length };
  };

  COURS.forEach(function (c) { tous('#p-' + c.id + ' > section').forEach(function (s) { poser(c.id, s); }); });
  montrer();
  D.addEventListener('cours:sommaire', montrer);                                     /* nav.js vient d'écrire un sommaire */
  window.addEventListener('storage', function (e) { if (e.key === K_COCHES) montrer(); });  /* coché dans un autre onglet */
})();
