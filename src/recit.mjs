/* « Raconte de mémoire » : les épisodes d'un chapitre, partagés par recit.js et les révisions de l'accueil.
   src/recits/<cours>.json : { "cours", "recits": { "<section>": … } }, où une section est
   - une liste [{ mot, texte }], dans l'ordre de l'histoire ;
   - ou { "<année>": "mot-clé" } : les épisodes sont alors lus dans la frise de la page (lignes data-fait). */
const FICHIERS = import.meta.glob('./recits/*.json', { eager: true, import: 'default' });
const RECITS = Object.assign({}, ...Object.values(FICHIERS).map((f) => f.recits));

export function episodes(section) {
  const r = section && RECITS[section.id];
  if (!r) return [];
  if (Array.isArray(r)) return r;
  return Array.from(section.querySelectorAll('tr[data-fait]')).map((tr) => {
    const an = tr.cells[0].textContent.trim(), fait = tr.getAttribute('data-fait');
    return { mot: r[an] || an, an, texte: fait };
  });
}
