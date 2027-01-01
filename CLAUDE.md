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
| `src/cours.json` | **Le registre des cours** : ordre, nom, icône, accroche, regroupement des chapitres. Lu par `index.astro`, `aiguillage.js` et `nav.js`. |
| `src/cours/_entete.html` | Squelette de l'application : barre latérale (ordinateur), barre du chapitre en cours, barre du bas (téléphone). Les liens des cours sont fabriqués d'après `cours.json`. |
| `src/icons.mjs` | Les icônes du site (dessins au trait). Le nom d'un cours dans `cours.json` (`icone`) est un nom de cette liste. |
| `src/scripts/<cours>.js` | Le comportement des schémas et exercices de ce cours (curseurs, boutons, quiz). Absent si le cours n'a rien d'interactif (mythologie, dont les schémas interactifs sont dans `schemas.js`). |
| `src/scripts/nav.js` | Accueil, sommaire, reprise de lecture, regroupement des chapitres. |
| `src/fusion.mjs` | Fusion de deux progressions (appareil + fichier, plus tard appareil + serveur) : une règle par clé `localStorage`, on garde le plus avancé. Toute nouvelle clé de progression a sa règle ici (sans règle : la valeur de l'appareil est gardée). |
| `src/synchro.mjs`, `src/synchro-ui.mjs` | Synchronisation entre appareils par Supabase (voir « Synchronisation » plus bas) : appels réseau, et bloc du tableau de bord. L'adresse du projet et la clé publique sont dans `synchro.mjs`. |
| `src/memoire.mjs` | Calcul des dates de révision (FSRS) et composition d'une séance. Sans accès à la page, testé dans `tests/unit/memoire.test.mjs`. |
| `src/scripts/revisions.js`, `src/revisions/`, `src/styles/revisions.css` | Onglet « Révisions » (voir « Onglet Révisions » plus bas) : ses panneaux, un fichier chacun. |
| `src/cartes-page.mjs`, `src/quiz-page.mjs`, `src/dates-page.mjs`, `src/chapitres.mjs` | Ce que les révisions lisent dans la page : cartes, questions de quiz, dates de la chronologie, chapitres avec leur type et leur mesure. |
| `src/niveaux.mjs`, `src/grand-quiz.mjs` | Calcul des niveaux et composition du grand quiz. Sans accès à la page, testés dans `tests/unit/niveaux.test.mjs`. |
| `src/revisions-commun.mjs` | Stockage, dates et libellés partagés par le tableau de bord et `explique.js`. |
| `src/savoirs.json`, `src/savoirs.mjs`, `src/scripts/savoir.js`, `src/recits/`, `src/recit.mjs`, `src/scripts/recit.js`, `src/culture/`, `src/serie.mjs`, `src/scripts/series.js` | Entraînement adapté à chaque chapitre (voir « Types de savoir » plus bas). |
| `src/scripts/explique.js`, `src/explication.mjs` | « Explique avec tes mots » : bloc en bas des chapitres, points de comparaison tirés du chapitre. |
| `src/major.mjs` | Mots et images du Major System, partagés par la page et les révisions. |
| `src/scripts/tableau-de-bord.js` | Accueil : nombre de cartes du jour, progression par cours, sauvegarde (export / import). Onglet Révisions : séance du jour (`#rv-jour`). |
| `src/pokemon.json`, `outils/pokemon-donnees.mjs` | Données du cours Pokémon et le programme qui les fabrique (voir « Pokémon » plus bas). |
| `src/quiz/<cours>.json` | Les quiz de fin de partie d'un cours (voir « Quiz » plus bas). |
| `src/scripts/quiz.js` | Insère chaque quiz dans la page, juste après la section qu'il suit, et enregistre les scores. Doit s'exécuter avant `nav.js`. |
| `src/glossaire.json`, `src/glossaire.mjs`, `src/scripts/glossaire.js` | Glossaire (voir « Glossaire » plus bas) : données, construction de la page au build, filtre. |
| `src/chronologie.json`, `src/chronologie.mjs`, `src/scripts/chronologie.js`, `src/styles/chronologie.css` | Chronologie (voir « Chronologie » plus bas) : dates, construction de la page au build, vues et filtres. |
| `src/scripts/schemas.js`, `src/styles/schemas.css` | Schémas interactifs ajoutés aux cours (voir « Schémas interactifs » plus bas). |
| `src/exercices/<cours>.json`, `src/comparaisons.json`, `src/scripts/exercices.js`, `src/styles/exercices.css` | Exercices variés et comparaisons entre cours (voir « Exercices variés » plus bas). |
| `src/lecture.mjs`, `src/scripts/lecture.js`, `src/styles/lecture.css` | Cases « Lu » des chapitres et des sous-parties (voir « Cases Lu » plus bas). |
| `src/scripts/aiguillage.js` | Choix de la page affichée selon le `#` de l'adresse. |
| `src/styles/` | `base.css` (palette, composants communs), `theme.css` (accent de chaque cours, barre latérale, barre du bas, accueil), un fichier par cours si besoin. |
| `src/pages/index.astro` | Assemble la page : styles, cours (tous les `src/cours/*.html` listés dans `cours.json`), scripts. |
| `src/sw.template.js` | Modèle du service worker (usage hors ligne). `astro.config.mjs` en fait `dist/sw.js` à chaque build, avec la liste des fichiers et une version. |
| `public/manifest.webmanifest`, `public/icons/`, `public/icon.svg` | Installation sur téléphone ou ordinateur (nom, couleurs, icônes). |
| `public/img/` | Images du Major System (`00.jpg` à `99.jpg`). |
| `tests/unit/`, `tests/e2e/`, `playwright.config.mjs` | Tests automatiques (voir « Tests » plus bas). |
| `.github/workflows/` | `deploy.yml` (publication), `tests.yml` (tests à chaque envoi). |
| `docs/` | Notes de travail (images à vérifier). |

Les pages sont dans un seul document : chaque cours est un `<div id="p-<cours>">` affiché ou caché selon le `#` de l'adresse (`#automobile`, `#moto`, `#echecs`…).

## Familles de cours

- `src/familles.json` range des cours en arbre : famille (Mécanique), branches (Auto, Moto), rubriques (Comment ça marche, Marques et modèles, Histoire générale). Une rubrique sans `cours` s'affiche « à venir » (aucune en ce moment). Un cours absent de ce fichier reste seul sur l'accueil.
- La famille a une seule carte à l'accueil, sa page (`#mecanique`, fabriquée par `buildFamilles` dans `nav.js`), un fil d'Ariane en haut de ses cours et un arbre dans la barre latérale (`index.astro`). Styles : `src/styles/familles.css`, couleur dans `theme.css` (`data-f`).

## Cours affiché séance par séance

- `"vue": "seances"` dans `cours.json` (automobile, moto, marques, mythologie…) : la page montre d'abord le programme, puis une seule séance à la fois. Les autres sections restent dans la page, cachées (`.sc-off`). Tout est dans `nav.js` (`montrerSeance`) et `src/styles/seances.css`.
- La séance ouverte est dans l'adresse (`#moto/mt-freins`, son premier chapitre) : écrite par `allerSeance()` dans `nav.js`, relue par `aiguillage.js`, qui garde aussi la hauteur de lecture de chaque adresse dans `sessionStorage` (`mes-cours-places`). Retour arrière et rechargement retrouvent donc la séance.
- Troisième élément d'un groupe : son bloc, `["Séance 3 · …", ["…"], "Le moteur"]`. Les séances d'un même bloc se suivent.
- Un lien `data-go="moto:<section>"` ouvre la bonne séance (événement `cours:section`, envoyé par `aiguillage.js`). Dans un test, `voir(page, sélecteur)` fait de même.
- L'ordre des sections dans le fichier HTML suit celui de `cours.json`.

## Marques de moto

- `src/cours/marques.html` : une marque = un groupe de `cours.json`, rangé par pays. Sections `mq-<marque>` (en bref), `-histoire`, `-modeles`, `-legendes`, `-savoir`, `-revision`. Sources par marque dans `mq-sources`.
- Tableau des modèles : gamme routière de l'année, avec le millésime écrit. Poids tous pleins faits. Les prix ne sont pas notés, ils changent trop vite.

- **Questions au hasard** (`.cg`, à la place de « Explique avec tes mots », voir « Types de savoir ») : en bas de chaque chapitre d'une fiche, et tous chapitres mélangés dans `-revision`. `src/culture.mjs` fabrique les questions, `src/scripts/culture.js` les affiche. Une question ratée devient une carte ; la dernière réponse à chaque question est gardée (`noterFait`) pour mesurer le chapitre.
- **Histoire de la moto** : `src/cours/histoiremoto.html` (sections `hm-…`), une période = un groupe, même frise `data-fait` et mêmes questions au hasard (`src/culture/histoiremoto.json`).
- Ducati : poids sans essence (c'est écrit sous le tableau), car la marque n'en annonce pas d'autre.
- Pour une nouvelle marque : une fiche dans `src/culture/marques.json` (`chapitres` : les questions écrites par section, tirées du texte, avec au moins trois `faux`). Les questions sur les dates, les modèles et les noms sont lues dans la page : `data-fait` sur chaque ligne de la frise (le fait en une phrase, sans l'année), tableau `.mq-mod`, `data-type` sur les vignettes de noms.

## Marques auto et histoire de l'auto

- `src/cours/marquesauto.html` (sections `ma-<marque>…`, `ma-sources`) et `src/cours/histoireauto.html` (sections `ha-…`) : même construction que les marques et l'histoire de la moto (frise `data-fait`, noms `data-type`, questions dans `src/culture/`, mots-clés dans `src/recits/`).
- Douze marques, rangées par pays. Le tableau des modèles est `.ma-mod` : modèle, genre, énergie, puissance de la version la plus puissante, longueur, coffre. `surVoitures()` dans `culture.mjs` en tire des questions. Un « – » : valeur inconnue, jamais demandée.
- Relevé des chiffres : décembre 2026. Pas de prix. Liste de relecture : `docs/marques-auto-a-valider.md`.

## Photos de motos et de voitures

- `src/photos.json` : `photos` (nom, note, description, auteur, licence, adresse sur Wikimedia Commons, taille), `sousTitres` (une photo après chaque `h3` d'une section, dans l'ordre) `enTete` (une grande image juste sous le titre de la section) et `galeries` (fin de section). `src/photos.mjs` les place au build : aucun texte de cours n'est modifié. Agrandissement : `src/scripts/photos.js`.
- Fichiers : `public/img/motos/<id>.webp`, ou `public/img/autos/<id>.webp` si la photo a `"dossier": "autos"` (identifiants en `a-…`), ou `public/img/mythologie/<id>.webp` avec `"dossier": "mythologie"` (identifiants en `m-…`). 600 px au plus. Seulement des licences libres (CC0, CC BY, CC BY-SA, domaine public), avec l'auteur sous la photo. Pas de capture d'une vidéo YouTube.
- Si la moto photographiée n'est pas exactement celle du tableau, `note` le dit.
- Hors ligne : cache `photos-motos` du service worker, gardé d'une version à l'autre.
- `tests/unit/photos.test.mjs` vérifie fichiers, crédits et sections.

## Types de savoir

- `src/savoirs.json` classe chaque chapitre : `comprendre`, `raconter`, `fait`, `coeur` (deux possibles : `"raconter fait"`). `defaut` par cours, puis les exceptions dans `chapitres` ; vide = pas d'étiquette. Choix de Marine : ne pas donner « Explique avec tes mots » à un chapitre de faits.
- **Comprendre** : « Explique avec tes mots » (`explique.js`), plus les exercices variés.
- **Raconter** : « Raconte de mémoire » (`recit.js`). `src/recits/<cours>.json` : par section, une liste `{ mot, texte }`, ou `{ "<année>": "mot-clé" }` si la page a une frise `data-fait`. La note utilise la même carte que « Explique » (`exp:<section>`).
- **Faits** : questions au hasard, `src/culture/<cours>.json` (`melange` facultatif : section où tout est mélangé). Une question ratée crée la carte `cg:<section>:<empreinte de la question>`. Changer la question en fait une nouvelle carte.
- **Par cœur** : série rapide chronométrée (`serie()` dans `serie.mjs`), branchée par `series.js` ou par le script du cours. Progression dans `mes-cours-series` (les clés `f:<section>` et `q:<section>` y gardent les réponses aux questions de faits et de quiz) ; ne change ni les dates de révision ni les suivis des cours.
- Un nouveau cours doit être dans `savoirs.json`. `tests/unit/savoirs.test.mjs` échoue si un chapitre `fait` n'a pas de questions ou un chapitre `raconter` pas de récit.
- Liste de relecture : `docs/classement-a-valider.md`.

## Installation et hors ligne

- Le site s'installe (« Ajouter à l'écran d'accueil ») et s'ouvre sans réseau après une première visite : tous les fichiers sont gardés par le service worker. Les polices sont dans le site (`@fontsource`), pas chargées depuis Internet.
- Aucune liste à tenir à jour : un fichier ajouté dans `src/` ou `public/` est repris au prochain build. Chaque déploiement change la version du cache, la page se met à jour à la visite suivante.
- Le service worker n'existe que dans le build (`npm run build`, puis `npm run preview`), pas avec `npm run dev`.
- Les icônes sont dessinées dans `public/icon.svg` ; les PNG de `public/icons/` en sont tirés.

## Révisions et tableau de bord

- Les **cartes de révision** sont les questions `<details><summary>Question</summary><p class="ans">Réponse</p></details>` déjà présentes dans les cours. Le script les lit dans la page : aucun autre fichier à tenir à jour. Une carte est identifiée par son cours et le texte de sa question : changer la question en fait une nouvelle carte.
- Une carte devient **active** quand son chapitre a été parcouru (la page s'est arrêtée sur le bas du chapitre ; un saut ou un défilement rapide ne compte pas), ou quand le cours est coché dans le tableau de bord. 10 nouvelles cartes par jour au plus.
- Calcul des dates : FSRS-6 (bibliothèque `ts-fsrs`), par `suites()` dans `memoire.mjs` (4 réponses : à revoir, difficile, moyen, facile). Une carte est `{ s, df, i, d, l, n, ef }` (détail en haut du fichier). Les cartes de l'ancien calcul (sans `s` ni `df`) sont converties à leur prochaine révision, leur date ne bouge pas. Une carte est « maîtrisée » à partir de 21 jours de stabilité (`s`). Intervalle maximal : un an.
- Seule la première réponse d'une carte dans une séance compte : une carte « à revoir » repasse en fin de séance sans changer sa date.
- Choix de Marine dans `mes-cours-reglages` : `choix` (thèmes : `{ cours: [] }` pour tout le cours, ou la liste de ses parties ; vide = tous), `ordre` (`hasard` ou `theme`), `retention` (0.85, 0.9 ou 0.95), `nouvelles` (par jour). Renommer une partie dans `cours.json` la décoche dans `choix`.
- **Explique avec tes mots** : la note donnée en bas d'un chapitre crée la carte `exp:<id de section>`, qui revient ensuite dans les révisions. Le texte tapé n'est jamais enregistré. `seExplique()` décide des chapitres concernés : ceux classés « comprendre » qui ont au moins 30 mots, hors sources, exercices, suivi et questions de révision.
- **Major System** : cartes `ms:47`, `ms:c3`, `ms:k3`, actives dès que la page a été travaillée. Une note compte aussi dans le compteur de la page (oubli 0, hésitation ½, su 1), par l'événement `major:note`. Les exercices de la page, eux, ne changent pas les dates de révision.
- La **sauvegarde** exporte les clés listées dans `CLES` (haut de `tableau-de-bord.js`). Toute nouvelle clé `localStorage` qui contient de la progression doit y être ajoutée.
- Pour le Major System, les échecs et le solfège, les barres de l'accueil lisent leurs propres clés (voir `statsCours()`). Le nombre d'exercices de solfège est écrit en dur (`SOLFEGE_LECONS`, égal au nombre d'éléments de `LESSONS` dans `solfege.js`).

## Cases « Lu »

- Demandées par Marine le 1er janvier 2027. Une case par chapitre (`h2`, et « J’ai lu ce chapitre » à la fin du texte) et une par sous-partie (`h3` écrit dans le cours). Rien à déclarer pour un nouveau cours. Pas de case sur les quiz, exercices, suivis et sources (`HORS` dans `lecture.mjs`).
- `mes-cours-coches` : une entrée par sous-partie, ou par chapitre s’il n’en a pas. L’état d’un chapitre à sous-parties se déduit d’elles. Renommer un `h3` décoche cette sous-partie.
- `lecture.js` s’exécute avant tous les autres scripts : les `h3` ajoutés ensuite (exercices, schémas) n’ont pas de case. Le libellé placé dans un titre reste vide, car d’autres scripts relisent le texte des titres.
- Différent de « Parcouru » (`mes-cours-lus`, automatique au défilement) : cocher un chapitre entier le marque aussi comme parcouru, ce qui active ses cartes ; décocher n’y change rien.
- Les sommaires portent des repères vides (`.lu-m`, `.lu-g`, écrits par `nav.js`), remplis par `lecture.js` après l’événement `cours:sommaire`.

## Onglet Révisions

- Page `#revisions` (pas un cours : absente de `cours.json`), demandée par Marine le 1er janvier 2027. L'accueil garde le nombre de cartes du jour et un bouton. Sept panneaux ; lien direct : `data-go="revisions:rv-quiz"`.
- **Aujourd'hui** (`tableau-de-bord.js`) : durée choisie (`temps` dans `mes-cours-reglages`, 0 = tout), thèmes, ordre. `limiter()` prend d'abord les cartes qui s'oublient le plus ; temps par carte dans `duree()` (`cartes-page.mjs`).
- **Calendrier** (`src/revisions/calendrier.mjs`, demandé par Marine le 1er janvier 2027) : révisions faites, cartes à venir par jour, et les réglages du rythme (`nouvelles`, `retention`), avec une estimation du nombre de cartes par jour (`prevoir()` dans `memoire.mjs`). Les dates sont seulement lues. Révisions faites : `mes-cours-journal`, rempli par `noterJournal()` ; avant ce journal, la dernière révision de chaque carte donne un minimum (`faites()`). Pauses (`repos`, `pauses`, `pauseMaj` dans `mes-cours-reglages`, fonctions dans `memoire.mjs`) : elles ne changent aucune date de carte, `jourDe()` donne seulement le jour où la carte est demandée. Entre appareils, le dernier changement de pause gagne.
- **S'entraîner** : les exercices des cours par type de savoir. Un bloc (`.xp`, `.rc`, `.cg`, `.sr`, `.ex`) est déplacé dans le panneau, puis remis à sa place : ne pas le cloner. Un nouvel exercice placé directement dans une section est repris tout seul.
- **Points faibles** : `faiblesse()` (une carte compte ses « à revoir » dans `o`), séries lentes, quiz sous 80 %, chapitres classés C ou D. Une question de quiz ratée crée la carte `qz:<quiz>:<empreinte>`, une date mal placée `cg:…` ou `dt:<section>:<empreinte>`.
- **Mes niveaux** : des tier lists S à D, une pour toutes les matières et une par matière, pour l'apprentissage (`m`) et la compréhension (`c`, chapitres à comprendre, ou à raconter si le cours a des quiz). Choix de Marine : c'est le site qui classe, elle ne se note pas. Tout est recalculé à l'affichage (`mesures()` dans `chapitres.mjs`, seuils dans `niveaux.mjs`), rien n'est enregistré. Sources : cartes, questions de faits (`f:<section>`), séries rapides, explications, questions de quiz (`q:<section>` dans `mes-cours-series`, sinon le score du quiz de la partie). Sans assez de réponses : « Pas encore évalué », jamais un mauvais palier. La carte de la mémoire utilise la même mesure.
- **Dates et noms** : frise à remplir (dates de la page Chronologie), photos à relier (`photos.json`, par les pages). **Grand quiz** : records dans `mes-cours-quiz`, clés `grand-5` à `grand-40`.
- Marine ne veut pas d'examen blanc.

## Solfège

Le solfège est un cours comme les autres : le texte est dans `src/cours/solfege.html` (sections `so-…`), les schémas et exercices sont branchés par `src/scripts/solfege.js`.

- Chaque chapitre a un bloc `<div class="so-exo" data-lecon="…">` : `solfege.js` y met les exercices (étapes de `LESSONS`, qui reprennent les leçons d'origine sans leur texte, déjà dans la page). Le texte d'un chapitre se modifie dans `solfege.html`, ses questions dans `LESSONS`.
- `so-lecture` (lecture de partitions en entraînement libre) et `so-suivi` (niveau, badges, maîtrise par clé, réinitialisation) sont aussi montés par `solfege.js`.
- La progression est dans `solfege-progress-v1` (`completed`, `scores`, `xp`, `badges`…). Les chapitres ne sont plus verrouillés. `solfege-last-page` n'est plus écrite : elle reste dans la sauvegarde pour lire les anciennes sauvegardes.

## Pokémon

- Le texte est dans `src/cours/pokemon.html` (sections `pk-…`), le Pokédex, la table des types et les exercices dans `src/scripts/pokemon.js`.
- `src/pokemon.json` (noms français, catégories, types, évolutions, formes régionales, table des types) ne s'écrit pas à la main : `node outils/pokemon-donnees.mjs` le refait à partir de PokéAPI. Après une nouvelle génération : mettre aussi à jour `POKEMON` dans `tableau-de-bord.js` (un test le vérifie) et le texte du cours.
- Les images viennent de `raw.githubusercontent.com/PokeAPI/sprites` (© The Pokémon Company) et ne sont pas dans le dépôt. Elles ne sont demandées qu'à l'ouverture de la page. Hors ligne, seules les vignettes déjà vues s'affichent (cache `images-pokemon` du service worker).
- La progression est dans `pk-progress-v1` : `n` (noms choisis), `e` (noms écrits), `t` (types), `f` (points forts et faibles), avec `{c, v, s}` par élément (bonnes, vues, bonnes de suite), et `g` (génération choisie). Acquis : `s` ≥ 2.

## Mécanique auto

- Séances 1 à 9 : texte d'origine, plus un chapitre « Pour aller plus loin » par séance. Séances 10 à 15 : ajoutées en décembre 2026. Tous les chapitres ajoutés ont un `id` en `au-…`.
- Fiabilité : chaque point discutable porte une étiquette, expliquée au début de `au-moteur` : « Établi » (`tag open`), « Ordre de grandeur » (`tag`), « Débattu » (`tag warn`), « Retour d'usage » (`tag exh`). Un ajout garde cette échelle et cite sa source en bas du cours.
- Les schémas d'origine sont dans `automobile.js`, ceux des chapitres `au-…` dans `automobile2.js`. Aucune progression enregistrée en dehors des quiz et des cartes.
- Liste de relecture : `docs/automobile-complements-a-valider.md`.

## Mécanique moto

- Cinq blocs. Les séances 3 (soupapes) et 4 (embrayage) ont été échangées le 30 décembre 2026 ; leurs quiz gardent les `id` `moto-4` et `moto-3`.
- Séances 1 et 2 : texte d'origine (`mo-…`), plus un chapitre « Pour aller plus loin » par séance. Séances 3 à 12 : ajoutées en décembre 2026. Tous les chapitres ajoutés ont un `id` en `mt-…`.
- Même échelle de fiabilité que la mécanique auto, expliquée au début de `mt-cadre`. Un ajout la garde et cite sa source en bas du cours.
- Les valeurs chiffrées d'entretien viennent du manuel de la Yamaha MT-125 de 2015 : toujours nommer le modèle et l'année à côté d'une valeur.
- Les schémas d'origine sont dans `moto.js`, ceux des chapitres `mt-…` dans `moto2.js`. Aucune progression enregistrée en dehors des quiz et des cartes.
- Liste de relecture : `docs/moto-complements-a-valider.md`.

## Mythologie

- `src/cours/mythologie.html` (sections `my-…`), 16 parties en cinq blocs : les dieux, les héros grecs, Troie et les retours, Rome, repères et révisions. Le texte d'origine (origines, dieux, Enfers, Minos, Thésée, Persée) n'a pas changé ; les autres chapitres datent de décembre 2026.
- Un chapitre raconté : une image (`enTete`), deux phrases d'introduction, une liste `flow` de quatre à six épisodes, un encadré, une ou deux questions `<details>`. Un seul récit et peu de personnages par chapitre.
- Quand deux auteurs racontent autre chose, le texte nomme l'auteur suivi. Une œuvre moderne ou une statue restaurée est signalée dans la légende.
- Liste de relecture : `docs/mythologie-a-valider.md`.

## Bricolage maison

- Le texte est dans `src/cours/bricolage.html` (sections `br-…`), les schémas et exercices dans `src/scripts/bricolage.js` : tri « je m'en occupe ou j'appelle » (`TRI`), chasse d'eau (`WC`), tableau électrique, chevilles (`MUR`), porte (`PORTE`), dépannage (`BUGS`). Aucune progression enregistrée en dehors des quiz et des cartes.
- Chaque réparation est classée en zone verte, orange ou rouge selon le danger en cas d'erreur. Une réparation ajoutée garde ce classement. Les consignes de sécurité (gaz, électricité, amiante, produits chimiques) viennent des sources citées en bas du cours : les vérifier avant de les modifier.

## Quiz

- Un fichier par cours : `src/quiz/<cours>.json`, de la forme `{ "cours": "moto", "quiz": [ { "id": "moto-1", "titre": "…", "apres": "<id de section>", "questions": [ { "q": "…", "choix": ["…", "…", "…", "…"], "bonne": 0, "explication": "…", "source": "<id de section>" } ] } ] }`.
- `apres` : le quiz s'affiche juste après cette section et se range dans la même partie du sommaire. `source` : la section à relire quand la question est ratée. Les deux doivent exister dans `src/cours/<cours>.html`.
- Quatre choix par question, `bonne` est l'indice de la bonne réponse. Les choix sont mélangés à l'affichage.
- Les questions viennent du texte du cours, rien d'inventé. Un nouveau quiz est montré à l'auteur avant d'être gardé (`docs/quiz-a-valider.md` en est la liste de relecture, produite à partir des fichiers JSON).
- Pour un nouveau cours : écrire `src/quiz/<cours>.json`. Tous les fichiers de ce dossier sont pris automatiquement par `quiz.js`.
- Les scores sont dans `mes-cours-quiz` ; un quiz compte comme réussi à 80 % ou plus.

## Glossaire

- Une entrée de `src/glossaire.json` : `{ "terme": "…", "cours": "moto", "section": "mo-cycle", "def": "<phrase du cours, copiée telle quelle>" }`. La définition est toujours une phrase du cours, jamais une reformulation.
- `src/glossaire.mjs` fabrique la page (`#glossaire`, une section par lettre) au build et vérifie que chaque définition est bien dans sa section : sinon le build écrit `[glossaire] définition absente du cours`. Si le texte d'un cours change, mettre l'entrée à jour (avec accord).
- Les mots sont dans la recherche de l'accueil. La page n'est pas un cours : pas de barre de progression ni de cartes de révision (carte d'accueil marquée `data-g`, et non `data-k`).
- Pour un nouveau cours : rien à déclarer, le nom vient de `cours.json` ; il suffit d'écrire les entrées avec son `id` de cours.

## Chronologie

- La page `#chronologie` réunit les dates de tous les cours. `src/chronologie.mjs` lit lui-même les lignes de frise (`<tr data-fait>`) et les titres des modèles de légende (`Golf, 1974 : …`) : une date ajoutée dans une frise apparaît sans rien déclarer.
- `src/chronologie.json`, `dates` : les dates écrites dans le texte des autres cours. `texte` est une phrase du cours copiée telle quelle, `fait` un résumé court (bulle de la frise). Facultatifs : `mois`, `jour`, `date` (ce qui s'affiche à la place de l'année, « vers 1854 »), `sujet` (qui ou quoi, quand la phrase seule ne le dit pas), `titre` (chapitre écrit par un script : parties d'échecs).
- `precisions` : le mois ou le jour d'une ligne de frise, avec `dans` et `preuve` (la section et les mots du cours qui le disent). Aucun jour n'est ajouté s'il n'est pas dans un cours.
- Si un texte cité change, le build écrit `[chronologie] …` et `tests/unit/chronologie.test.mjs` échoue.
- Cinq vues dans `chronologie.js` : frise, fil (les sections `ch-…` de la page), décennies, calendrier, en même temps. Couleur d'une date : celle de sa matière, par `data-k`. Rien n'est enregistré.
- Un script qui cache des chapitres d'une page envoie `cours:filtre` : `nav.js` recalcule alors le chapitre en cours.
- Liste de relecture : `docs/chronologie-a-valider.md`.

## Synchronisation

- Facultative : sans connexion, rien n'est envoyé. Le détail de la mise en place est dans `docs/synchronisation-supabase.md`.
- Une ligne par personne dans la table `progression` : `donnees` contient, pour chaque clé de `CLES` dont la valeur est du JSON, son texte. Au chargement, `synchroniser(cles, { appliquer: true })` fusionne (`fusion.mjs`), écrit le résultat sur l'appareil et recharge la page si quelque chose a changé ; ensuite les changements sont renvoyés sans toucher la page.
- La session de connexion est dans la clé `mes-cours-sync`, qui n'est volontairement **pas** dans `CLES` (elle ne doit pas être sauvegardée ni envoyée).
- La clé publique du projet peut être dans le code : la sécurité vient des règles d'accès de la table. Ne jamais mettre la clé `service_role` ni un mot de passe dans le dépôt.
- Page restée ouverte : au retour dessus après 30 secondes, `reprendre()` (`synchro-ui.mjs`) relit le service et recharge la page, seulement à l'accueil ou sur la séance du jour pas commencée. Un effacement doit laisser une date, sinon la fusion le défait : `toutMaj` (cours désactivé), `raz` (solfège remis à zéro).
- Remise à zéro (accueil, demandée par Marine le 1er janvier 2027) : tous les cours sauf Major System et Pokémon. `vider()` dans `fusion.mjs` dit quoi effacer par clé, `mes-cours-raz` garde la date ; à la fusion, le côté dont la date est plus ancienne est vidé d'abord. En ligne, les clés portent alors cette date (`mes-cours-lus@…`), pour qu'un appareil resté sur une ancienne version ne fasse rien revenir. Copie pour annuler : `mes-cours-avant-raz`, sur l'appareil seulement (hors de `CLES`).
- Une nouvelle clé de progression : l'ajouter aussi à `VIDER` si elle doit être remise à zéro.
- Une nouvelle clé de progression : l'ajouter à `CLES` et lui écrire une règle dans `fusion.mjs`.

## Schémas interactifs

- `src/scripts/schemas.js` ajoute des schémas à des cours existants : pièces du moteur cliquables, vue d'ensemble de la voiture, symptôme → cause (lu dans les tableaux des chapitres refroidissement et électricité), Vigenère pas à pas, frise des dates de cryptographie, arbre des dieux, noms grecs et romains, Perséphone.
- Aucun texte de cours n'y est recopié : les phrases sont relues dans la page à partir de leur début (fonction `phrase`). Si un début n'est plus trouvé, la phrase est omise et la console avertit (`schemas.js : début introuvable`). Après une modification d'un cours, ouvrir la page et regarder la console.
- Arbre des dieux et des héros : `N` (les personnes) et `ETAGES` (les familles : parents, enfants, précision) dans `schemas.js`. Les parents et enfants affichés sont déduits des familles. Le bloc est en fin de page, sous le programme, et caché pendant une séance.
- Les autres blocs sont insérés dans la page au chargement (`.nd`), en fin d'en-tête ou de section. Ils n'ajoutent pas de chapitre.

## Exercices variés

- Un fichier par cours : `src/exercices/<cours>.json`, `{ "cours": "…", "exercices": [ … ] }`. Tous les fichiers du dossier sont pris par `exercices.js`. Champs communs : `id`, `type`, `section` (où le bloc s'affiche, en fin de section) et `source` (le chapitre à relire). Aucun chapitre ajouté, aucune progression enregistrée.
- `muet` : `schema` est l'`id` du SVG du cours, copié sans ses noms. Une pièce se repère par son `texte` exact sur le schéma, écrit une seule fois ; `nom` et `aussi` sont les réponses acceptées. Le numéro prend la place du nom, sauf avec `pos` (coordonnées) ou `sur` (l'`id` d'une pièce) et `decal`. `masquer` : autres textes à cacher. `cadre` : `viewBox` de la copie.
- `ordre` : `etapes` dans le bon ordre. `panne` : `cas`, `indices` (du plus vague au plus parlant), quatre `choix`, `bonne`, `cours` (phrase du cours). `erreur` : `phrases`, `fausse` (indice de la phrase fausse, les autres sont copiées du cours), `cours` (la phrase juste).
- `guide` (aides qui s'effacent) : trois `problemes` avec les mêmes étapes : exemple résolu, à compléter, sans aide. Une étape sans `reponse` est donnée. Réponses numériques à 2 % près, ou complexes (`5+5i`).
- `src/comparaisons.json` : une question et deux phrases copiées de deux cours, affichées dans les deux sections ; `pareil` et `change` sont écrits pour la comparaison.
- `tests/unit/exercices.test.mjs` vérifie que les phrases citées sont dans le cours et que les pièces sont sur le schéma. `docs/exercices-a-valider.md` (automobile, premiers calculs) et `docs/exercices-lot-2-a-valider.md` (autres cours) sont les listes de relecture.

## Ajouter un cours

Exemple : un cours « astronomie ».

1. **Écrire le cours** dans `src/cours/astronomie.html`. Reprendre la structure des autres cours :
   un `<header>` (avec `<p class="eyebrow">`, `<h1>`, `<p class="lede">`), puis des `<section id="as-…">` qui commencent chacune par un `<h2>`.
   Les identifiants de section commencent par un préfixe propre au cours (`as-`), sinon ils entrent en conflit avec ceux des autres cours.
   Les questions de révision s'écrivent `<details><summary>Question</summary><p class="ans">Réponse</p></details>`.
2. **Déclarer le cours** dans `src/cours.json` : une entrée avec `id` (le nom du fichier), `label`, `icone` (un nom de `src/icons.mjs`), `unit` (« séances », « parties » ou absent), `tag` (la phrase d'accroche de l'accueil), et `groupes` (les chapitres regroupés, par `id` de section). L'ordre du fichier est l'ordre de l'accueil et de la barre latérale. Cela remplace l'ancienne liste d'étapes : la page, le lien de la barre latérale, l'aiguillage, l'accueil, le sommaire, la recherche, le glossaire et les quiz s'en servent.
3. **Couleur de la page** : ajouter dans `src/styles/theme.css`, avec les autres, une ligne `[data-k="astronomie"],:root[data-page="astronomie"]{--acc-l:#…;--acc-d:#…}` : la couleur d'accent du cours en thème clair (`--acc-l`) et en thème sombre (`--acc-d`). Tout le reste (icône, onglet, cartes, titres) s'en déduit.
4. **Si le cours est interactif** : écrire `src/scripts/astronomie.js` (une fonction qui s'exécute tout de suite, qui cherche ses éléments par `id` et ignore les éléments absents), puis l'ajouter en bas de `src/pages/index.astro` dans son propre `<script>import '../scripts/astronomie.js';</script>`. Un script par `<script>` : une erreur dans l'un n'arrête pas les autres.
5. **Classer les chapitres** dans `src/savoirs.json` (voir « Types de savoir »), avec leurs questions ou leurs récits.
6. **Facultatif** : `src/quiz/astronomie.json` (voir « Quiz »), `src/exercices/astronomie.json` (voir « Exercices variés ») et des entrées dans `src/glossaire.json` (voir « Glossaire ») et `src/chronologie.json` (voir « Chronologie »).
7. `npm run build` doit passer sans erreur, puis ouvrir la page et regarder la console du navigateur : aucune erreur.

## Tests

```bash
npm run test:unit   # rapide : fusion des progressions, cohérence du contenu
npm run test:e2e    # construit le site, l'ouvre dans Chromium et le fait fonctionner
npm test            # les deux
```

- `tests/unit/fusion.test.mjs` : une règle de `fusion.mjs` par clé. `tests/unit/contenu.test.mjs` : lit les fichiers sans les modifier (registre `cours.json`, sections, quiz, glossaire) et échoue si un lien est cassé : section de quiz absente, définition du glossaire introuvable, identifiant de section en double, icône ou couleur d'un cours manquante.
- `tests/e2e/*.spec.mjs` : navigation (ordinateur et téléphone), tableau de bord et révisions, sauvegarde, quiz, schémas, exercices, solfège, hors ligne, synchronisation. La synchronisation se teste contre un faux serveur : le vrai Supabase n'est jamais appelé. Un test échoue aussi à la moindre erreur dans la console du navigateur.
- Première fois en local : `npx playwright install chromium` si le navigateur manque. `npm run test:e2e` lance `npm run build`, puis `tests/serveur.mjs` (serveur de fichiers sur le port 4173). Un serveur déjà ouvert sur ce port est réutilisé tel quel, avec son ancien build : l'arrêter avant de tester une modification.
- `tests.yml` les lance à chaque envoi sur GitHub, sans bloquer la publication (pour la bloquer : `needs` dans `deploy.yml`).
- Un cours ajouté est vérifié sans rien écrire (registre, sections, quiz, glossaire, erreurs de console). Une nouvelle clé de progression : ajouter sa règle dans `fusion.mjs` **et** un cas dans `tests/unit/fusion.test.mjs`.

## Règles de travail

- Ne pas toucher au texte des cours en passant (typographie, reformulation) : modifier seulement ce qui est demandé.
- Les nouveaux quiz, schémas et glossaires viennent du contenu des cours, et sont montrés à l'auteur avant d'être gardés.
- Style des textes ajoutés : phrases simples, sans formules de conversation, sans emoji en dehors des icônes déjà utilisées par le site.
- Les clés `localStorage` des anciennes pages (`ms-progress-v2`, `ms-ck-progress-v1`, `ec-progress-v1`, `ec-parties-v1`, `ec-notation`, `mes-cours-reprise`, `solfege-progress-v1`, `solfege-last-page`), celle des Pokémon (`pk-progress-v1`) et les clés du tableau de bord (`mes-cours-lus`, `mes-cours-cartes`, `mes-cours-reglages`, `mes-cours-quiz`, `mes-cours-series`, `mes-cours-journal`, `mes-cours-coches`, `mes-cours-raz`) ne changent pas de nom : la sauvegarde de progression les reprend telles quelles.
