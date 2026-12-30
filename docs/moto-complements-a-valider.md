# Compléments de mécanique moto à valider

Ajouts du 30 décembre 2026. Le texte d’origine des séances 1 et 2 n’a pas été modifié : tout est ajouté. Seule la ligne au-dessus du titre passe de « séances 1 et 2 » à « séances 1 à 12 ».

## Chapitres

- `mt-cadre` : Pour aller plus loin : le cadre, et ce qu’il change
- `mt-architectures` : Pour aller plus loin : deux, trois, quatre cylindres
- `mt-embrayage` : L’embrayage : un sandwich de disques dans l’huile
- `mt-boite` : La boîte : un pied, un barillet, des crabots
- `mt-huile` : Une seule huile pour trois métiers
- `mt-revision3` : Révision de la séance 4
- `mt-soupapes` : Ouvrir et fermer les soupapes, 75 fois par seconde
- `mt-alimentation` : Du carburateur à l’injection
- `mt-refroidissement` : Air, huile ou liquide : évacuer la chaleur
- `mt-revision4` : Révision de la séance 3
- `mt-chaine` : La chaîne : l’entretien qui dépend le plus de toi
- `mt-demultiplication` : Une dent de plus, une dent de moins
- `mt-revision5` : Révision de la séance 5
- `mt-freins` : Freiner : le poids passe devant
- `mt-abs` : ABS, freinage combiné et ABS en virage
- `mt-revision6` : Révision de la séance 6
- `mt-fourche` : La fourche et l’amortisseur
- `mt-reglages` : Régler une suspension sans se perdre
- `mt-revision7` : Révision de la séance 7
- `mt-geometrie` : La chasse : pourquoi la roue avant se range toute seule
- `mt-equilibre` : Pourquoi une moto tient debout
- `mt-virage` : Tourner : pencher, et contre-braquer
- `mt-revision8` : Révision de la séance 8
- `mt-pneus` : Lire un pneu de moto
- `mt-usure` : Pression et usure : ce qu’on contrôle soi-même
- `mt-revision9` : Révision de la séance 9
- `mt-charge` : Fabriquer le courant : stator, régulateur, batterie
- `mt-securites` : Les sécurités et les aides électroniques
- `mt-electrique` : La moto électrique : plus de boîte, plus d’embrayage
- `mt-revision10` : Révision de la séance 10
- `mt-entretien` : Le carnet d’entretien d’une 125
- `mt-hiver` : Endormir et réveiller une moto
- `mt-controle` : Le contrôle technique moto, et ce qu’on a le droit de modifier
- `mt-revision11` : Révision de la séance 11
- `mt-demarrage` : Elle ne démarre pas : l’enquête
- `mt-symptomes` : Bruits, vibrations et comportement
- `mt-debats` : Idées reçues sur la moto
- `mt-revision12` : Révision de la séance 12

Deux questions de révision ont aussi été ajoutées à la fin des séances 1 et 2.

## Deux phrases d’origine corrigées (avec l’accord de Marine, le 30 décembre 2026)

- `mo-transmission`, la chaîne : « Le choix courant, surtout sur les petites cylindrées » est devenu « Le choix courant, des petites cylindrées aux grosses sportives ».
- `mo-transmission`, la courroie : « silencieuse et sans entretien, mais encombrante » est devenu « silencieuse et ne se graisse pas, mais elle est encombrante, et il faut contrôler sa tension et son usure ». L’exercice `moto-erreur-differentiel`, qui cite cette phrase, a été mis à jour.

## Points débattus ou fragiles à relire en premier

- Huile de voiture ou de synthèse avec un embrayage humide (`mt-huile`), WD-40 et fréquence de graissage de la chaîne (`mt-chaine`), vitesse à partir de laquelle on contre-braque (`mt-virage`), utilité du desmodromique (`mt-soupapes`), faire tourner la moto en hiver (`mt-hiver`) : les sources se contredisent.
- Équilibre (`mt-equilibre`) : Le Repaire des motards attribue la stabilité à l’effet gyroscopique ; le cours suit l’étude publiée dans Science en 2011.
- Valeurs de la MT-125 : elles viennent du manuel de 2015. Le tableau d’entretien y était mal lisible, donc les échéances de la vidange courante, de la bougie et du jeu aux soupapes ne sont pas chiffrées.
- Lecture des bougies, usure des pneus, tableau des symptômes : connaissances d’atelier courantes, sans source unique.
- Transfert de charge (`mt-freins`) : la hauteur du centre de gravité (60 cm) est une estimation.
- Prix, dates du contrôle technique et modèles cités vieilliront.

