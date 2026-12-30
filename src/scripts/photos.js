/* Photos de motos : un appui ouvre la photo en grand, Échap ou « Fermer » revient au cours. */
(function () {
  'use strict';
  var D = document, d = null;
  D.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('.ph-b');
    if (!b) return;
    var i = b.querySelector('img'), nom = b.parentNode.querySelector('figcaption b').textContent;
    if (!d) {
      d = D.createElement('dialog'); d.className = 'ph-d';
      d.innerHTML = '<img alt=""><p></p><button type="button" class="btn">Fermer</button>';
      D.body.appendChild(d);
      d.addEventListener('click', function (x) { if (x.target.tagName !== 'IMG') d.close(); });
    }
    var g = d.querySelector('img'); g.src = i.getAttribute('src'); g.alt = i.alt;
    d.querySelector('p').textContent = nom; d.setAttribute('aria-label', nom);
    d.showModal();
  });
})();
