/* Séries rapides : choix des éléments d'une série. Sans accès à la page, testé dans tests/unit/savoirs.test.mjs. */
import { melanger } from './memoire.mjs';

export const automatique = (p, vise) => !!p && p.t > 0 && p.t <= vise;

/* d'abord ce qui est lent ou raté (12 au plus), puis du nouveau dans l'ordre donné, puis ce qui est déjà automatique */
export function composer(elements, prog, vise, n = 20, hasard = Math.random) {
  const vus = elements.filter((e) => prog[e]), faibles = melanger(vus.filter((e) => !automatique(prog[e], vise)), hasard);
  const neufs = elements.filter((e) => !prog[e]), surs = melanger(vus.filter((e) => automatique(prog[e], vise)), hasard);
  const lot = faibles.slice(0, Math.min(12, n));
  /* deux automatiques au moins, quand il y en a : ils se vérifient aussi */
  const garde = surs.slice(0, 2);
  for (const e of [...neufs, ...faibles.slice(12), ...surs.slice(2)]) { if (lot.length + garde.length >= n) break; lot.push(e); }
  return melanger([...lot, ...garde].slice(0, n), hasard);
}
