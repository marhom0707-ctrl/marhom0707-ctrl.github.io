/* « Explique avec tes mots », en bas des chapitres à comprendre (src/savoirs.json) : on explique, on compare avec le cours, on se note soi-même.
   La note crée une carte (mes-cours-cartes, clé exp:<section>) : le chapitre revient ensuite dans les révisions. */
import { seExplique, pointsChapitre, titreChapitre, idExplication } from '../explication.mjs';
import { estType } from '../savoirs.mjs';
import { suites } from '../memoire.mjs';
import { NOTES, aujourdhui, quand, libelleIntervalle, lire, ecrire, esc, noterJournal, K_CARTES, K_REGL } from '../revisions-commun.mjs';

(function () {
  'use strict';
  var D = document;

  function monter(section) {
    var id = idExplication(section), brouillon = '';
    var z = D.createElement('div');
    z.className = 'xp'; z.setAttribute('role', 'group'); z.setAttribute('aria-label', 'Explique avec tes mots');
    section.appendChild(z);

    function repos(note) {
      var st = lire(K_CARTES, {})[id];
      z.innerHTML = '<p class="xp-t">Explique avec tes mots</p>' +
        (note != null ? '<p class="xp-m" role="status">Noté : ' + NOTES[note].toLowerCase() + '. Ce chapitre reviendra ' + quand(st.d) + ' dans tes révisions.</p>'
          : st ? '<p class="xp-m">Déjà expliqué. Prochaine révision : ' + quand(st.d) + '.</p>'
            : '<p class="xp-m">Explique ce chapitre de mémoire, puis compare avec le cours et note-toi.</p>') +
        '<button type="button" class="btn ghost xp-go">' + (st ? 'Recommencer' : 'Commencer') + '</button>';
      z.querySelector('.xp-go').addEventListener('click', essai);
    }
    function essai() {
      z.innerHTML = '<p class="xp-t">Explique avec tes mots</p>' +
        '<p class="xp-m">Sans remonter dans la page, explique « ' + esc(titreChapitre(section)) + ' » comme à quelqu’un qui n’y connaît rien. À voix haute, sur papier ou ici.</p>' +
        '<textarea class="xp-in" rows="5" aria-label="Mon explication (facultatif, non enregistrée)" placeholder="Facultatif. Ce texte n’est pas enregistré."></textarea>' +
        '<button type="button" class="btn xp-fini">Comparer avec le cours</button>';
      z.querySelector('.xp-fini').addEventListener('click', function () { brouillon = z.querySelector('.xp-in').value.trim(); comparer(); });
      z.querySelector('.xp-in').focus();
    }
    function comparer() {
      var pts = pointsChapitre(section), st = lire(K_CARTES, {})[id];
      var s = suites(st, aujourdhui(), id, lire(K_REGL, {}).retention);
      z.innerHTML = '<p class="xp-t">Compare, puis note-toi</p>' +
        (brouillon ? '<p class="xp-moi">' + esc(brouillon) + '</p>' : '') +
        (pts.length ? '<p class="xp-m">As-tu parlé de ces points du chapitre ?</p><ul class="xp-pts">' + pts.map(function (p) { return '<li>' + esc(p) + '</li>'; }).join('') + '</ul>'
          : '<p class="xp-m">Relis le chapitre ci-dessus et compare.</p>') +
        '<div class="db-rate" role="group" aria-label="Comment était ton explication ?">' +
        NOTES.map(function (n, r) { return '<button type="button" class="db-r db-r' + r + '" data-r="' + r + '"><b>' + n + '</b><small>' + libelleIntervalle(s[r].i) + '</small></button>'; }).join('') + '</div>';
      Array.prototype.forEach.call(z.querySelectorAll('.db-r'), function (b) {
        b.addEventListener('click', function () {
          var r = +b.getAttribute('data-r'), store = lire(K_CARTES, {});
          if (!store[id] || store[id].l !== aujourdhui()) noterJournal(section.closest('.page').id.slice(2), r);
          store[id] = suites(store[id], aujourdhui(), id, lire(K_REGL, {}).retention)[r];
          ecrire(K_CARTES, store);
          brouillon = '';
          repos(r);
          z.querySelector('.xp-go').focus();
        });
      });
      z.querySelector('.db-r').focus();
    }
    repos();
  }

  ((window.SITE && window.SITE.cours) || []).forEach(function (c) {
    var pe = D.getElementById('p-' + c.id);
    if (pe) Array.prototype.filter.call(pe.children, function (s) { return estType(c.id, s.id, 'comprendre') && seExplique(s); }).forEach(monter);
  });
})();