## Quiz

### Séance 4 · Embrayage, boîte et huile (`moto-3`)

1. Dans un embrayage multidisque, qu’est-ce qui tourne avec la boîte ?
   - La cloche et les disques garnis
   - Le barillet
   - ✔ **La noix et les disques lisses**
   - La cloche seule
   - Explication : La cloche et les disques garnis tournent avec le moteur.
   - Source : `mt-embrayage`

2. Quand un embrayage anti-dribble laisse-t-il glisser les disques ?
   - ✔ **Quand la roue arrière entraîne le moteur, au rétrogradage**
   - À chaque accélération
   - Au point mort
   - Quand l’huile est froide
   - Explication : Ses rampes écartent le plateau de pression quand le couple vient de la roue.
   - Source : `mt-embrayage`

3. Quelle pièce verrouille un pignon de boîte sur son voisin ?
   - Le barillet
   - Les ressorts
   - La noix
   - ✔ **Les crabots**
   - Explication : Le barillet guide les fourchettes, les fourchettes poussent les pignons, et les crabots les verrouillent.
   - Source : `mt-boite`

4. Où est le point mort d’une boîte de moto ?
   - Avant la première
   - ✔ **Entre la première et la deuxième**
   - Après la sixième
   - Entre chaque rapport
   - Explication : On le trouve par un demi-coup de sélecteur.
   - Source : `mt-boite`

5. Que cherches-tu sur un bidon d’huile pour une moto à embrayage humide ?
   - JASO MB
   - Energy Conserving
   - ✔ **JASO MA**
   - SAE 0W
   - Explication : La norme JASO MA garantit assez de frottement pour l’embrayage.
   - Source : `mt-huile`

### Séance 3 · Soupapes, essence et chaleur (`moto-4`)

1. Dans une distribution desmodromique, qu’est-ce qui referme la soupape ?
   - Un ressort
   - ✔ **Une came**
   - La pression des gaz
   - Une tige de culbuteur seule
   - Explication : Une came l’ouvre, une autre la referme : elle ne peut plus s’affoler.
   - Source : `mt-soupapes`

2. Pourquoi un jeu aux soupapes trop petit est-il dangereux ?
   - Le moteur fait trop de bruit
   - La came s’use plus vite
   - L’huile ne passe plus
   - ✔ **La soupape ne ferme plus tout à fait et brûle**
   - Explication : Les gaz brûlants passent entre la soupape et son siège, sans bruit pour prévenir.
   - Source : `mt-soupapes`

3. Que mesure la sonde lambda ?
   - ✔ **L’oxygène dans l’échappement**
   - La température de l’huile
   - La pression de l’essence
   - Le régime du moteur
   - Explication : Le calculateur s’en sert pour corriger la quantité d’essence.
   - Source : `mt-alimentation`

4. Une moto à carburateur démarre au starter puis cale au ralenti après l’hiver. Que suspectes-tu ?
   - La chaîne détendue
   - Le stator
   - ✔ **Le gicleur de ralenti bouché**
   - Le joint spi
   - Explication : L’essence vieillie laisse un dépôt qui bouche ce trou minuscule.
   - Source : `mt-alimentation`

5. Quel est le point faible du refroidissement par air ?
   - ✔ **Il dépend de la vitesse de la moto**
   - Il fuit souvent
   - Il demande une pompe
   - Il gèle en hiver
   - Explication : Dans un bouchon, plus rien ne souffle sur les ailettes.
   - Source : `mt-refroidissement`

### Séance 5 · La chaîne (`moto-5`)

