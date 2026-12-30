/* « Questions au hasard » : culture générale en bas des chapitres d'une fiche de marque ou d'une page d'histoire.
   Les dates et les modèles sont lus dans la page, les autres questions dans src/culture/<cours>.json. Rien n'est enregistré. */
import { tireur } from '../culture.mjs';
var FICHIERS = import.meta.glob('../culture/*.json', { eager: true, import: 'default' });

(function () {
  'use strict';
  var D = document;
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function txt(e) { return e.textContent.replace(/\s+/g, ' ').trim(); }
  function tous(z, s) { return Array.prototype.slice.call(z.querySelectorAll(s)); }

  function lireChapitre(s, ecrites) {
    var ch = { ecrites: ecrites || [] };
    var dates = tous(s, 'tr[data-fait]').map(function (tr) { return { an: +txt(tr.cells[0]), fait: tr.getAttribute('data-fait') }; });
    var modeles = tous(s, '.mq-mod tbody tr').map(function (tr) {
      var c = Array.prototype.map.call(tr.cells, txt);
      return { nom: c[0], moteur: c[1], puissance: c[2], poids: c[3], selle: c[4], permis: c[5] };
    });
    var familles = tous(s, '[data-type]').map(function (e) { return { nom: txt(e.querySelector('b')), type: e.getAttribute('data-type') }; });
    if (dates.length) ch.dates = dates;
    if (modeles.length) ch.modeles = modeles;
    if (familles.length) ch.familles = familles;
    return ch;
  }

  function monter(section, tirer, sujet) {
    var z = D.createElement('div'), vues = 0, bonnes = 0, id = 'cg-' + section.id;
    z.className = 'cg'; z.setAttribute('role', 'group'); z.setAttribute('aria-label', 'Questions au hasard : ' + sujet);
    z.innerHTML = '<p class="cg-t">Questions au hasard</p><p class="cg-m">' + esc(sujet) + (/\?$/.test(sujet) ? '' : '.') + ' Une nouvelle question à chaque fois, autant que tu veux.</p><button type="button" class="btn cg-go">Tirer une question</button>';
    section.appendChild(z);
    function poser(e) {
      var q = tirer();
      z.innerHTML = '<p class="cg-t">Questions au hasard</p>' + (vues ? '<p class="cg-m">' + bonnes + ' sur ' + vues + '</p>' : '') +
        '<p class="qz-q" id="' + id + '" tabindex="-1">' + esc(q.q) + '</p><div class="qz-choix" role="group" aria-labelledby="' + id + '">' +
        q.choix.map(function (c, k) { return '<button type="button" class="qz-c" data-k="' + k + '">' + esc(c) + '</button>'; }).join('') +
        '</div><div class="qz-fb" role="status" aria-live="polite"></div>';
      var L = tous(z, '.qz-c');
      L.forEach(function (b, k) {
        b.addEventListener('click', function () {
          var juste = k === q.bonne;
          vues++; if (juste) bonnes++;
          L.forEach(function (x, m) {
            x.disabled = true;
            if (m === q.bonne) { x.classList.add('ok'); x.insertAdjacentHTML('afterbegin', '<span class="qz-m" aria-hidden="true">✔ </span>'); }
            else if (m === k) { x.classList.add('ko'); x.insertAdjacentHTML('afterbegin', '<span class="qz-m" aria-hidden="true">✘ </span>'); }
          });
          z.querySelector('.qz-fb').innerHTML = '<p><b>' + (juste ? 'Exact.' : 'Ce n’est pas la bonne réponse.') + '</b> ' + esc(q.exp) + '</p><button type="button" class="btn cg-go">Autre question</button>';
          z.querySelector('.cg-go').addEventListener('click', poser);
          z.querySelector('.cg-go').focus({ preventScroll: true });
        });
      });
      if (e) z.querySelector('.qz-q').focus({ preventScroll: true });
    }
    z.querySelector('.cg-go').addEventListener('click', poser);
  }

  Object.keys(FICHIERS).forEach(function (f) {
    FICHIERS[f].fiches.forEach(function (fiche) {
      var tireurs = [];
      Object.keys(fiche.chapitres).forEach(function (sid) {
        var s = D.getElementById(sid);
        if (!s) return;
        var ch = lireChapitre(s, fiche.chapitres[sid]), t = tireur(fiche.nom, ch), h = s.querySelector('h2');
        if (!t) return;
        tireurs.push(tireur(fiche.nom, ch));
        monter(s, t, txt(h));
      });
      /* bas de la fiche : tous les chapitres mélangés */
      var fin = D.getElementById(fiche.melange), dernier = -1;
      if (fin && tireurs.length) monter(fin, function () {
        var k;
        do { k = Math.floor(Math.random() * tireurs.length); } while (tireurs.length > 1 && k === dernier);
        dernier = k;
        return tireurs[k]();
      }, fiche.tout || 'Toute la fiche ' + fiche.nom);
    });
  });
})();
