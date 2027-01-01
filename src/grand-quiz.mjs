/* Grand quiz : tire des questions dans tous les cours. Sans accès à la page : testé dans tests/unit/niveaux.test.mjs. */
import { melanger } from './memoire.mjs';

export const GENRES = {
  comprendre: { nom: 'Comprendre', but: 'le fonctionnement et le pourquoi' },
  culture: { nom: 'Culture générale', but: 'des faits précis' },
  dates: { nom: 'Dates', but: 'quand, et dans quel ordre' },
  chiffres: { nom: 'Modèles et chiffres', but: 'puissance, poids, taille' },
  noms: { nom: 'Noms', but: 'qui ou quoi se cache derrière un nom' },
};
/* une question qui renvoie à ses choix n'a pas de sens sans eux */
export const sansChoix = (q) => !/\b(laquelle|lequel|lesquel(le)?s|parmi|ces|cet ordre|suivante?s?)\b|…\s*$/i.test(q);

/* sources : [{ c (cours), genre, tirer() → question }]. Les cours passent à tour de rôle, puis les genres ; jamais deux fois la même question. */
export function composerQuiz(sources, n, hasard = Math.random) {
  const cours = melanger([...new Set(sources.map((s) => s.c))], hasard), vues = new Set(), sortie = [];
  const prendre = (l) => l[Math.floor(hasard() * l.length)];
  for (let tour = 0, vides = 0; sortie.length < n && cours.length && vides < cours.length * 3; tour++) {
    const siennes = sources.filter((s) => s.c === cours[tour % cours.length]);
    let q = null;
    for (let essai = 0; essai < 25 && !q; essai++) {
      const genre = prendre([...new Set(siennes.map((s) => s.genre))]), s = prendre(siennes.filter((x) => x.genre === genre)), x = s.tirer();
      if (x && !vues.has(x.id)) { q = { ...x, c: s.c, genre }; vues.add(x.id); }
    }
    if (q) { sortie.push(q); vides = 0; } else vides++;
  }
  return melanger(sortie, hasard);
}
/* « Frise à remplir » : la place d'une date entre celles déjà posées (triées) est-elle juste ? i : nombre de dates avant elle */
export const bienPlacee = (posees, an, i) => (i === 0 || posees[i - 1].an <= an) && (i === posees.length || posees[i].an >= an);
/* n dates d'années toutes différentes, d'abord dans des matières variées */
export function tirerDates(liste, n, hasard = Math.random) {
  const ans = new Set(), sortie = [];
  const files = melanger([...new Set(liste.map((d) => d.c))], hasard).map((c) => melanger(liste.filter((d) => d.c === c), hasard));
  while (sortie.length < n && files.some((f) => f.length)) files.forEach((f) => {
    while (f.length) { const d = f.shift(); if (!ans.has(d.an)) { if (sortie.length < n) { ans.add(d.an); sortie.push(d); } return; } }
  });
  return melanger(sortie, hasard);
}
