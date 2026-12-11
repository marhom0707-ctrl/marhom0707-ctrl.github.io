# Mes cours

Site de cours personnel, fait avec Astro et publié sur GitHub Pages (`https://marhom0707-ctrl.github.io/`).
Tout le texte est en français. Le contenu des cours appartient à l'auteur du site : on ne le reformule pas, on ne le résume pas, on ne le « corrige » pas. Une erreur repérée se signale, elle ne se corrige pas sans accord.

## Commandes

```bash
npm install        # une seule fois
npm run dev        # serveur local, http://localhost:4321
npm run build      # fabrique le dossier dist/
```

Le déploiement est automatique : tout ce qui arrive sur la branche `main` est publié par `.github/workflows/deploy.yml`.

## Organisation

| Dossier | Rôle |
|---|---|
| `src/cours/<cours>.html` | **Un fichier par cours** : le texte et les schémas (HTML, SVG). C'est là qu'on écrit. |
| `src/cours/_entete.html` | La barre du haut (un lien par cours) et la barre de chapitres. |
| `src/scripts/<cours>.js` | Le comportement des schémas et exercices de ce cours (curseurs, boutons, quiz). Absent si le cours n'a rien d'interactif (mythologie). |
| `src/scripts/nav.js` | Accueil, sommaire, reprise de lecture, regroupement des chapitres. |
| `src/scripts/tableau-de-bord.js` | Tableau de bord de l'accueil : chapitres parcourus, révisions du jour, sauvegarde (export / import). |
| `src/quiz/<cours>.json` | Les quiz de fin de partie d'un cours (voir « Quiz » plus bas). |
| `src/scripts/quiz.js` | Insère chaque quiz dans la page, juste après la section qu'il suit, et enregistre les scores. Doit s'exécuter avant `nav.js`. |
| `src/glossaire.json`, `src/glossaire.mjs`, `src/scripts/glossaire.js` | Glossaire (voir « Glossaire » plus bas) : données, construction de la page au build, filtre. |
| `src/scripts/schemas.js`, `src/styles/schemas.css` | Schémas interactifs ajoutés aux cours (voir « Schémas interactifs » plus bas). |
| `src/scripts/aiguillage.js` | Choix de la page affichée selon le `#` de l'adresse. |
| `src/styles/` | `base.css` (palette, composants communs), `theme.css` (couleur par page), un fichier par cours si besoin. |
| `src/pages/index.astro` | Assemble la page : styles, cours, scripts. |
| `src/sw.template.js` | Modèle du service worker (usage hors ligne). `astro.config.mjs` en fait `dist/sw.js` à chaque build, avec la liste des fichiers et une version. |
| `public/manifest.webmanifest`, `public/icons/`, `public/icon.svg` | Installation sur téléphone ou ordinateur (nom, couleurs, icônes). |
| `public/img/` | Images du Major System (`00.jpg` à `99.jpg`). |
| `docs/` | Notes de travail (images à vérifier). |

Les pages sont dans un seul document : chaque cours est un `<div id="p-<cours>">` affiché ou caché selon le `#` de l'adresse (`#automobile`, `#moto`, `#echecs`…).

## Installation et hors ligne

- Le site s'installe (« Ajouter à l'écran d'accueil ») et s'ouvre sans réseau après une première visite : tous les fichiers sont gardés par le service worker. Les polices sont dans le site (`@fontsource`), pas chargées depuis Internet.
- Aucune liste à tenir à jour : un fichier ajouté dans `src/` ou `public/` est repris au prochain build. Chaque déploiement change la version du cache, la page se met à jour à la visite suivante.
- Le service worker n'existe que dans le build (`npm run build`, puis `npm run preview`), pas avec `npm run dev`.
- Les icônes sont dessinées dans `public/icon.svg` ; les PNG de `public/icons/` en sont tirés.

## Révisions et tableau de bord