1. Pourquoi une chaîne ne doit-elle pas être tendue à fond ?
   - Elle ferait trop de bruit
   - Elle graisserait mal les dents
   - Le compteur serait faux
   - ✔ **La suspension la tend encore en s’enfonçant**
   - Explication : Sans mou, elle tire sur la sortie de boîte et les roulements.
   - Source : `mt-chaine`

2. Quelle flèche demande le manuel de la MT-125 de 2015 ?
   - 5 à 10 mm
   - ✔ **35 à 45 mm**
   - 25 à 35 cm
   - 60 à 80 mm
   - Explication : Les autres sources donnent des valeurs proches mais différentes : le manuel a toujours raison.
   - Source : `mt-chaine`

3. Où applique-t-on la graisse ?
   - Sur l’extérieur seulement
   - Sur le disque de frein
   - ✔ **Sur la face intérieure de la chaîne**
   - Sur les plaquettes
   - Explication : La force centrifuge la pousse ensuite vers l’extérieur.
   - Source : `mt-chaine`

4. On passe de 14 à 13 dents au pignon. Que se passe-t-il ?
   - Plus de vitesse et plus de force
   - ✔ **Plus de force à la roue, moins de vitesse au même régime**
   - Moins de force, plus de vitesse
   - Rien, seule la couronne compte
   - Explication : Un pignon plus petit fait tourner la roue moins vite, mais avec plus de force.
   - Source : `mt-demultiplication`

5. Que change-t-on quand la chaîne est usée ?
   - La chaîne seule
   - La couronne seule
   - Le bras oscillant
   - ✔ **La chaîne, le pignon et la couronne**
   - Explication : Des dents usées abîment vite une chaîne neuve.
   - Source : `mt-chaine`

### Séance 6 · Les freins (`moto-6`)

1. Qu’est-ce que le transfert de charge au freinage ?
   - ✔ **Le poids passe vers la roue avant**
   - L’essence se déplace dans le réservoir
   - Le poids passe vers la roue arrière
   - Le liquide passe d’un frein à l’autre
   - Explication : Le pneu avant, plus chargé, adhère plus et peut freiner plus fort.
   - Source : `mt-freins`

2. Comment prend-on le frein avant ?
   - D’un coup sec, au maximum
   - Seulement à l’arrêt
   - ✔ **Doucement d’abord, puis de plus en plus fort**
   - Jamais, il fait tomber
   - Explication : Il faut laisser le poids passer devant avant de freiner fort.
   - Source : `mt-freins`

3. Que fait un freinage combiné ?
   - ✔ **Une seule commande freine les deux roues**
   - Il empêche les roues de se bloquer
   - Il coupe le moteur
   - Il lit l’inclinaison
   - Explication : Il n’empêche pas le blocage : c’est le rôle de l’ABS.
   - Source : `mt-abs`

4. Quelle est la règle européenne pour une 125 neuve ?
   - ABS obligatoire
   - Aucune aide n’est demandée
   - ABS en virage obligatoire
   - ✔ **ABS ou freinage combiné, au choix du constructeur**
   - Explication : L’ABS devient obligatoire au-dessus de la catégorie A1.
   - Source : `mt-abs`

5. Quel capteur permet l’ABS en virage ?
   - La sonde lambda
   - ✔ **La centrale inertielle**
   - Le contacteur de béquille
   - Le capteur de papillon
   - Explication : Elle mesure l’inclinaison de la moto.
   - Source : `mt-abs`

### Séance 7 · Les suspensions (`moto-7`)

1. Quel est le rôle de l’hydraulique dans une suspension ?
   - Porter le poids de la moto
   - Refroidir la roue
   - ✔ **Freiner le mouvement**
   - Tendre la chaîne
   - Explication : Le ressort porte, l’huile freine. Sans elle, la moto rebondirait.
   - Source : `mt-fourche`

2. Que fait la précharge ?
   - Elle durcit le ressort
   - ✔ **Elle rehausse la moto**
   - Elle freine la remontée
   - Elle épaissit l’huile
   - Explication : La raideur du ressort ne change pas.
   - Source : `mt-reglages`

3. Pourquoi un joint spi qui fuit est-il urgent ?
   - La fourche rouille
   - Le guidon se bloque
   - Le compteur s’arrête
   - ✔ **L’huile peut aller sur le frein**
   - Explication : De l’huile sur les plaquettes supprime le freinage de cette roue.
   - Source : `mt-fourche`

