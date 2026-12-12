# Bilan : comparaison avec l'inventaire de départ, et mise en ligne

## 1. Comparaison avec l'inventaire de départ

### Contenu repris

| Élément de l'inventaire | Dans le site |
|---|---|
| Accueil : choix du cours, reprise de lecture, sommaire | Repris (`nav.js`), avec en plus le tableau de bord. |
| Mécanique auto, 9 séances, 74 questions de révision | Repris : 9 séances, 74 questions, 43 `<svg>` dans le texte (l'inventaire disait « environ 46 » ; certains schémas sont dessinés par le script), 37 liens de sources. Le fichier est identique à celui de l'étape 1, octet pour octet. |
| Mécanique moto, 2 séances | Repris : 10 sections, 6 schémas, 11 questions, 7 liens. |
| Cryptographie | Repris : César, Vigenère, Enigma, RSA, quantique, qubit, révision. |
| Mathématiques | Repris : les 7 parties. |
| Mythologie, 13 sections | Repris : 13 sections, 6 schémas, 19 questions. |
| Major System : table 0 à 99, centaines, milliers | Repris, avec les 97 images (`public/img/`). |
| Solfège | Refait comme un cours du site (texte dans `solfege.html`, exercices dans `solfege.js`), au lieu de la mini-application à part. |
| Impression 3D, 5 séances | Repris : 26 sections, 21 questions. |
| Électronique, 5 séances | Repris : 27 sections, 23 questions. |
| Échecs : 64 cases, 3 parties, notation FR/EN, carte de chaleur | Repris. |
| Mode sombre, couleur par page, sommaire en tiroir, recherche, reprise de lecture, bouton Auto/Moto, `prefers-reduced-motion` | Repris. Le bouton Auto/Moto du texte est masqué sur ordinateur (la barre latérale le remplace) et gardé sur téléphone. |

Les seuls changements de texte depuis la reprise à l'identique : la section « Prochaine étape » de la cryptographie et des mathématiques (et « Prochaine séance » de l'auto) est devenue « Sources », comme tu l'as demandé. Les points repérés sont dans `docs/points-a-verifier.md` ; rien n'a été corrigé dans le texte.

### Refonte du design et de l'ergonomie

| Point | Réalisation |
|---|---|
| Navigation | Ordinateur : barre latérale fixe (les cours, puis les chapitres du cours ouvert). Téléphone : barre du bas (Accueil, Cours, Chercher, Réviser) et sommaire en tiroir. |
| Recherche | Partout : touche `/` ou Ctrl/Cmd+K sur ordinateur, bouton « Chercher » sur téléphone. |
| Couleurs | Un accent par cours (clair et sombre), défini dans `theme.css`. En-têtes, cartes, barres et panneaux de section en prennent la teinte ; une teinte par partie de cours. |
| Accueil et tableau de bord | Cartes de cours compactes avec leurs barres de progression ; icônes au trait (`src/icons.mjs`), plus d'emoji dans l'interface. |
| Texte des cours | Non modifié. |

### Ce qui ne marche pas comme avant (signalé dès l'inventaire)

| Point de l'inventaire | Ce qui a été fait |
|---|---|
| PDF `Table_de_rappels.pdf` | Retiré, comme demandé. Le lien vers le PDF a disparu du site. |
| Synchronisation `claude.use('db')` | Le code inactif est retiré (Major System, échecs, parties). À la place : export et import de la progression en fichier, dans le tableau de bord. Un suivi dynamique entre appareils reste possible plus tard. |
| Balises `claude:search`, `claude:viewport-fit-sides` | Retirées. |
| Polices Google Fonts | Hébergées dans le site (`@fontsource`), aucune requête externe. |
| Solfège chargé par `fetch` + `srcdoc` | Plus de page à part : le solfège est un cours natif, donc gardé hors ligne comme le reste. |
| Images avec filigrane (19, 46, 51, 99) et images absentes (20, 83, 90) | Gardées telles quelles et signalées dans `docs/images-a-verifier.md`. Question de droits à régler de ton côté. |
| Clés de progression | Mêmes noms, et incluses dans la sauvegarde. Ta progression de l'artifact ne suit pas toute seule : voir la section 3. |

