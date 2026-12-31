/* Photos de motos, de voitures (dossier "autos") et œuvres d'art de la mythologie (dossier "mythologie") : placées au build, d'après src/photos.json.
   Le texte des cours (src/cours/*.html) n'est pas modifié. Chaque photo garde son auteur et sa licence dessous. */
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
export const fichier = (id, p) => `/img/${p.dossier || 'motos'}/${id}.webp`;

export function figure(id, p) {
  const licence = p.lien ? `<a href="${esc(p.lien)}" target="_blank" rel="noopener license">${esc(p.licence)}</a>` : esc(p.licence);
  return `<figure class="ph"><button type="button" class="ph-b" aria-label="Agrandir la photo : ${esc(p.nom)}"><img src="${fichier(id, p)}" alt="${esc(p.alt)}" width="${p.l}" height="${p.h}" loading="lazy" decoding="async"></button>` +
    `<figcaption><b>${esc(p.nom)}</b>${p.note ? `<span>${esc(p.note)}</span>` : ''}<small><a href="${esc(p.page)}" target="_blank" rel="noopener">${esc(p.auteur)}</a> · ${licence}</small></figcaption></figure>`;
}
const MENTION = '<p class="cap ph-m">Photos de Wikimedia Commons, réduites ou recadrées. Auteur et licence sous chaque photo.</p>';

/* html d'un cours, avec ses photos. sousTitres : une photo après chaque h3 de la section ; enTete : une photo juste après le titre ; galeries : en fin de section. */
export function avecPhotos(html, { photos, sousTitres, galeries, enTete = {} }) {
  const fig = (id) => { if (!photos[id]) throw new Error('[photos] photo inconnue : ' + id); return figure(id, photos[id]); };
  const section = (sid, change) => {
    const debut = html.indexOf(`<section id="${sid}">`);
    if (debut < 0) return;
    const fin = html.indexOf('</section>', debut);
    html = html.slice(0, debut) + change(html.slice(debut, fin)) + html.slice(fin);
  };
  for (const [sid, ids] of Object.entries(sousTitres)) {
    section(sid, (s) => {
      let n = 0;
      const r = s.replace(/<h3>.*?<\/h3>/g, (h) => { const id = ids[n++]; return id ? h + '\n' + fig(id) : h; });
      if (n !== ids.length) throw new Error(`[photos] ${sid} : ${n} sous-titres pour ${ids.length} photos`);
      return r + MENTION + '\n';
    });
  }
  for (const [sid, id] of Object.entries(enTete)) section(sid, (s) => s.replace('</h2>', () => '</h2>\n' + fig(id)) + (galeries[sid] ? '' : MENTION + '\n'));
  for (const [sid, ids] of Object.entries(galeries)) section(sid, (s) => s + `<div class="ph-g">${ids.map(fig).join('')}</div>\n${MENTION}\n`);
  return html;
}
