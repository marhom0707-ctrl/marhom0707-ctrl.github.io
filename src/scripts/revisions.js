/* Onglet « Révisions » (#revisions) : ses panneaux. La séance du jour est écrite par tableau-de-bord.js dans #rv-jour ;
   les autres panneaux sont dans src/revisions/, un fichier chacun : monter(zone, ctx) rend { ouvrir(arg), fermer() }. */
import entrainer from '../revisions/entrainer.mjs';
import faibles from '../revisions/faibles.mjs';
import niveaux from '../revisions/niveaux.mjs';
import frise from '../revisions/frise.mjs';
import calendrier from '../revisions/calendrier.mjs';
import quiz from '../revisions/quiz.mjs';

(function () {
  const pe = document.getElementById('p-revisions');
  if (!pe) return;
  const PANNEAUX = [
    { id: 'rv-aujourdhui', nom: 'Aujourd’hui' },
    { id: 'rv-calendrier', nom: 'Calendrier', monter: calendrier },
    { id: 'rv-entrainer', nom: 'S’entraîner', monter: entrainer },
    { id: 'rv-faibles', nom: 'Points faibles', monter: faibles },
    { id: 'rv-niveaux', nom: 'Mes niveaux', monter: niveaux },
    { id: 'rv-frise', nom: 'Dates et noms', monter: frise },
    { id: 'rv-quiz', nom: 'Grand quiz', monter: quiz },
  ];
  pe.innerHTML = '<header><h1>Révisions</h1><p class="lede">Quoi réviser, comment, et où tu en es.</p></header>' +
    '<div class="rv-onglets" role="tablist" aria-label="Révisions">' + PANNEAUX.map((p) => `<button type="button" role="tab" id="t-${p.id}" aria-controls="${p.id}" aria-selected="false" tabindex="-1">${p.nom}</button>`).join('') + '</div>' +
    PANNEAUX.map((p) => `<div class="rv-p" id="${p.id}" role="tabpanel" aria-labelledby="t-${p.id}" hidden>${p.monter ? '' : '<div id="rv-jour" class="db" role="region" aria-label="Séance du jour"></div>'}</div>`).join('');

  const $ = (id) => document.getElementById(id);
  let courant = null;
  const ctx = { aller };
  function sur(p, quoi, arg) { try { if (p && p.api && p.api[quoi]) p.api[quoi](arg); } catch (e) { console.error('revisions.js [' + p.id + ']', e); } }
  function aller(id, arg) {
    const p = PANNEAUX.find((x) => x.id === id) || PANNEAUX[0];
    sur(courant, 'fermer');
    courant = p;
    PANNEAUX.forEach((x) => {
      const la = x === p, t = $('t-' + x.id);
      $(x.id).hidden = !la; t.setAttribute('aria-selected', String(la)); t.tabIndex = la ? 0 : -1;
    });
    if (p.monter && !p.api) { try { p.api = p.monter($(p.id), ctx); } catch (e) { console.error('revisions.js [' + p.id + ']', e); } }
    sur(p, 'ouvrir', arg);
    if (!p.monter) document.dispatchEvent(new CustomEvent('revisions:jour'));
  }
  pe.querySelector('.rv-onglets').addEventListener('click', (e) => { const b = e.target.closest('[role=tab]'); if (b) aller(b.getAttribute('aria-controls')); });
  pe.querySelector('.rv-onglets').addEventListener('keydown', (e) => {
    const pas = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (!pas) return;
    const k = (PANNEAUX.indexOf(courant) + pas + PANNEAUX.length) % PANNEAUX.length;
    aller(PANNEAUX[k].id); $('t-' + PANNEAUX[k].id).focus();
  });
  /* lien data-go="revisions:rv-quiz" */
  document.addEventListener('cours:section', (e) => { if (e.detail.page === 'revisions' && e.detail.id) aller(e.detail.id); });
  /* en quittant l'onglet, les exercices empruntés aux cours y retournent */
  document.addEventListener('cours:page', (e) => { if (e.detail === 'revisions') aller('rv-aujourdhui'); else { sur(courant, 'fermer'); courant = null; } });
  document.addEventListener('revisions:seance', () => aller('rv-aujourdhui'));
  /* la date a changé pendant que la page était ouverte */
  document.addEventListener('revisions:nouveau-jour', () => { if (courant && courant.id === 'rv-calendrier') sur(courant, 'ouvrir'); });
  aller('rv-aujourdhui');
})();
