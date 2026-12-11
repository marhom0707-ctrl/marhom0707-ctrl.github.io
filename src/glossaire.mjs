/* Construit la page « Glossaire » à partir de src/glossaire.json.
   Les définitions sont des phrases des cours, copiées telles quelles ; chaque terme renvoie à sa section. */
const NOMS = {
  automobile: 'Mécanique auto', moto: 'Mécanique moto', cryptographie: 'Cryptographie', mathematiques: 'Mathématiques',
  mythologie: 'Mythologie', impression3d: 'Impression 3D', electronique: 'Électronique',
};
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const sansTags = (s) => s.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();

export function pageGlossaire(entrees, sources) {
  const titre = (cours, sid) => {
    const m = new RegExp('<section id="' + sid + '"[^>]*>[\\s\\S]*?<h2[^>]*>([\\s\\S]*?)</h2>').exec(sources[cours] || '');
    if (!m) throw new Error('glossaire : section introuvable ' + cours + ':' + sid);
    return sansTags(m[1]);
  };
  /* la définition doit être dans le texte de la section ; sinon, avertissement au build (le cours a changé) */
  const verifier = (e) => {
    const m = new RegExp('<section id="' + e.section + '"[^>]*>([\\s\\S]*?)</section>').exec(sources[e.cours] || '');
    const t = m ? sansTags(m[1]) : '';
    if (!t.includes(e.def.replace(/^…/, '').trim())) console.warn('[glossaire] définition absente du cours : ' + e.cours + ':' + e.section + ' « ' + e.terme + ' »');
  };
  entrees.forEach(verifier);
  const lettre = (t) => t.normalize('NFD').replace(/[̀-ͯ]/g, '').charAt(0).toUpperCase();
  const tri = [...entrees].sort((a, b) => a.terme.localeCompare(b.terme, 'fr', { sensitivity: 'base' }));
  const parLettre = new Map();
  tri.forEach((e) => {
    const l = lettre(e.terme);
    if (!parLettre.has(l)) parLettre.set(l, []);
    parLettre.get(l).push(e);
  });
  let h = '<header><p class="eyebrow">Glossaire · ' + entrees.length + ' mots</p><h1>Les mots des cours</h1>' +
    '<p class="lede">Chaque mot est expliqué par une phrase du cours, avec le lien vers le chapitre où il est expliqué en entier.</p>' +
    '<input id="gl-q" class="field gl-q" type="search" placeholder="Filtrer : came, RSA, Styx…" aria-label="Filtrer le glossaire" autocomplete="off"></header>';
  for (const [l, liste] of parLettre) {
    h += '<section id="gl-' + l.toLowerCase() + '"><h2>' + l + '</h2><dl class="gl">';
    liste.forEach((e) => {
      const cible = e.cours + ':' + e.section;
      h += '<div class="gl-t"><dt>' + esc(e.terme) + '</dt><dd><span class="gl-d">' + esc(e.def) + '</span> ' +
        '<a class="xlink gl-s" href="#' + e.cours + '" data-go="' + cible + '">' + esc(NOMS[e.cours]) + ' · ' + esc(titre(e.cours, e.section)) + '</a></dd></div>';
    });
    h += '</dl></section>';
  }
  h += '<p class="hm-none gl-vide" hidden>Aucun mot ne correspond.</p>';
  return h;
}
