/* « Questions au hasard » : en bas des chapitres de faits (marques, histoire, dates, noms, chiffres).
   Une question ratée devient une carte (mes-cours-cartes, clé cg:<section>:<empreinte>) et revient dans les révisions.
   Les bonnes réponses ne sont pas enregistrées : c'est un entraînement libre. */
import { tireur } from '../culture.mjs';
import { fiches, idCarte } from '../culture-page.mjs';
import { suites } from '../memoire.mjs';
import { aujourdhui, quand, lire, ecrire, K_CARTES, K_REGL } from '../revisions-commun.mjs';

(function () {
  'use strict';
  var D = document;
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function txt(e) { return e.textContent.replace(/\s+/g, ' ').trim(); }
  function tous(z, s) { return Array.prototype.slice.call(z.querySelectorAll(s)); }

  /* question ratée : à revoir demain ; une seule fois par jour, comme dans les révisions */
  function aRevoir(q) {
    var id = idCarte(q.sid, q.carte.q), store = lire(K_CARTES, {}), t = aujourdhui();
    if (!store[id] || store[id].l !== t) { store[id] = suites(store[id], t, id, lire(K_REGL, {}).retention)[0]; ecrire(K_CARTES, store); }
    return quand(store[id].d);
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
          z.querySelector('.qz-fb').innerHTML = '<p><b>' + (juste ? 'Exact.' : 'Ce n’est pas la bonne réponse.') + '</b> ' + esc(q.exp) + '</p>' + (juste ? '' : '<p class="cg-r">Cette question reviendra ' + aRevoir(q) + ' dans tes révisions.</p>') + '<button type="button" class="btn cg-go">Autre question</button>';
          z.querySelector('.cg-go').addEventListener('click', poser);
          z.querySelector('.cg-go').focus({ preventScroll: true });
        });
      });
      if (e) z.querySelector('.qz-q').focus({ preventScroll: true });
    }
    z.querySelector('.cg-go').addEventListener('click', poser);
  }

  fiches().forEach(function (fiche) {
    var tireurs = [];
    fiche.chapitres.forEach(function (c) {
      function nouveau() {
        var t = tireur(fiche.nom, c.ch);
        return t && function () { return Object.assign(t(), { sid: c.section.id }); };
      }
      var t = nouveau();
      if (!t) return;
      tireurs.push(nouveau());
      monter(c.section, t, txt(c.section.querySelector('h2')));
    });
    /* bas de la fiche : tous les chapitres mélangés */
    var fin = fiche.melange && D.getElementById(fiche.melange), dernier = -1;
    if (fin && tireurs.length) monter(fin, function () {
      var k;
      do { k = Math.floor(Math.random() * tireurs.length); } while (tireurs.length > 1 && k === dernier);
      dernier = k;
      return tireurs[k]();
    }, fiche.tout || 'Toute la fiche ' + fiche.nom);
  });
})();