- Les **cartes de révision** sont les questions `<details><summary>Question</summary><p class="ans">Réponse</p></details>` déjà présentes dans les cours. Le script les lit dans la page : aucun autre fichier à tenir à jour. Une carte est identifiée par son cours et le texte de sa question : changer la question en fait une nouvelle carte.
- Une carte devient **active** quand son chapitre a été parcouru (le bas du chapitre est passé à l'écran), ou quand le cours est coché dans le tableau de bord. 10 nouvelles cartes par jour au plus.
- Calcul des dates de révision : `suite()` dans `tableau-de-bord.js` (4 réponses : à revoir, difficile, bien, facile). Une carte est « maîtrisée » à partir de 21 jours d'intervalle.
- La **sauvegarde** exporte les clés listées dans `CLES` (haut de `tableau-de-bord.js`). Toute nouvelle clé `localStorage` qui contient de la progression doit y être ajoutée.
- Pour le Major System, les échecs et le solfège, les barres de l'accueil lisent leurs propres clés (voir `statsCours()`). Le nombre d'exercices de solfège est écrit en dur (`SOLFEGE_LECONS`, égal au nombre d'éléments de `LESSONS` dans `solfege.js`).

## Solfège

Le solfège est un cours comme les autres : le texte est dans `src/cours/solfege.html` (sections `so-…`), les schémas et exercices sont branchés par `src/scripts/solfege.js`.

- Chaque chapitre a un bloc `<div class="so-exo" data-lecon="…">` : `solfege.js` y met les exercices (étapes de `LESSONS`, qui reprennent les leçons d'origine sans leur texte, déjà dans la page). Le texte d'un chapitre se modifie dans `solfege.html`, ses questions dans `LESSONS`.
- `so-lecture` (lecture de partitions en entraînement libre) et `so-suivi` (niveau, badges, maîtrise par clé, réinitialisation) sont aussi montés par `solfege.js`.
- La progression est dans `solfege-progress-v1` (`completed`, `scores`, `xp`, `badges`…). Les chapitres ne sont plus verrouillés. `solfege-last-page` n'est plus écrite : elle reste dans la sauvegarde pour lire les anciennes sauvegardes.

## Quiz

- Un fichier par cours : `src/quiz/<cours>.json`, de la forme `{ "cours": "moto", "quiz": [ { "id": "moto-1", "titre": "…", "apres": "<id de section>", "questions": [ { "q": "…", "choix": ["…", "…", "…", "…"], "bonne": 0, "explication": "…", "source": "<id de section>" } ] } ] }`.
- `apres` : le quiz s'affiche juste après cette section et se range dans la même partie du sommaire. `source` : la section à relire quand la question est ratée. Les deux doivent exister dans `src/cours/<cours>.html`.
- Quatre choix par question, `bonne` est l'indice de la bonne réponse. Les choix sont mélangés à l'affichage.
- Les questions viennent du texte du cours, rien d'inventé. Un nouveau quiz est montré à l'auteur avant d'être gardé (`docs/quiz-a-valider.md` en est la liste de relecture, produite à partir des fichiers JSON).
- Pour un nouveau cours : écrire le JSON, puis l'importer et l'ajouter à la liste `COURS` en haut de `quiz.js`.
- Les scores sont dans `mes-cours-quiz` ; un quiz compte comme réussi à 80 % ou plus.

## Glossaire

- Une entrée de `src/glossaire.json` : `{ "terme": "…", "cours": "moto", "section": "mo-cycle", "def": "<phrase du cours, copiée telle quelle>" }`. La définition est toujours une phrase du cours, jamais une reformulation.
- `src/glossaire.mjs` fabrique la page (`#glossaire`, une section par lettre) au build et vérifie que chaque définition est bien dans sa section : sinon le build écrit `[glossaire] définition absente du cours`. Si le texte d'un cours change, mettre l'entrée à jour (avec accord).
- Les mots sont dans la recherche de l'accueil. La page n'est pas un cours : pas de barre de progression ni de cartes de révision (carte d'accueil marquée `data-g`, et non `data-k`).
- Pour un nouveau cours : ajouter son nom dans `NOMS` (haut de `glossaire.mjs`) et son texte dans l'appel de `pageGlossaire` (`index.astro`).

## Schémas interactifs

- `src/scripts/schemas.js` ajoute des schémas à des cours existants : pièces du moteur cliquables, vue d'ensemble de la voiture, symptôme → cause (lu dans les tableaux des chapitres refroidissement et électricité), Vigenère pas à pas, frise des dates de cryptographie, arbre des dieux, noms grecs et romains, Perséphone.
- Aucun texte de cours n'y est recopié : les phrases sont relues dans la page à partir de leur début (fonction `phrase`). Si un début n'est plus trouvé, la phrase est omise et la console avertit (`schemas.js : début introuvable`). Après une modification d'un cours, ouvrir la page et regarder la console.
- Les blocs sont insérés dans la page au chargement (`.nd`), en fin d'en-tête ou de section. Ils n'ajoutent pas de chapitre.

## Ajouter un cours

Exemple : un cours « astronomie ».

1. **Écrire le cours** dans `src/cours/astronomie.html`. Reprendre la structure des autres cours :
   un `<header>` (avec `<p class="eyebrow">`, `<h1>`, `<p class="lede">`), puis des `<section id="as-…">` qui commencent chacune par un `<h2>`.
   Les identifiants de section commencent par un préfixe propre au cours (`as-`), sinon ils entrent en conflit avec ceux des autres cours.
   Les questions de révision s'écrivent `<details><summary>Question</summary><p class="ans">Réponse</p></details>`.
2. **Déclarer la page** dans `src/pages/index.astro` : importer le fichier (`import astronomie from '../cours/astronomie.html?raw'`) et ajouter `{ id: 'astronomie', html: astronomie, cache: true }` à la liste `pages`.
3. **Ajouter le lien** dans `src/cours/_entete.html`, sur le modèle des autres liens de la barre (`data-page="astronomie"`).
4. **Déclarer le cours dans `src/scripts/aiguillage.js`** : ajouter `'astronomie'` à la liste `names`.
5. **Déclarer le cours dans `src/scripts/nav.js`** : une entrée dans `PAGES` (nom, icône, unité, phrase d'accroche) et une dans `GROUPS` (chapitres regroupés, par `id` de section).
6. **Couleur de la page** : ajouter `--k-astronomie` et `--ks-astronomie` dans `src/styles/theme.css`, et les règles `[data-page="astronomie"]` sur le modèle des autres.
7. **Si le cours est interactif** : écrire `src/scripts/astronomie.js` (une fonction qui s'exécute tout de suite, qui cherche ses éléments par `id` et ignore les éléments absents), puis l'ajouter en bas de `src/pages/index.astro` dans son propre `<script>import '../scripts/astronomie.js';</script>`. Un script par `<script>` : une erreur dans l'un n'arrête pas les autres.
8. `npm run build` doit passer sans erreur, puis ouvrir la page et regarder la console du navigateur : aucune erreur.

Cette liste est longue parce que le site vient d'être repris tel quel. Elle sera raccourcie quand les cours auront un registre commun.

## Règles de travail

- Ne pas toucher au texte des cours en passant (typographie, reformulation) : modifier seulement ce qui est demandé.
- Les nouveaux quiz, schémas et glossaires viennent du contenu des cours, et sont montrés à l'auteur avant d'être gardés.
- Style des textes ajoutés : phrases simples, sans formules de conversation, sans emoji en dehors des icônes déjà utilisées par le site.
- Les clés `localStorage` des anciennes pages (`ms-progress-v2`, `ms-ck-progress-v1`, `ec-progress-v1`, `ec-parties-v1`, `ec-notation`, `mes-cours-reprise`, `solfege-progress-v1`, `solfege-last-page`) et les clés du tableau de bord (`mes-cours-lus`, `mes-cours-cartes`, `mes-cours-reglages`, `mes-cours-quiz`) ne changent pas de nom : la sauvegarde de progression les reprend telles quelles.
