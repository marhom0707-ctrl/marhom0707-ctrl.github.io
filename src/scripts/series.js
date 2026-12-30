/* Séries rapides des cours sans script d'exercices à eux : noms romains, électronique, couleurs des cases.
   Celles du Major System, du solfège et des Pokémon sont dans les scripts de ces cours. Moteur : src/serie.mjs. */
import { serie, quatre } from '../serie.mjs';
import { melanger } from '../memoire.mjs';

(function () {
  'use strict';
  var D = document;
  function $(id) { return D.getElementById(id); }
  function txt(e) { return e.textContent.replace(/\s+/g, ' ').trim(); }
  function grand(t) { return '<p class="sr-g">' + t + '</p>'; }

  /* mythologie : nom grec → nom romain, lus dans le tableau du cours */
  (function () {
    var s = $('my-romains'), R = {};
    if (!s) return;
    s.querySelectorAll('table tr').forEach(function (tr) {
      var c = tr.querySelectorAll('td');
      for (var i = 0; i + 1 < c.length; i += 2) if (txt(c[i])) R[txt(c[i])] = txt(c[i + 1]);
    });
    var L = Object.keys(R);
    if (L.length < 4) return;
    serie(s, { cle: 'romains', titre: 'Le nom romain de chaque dieu grec', vise: 3000, elements: function () { return L; }, nom: function (e) { return e + ' = ' + R[e]; },
      question: function (e) { var q = quatre(R[e], Object.values(R), melanger); q.html = grand(e); return q; } });
  })();

  /* électronique : les symboles d'un schéma, lus dans le cours */
  (function () {
    var s = $('el-symboles'), S = {};
    if (!s) return;
    s.querySelectorAll('.el-sym > div').forEach(function (d) {
      var g = d.querySelector('svg').cloneNode(true), n = txt(d.querySelector('b'));
      g.setAttribute('aria-label', 'Symbole à reconnaître');
      S[n] = g.outerHTML;
    });
    var L = Object.keys(S);
    if (L.length < 4) return;
    serie(s, { cle: 'symboles', titre: 'Le nom de chaque symbole', vise: 3000, elements: function () { return L; }, nom: function (e) { return e; },
      question: function (e) { var q = quatre(e, L, melanger); q.html = '<div class="sr-sym">' + S[e] + '</div>'; return q; } });
  })();

  /* électronique : le code couleur des résistances */
  (function () {
    var C = [['noir', '#1b1b1b'], ['marron', '#7a4a21'], ['rouge', '#d12f2f'], ['orange', '#ee7d1a'], ['jaune', '#f2cf1d'], ['vert', '#2f9e4f'], ['bleu', '#2b66c9'], ['violet', '#8447b5'], ['gris', '#8d949c'], ['blanc', '#ffffff']];
    serie($('el-code'), { cle: 'resistances', titre: 'Le chiffre de chaque couleur', vise: 2500, elements: function () { return C.map(function (c, i) { return String(i); }); },
      nom: function (e) { return C[e][0] + ' = ' + e; },
      question: function (e) { return { html: '<p class="sr-g"><i class="sr-p" style="background:' + C[e][1] + '"></i>' + C[e][0] + '</p>', choix: C.map(function (c, i) { return String(i); }), bonne: +e }; } });
  })();

  /* échecs : la couleur des 64 cases */
  (function () {
    var L = [];
    'abcdefgh'.split('').forEach(function (f) { for (var r = 1; r <= 8; r++) L.push(f + r); });
    function noire(e) { return ('abcdefgh'.indexOf(e[0]) + 1 + +e[1]) % 2 === 0; }
    var M = melanger(L);
    serie($('ec-exo'), { cle: 'cases', titre: 'La couleur de chaque case', vise: 2000, elements: function () { return M; }, nom: function (e) { return e + ' = ' + (noire(e) ? 'noire' : 'blanche'); },
      question: function (e) { return { html: grand(e), choix: ['Noire', 'Blanche'], bonne: noire(e) ? 0 : 1 }; } });
  })();
})();
