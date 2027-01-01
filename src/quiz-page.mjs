/* Les quiz de fin de partie (src/quiz/<cours>.json), partagés par quiz.js, le grand quiz et les révisions.
   Tous les fichiers du dossier sont pris : rien à déclarer pour un nouveau cours.
   Une question ratée devient la carte qz:<id du quiz>:<empreinte de la question>. */
import { empreinte } from './revisions-commun.mjs';
import { rater, garderReponse, cleQuiz } from './culture-page.mjs';
const FICHIERS = import.meta.glob('./quiz/*.json', { eager: true, import: 'default' });
export const QUIZ = Object.keys(FICHIERS).sort().map((k) => FICHIERS[k]);
export const idCarteQuiz = (id, q) => 'qz:' + id + ':' + empreinte(q);
/* une réponse : gardée pour mesurer le chapitre ; ratée, elle devient une carte. Rend la date de retour, ou '' */
export function noterQuiz(id, q, juste) {
  garderReponse(cleQuiz(q.source), q.q, juste);
  return juste ? '' : rater(idCarteQuiz(id, q.q));
}

/* les cartes des questions de quiz déjà ratées */
export function cartesQuiz(store) {
  if (!Object.keys(store).some((k) => k.startsWith('qz:'))) return [];
  return QUIZ.flatMap((f) => f.quiz.flatMap((z) => z.questions.map((q) => ({
    id: idCarteQuiz(z.id, q.q), c: f.cours, sec: q.source, q: q.q, a: q.choix[q.bonne] + (/[.!?…]$/.test(q.choix[q.bonne]) ? ' ' : '. ') + q.explication,
  })).filter((c) => store[c.id])));
}