4. La moto rebondit après une bosse. Que règle-t-on ?
   - ✔ **La détente**
   - La précharge seulement
   - La chasse
   - La pression d’huile
   - Explication : La remontée n’est pas assez freinée.
   - Source : `mt-reglages`

5. A = 600 mm, B = 588 mm, C = 570 mm. Quel est l’affaissement avec le pilote ?
   - 12 mm
   - 18 mm
   - ✔ **30 mm**
   - 42 mm
   - Explication : A − C = 600 − 570 = 30 mm.
   - Source : `mt-reglages`

### Séance 8 · Équilibre et virage (`moto-8`)

1. Où l’axe de direction prolongé touche-t-il le sol ?
   - ✔ **Devant le point de contact du pneu avant**
   - Derrière le point de contact
   - Exactement au point de contact
   - Au milieu de l’empattement
   - Explication : L’écart est la chasse : le pneu est traîné derrière son axe.
   - Source : `mt-geometrie`

2. Que se passe-t-il quand la fourche s’enfonce au freinage ?
   - La chasse augmente
   - L’empattement double
   - Rien ne change
   - ✔ **La chasse diminue**
   - Explication : L’axe se redresse. La moto tourne plus facilement, mais elle est moins stable.
   - Source : `mt-geometrie`

3. De quoi dépend l’angle d’inclinaison en virage ?
   - Du poids de la moto
   - ✔ **De la vitesse et du rayon**
   - De la puissance du moteur
   - De la hauteur du guidon
   - Explication : tan(angle) = vitesse² ÷ (9,81 × rayon).
   - Source : `mt-virage`

4. Pour pencher à droite, que fait-on ?
   - On pousse sur la poignée gauche
   - On tire la poignée droite vers soi
   - ✔ **On pousse un instant sur la poignée droite**
   - On serre le frein avant
   - Explication : La roue pointe brièvement à gauche, et la moto bascule à droite.
   - Source : `mt-virage`

5. Pendant un guidonnage, que faut-il éviter ?
   - Serrer les genoux
   - ✔ **Couper les gaz d’un coup**
   - Avancer le poids
   - Garder les mains souples
   - Explication : Couper les gaz charge l’avant et aggrave l’oscillation.
   - Source : `mt-equilibre`

### Séance 9 · Les pneus (`moto-9`)

1. Dans 130/70-17, quelle est la hauteur du flanc ?
   - 70 mm
   - 130 mm
   - 17 mm
   - ✔ **91 mm**
   - Explication : 70 % de 130 mm font 91 mm.
   - Source : `mt-pneus`

2. Pourquoi rode-t-on un pneu neuf ?
   - ✔ **Sa surface neuve glisse**
   - Il est trop gonflé
   - Il est trop lourd
   - Il n’est pas encore équilibré
   - Explication : On compte 100 à 200 km sans freiner fort, en penchant peu à peu.
   - Source : `mt-pneus`

3. Quand mesure-t-on la pression ?
   - Juste après l’autoroute
   - Seulement en été
   - ✔ **Pneus froids**
   - Roues en l’air uniquement
   - Explication : En roulant, la pression monte d’environ 0,3 bar.
   - Source : `mt-usure`

4. Quelle profondeur minimale de sculpture donne le TNPF pour une moto en France ?
   - ✔ **1 mm**
   - 0,1 mm
   - 3 mm
   - 5 mm
   - Explication : Le manuel de la MT-125 est plus sévère : 1,6 mm.
   - Source : `mt-usure`

5. Que donne un pneu arrière plat au centre ?
   - Une meilleure adhérence en virage
   - Une direction plus légère
   - Moins de bruit
   - ✔ **Une moto qui hésite, puis tombe dans le virage**
   - Explication : Le profil n’est plus rond : le passage sur le bord est brutal.
   - Source : `mt-usure`

### Séance 10 · Électricité et électronique (`moto-10`)

