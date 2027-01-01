/* Série rapide : 20 questions chronométrées, pour ce qui se sait par cœur. Le but est une réponse juste et immédiate.
   Un élément est « automatique » quand sa dernière réponse était juste et donnée en moins de `vise` ms.
   Progression : mes-cours-series, { cle: { élément: { t: temps en ms (0 si raté), v: vues } } }. Les dates de révision ne bougent pas.

   serie(section, { cle, titre, vise, nom(e), elements() → [e], question(e) → … })
   - à choix   : question rend { html, choix: ['…'], bonne: indice }, dans l’ordre affiché ;
   - de mémoire : question rend { html, reponse } : on répond dans sa tête, on arrête le chrono, on vérifie. */
import { composer, automatique } from './serie-calcul.mjs';
import { lire, ecrire, esc, K_SERIES } from './revisions-commun.mjs';

const N = 20, PLAFOND = 30000;
const sec = (ms) => (ms / 1000).toFixed(1).replace('.', ',') + ' s';
const secRond = (ms) => String(ms / 1000).replace('.', ',') + ' s';

/* toutes les séries de la page, pour l'onglet Révisions : { section, titre, cle, bilan() → { n, total, rates } } */
export const SERIES = [];

export function serie(section, o) {
  if (!section) return { zero() {} };
  const z = document.createElement('div');
  z.className = 'sr'; z.setAttribute('role', 'group'); z.setAttribute('aria-label', 'Série rapide : ' + o.titre);
  section.appendChild(z);
  const prog = () => lire(K_SERIES, {})[o.cle] || {};
  const bilan = () => { const p = prog(), L = o.elements(); return { n: L.filter((e) => automatique(p[e], o.vise)).length, total: L.length }; };
  SERIES.push({ section, titre: o.titre, cle: o.cle, bilan: () => { const p = prog(), L = o.elements(); return { ...bilan(), vus: L.filter((e) => p[e]).length, rates: L.filter((e) => p[e] && !automatique(p[e], o.vise)).length }; } });
  const tete = (droite) => '<p class="sr-t">Série rapide' + (droite ? '<span>' + droite + '</span>' : '') + '</p>';
  const htmlBilan = () => { const b = bilan(); return '<p class="sr-m">Automatiques : <b>' + b.n + ' sur ' + b.total + '</b> (juste en moins de ' + secRond(o.vise) + ').</p><span class="db-bar"><i style="width:' + (b.total ? Math.round(b.n / b.total * 100) : 0) + '%"></i></span>'; };
  let file = [], i = 0, res = [], t0 = 0, touche = null, tour = 0;

  function noter(e, juste, ms) {
    const tout = lire(K_SERIES, {}), p = tout[o.cle] = tout[o.cle] || {};
    p[e] = { t: juste ? Math.round(ms) : 0, v: ((p[e] && p[e].v) || 0) + 1 };
    ecrire(K_SERIES, tout);
    res.push({ e, juste, ms });
  }
  function accueil() {
    touche = null; tour++;
    const n = Math.min(N, o.elements().length);
    z.innerHTML = tete() + '<p class="sr-m">' + esc(o.titre) + ' : ' + n + ' questions, le plus vite possible. Ce qui est lent ou raté revient en premier.</p>' + htmlBilan() +
      '<button type="button" class="btn sr-go">Lancer la série</button>';
    z.querySelector('.sr-go').addEventListener('click', lancer);
  }
  function lancer() { file = composer(o.elements(), prog(), o.vise, N); i = 0; res = []; poser(); }
  /* le chrono part quand la question est visible, image comprise */
  function partir() {
    t0 = 0;
    const moi = ++tour, img = z.querySelector('.sr-q img'), go = () => { if (moi === tour) t0 = performance.now(); };
    if (!img || img.complete) go(); else { img.addEventListener('load', go, { once: true }); img.addEventListener('error', go, { once: true }); }
  }
  const temps = () => Math.min(PLAFOND, t0 ? performance.now() - t0 : 0);
  function poser() {
    if (i >= file.length) { fin(); return; }
    const e = file[i], q = o.question(e);
    let fini = false;
    z.innerHTML = tete((i + 1) + ' sur ' + file.length) + '<div class="sr-q" tabindex="-1">' + q.html + '</div>' +
      (q.choix ? '<div class="sr-c' + (q.choix.length > 4 ? ' sr-c7' : '') + '" role="group" aria-label="Réponses">' + q.choix.map((c, k) => '<button type="button" class="qz-c" data-k="' + k + '">' + c + '</button>').join('') + '</div>'
        : '<button type="button" class="btn sr-su">Je l’ai</button>') + '<div class="sr-fb" role="status"></div>';
    const fb = z.querySelector('.sr-fb');
    const suivante = () => { i++; poser(); };
    if (q.choix) {
      const B = Array.from(z.querySelectorAll('.qz-c'));
      const repondre = (k) => {
        if (fini || !B[k]) return;
        fini = true;
        const juste = k === q.bonne, ms = temps(), moi = tour;
        noter(e, juste, ms);
        B.forEach((b, m) => { b.disabled = true; if (m === q.bonne) b.classList.add('ok'); else if (m === k) b.classList.add('ko'); });
        if (juste) { fb.textContent = 'Juste, ' + sec(ms) + (ms > o.vise ? '. Encore un peu lent.' : '.'); setTimeout(() => { if (moi === tour) suivante(); }, 450); }
        else {
          fb.innerHTML = '<p>Non : ' + o.nom(e) + '.</p><button type="button" class="btn sr-n">Continuer</button>';
          touche = null;
          fb.querySelector('.sr-n').addEventListener('click', suivante);
          fb.querySelector('.sr-n').focus({ preventScroll: true });
        }
      };
      B.forEach((b, k) => b.addEventListener('click', () => repondre(k)));
      touche = (ev) => { if (ev.key >= '1' && ev.key <= String(Math.min(9, B.length))) { ev.preventDefault(); repondre(+ev.key - 1); } };
      z.querySelector('.sr-q').focus({ preventScroll: true });
    } else {
      touche = null;
      z.querySelector('.sr-su').addEventListener('click', () => {
        const ms = temps();
        z.querySelector('.sr-su').remove();
        z.querySelector('.sr-q').insertAdjacentHTML('beforeend', '<div class="sr-r">' + q.reponse + '</div>');
        fb.innerHTML = '<p>' + sec(ms) + '. C’est bien ce que tu avais en tête ?</p><div class="rc-b"><button type="button" class="btn sr-oui">Oui</button><button type="button" class="btn ghost sr-non">Non</button></div>';
        fb.querySelector('.sr-oui').addEventListener('click', () => { noter(e, true, ms); suivante(); });
        fb.querySelector('.sr-non').addEventListener('click', () => { noter(e, false, ms); suivante(); });
        fb.querySelector('.sr-oui').focus({ preventScroll: true });
      });
      z.querySelector('.sr-su').focus({ preventScroll: true });
    }
    partir();
  }
  function fin() {
    touche = null;
    const J = res.filter((r) => r.juste), moy = J.length ? J.reduce((a, r) => a + r.ms, 0) / J.length : 0;
    const L = res.filter((r) => !r.juste || r.ms > o.vise);
    z.innerHTML = tete() + '<p class="sr-s"><b>' + J.length + '</b> sur ' + res.length + (J.length ? ' · ' + sec(moy) + ' en moyenne' : '') + '</p>' + htmlBilan() +
      (L.length ? '<p class="sr-m">Ratés ou lents : ' + L.slice(0, 12).map((r) => o.nom(r.e)).join(' · ') + (L.length > 12 ? ' · et ' + (L.length - 12) + ' autres' : '') + '.</p>' : '') +
      '<button type="button" class="btn sr-go">Nouvelle série</button>';
    z.querySelector('.sr-go').addEventListener('click', lancer);
    z.querySelector('.sr-go').focus({ preventScroll: true });
  }
  z.addEventListener('keydown', (ev) => { if (touche && !ev.ctrlKey && !ev.metaKey && !ev.altKey) touche(ev); });
  accueil();
  return { zero: accueil };
}

/* quatre réponses possibles, mélangées : la bonne et trois autres, différentes */
export function quatre(bonne, toutes, melanger) {
  const autres = melanger(Array.from(new Set(toutes)).filter((x) => x !== bonne)).slice(0, 3), choix = melanger([bonne, ...autres]);
  return { choix, bonne: choix.indexOf(bonne) };
}
