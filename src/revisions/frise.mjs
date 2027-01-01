/* Panneau « Dates et noms » : placer des événements sur une frise, relier une photo, un nom et une époque.
   Les dates viennent de la page Chronologie, les photos des cours. Une date mal placée devient une carte de révision. */
import { dates, idDate } from '../dates-page.mjs';
import { rater } from '../culture-page.mjs';
import { tirerDates, bienPlacee } from '../grand-quiz.mjs';
import { melanger } from '../memoire.mjs';
import { COURS, groupeDe, nomCours } from '../cartes-page.mjs';
import { esc } from '../revisions-commun.mjs';
import { htmlMatieres, cliquerMatiere, redessiner, garder, puce, lienCours } from './commun.mjs';

const A_PLACER = 8, PHOTOS = 4;
const txt = (e) => (e ? e.textContent.replace(/\s+/g, ' ').trim() : '');

/* photos qui ont un nom : modèles de légende (avec leur année), histoire de l'auto et de la moto (avec leur période), mythologie (sans date) */
function lirePhotos() {
  const out = [];
  document.querySelectorAll('.page > section figure.ph').forEach((f) => {
    const s = f.closest('.page > section'), c = s.parentElement.id.slice(2), h = f.previousElementSibling, img = f.querySelector('img');
    const base = { c, sid: s.id, src: img.getAttribute('src') };
    if (s.id.endsWith('-legendes')) {
      const m = h && h.tagName === 'H3' && /^(.+), (\d{4})(?:-\d{4})? :/.exec(txt(h));
      if (m) out.push({ ...base, nom: m[1], epoque: m[2], lot: 'legendes' });
    } else if (c === 'histoiremoto' || c === 'histoireauto') {
      const g = groupeDe(c, s.id);
      if (/\d{4}/.test(g)) out.push({ ...base, nom: txt(f.querySelector('figcaption b')), epoque: g, lot: 'histoire' });
    } else if (c === 'mythologie') out.push({ ...base, nom: txt(f.querySelector('figcaption b')), epoque: '', lot: 'mythologie' });
  });
  return out;
}

