/* Étiquette sous le titre de chaque chapitre : ce qu'on attend de toi (classement : src/savoirs.json). */
import { TYPES, typesDe } from '../savoirs.mjs';

(function () {
  'use strict';
  var D = document;
  ((window.SITE && window.SITE.cours) || []).forEach(function (c) {
    var pe = D.getElementById('p-' + c.id);
    if (!pe) return;
    Array.prototype.forEach.call(pe.children, function (s) {
      var h = s.tagName === 'SECTION' && !s.classList.contains('quiz') && s.querySelector('h2'), t = typesDe(c.id, s.id);
      if (!h || !t.length) return;
      h.insertAdjacentHTML('afterend', '<div class="savoir">' + t.map(function (k) {
        return '<p data-sv="' + k + '"><b>' + TYPES[k].nom + '</b> ' + TYPES[k].but + '</p>';
      }).join('') + '</div>');
    });
  });
})();
