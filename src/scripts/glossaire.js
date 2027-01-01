/* Glossaire : filtre des mots. La page elle-même est construite au build (src/glossaire.mjs). */
(function () {
  'use strict';
  var q = document.getElementById('gl-q');
  var pe = document.getElementById('p-glossaire');
  if (!q || !pe) return;
  function norm(s) { return String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/œ/g, 'oe').replace(/æ/g, 'ae').replace(/[’]/g, "'"); }
  var items = Array.prototype.map.call(pe.querySelectorAll('.gl-t'), function (el) { return { el: el, n: norm(el.textContent) }; });
  var secs = pe.querySelectorAll('section');
  var vide = pe.querySelector('.gl-vide');
  q.addEventListener('input', function () {
    var toks = norm(q.value).split(/\s+/).filter(Boolean), shown = 0;
    items.forEach(function (it) {
      var ok = toks.every(function (t) { return it.n.indexOf(t) >= 0; });
      it.el.hidden = !ok; if (ok) shown++;
    });
    Array.prototype.forEach.call(secs, function (s) { s.hidden = !s.querySelector('.gl-t:not([hidden])'); });
    if (vide) vide.hidden = shown > 0;
    document.dispatchEvent(new CustomEvent('cours:filtre'));
  });
})();