export default function monter(zone) {
  const DATES = dates(), PH = lirePhotos(), mats = new Set();
  let jeu = 'dates', J = null;
  const source = () => (jeu === 'dates' ? DATES : PH);

  function dessiner() {
    const dispo = [...new Set(source().map((x) => x.c))];
    mats.forEach((c) => { if (!dispo.includes(c)) mats.delete(c); });
    redessiner(zone, '<div class="rv-puces" role="group" aria-label="Exercice">' + puce('data-jeu="dates"', jeu === 'dates', 'Placer des dates') + puce('data-jeu="photos"', jeu === 'photos', 'Relier photos et noms') + '</div>' +
      htmlMatieres(mats, dispo) + '<div class="rv-jeu"></div>');
    (jeu === 'dates' ? lancerDates : lancerPhotos)();
  }
  const ici = () => zone.querySelector('.rv-jeu');

  /* ---------- la frise à remplir ---------- */
  function lancerDates() {
    const L = tirerDates(DATES.filter((d) => garder(mats, d.c)), A_PLACER + 1);
    if (L.length < 3) { ici().innerHTML = '<p class="db-mut">Il n’y a pas assez de dates dans ces matières. Ajoutes-en une autre.</p>'; return; }
    J = { posees: [L[0]], file: L.slice(1), i: 0, ok: 0, rates: [], retour: '' };
    frise();
  }
  function frise(neuf) {
    const d = J.file[J.i], n = J.file.length;
    const trou = (i) => (d ? `<li class="rv-trou"><button type="button" data-trou="${i}" aria-label="${i === 0 ? 'Avant' : 'Après'} ${J.posees[i === 0 ? 0 : i - 1].date}">Ici</button></li>` : '');
    ici().innerHTML = (d ? `<div class="rv-evt" data-k="${d.c}"><p class="eyebrow">${J.i + 1} sur ${n} · ${esc(nomCours(d.c))}</p><p class="rv-fait">${esc(d.fait)}</p></div><p class="rv-ret" role="status">${J.retour || 'Où se place cet événement ? Touche « Ici » au bon endroit.'}</p>`
      : `<div class="rv-carte"><h2 tabindex="-1">${J.ok} sur ${n}</h2><p role="status">${J.retour}</p>${J.rates.length ? '<p class="db-mut">Les dates mal placées reviendront demain dans tes révisions.</p>' : ''}<button type="button" class="btn" data-encore="1">Une autre frise</button></div>`) +
      '<ol class="rv-frise">' + trou(0) + J.posees.map((p, i) => `<li class="rv-date${p === neuf ? ' neuf' : ''}${J.rates.includes(p) ? ' ko' : ''}" data-k="${p.c}"><b>${esc(p.date)}</b><span>${esc(p.fait)}</span>${d ? '' : `<small>${lienCours(p.c, p.sec, p.lieu)}</small>`}</li>` + trou(i + 1)).join('') + '</ol>';
    const f = zone.querySelector('.rv-jeu h2'); if (f) f.focus({ preventScroll: true });
  }
  function placer(i) {
    const d = J.file[J.i], juste = bienPlacee(J.posees, d.an, i);
    if (juste) J.ok++; else { J.rates.push(d); rater(idDate(d)); }
    J.retour = `<b class="${juste ? 'rv-oui' : 'rv-non'}">${juste ? '✔ Bien placé.' : '✘ Mal placé.'}</b> ${esc(d.fait)} : <b>${esc(d.date)}</b>.`;
    J.posees = J.posees.concat(d).sort((a, b) => a.an - b.an);
    J.i++;
    frise(d);
    const t = zone.querySelector('.rv-evt'); if (t) t.scrollIntoView({ block: 'nearest' });
  }

  /* ---------- photo, nom, époque ---------- */
  function lancerPhotos() {
    const P = PH.filter((p) => garder(mats, p.c)), lots = melanger([...new Set(P.map((p) => p.lot))]);
    let L = [];
    for (const lot of lots) {
      const noms = new Set(), ep = new Set();
      L = melanger(P.filter((p) => p.lot === lot)).filter((p) => !noms.has(p.nom) && !(p.epoque && ep.has(p.epoque)) && (noms.add(p.nom), ep.add(p.epoque), true)).slice(0, PHOTOS);
      if (L.length >= 3) break;
    }
    if (L.length < 3) { ici().innerHTML = '<p class="db-mut">Il n’y a pas assez de photos dans ces matières. Ajoutes-en une autre.</p>'; return; }
    const genres = L[0].epoque ? ['nom', 'epoque'] : ['nom'];
    J = { L, genres, banque: Object.fromEntries(genres.map((g) => [g, melanger(L.map((p) => p[g]))])), mis: L.map(() => ({})), pris: null, fini: false, aide: '' };
    photos();
  }
  const NOM = { nom: 'Nom', epoque: 'Époque' };
  function photos() {
    const { L, genres, mis, banque, pris, fini } = J, plein = mis.every((m) => genres.every((g) => m[g]));
    const libre = (g, v) => !mis.some((m) => m[g] === v);
    const bon = fini ? L.reduce((n, p, i) => n + genres.filter((g) => mis[i][g] === p[g]).length, 0) : 0;
    redessiner(ici(), `<p class="rv-ret" role="status">${fini ? `<b>${bon} sur ${L.length * genres.length}.</b>` : J.aide || 'Choisis une étiquette, puis touche la case de la bonne photo.'}</p>` +
      (fini ? '' : '<div class="rv-banque">' + genres.map((g) => `<div role="group" aria-label="${NOM[g]}"><small>${NOM[g]}s</small>` + banque[g].filter((v) => libre(g, v)).map((v) => `<button type="button" class="rv-puce" data-g="${g}" data-v="${esc(v)}" aria-pressed="${!!pris && pris.g === g && pris.v === v}">${esc(v)}</button>`).join('') + '</div>').join('') + '</div>') +
      '<div class="rv-photos">' + L.map((p, i) => `<div class="rv-ph" data-k="${p.c}"><img src="${esc(p.src)}" alt="Photo ${i + 1}">` + genres.map((g) => {
        const v = mis[i][g], ok = v === p[g];
        return fini ? `<p class="${ok ? 'rv-oui' : 'rv-non'}">${ok ? '✔' : '✘'} ${esc(p[g])}${ok ? '' : `<small>Tu avais mis : ${esc(v)}</small>`}</p>`
          : `<button type="button" class="rv-slot${v ? ' plein' : ''}" data-i="${i}" data-slot="${g}" aria-label="Photo ${i + 1}, ${NOM[g].toLowerCase()} : ${v ? esc(v) : 'vide'}">${v ? esc(v) : NOM[g] + ' ?'}</button>`;
      }).join('') + (fini ? `<small>${lienCours(p.c, p.sid, 'Relire')}</small>` : '') + '</div>').join('') + '</div>' +
      (fini ? '<button type="button" class="btn" data-encore="1">D’autres photos</button>' : `<button type="button" class="btn" data-verifier="1"${plein ? '' : ' disabled'}>Vérifier</button>`));
  }

  zone.addEventListener('click', (e) => {
    if (cliquerMatiere(e, mats)) { dessiner(); return; }
    const b = e.target.closest('button');
    if (!b) return;
    const d = b.dataset;
    if (d.jeu) { jeu = d.jeu; dessiner(); }
    else if (d.trou) placer(+d.trou);
    else if (d.encore) (jeu === 'dates' ? lancerDates : lancerPhotos)();
    else if (d.v) { J.pris = J.pris && J.pris.g === d.g && J.pris.v === d.v ? null : { g: d.g, v: d.v }; J.aide = ''; photos(); }
    else if (d.slot) {
      const m = J.mis[+d.i];
      if (J.pris && J.pris.g === d.slot) { m[d.slot] = J.pris.v; J.pris = null; J.aide = ''; }
      else if (J.pris) J.aide = 'Cette case attend ' + (d.slot === 'nom' ? 'un nom.' : 'une époque.');
      else if (m[d.slot]) { J.pris = { g: d.slot, v: m[d.slot] }; delete m[d.slot]; }
      else J.aide = 'Choisis d’abord une étiquette au-dessus des photos.';
      photos();
    } else if (d.verifier) { J.fini = true; photos(); }
  });
  return { ouvrir: dessiner, fermer() { zone.innerHTML = ''; J = null; } };
}