### Ce qui a été ajouté (les demandes du départ)

| Demande | Réalisation |
|---|---|
| Tableau de bord : progression par cours, révisions du jour | Fait : barres par cours, révisions du jour en répétition espacée (4 réponses), sauvegarde export / import. |
| Quiz à la fin de chaque chapitre | Fait pour 7 cours : 30 quiz, 151 questions, relus avec toi. Pas de quiz pour le Major System, les échecs et le solfège, qui ont déjà leurs exercices. |
| Schémas interactifs nouveaux | Fait : 8 schémas validés (`schemas.js`). |
| Recherche dans tous les cours | Fait (accueil). |
| Glossaire | Fait : 86 entrées, phrases des cours copiées telles quelles. |
| Installable et hors ligne | Fait : manifeste, icônes, service worker. Testé hors ligne dans un navigateur automatisé ; **pas encore testé sur ton téléphone**. |
| Astro, déploiement automatique, un fichier par cours | Fait (`.github/workflows/deploy.yml`, `src/cours/<cours>.html`). |
| `CLAUDE.md` : comment ajouter un cours | Fait, et raccourci grâce au registre `src/cours.json` (6 étapes au lieu de 8). |

### Ce qui manque, ou reste à toi

- **Relecture ligne à ligne** de la cryptographie, des maths, de la mythologie, de l'électronique, de l'impression 3D et des échecs : non faite. Seuls les calculs de la mécanique auto ont été vérifiés. Je peux la faire, en te listant les erreurs sans rien corriger.
- **Quiz, glossaire, schémas** : écrits à partir des cours, mais tu as dit ne pas avoir tout relu les quiz. `docs/quiz-a-valider.md` en est la liste.
- **Test sur téléphone** de l'installation et du hors ligne.
- **Texte du bouton de remise à zéro du Major System** : « Confirmer : tout effacer, oral compris ». « Oral compris » renvoyait à l'ancienne synchronisation, qui n'existe plus. Je ne l'ai pas changé sans ton accord.
- **Images à droits incertains** (voir `docs/images-a-verifier.md`).

## 2. Mettre le site en ligne

Une seule fois :

1. Sur GitHub, dans le dépôt `marhom0707-ctrl.github.io` : **Settings → Pages → Build and deployment → Source : GitHub Actions**. Sans cela, GitHub construit lui-même le dépôt (il affichait le `README`) au lieu du site Astro.
2. Vérifier que la branche par défaut est `main` : le déploiement part de là.

À chaque mise à jour :

1. Fusionner la branche de travail dans `main` (ou pousser directement sur `main`).
2. Le workflow « Déploiement GitHub Pages » (onglet **Actions**) construit le site et le publie. Il prend environ une minute.
3. Le site est à `https://marhom0707-ctrl.github.io/`. Si une ancienne version s'affiche, recharger la page : le service worker met la nouvelle version en place à la visite suivante.

Si le workflow échoue : ouvrir l'exécution dans l'onglet Actions ; l'erreur est presque toujours dans l'étape `npm run build` (même message qu'en local). Un avertissement `[glossaire] définition absente du cours` veut dire qu'un texte de cours a changé sous une définition du glossaire.

## 3. Reprendre ta progression de l'artifact

La progression de l'artifact reste dans le navigateur, sur l'ancienne adresse. Elle ne passe pas toute seule sur le nouveau site (autre adresse, donc autre stockage). La progression recommence donc à zéro sur le nouveau site. Une fois sur le nouveau site, le bouton d'export du tableau de bord crée un fichier de sauvegarde, que l'on peut importer sur un autre appareil ou après un changement de navigateur.

## 4. Installer sur le téléphone

- **iPhone (Safari)** : ouvrir le site, bouton Partager, « Sur l'écran d'accueil ».
- **Android (Chrome)** : menu, « Installer l'application » ou « Ajouter à l'écran d'accueil ».
- Ouvrir une fois le site avec du réseau, parcourir une page ; ensuite il s'ouvre sans réseau.
