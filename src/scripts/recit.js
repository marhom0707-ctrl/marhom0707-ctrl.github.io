/* « Raconte de mémoire », en bas des chapitres à raconter : on retrouve l'ordre des épisodes, on raconte à partir de mots-clés,
   on compare, on se note. La note crée la même carte que « Explique avec tes mots » (exp:<section>). */
import { episodes } from '../recit.mjs';
import { estType } from '../savoirs.mjs';
import { titreChapitre, idExplication } from '../explication.mjs';
import { suites, melanger } from '../memoire.mjs';
import { NOTES, aujourdhui, quand, libelleIntervalle, lire, ecrire, esc, htmlMots, htmlEpisodes, noterJournal, K_CARTES, K_REGL } from '../revisions-commun.mjs';

(function () {
  'use strict';
  var D = document, CHOIX = 4;

  function monter(section) {
    var E = episodes(section), id = idExplication(section), brouillon = '', z = D.createElement('div');
    if (E.length < 3) return;
    z.className = 'xp rc'; z.setAttribute('role', 'group'); z.setAttribute('aria-label', 'Raconte de mémoire');
    section.appendChild(z);
    function sur(sel, fn) { var b = z.querySelector(sel); if (b) b.addEventListener('click', fn); }

    function repos(note) {
      var st = lire(K_CARTES, {})[id];
      z.innerHTML = '<p class="xp-t">Raconte de mémoire</p>' +
        (note != null ? '<p class="xp-m" role="status">Noté : ' + NOTES[note].toLowerCase() + '. Cette histoire reviendra ' + quand(st.d) + ' dans tes révisions.</p>'
          : '<p class="xp-m">' + (st ? 'Prochaine révision : ' + quand(st.d) + '.' : 'Remets les ' + E.length + ' épisodes dans l’ordre, puis raconte l’histoire avec quelques mots-clés.') + '</p>') +
        '<div class="rc-b"><button type="button" class="btn ghost rc-go">' + (st ? 'Recommencer' : 'Commencer') + '</button>' +
        (st ? '<button type="button" class="btn ghost rc-dir">Raconter directement</button>' : '') + '</div>';
      sur('.rc-go', ordre); sur('.rc-dir', raconter);
    }

    /* 1 : quel épisode vient ensuite ? quatre propositions au plus, pour rester lisible */
    function ordre() {
      var i = 0, fautes = 0;
      function poser() {
        var reste = E.map(function (e, k) { return k; }).slice(i);
        var L = melanger([i].concat(melanger(reste.slice(1)).slice(0, CHOIX - 1)));
        z.innerHTML = '<p class="xp-t">1. Dans l’ordre</p>' +
          (i ? '<ol class="rc-ok">' + E.slice(0, i).map(function (e) { return '<li>' + esc(e.texte) + '</li>'; }).join('') + '</ol>' : '') +
          '<p class="xp-m" id="rc-q-' + section.id + '" tabindex="-1">' + (i ? 'Et ensuite ?' : 'Par quoi commence l’histoire ?') + '</p>' +
          '<div class="qz-choix" role="group" aria-labelledby="rc-q-' + section.id + '">' + L.map(function (k) { return '<button type="button" class="qz-c" data-k="' + k + '">' + esc(E[k].texte) + '</button>'; }).join('') + '</div>' +
          '<p class="rc-fb" role="status"></p>';
        Array.prototype.forEach.call(z.querySelectorAll('.qz-c'), function (b) {
          b.addEventListener('click', function () {
            if (+b.getAttribute('data-k') !== i) { fautes++; b.classList.add('ko'); b.disabled = true; z.querySelector('.rc-fb').textContent = 'Non, celui-là vient plus tard.'; return; }
            i++;
            if (i >= E.length - 1) { i = E.length; fini(); } else { poser(); z.querySelector('.xp-m').focus({ preventScroll: true }); }
          });
        });
      }
      function fini() {
        z.innerHTML = '<p class="xp-t">1. Dans l’ordre</p><ol class="rc-ok">' + E.map(function (e) { return '<li>' + esc(e.texte) + '</li>'; }).join('') + '</ol>' +
          '<p class="xp-m" role="status">' + (fautes ? fautes + ' erreur' + (fautes > 1 ? 's' : '') + '.' : 'Sans erreur.') + ' Relis la suite une fois : elle va disparaître.</p>' +
          '<button type="button" class="btn rc-suite">Raconter avec les mots-clés</button>';
        sur('.rc-suite', raconter);
        z.querySelector('.rc-suite').focus({ preventScroll: true });
      }
      poser();
    }

    /* 2 : raconter */
    function raconter() {
      z.innerHTML = '<p class="xp-t">2. Raconte</p><p class="xp-m">Raconte « ' + esc(titreChapitre(section)) + ' » avec ces mots-clés, à voix haute, sur papier ou ici.</p>' + htmlMots(E) +
        '<textarea class="xp-in" rows="5" aria-label="Mon récit (facultatif, non enregistré)" placeholder="Facultatif. Ce texte n’est pas enregistré."></textarea>' +
        '<button type="button" class="btn rc-fini">Comparer avec le cours</button>';
      sur('.rc-fini', function () { brouillon = z.querySelector('.xp-in').value.trim(); comparer(); });
      z.querySelector('.xp-in').focus({ preventScroll: true });
      z.scrollIntoView({ block: 'nearest' });
    }

    /* 3 : comparer et se noter */
    function comparer() {
      var s = suites(lire(K_CARTES, {})[id], aujourdhui(), id, lire(K_REGL, {}).retention);
      z.innerHTML = '<p class="xp-t">3. Compare, puis note-toi</p>' + (brouillon ? '<p class="xp-moi">' + esc(brouillon) + '</p>' : '') +
        '<p class="xp-m">As-tu raconté tous ces épisodes, dans cet ordre ?</p>' + htmlEpisodes(E) +
        '<div class="db-rate" role="group" aria-label="Comment était ton récit ?">' +
        NOTES.map(function (n, r) { return '<button type="button" class="db-r db-r' + r + '" data-r="' + r + '"><b>' + n + '</b><small>' + libelleIntervalle(s[r].i) + '</small></button>'; }).join('') + '</div>';
      Array.prototype.forEach.call(z.querySelectorAll('.db-r'), function (b) {
        b.addEventListener('click', function () {
          var r = +b.getAttribute('data-r'), store = lire(K_CARTES, {});
          if (!store[id] || store[id].l !== aujourdhui()) noterJournal(section.closest('.page').id.slice(2), r);
          store[id] = suites(store[id], aujourdhui(), id, lire(K_REGL, {}).retention)[r];
          ecrire(K_CARTES, store);
          brouillon = '';
          repos(r);
          z.querySelector('.rc-go').focus({ preventScroll: true });
        });
      });
      z.querySelector('.db-r').focus({ preventScroll: true });
    }
    repos();
  }

  ((window.SITE && window.SITE.cours) || []).forEach(function (c) {
    var pe = D.getElementById('p-' + c.id);
    if (pe) Array.prototype.forEach.call(pe.children, function (s) { if (s.tagName === 'SECTION' && estType(c.id, s.id, 'raconter')) monter(s); });
  });
})();
