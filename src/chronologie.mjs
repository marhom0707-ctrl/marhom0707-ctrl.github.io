/* Construit la page « Chronologie » : toutes les dates des cours, réunies au build.
   Trois sources, aucune ne recopie un cours à la main sans contrôle :
   - les frises des cours (lignes <tr data-fait> : année, phrase du cours, fait court), lues telles quelles ;
   - les modèles de légende (titres « Golf, 1974 : la remplaçante »), sauf si la frise de la marque en parle déjà cette année-là ;
   - src/chronologie.json : « dates » (les dates écrites dans le texte des autres cours, « texte » est une phrase du cours)
     et « precisions » (le mois ou le jour d'une ligne de frise, « preuve » étant écrit dans la section « dans »). */
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const deco = (s) => s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&');
const sansTags = (s) => deco(s.replace(/<[^>]+>/g, '')).replace(/\s+/g, ' ').trim();
const norm = (s) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
const alerte = (m) => console.warn('[chronologie] ' + m);

export const MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
export const dateEcrite = (e) => e.date || (e.jour ? (e.jour === 1 ? '1er' : e.jour) + ' ' : '') + (e.mois ? MOIS[e.mois - 1] + ' ' : '') + e.annee;

function sectionsDe(html) {
  const out = new Map();
  for (const m of html.matchAll(/<section[^>]*\bid="([^"]+)"[^>]*>([\s\S]*?)<\/section>/g)) out.set(m[1], m[2]);
  return out;
}

/* donnees : src/chronologie.json ; sources : { id du cours: texte HTML } ; registre : src/cours.json */
export function evenements(donnees, sources, registre) {
  const evs = [], secs = {}, partout = new Map();
  registre.filter((c) => !c.hors).forEach((c) => {
    secs[c.id] = sectionsDe(sources[c.id] || '');
    secs[c.id].forEach((h, id) => partout.set(id, h));
    /* dans un cours rangé par marque (une séance = une marque), chaque date porte le nom de la marque */
    const marque = (sid) => (c.unit === 'marques' && (c.groupes.find((g) => g[1].includes(sid)) || [])[0]) || '';
    const titre = (h) => sansTags((/<h2[^>]*>([\s\S]*?)<\/h2>/.exec(h) || ['', ''])[1]);
    const frise = [];
    secs[c.id].forEach((h, sid) => {
      for (const m of h.matchAll(/<tr data-fait="([^"]*)"[^>]*>\s*<td[^>]*>([\s\S]*?)<\/td>\s*<td[^>]*>([\s\S]*?)<\/td>/g)) {
        frise.push({ cours: c.id, section: sid, marque: marque(sid), titre: titre(h), annee: +sansTags(m[2]), fait: deco(m[1]), texte: sansTags(m[3]) });
      }
    });
    evs.push(...frise);
    secs[c.id].forEach((h, sid) => {
      if (!sid.endsWith('-legendes')) return;
      for (const m of h.matchAll(/<h3[^>]*>([\s\S]*?)<\/h3>/g)) {
        const t = sansTags(m[1]), d = /^(.+), (\d{4})(?:-\d{4})? : /.exec(t);
        if (!d) continue;
        const mots = ' ' + norm(d[1]) + ' ', annee = +d[2];
        const deja = frise.some((f) => f.marque === marque(sid) && f.annee === annee && norm(f.fait + ' ' + f.texte).split(' ').some((x) => /\d|../.test(x) && mots.includes(' ' + x + ' ')));
        if (!deja) evs.push({ cours: c.id, section: sid, marque: marque(sid), titre: titre(h), annee, fait: t.replace(/, \d{4}(-\d{4})? :/, ' :'), texte: t });
      }
    });
    donnees.dates.filter((d) => d.cours === c.id).forEach((d) => {
      const h = secs[c.id].get(d.section);
      /* une section sans texte ici (parties d'échecs) est écrite par un script : elle donne son titre elle-même, un test vérifie la phrase */
      if (!d.titre && !(h && sansTags(h).includes(d.texte))) alerte('phrase absente du cours : ' + c.id + ':' + d.section + ' « ' + d.texte + ' »');
      evs.push({ ...d, marque: marque(d.section), titre: d.titre || titre(h || '') });
    });
  });
  donnees.precisions.forEach((p) => {
    const cibles = evs.filter((e) => e.section === p.section && e.annee === p.annee);
    if (!cibles.length) return alerte('précision sans date : ' + p.section + ' ' + p.annee);
    if (!sansTags(partout.get(p.dans) || '').includes(p.preuve)) alerte('précision absente du cours : ' + p.dans + ' « ' + p.preuve + ' »');
    Object.assign(cibles[0], { mois: p.mois, jour: p.jour, date: p.date });
  });
  return evs.sort((a, b) => a.annee - b.annee || (a.mois || 0) - (b.mois || 0) || (a.jour || 0) - (b.jour || 0));
}