1. Dans quel ordre le courant circule-t-il ?
   - Batterie, stator, régulateur
   - ✔ **Stator, régulateur, batterie**
   - Régulateur, stator, batterie
   - Stator, batterie, régulateur
   - Explication : Le régulateur-redresseur se place entre le stator et la batterie.
   - Source : `mt-charge`

2. Quelle tension de charge est normale, moteur tournant ?
   - 12,2 V
   - 16,5 V
   - ✔ **14,2 V**
   - 20 V
   - Explication : On attend environ 13,5 à 14,7 V.
   - Source : `mt-charge`

3. Quel fil débranche-t-on d’abord sur une batterie ?
   - Le +
   - ✔ **Le −**
   - Les deux ensemble
   - Peu importe
   - Explication : Le cadre est relié au −.
   - Source : `mt-charge`

4. Vitesse engagée, béquille repliée, embrayage relâché. La MT-125 de 2015 démarre-t-elle ?
   - Oui, toujours
   - Oui, si le moteur est chaud
   - Non, il faut déplier la béquille
   - ✔ **Non, il faut tirer l’embrayage**
   - Explication : Sinon, le démarreur ferait bondir la moto.
   - Source : `mt-securites`

5. Pourquoi une moto électrique a-t-elle en général un seul rapport ?
   - ✔ **Le moteur pousse dès l’arrêt et monte très haut en régime**
   - La batterie est trop lourde
   - La loi l’impose
   - Le moteur ne peut pas ralentir
   - Explication : Il n’a pas besoin de ralenti, donc ni d’embrayage ni de boîte.
   - Source : `mt-electrique`

### Séance 11 · Entretien et contrôle technique (`moto-11`)

1. Quand fait-on la première vidange de la MT-125 de 2015 ?
   - À 10 000 km
   - À 100 km
   - ✔ **À 1 000 km**
   - À 20 000 km
   - Explication : Les pièces neuves laissent de la limaille dans l’huile.
   - Source : `mt-entretien`

2. Tous les combien change-t-on son liquide de frein ?
   - ✔ **2 ans**
   - 10 ans
   - 1 mois
   - Jamais
   - Explication : Il absorbe l’eau de l’air, même si la moto roule peu.
   - Source : `mt-entretien`

3. Pourquoi remplir le réservoir avant l’hiver ?
   - L’essence augmente en hiver
   - Pour alourdir la moto
   - Pour protéger la batterie
   - ✔ **Un réservoir vide rouille par la condensation**
   - Explication : L’air humide laisse de l’eau sur les parois nues.
   - Source : `mt-hiver`

4. Après le premier contrôle technique, tous les combien repasse-t-on une moto ?
   - 1 an
   - ✔ **3 ans**
   - 2 ans
   - 5 ans
   - Explication : Le premier a lieu dans les 6 mois avant les 5 ans de la moto.
   - Source : `mt-controle`

5. Une modification augmente la puissance de la moto. Que risque-t-on avec l’assurance ?
   - Rien si la moto roule bien
   - Une baisse de prix
   - ✔ **Un refus de garantie après un accident**
   - Un contrôle technique gratuit
   - Explication : Une modification qui augmente le risque doit être déclarée.
   - Source : `mt-controle`

### Séance 12 · Diagnostiquer (`moto-12`)

1. Le démarreur tourne vite mais le moteur ne part pas. Qu’est-ce qui est hors de cause ?
   - La bougie
   - ✔ **La batterie**
   - L’essence
   - La pompe à essence
   - Explication : Si elle entraîne bien le démarreur, elle a assez d’énergie.
   - Source : `mt-demarrage`

2. Que veut dire une bougie noire et grasse ?
   - Le mélange est trop pauvre
   - Tout va bien
   - La bougie est trop neuve
   - ✔ **De l’huile passe dans le cylindre**
   - Explication : Noire et sèche, elle parlerait plutôt d’un excès d’essence.
   - Source : `mt-demarrage`

3. Un clac dans la direction au freinage fait penser à quoi ?
   - ✔ **Des roulements de direction desserrés**
   - Une chaîne sale
   - Un filtre à air bouché
   - Un stator grillé
   - Explication : On confirme en poussant la moto, frein avant serré.
   - Source : `mt-symptomes`

