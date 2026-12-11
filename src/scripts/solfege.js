/* Page Solfège : intègre l'appli « Solfège en couleurs » (cercle des notes, piano, partitions, leçons, progression). */
(function () {
  'use strict';
  var host = document.getElementById('p-solfege');
  if (!host) return;

  var h = '<header>' +
    '<p class="eyebrow">Musique · solfège</p>' +
    '<h1>Apprendre à lire la musique</h1>' +
    '</header>' +
    '<section id="so-app"><h2>Solfège en couleurs</h2>' +
    '<p class="so-intro">Cercle des notes (do, ré, mi, fa, sol, la, si), piano, lecture de partitions en clé de sol et de fa, leçons avec quiz, XP et badges. Mets le son : des exercices se font à l’oreille.</p>' +
    '<div class="so-frame"><iframe id="so-iframe" title="Solfège en couleurs" allow="autoplay" loading="lazy"></iframe></div>' +
    '<p class="so-hint">Ta progression est enregistrée dans ce navigateur.</p>' +
    '</section>';
  host.innerHTML = h;

  var loaded = false;
  function load() {
    if (loaded) return;
    loaded = true;
    var f = document.getElementById('so-iframe');
    if (!f) return;
    /* on injecte le document dans le cadre (pas de navigation vers une URL, donc pas de blocage possible) ;
       si le chargement du fichier échoue, on retombe sur le chargement classique */
    function viaSrc() { f.src = 'solfege.html'; }
    try {
      fetch('solfege.html', { cache: 'no-cache' })
        .then(function (r) { if (!r.ok) throw new Error('http ' + r.status); return r.text(); })
        .then(function (t) { f.srcdoc = t; })
        .catch(viaSrc);
    } catch (e) { viaSrc(); }
  }
  document.addEventListener('cours:page', function (e) { if (e.detail === 'solfege') load(); });
  if (document.documentElement.getAttribute('data-page') === 'solfege') load();
})();