/* périodes de la vue « Fil » : une section par période */
export function periodeDe(annee) {
  if (annee < 1850) return { id: 'ch-avant-1850', nom: 'Avant 1850' };
  if (annee < 1890) return { id: 'ch-1850', nom: 'De 1850 à 1889' };
  const d = Math.floor(annee / 10) * 10;
  return { id: 'ch-' + d, nom: 'Années ' + d };
}

const VUES = [['frise', 'Frise'], ['fil', 'Fil'], ['decennies', 'Décennies'], ['calendrier', 'Calendrier'], ['ensemble', 'En même temps']];

/* ico : la fonction d'icons.mjs */
export function pageChronologie(evs, registre, ico) {
  const cours = registre.filter((c) => evs.some((e) => e.cours === c.id));
  const nom = Object.fromEntries(registre.map((c) => [c.id, c.label]));
  let h = '<header><p class="eyebrow">Chronologie · ' + evs.length + ' dates</p><h1>Les dates des cours</h1>' +
    '<p class="lede">Toutes les dates au même endroit, une couleur par matière. Chacune renvoie au chapitre qui en parle.</p></header>' +
    '<div class="ch-ctl"><div class="ch-vues" role="group" aria-label="Vue">' +
    VUES.map(([id, t]) => '<button type="button" data-vue="' + id + '" aria-pressed="false">' + t + '</button>').join('') + '</div>' +
    '<input id="ch-q" class="field ch-q" type="search" placeholder="Filtrer : Honda, Enigma, 1969…" aria-label="Filtrer les dates" autocomplete="off">' +
    '<div class="ch-mats" role="group" aria-label="Matières">' +
    cours.map((c) => '<button type="button" class="ch-mat" data-k="' + c.id + '" aria-pressed="false">' + ico(c.icone) + '<span>' + esc(c.label) + '</span><small>' + evs.filter((e) => e.cours === c.id).length + '</small></button>').join('') + '</div>' +
    '<p class="ch-nb"><span id="ch-nb" aria-live="polite">' + evs.length + ' dates</span> <button type="button" id="ch-tout" hidden>Tout afficher</button></p></div>' +
    '<div id="ch-vue"></div>';
  let courante = '';
  evs.forEach((e) => {
    const p = periodeDe(e.annee);
    if (p.id !== courante) { h += (courante ? '</ul></section>' : '') + '<section id="' + p.id + '"><h2>' + p.nom + '</h2><ul class="ch-l">'; courante = p.id; }
    h += '<li class="ch-e" data-k="' + e.cours + '" data-a="' + e.annee + '"' + (e.mois ? ' data-m="' + e.mois + '"' : '') + (e.jour ? ' data-j="' + e.jour + '"' : '') + ' data-fait="' + esc(e.fait) + '">' +
      '<b class="ch-d">' + esc(dateEcrite(e)) + '</b><p>' + (e.sujet ? '<i>' + esc(e.sujet) + '.</i> ' : '') + esc(e.texte) + '</p>' +
      '<a class="ch-s" href="#' + e.cours + '" data-go="' + e.cours + ':' + e.section + '">' + esc(nom[e.cours]) + ' · ' + esc(e.marque || e.titre) + '</a></li>';
  });
  return h + '</ul></section><p class="hm-none ch-vide" hidden>Aucune date ne correspond.</p>';
}