4. Les ampoules grillent souvent et les phares éclairent trop fort. Quelle pièce suspectes-tu ?
   - Le démarreur
   - L’embrayage
   - ✔ **Le régulateur**
   - Le barillet
   - Explication : Il laisse monter la tension.
   - Source : `mt-symptomes`

5. Que vaut l’idée « l’huile noire est à changer » ?
   - ✔ **La couleur ne suffit pas à le dire**
   - Elle est toujours vraie
   - L’huile neuve est noire
   - Une huile noire est une huile de frein
   - Explication : Une huile qui noircit fait son travail de nettoyage.
   - Source : `mt-debats`

## Exercices

### L’embrayage multidisque (`moto-muet-embrayage`, muet)

- cloche
- disques garnis
- disques lisses
- plateau de pression
- ressorts
- noix

### Du pied au pignon (`moto-ordre-boite`, ordre)

1. Le pied actionne le sélecteur
2. Le barillet tourne d’un cran
3. La fourchette se déplace de côté
4. Les crabots entrent dans le pignon voisin
5. La paire de pignons entraîne la roue

### Le régime monte, mais la moto n’accélère pas. (`moto-panne-patinage`, panne)

- Indice : Le défaut est plus net sur un rapport élevé, gaz ouverts.
- Indice : La chaîne est bien réglée.
- Indice : Le levier d’embrayage n’a plus aucune garde.
- Réponse : **Câble d’embrayage trop tendu : il patine**
- Autres choix : Chaîne usée ; Faux point mort ; Batterie faible

### Le jeu aux soupapes (`moto-erreur-soupapes`, erreur)

- L’usure de la came l’agrandit.
- L’enfoncement de la soupape dans son siège le réduit.
- Faux : **Une soupape qui claque est plus dangereuse qu’une soupape silencieuse et trop serrée.**

### Après quatre mois au garage, une vieille moto cale dès qu’on ferme le starter. (`moto-panne-ralenti`, panne)

- Indice : Elle roule à peu près normalement gaz ouverts.
- Indice : La batterie et la bougie sont neuves.
- Indice : Elle a un carburateur, et l’essence date de l’automne.
- Réponse : **Gicleur de ralenti bouché**
- Autres choix : Régulateur grillé ; Soupape brûlée ; Radiateur percé

### La transmission par chaîne (`moto-muet-chaine`, muet)

- couronne
- pignon
- chaîne
- bras oscillant
- flèche

### Régler la tension de la chaîne (`moto-ordre-tension`, ordre)

1. Couper le moteur et mettre au point mort
2. Chercher l’endroit où la chaîne est la plus tendue
3. Mesurer la flèche
4. Desserrer l’axe de roue
5. Tourner les deux tendeurs d’autant
6. Resserrer l’axe au couple et remesurer

### De la boîte à la roue (`moto-guide-chaine`, guide)

- Pignon de 15 dents, couronne de 45 dents. La sortie de boîte tourne à 3 000 tr/min. À quelle vitesse tourne la roue ? 45 ÷ 15 = 3 ; 3000 ÷ 3 = 1000 tr/min
- Pignon de 16 dents, couronne de 40 dents. La sortie de boîte tourne à 3 000 tr/min. À quelle vitesse tourne la roue ? 40 ÷ 16 = 2,5 ; 3000 ÷ 2,5 = 1200 tr/min
- Pignon de 12 dents, couronne de 48 dents. La sortie de boîte tourne à 3 000 tr/min. À quelle vitesse tourne la roue ? 48 ÷ 12 = 4 ; 3000 ÷ 4 = 750 tr/min

### Freiner fort sans bloquer (`moto-ordre-freinage`, ordre)

1. Un peu de frein arrière pour stabiliser
2. Prendre doucement le frein avant
3. Le poids passe devant et le pneu s’écrase
4. Freiner de plus en plus fort à l’avant
5. Relâcher l’arrière, qui s’allège

### L’ABS (`moto-erreur-abs`, erreur)

- En virage, une partie sert déjà à tourner.
- Faux : **L’ABS classique mesure l’inclinaison de la moto.**
- une seule commande agit sur les deux roues.

### Dans un bras de fourche (`moto-muet-fourche`, muet)

- té
- ressort
- joint spi
- huile
- axe de roue

### La moto freine moins bien de l’avant depuis quelques jours. (`moto-panne-fourche`, panne)

- Indice : Les plaquettes sont presque neuves.
- Indice : Il y a un anneau gras sur un tube de fourche.
- Indice : Le disque est brillant et gras.
- Réponse : **Joint spi qui fuit sur le frein**
- Autres choix : Liquide de frein trop vieux ; Pneu surgonflé ; Disque voilé

### Les réglages (`moto-erreur-reglages`, erreur)

- La précharge ne durcit pas le ressort.
- Un pneu mou imite une mauvaise suspension.
- Faux : **On change les trois réglages ensemble pour gagner du temps.**

### Pencher (`moto-erreur-virage`, erreur)

- La vitesse compte au carré : aller 10 % plus vite demande environ 20 % de force en plus.
- Faux : **Une moto deux fois plus lourde doit pencher deux fois plus.**
- Pour pencher à gauche, on pousse un court instant sur la poignée gauche.

### Entrer dans un virage à gauche (`moto-ordre-contrebraquage`, ordre)

1. On pousse un instant sur la poignée gauche
2. La roue avant pointe vers la droite
3. Les pneus partent à droite
4. La moto bascule à gauche
5. La roue se tourne d’elle-même dans le virage

### Calculer la force en virage (`moto-guide-virage`, guide)

- Un virage de 20 m de rayon, pris à 10 m/s (soit 36 km/h). Quelle force latérale, en g ? (g ≈ 10 m/s²) 10² = 100 ; 100 ÷ 20 = 5 m/s² ; 5 ÷ 10 = 0,5 g
- Un virage de 50 m de rayon, pris à 15 m/s (soit 54 km/h). Quelle force latérale, en g ? (g ≈ 10 m/s²) 15² = 225 ; 225 ÷ 50 = 4,5 m/s² ; 4,5 ÷ 10 = 0,45 g
- Un virage de 50 m de rayon, pris à 20 m/s (soit 72 km/h). Quelle force latérale, en g ? (g ≈ 10 m/s²) 20² = 400 ; 400 ÷ 50 = 8 m/s² ; 8 ÷ 10 = 0,8 g

### La moto hésite à pencher, puis tombe d’un coup dans le virage. (`moto-panne-pneu`, panne)

- Indice : La pression est bonne.
- Indice : Elle fait surtout de l’autoroute.
- Indice : Vu de derrière, le pneu arrière n’est plus rond.
- Réponse : **Pneu arrière plat au centre**
- Autres choix : Pneu neuf pas encore rodé ; Chaîne trop tendue ; Fourche inversée

### Le circuit de charge (`moto-muet-charge`, muet)

- stator
- rotor aimanté
- régulateur
- batterie

### La batterie, neuve, est vide après chaque balade. (`moto-panne-charge`, panne)

- Indice : Moteur tournant, on mesure 12,3 V à ses bornes.
- Indice : Le stator donne 60 V alternatifs vers 5 000 tr/min.
- Indice : Les connecteurs sont propres et bien enfoncés.
- Réponse : **Régulateur-redresseur en panne**
- Autres choix : Stator coupé ; Démarreur usé ; Bougie encrassée

### Faire une vidange (`moto-ordre-vidange`, ordre)

1. Faire tiédir le moteur, puis le couper
2. Dévisser le bouchon et laisser couler
3. Remettre le bouchon au bon couple
4. Verser la quantité d’huile du manuel
5. Faire tourner, couper, attendre
6. Contrôler le niveau, moto droite

### L’hivernage (`moto-erreur-hiver`, erreur)

- Un réservoir vide rouille par la condensation.
- Faux : **Cinq minutes de ralenti par semaine rechargent bien la batterie.**
- Couvre d’une housse qui laisse passer l’air.

### La moto s’éteint dès qu’on passe la première. (`moto-panne-bequille`, panne)

- Indice : Elle tourne très bien au point mort.
- Indice : L’embrayage est tiré à fond.
- Indice : La béquille est repliée, mais son pivot est plein de boue.
- Réponse : **Contacteur de béquille encrassé**
- Autres choix : Batterie vide ; Gicleur bouché ; Chaîne détendue

### On sent un clac dans le guidon à chaque freinage. (`moto-panne-direction`, panne)

- Indice : Les plaquettes et le disque sont en bon état.
- Indice : Moto arrêtée, frein avant serré, on sent un petit choc en la poussant.
- Indice : Le choc se sent à la jonction du cadre et de la fourche.
- Réponse : **Roulements de direction desserrés**
- Autres choix : Disque voilé ; Joint spi qui fuit ; Pneu sous-gonflé

## Comparaison ajoutée

- La chasse, en voiture et à moto (`au-geometrie`, `mt-geometrie`)

## Glossaire

- **Masse non suspendue** : La masse non suspendue est tout ce qui monte et descend avec la roue : la roue, le pneu, le disque, l’étrier.
- **Calage (vilebrequin)** : l’angle entre les deux manetons du vilebrequin, donc entre les deux pistons
- **Lumières (deux-temps)** : des ouvertures dans le cylindre, les lumières, sont découvertes puis cachées par le piston lui-même
- **Cloche d’embrayage** : Les disques garnis sont accrochés à la cloche, qui tourne avec le moteur.
- **Noix d’embrayage** : Les disques lisses sont accrochés à la noix, qui tourne avec la boîte.
- **Garde (levier)** : La garde est le petit jeu au bout du levier avant qu’il ne tire vraiment.
- **Embrayage anti-dribble** : Quand la roue entraîne le moteur, ces rampes écartent le plateau et laissent les disques glisser un peu.
- **Barillet (boîte)** : Ton pied fait tourner le barillet, un cylindre creusé de rainures.
- **Crabots** : Chaque fourchette pousse un pignon qui porte des crabots, de grosses dents sur son flanc.
- **Shifter** : Un shifter est un capteur sur le sélecteur.
- **Variateur** : une courroie entre deux poulies coniques, sans rapports du tout
- **JASO MA** : embrayage dans l’huile, donc presque toutes les motos
- **Affolement des soupapes** : la soupape flotte et peut toucher le piston
- **Desmodromique** : Le système desmodromique supprime le problème, puisqu’une came referme la soupape au lieu d’un ressort.
- **Carburateur** : L’air accélère dans un passage étroit, sa pression baisse, et l’essence est aspirée à travers un trou calibré, le gicleur.
- **Flèche (chaîne)** : La flèche est la distance que parcourt le brin du bas quand on le pousse vers le bas puis vers le haut, au milieu.
- **Joint torique** : La plupart des chaînes ont de petits joints toriques qui gardent de la graisse à l’intérieur de chaque axe.
- **Kit chaîne** : On change le kit chaîne complet : pignon, couronne et chaîne.
- **Transfert de charge** : Ce décalage fait basculer du poids vers la roue avant : c’est le transfert de charge.
- **Étrier radial** : il est vissé dans le sens de la marche, et non de côté
- **Freinage combiné (CBS)** : une seule commande agit sur les deux roues
- **Centrale inertielle** : L’ABS en virage ajoute une centrale inertielle, un petit capteur qui mesure l’inclinaison.
- **Fourche inversée** : Sur une fourche inversée, la partie épaisse est en haut, serrée dans les tés.
- **Joint spi** : Le joint spi retient l’huile autour du tube.
- **Bras oscillant** : Le bras oscillant pivote derrière le moteur et porte la roue.
- **Précharge** : Elle le comprime un peu à l’avance, donc la moto se tient plus haut.
- **Chasse (moto)** : L’écart entre ces deux points s’appelle la chasse.
- **Empattement** : L’empattement est la distance entre les deux axes de roue.
- **Guidonnage** : Le guidonnage est une oscillation rapide du guidon, de droite à gauche
- **Contre-braquage** : Pour pencher à gauche, on pousse un court instant sur la poignée gauche.
- **Stator** : Le stator est fait de bobines de cuivre et ne bouge pas.
- **Régulateur-redresseur** : Le régulateur-redresseur le transforme en courant continu et limite la tension.
- **Antipatinage** : la roue arrière tourne plus vite que l’avant
