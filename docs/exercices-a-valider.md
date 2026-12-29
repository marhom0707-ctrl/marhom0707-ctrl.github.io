# Exercices à valider

Premier lot des nouveaux formats. Les phrases entre guillemets sont copiées des cours. Le reste (cas de panne, indices, phrases fausses, énoncés, lignes « Pareil » et « Différent ») est écrit pour l’exercice : c’est ce qu’il faut relire.

## Mécanique auto

### Schéma muet (7)

**Un cylindre en coupe** (`muet-moteur`, section `revision`)

- 1. bougie
- 2. piston
- 3. cylindre
- 4. bielle
- 5. vilebrequin
- 6. admission
- 7. échappement

**Le circuit d’huile** (`muet-huile`, section `revision3`)

- 1. carter d’huile
- 2. crépine
- 3. pompe
- 4. filtre
- 5. galeries
- 6. arbre à cames
- 7. jauge

**Le circuit de refroidissement** (`muet-eau`, section `revision4`)

- 1. pompe à eau
- 2. moteur
- 3. thermostat
- 4. raccourci
- 5. radiateur
- 6. vase d’expansion

**L’embrayage en coupe** (`muet-embrayage`, section `revision5`)

- 1. volant moteur
- 2. disque d’embrayage
- 3. plateau de pression
- 4. diaphragme (ressort)
- 5. butée
- 6. arbre d’entrée de boîte

**La direction à crémaillère** (`muet-direction`, section `revision8`)

- 1. volant
- 2. colonne
- 3. pignon
- 4. crémaillère
- 5. biellette
- 6. bras de fusée

**La jambe de suspension** (`muet-suspension`, section `revision8`)

- 1. coupelle supérieure
- 2. tige de l’amortisseur
- 3. ressort hélicoïdal
- 4. corps de l’amortisseur
- 5. fusée et roue
- 6. barre antiroulis

**La ligne d’échappement** (`muet-echappement`, section `revision9`)

- 1. sonde lambda amont
- 2. catalyseur
- 3. sonde lambda aval
- 4. silencieux intermédiaire
- 5. silencieux arrière

### Remise en ordre (9)

**Les quatre temps** (`ordre-temps`, section `revision`)

Remets les quatre temps dans l’ordre du cycle.

1. Admission
2. Compression
3. Combustion-détente
4. Échappement

**Le trajet de l’huile** (`ordre-huile`, section `revision3`)

Pars du carter et suis l’huile jusqu’à son retour.

1. Carter
2. Crépine
3. Pompe à huile
4. Filtre à huile
5. Galeries
6. Paliers, bielles et cames
7. Retour au carter par gravité

**Lire le niveau d’huile** (`ordre-jauge`, section `revision3`)

Remets les gestes dans l’ordre.

1. Garer la voiture sur un sol plat et arrêter le moteur
2. Attendre quelques minutes
3. Sortir la jauge
4. Essuyer la jauge
5. Renfoncer la jauge à fond, puis la ressortir
6. Lire le niveau entre min et max

**Le trajet du liquide, moteur chaud** (`ordre-eau`, section `revision4`)

Pars de la pompe à eau. Le thermostat est ouvert.

1. Pompe à eau
2. Canaux du bloc et de la culasse
3. Thermostat
4. Radiateur
5. Retour à la pompe

**Du moteur aux roues** (`ordre-transmission`, section `revision5`)

Suis la puissance, du moteur jusqu’à la route.

1. Moteur
2. Embrayage
3. Boîte de vitesses
4. Différentiel
5. Roues

**Du pied au disque** (`ordre-frein`, section `revision6`)

Suis la force, de la pédale jusqu’au disque.

1. Pédale
2. Servofrein
3. Maître-cylindre
4. Liquide sous pression
5. Piston de l’étrier
6. Plaquettes contre le disque

**Le trajet de l’essence** (`ordre-essence`, section `revision7`)

Injection indirecte : suis l’essence, du réservoir au cylindre.

1. Pompe dans le réservoir
2. Filtre
3. Rampe d’injection
4. Injecteur
5. Conduit d’admission
6. Cylindre

**Du volant à la roue** (`ordre-direction`, section `revision8`)

Suis le mouvement, du volant jusqu’à la roue.

1. Volant
2. Colonne
3. Pignon
4. Crémaillère
5. Biellette
6. Bras de fusée
7. Roue

**Le trajet des gaz brûlés** (`ordre-echappement`, section `revision9`)

Suis les gaz, du moteur jusqu’à l’air libre.

1. Collecteur
2. Sonde lambda amont
3. Catalyseur
4. Sonde lambda aval
5. Silencieux intermédiaire
6. Silencieux arrière

### Panne à diagnostiquer (14)

**Le voyant d’huile rouge s’allume en roulant. Tu t’arrêtes et tu coupes le moteur.** (`panne-voyant-huile`, section `revision3`)

- Indice 1 : Tu attends quelques minutes, sur un sol plat, avant de sortir la jauge.
- Indice 2 : La jauge est entre min et max : il ne manque pas d’huile.
- Indice 3 : Aucune tache d’huile sous la voiture.
- Réponse : **Pression insuffisante : pompe, filtre ou paliers**
- Autres choix : Manque d’huile dans le carter ; Trop d’huile dans le carter ; Rien de grave : le niveau est bon, tu peux repartir
- Cours : « la pression est insuffisante : manque d’huile, mais aussi pompe en panne, filtre bouché ou usure des paliers »

**De la fumée bleue sort de l’échappement depuis la dernière vidange.** (`panne-fumee`, section `revision3`)

- Indice 1 : Le voyant d’huile rouge est éteint.
- Indice 2 : Un joint du moteur commence à suinter.
- Indice 3 : Sur la jauge, l’huile dépasse nettement le repère max.
- Réponse : **Niveau d’huile trop haut**
- Autres choix : Niveau d’huile trop bas ; Pompe à huile en panne ; Filtre à huile bouché
- Cours : « Il y a aussi un risque de surpression : joints qui fuient, huile envoyée dans les cylindres et fumée bleue à l’échappement. »

**L’aiguille de température monte très haut.** (`panne-aiguille`, section `revision4`)

- Indice 1 : Le niveau du vase d’expansion est correct.
- Indice 2 : Le problème arrive aussi sur route dégagée, à bonne vitesse.
- Indice 3 : Le radiateur est froid au toucher.
- Réponse : **Thermostat bloqué fermé**
- Autres choix : Thermostat bloqué ouvert ; Motoventilateur qui ne démarre pas ; Fuite de liquide
- Cours : « thermostat bloqué fermé : le liquide ne va pas au radiateur »

**L’aiguille de température monte trop haut.** (`panne-bouchon`, section `revision4`)

- Indice 1 : Le niveau du vase d’expansion est correct.
- Indice 2 : Dès que la voiture roule, l’aiguille redescend.
- Indice 3 : Le problème n’arrive que dans les bouchons.
- Réponse : **Motoventilateur qui ne démarre pas**
- Autres choix : Thermostat bloqué fermé ; Thermostat bloqué ouvert ; Fuite de liquide
- Cours : « motoventilateur qui ne démarre pas »

**En hiver, le chauffage de la voiture reste tiède.** (`panne-tiede`, section `revision4`)

- Indice 1 : Le niveau du vase d’expansion est correct.
- Indice 2 : L’aiguille de température ne monte jamais trop haut.
- Indice 3 : Le moteur met très longtemps à chauffer.
- Réponse : **Thermostat bloqué ouvert**
- Autres choix : Thermostat bloqué fermé ; Motoventilateur qui ne démarre pas ; Fuite de liquide
- Cours : « thermostat bloqué ouvert »

**Ça craque quand tu changes de vitesse.** (`panne-seconde`, section `revision5`)

- Indice 1 : Au démarrage, l’embrayage est doux et normal.
- Indice 2 : Les passages en troisième, quatrième et cinquième se font sans bruit.
- Indice 3 : Le craquement revient à chaque passage en seconde.
- Réponse : **Synchro de la seconde usé**
- Autres choix : Embrayage qui ne débraye plus complètement ; Différentiel usé ; Disque d’embrayage qui patine au démarrage
- Cours : « Si c’est sur un rapport précis (souvent la seconde ou la troisième, les plus utilisées), c’est le synchro de ce rapport. »

**Ça gratte quand tu changes de vitesse.** (`panne-tous-rapports`, section `revision5`)

- Indice 1 : En virage, rien d’anormal.
- Indice 2 : Ça gratte en seconde.
- Indice 3 : Ça gratte aussi en troisième, en quatrième et en cinquième.
- Réponse : **Embrayage qui ne débraye plus complètement**
- Autres choix : Synchro de la seconde usé ; Différentiel usé ; Disque d’embrayage qui patine au démarrage
- Cours : « Si ça gratte à tous les rapports, pense plutôt à un embrayage qui ne débraye plus complètement. »

**Dans une longue descente de montagne, la voiture freine soudain beaucoup moins bien.** (`panne-pedale-molle`, section `revision6`)

- Indice 1 : Le conducteur a freiné sans arrêt, sans rétrograder.
- Indice 2 : Le liquide de frein n’a pas été changé depuis des années, et rien ne fuit.
- Indice 3 : La pédale est devenue molle et s’enfonce.
- Réponse : **Bulles de vapeur dans le liquide de frein**
- Autres choix : Fading : plaquettes trop chaudes ; Fuite de liquide de frein ; ABS en action
- Cours : « C’est plus dangereux qu’une simple perte d’efficacité des plaquettes, parce que c’est brutal : la pédale devient molle et s’enfonce, et on perd d’un coup une grande partie du freinage. »

**Pendant un freinage d’urgence, la pédale de frein se met à vibrer.** (`panne-pedale-vibre`, section `revision6`)

- Indice 1 : La route est mouillée.
- Indice 2 : La voiture ralentit et tu peux encore la diriger.
- Indice 3 : La vibration s’arrête dès que tu relâches la pédale, et aucun voyant n’est allumé.
- Réponse : **ABS en action**
- Autres choix : Bulles de vapeur dans le liquide de frein ; Fading : plaquettes trop chaudes ; Fuite de liquide de frein
- Cours : « La pédale vibre sous le pied : ce sont ces allers-retours de pression. »

**Après un dos-d’âne, la voiture met du temps à se calmer.** (`panne-rebonds`, section `revision8`)

- Indice 1 : Le volant tourne avec un effort normal.
- Indice 2 : Quand tu appuies sur un coin de la carrosserie, il rebondit plusieurs fois.
- Indice 3 : De l’huile a coulé sur un amortisseur.
- Réponse : **Amortisseurs fatigués**
- Autres choix : Parallélisme mal réglé ; Assistance de direction en panne ; Barre antiroulis trop rigide
- Cours : « Plusieurs rebonds suggèrent un amortisseur fatigué. »

**Les pneus avant s’usent plus vite que prévu.** (`panne-pneus`, section `revision8`)

- Indice 1 : Le volant tourne avec un effort normal.
- Indice 2 : La caisse se stabilise en un rebond quand tu appuies dessus.
- Indice 3 : L’usure est anormale sur un seul bord des pneus.
- Réponse : **Parallélisme mal réglé**
- Autres choix : Amortisseurs fatigués ; Assistance de direction en panne ; Barre antiroulis trop rigide
- Cours : « si les deux roues ne sont pas parfaitement réglées l’une par rapport à l’autre, elles se « battent » et les pneus s’usent de façon anormale sur un bord. »

**Le matin, la voiture ne démarre pas.** (`panne-clac`, section `revision9`)

- Indice 1 : Les voyants du tableau de bord s’allument.
- Indice 2 : Tu entends un « clac » quand tu tournes la clé.
- Indice 3 : Le moteur tourne très lentement, puis s’arrête.
- Réponse : **Batterie déchargée ou bornes oxydées**
- Autres choix : Alternateur qui surcharge la batterie ; Catalyseur bouché ; Fusible principal coupé
- Cours : « batterie déchargée ou bornes oxydées : le courant ne passe pas »

**Le voyant de batterie s’allume en roulant.** (`panne-voyant-batterie`, section `revision9`)

- Indice 1 : La voiture a démarré normalement ce matin.
- Indice 2 : La batterie est récente.
- Indice 3 : Moteur tournant, le voltmètre indique 12,1 V aux bornes de la batterie.
- Réponse : **L’alternateur ne charge plus**
- Autres choix : Batterie déchargée ou bornes oxydées ; Consommation parasite, moteur arrêté ; Fusible principal coupé
- Cours : « l’alternateur ne charge plus : courroie cassée ou détendue, régulateur, alternateur »

**La batterie est vide le matin, alors qu’elle était bonne la veille.** (`panne-matin`, section `revision9`)

- Indice 1 : La batterie est récente et ses bornes sont propres.
- Indice 2 : Moteur tournant, le voltmètre indique 14,2 V aux bornes.
- Indice 3 : Une petite lampe reste allumée quand la voiture est fermée.
- Réponse : **Consommation parasite, moteur arrêté**
- Autres choix : Batterie déchargée ou bornes oxydées ; L’alternateur ne charge plus ; Fusible principal coupé
- Cours : « consommation parasite (un feu resté allumé, un boîtier qui ne se met pas en veille), ou batterie en fin de vie »

### Trouver l’erreur (17)

**Le cycle à quatre temps** (`erreur-cycle`, section `revision`)

- « Un temps, c’est une course du piston, de haut en bas ou de bas en haut. »
- « Une course fait un demi-tour de vilebrequin. »
- ✘ **Quatre temps font donc un seul tour complet, soit 360°.** (phrase fausse)
- Correction : « Quatre temps font donc deux tours complets, soit 720°. »

**Le volant moteur** (`erreur-volant`, section `revision`)

- « C’est un disque lourd fixé au bout du vilebrequin. »
- « Quand la poussée dépasse ce que le moteur consomme, il stocke l’excédent. »
- « Quand elle manque, il le rend. »
- ✘ **Sur un monocylindre, les poussées sont rapprochées, donc un volant léger suffit.** (phrase fausse)
- Correction : « Sur un monocylindre, le creux entre deux poussées est énorme, donc le volant doit être lourd. »

**L’arbre à cames** (`erreur-cames`, section `revision2`)

- « Un cycle complet dure 720° de vilebrequin, soit deux tours. »
- « Chaque soupape ne s’ouvre qu’une fois par cycle. »
- ✘ **L’arbre à cames doit donc faire deux tours pour un tour de vilebrequin.** (phrase fausse)
- « Ce rapport vient du nombre de dents des roues. »
- Correction : « L’arbre à cames n’a donc besoin de faire qu’un tour pour deux tours de vilebrequin. »

**Le jeu aux soupapes** (`erreur-jeu`, section `revision2`)

- « Mais quand le moteur chauffe, le métal se dilate : la tige s’allonge. »
- « Sans réserve, la came continuerait de pousser la soupape. »
- ✘ **Dans le doute, il vaut mieux pas assez de jeu qu’un peu trop.** (phrase fausse)
- Correction : « Dans le doute, un peu trop de jeu vaut mieux que pas assez. »

**L’huile et son voyant** (`erreur-huile`, section `revision3`)

- « L’huile est stockée en bas, dans le carter, et les pièces à graisser sont partout. »
- ✘ **Le voyant rouge surveille le niveau d’huile dans le carter.** (phrase fausse)
- « Quelques dizaines de secondes sans pression peuvent suffire à l’abîmer. »
- « Elle retombe ensuite par gravité dans le carter. »
- Correction : « la pression d’huile dans le circuit »

**Le thermostat** (`erreur-thermostat`, section `revision4`)

- « C’est une vanne qui contient de la cire, scellée dans une petite capsule. »
- « Froide, la cire est solide et un ressort tient la vanne fermée. »
- ✘ **Quand le liquide approche de la température idéale, un petit moteur électrique ouvre la vanne.** (phrase fausse)
- Correction : « Quand le liquide approche de la température idéale, la cire fond et se dilate, pousse sur une tige et ouvre la vanne. »

**La bonne température** (`erreur-temperature`, section `revision4`)

- « Sans refroidissement, les métaux se dilatent trop, des pièces se grippent ou se déforment, la culasse peut se fissurer et l’huile se dégrade. »
- ✘ **Plus un moteur est froid, moins il s’use et moins il consomme.** (phrase fausse)
- « On vise donc une température de liquide d’environ 90 °C. »
- Correction : « Mais un moteur trop froid est mauvais aussi : il consomme plus, s’use plus vite et pollue plus. »

**La boîte de vitesses** (`erreur-boite`, section `revision5`)

- « La puissance est le couple multiplié par la vitesse de rotation. »
- « Une boîte ne crée pas de puissance, elle la transmet, aux petites pertes près. »
- ✘ **Si le couple est multiplié par 3, la vitesse de rotation est multipliée par 3 aussi.** (phrase fausse)
- « C’est le principe du levier : on gagne en force ce qu’on perd en distance. »
- Correction : « Si le couple est multiplié par 3, la vitesse de rotation est divisée par 3, pour que le produit ne change pas. »

**L’embrayage** (`erreur-embrayage`, section `revision5`)

- ✘ **Au repos, sans toucher à la pédale, l’embrayage est desserré.** (phrase fausse)
- « Le patinage sert au démarrage. »
- « Pour changer de vitesse, on débraye complètement : le disque est desserré et ne patine pas. »
- Correction : « Au repos, sans toucher à la pédale, l’embrayage est serré : un gros ressort pousse en permanence le plateau contre le disque. »

**L’énergie du freinage** (`erreur-frein`, section `revision6`)

- « Un liquide ne se comprime pas, et la pression y est la même partout. »
- « Le disque, à l’air libre, refroidit bien. »
- ✘ **À 100 km/h, la voiture a deux fois plus d’énergie qu’à 50.** (phrase fausse)
- Correction : « à 100 km/h, la voiture a quatre fois plus d’énergie qu’à 50 »

**L’ABS** (`erreur-abs`, section `revision6`)

- « Une roue bloquée glisse, elle adhère beaucoup moins qu’une roue qui roule, et surtout elle ne permet plus de diriger : tu peux tourner le volant, la voiture continue tout droit. »
- « La pédale vibre sous le pied : ce sont ces allers-retours de pression. »
- ✘ **Quand la pédale vibre, il faut la relâcher et pomper.** (phrase fausse)
- Correction : « C’est normal, il faut continuer d’appuyer à fond, sans pomper. »

**L’accélérateur** (`erreur-pedale`, section `revision7`)

- ✘ **Quand tu appuies sur l’accélérateur, tu ouvres un robinet d’essence.** (phrase fausse)
- « Plus d’air et plus d’essence, donc une combustion plus forte. »
- « Sur les voitures récentes, il n’y a plus de câble : un capteur lit la position de la pédale, envoie une tension au calculateur, et un petit moteur électrique ouvre le papillon. »
- Correction : « Quand tu appuies sur l’accélérateur, tu n’ouvres pas un robinet d’essence : tu ouvres un volet qui laisse entrer de l’air. »

**Le voyant moteur** (`erreur-voyant`, section `revision7`)

- ✘ **Un voyant moteur allumé veut dire que le moteur est cassé.** (phrase fausse)
- « Le calculateur a repéré une valeur hors de la plage attendue et l’a enregistrée sous forme d’un code. »
- « Lire ce code avec un outil OBD est souvent la première étape, mais le code indique un symptôme (« mélange trop pauvre »), pas toujours la pièce en cause : une prise d’air peut en être la vraie raison. »
- Correction : « un voyant moteur allumé ne veut pas dire que le moteur est cassé. »

**La direction** (`erreur-direction`, section `revision8`)

- « Le volant tourne beaucoup, les roues très peu. »
- « Le volant fait tourner une colonne, au bout de laquelle un petit pignon engrène avec une barre dentée, la crémaillère. »
- ✘ **La direction est plus légère à l’arrêt, parce que les roues ne roulent pas.** (phrase fausse)
- Correction : « À l’arrêt, le pneu doit glisser sur le sol pour pivoter, avec beaucoup de frottement. »

**L’amortisseur** (`erreur-amortisseur`, section `revision8`)

- « En haut, la coupelle fixe la jambe à la caisse. »
- ✘ **L’amortisseur porte le poids de la voiture.** (phrase fausse)
- « L’énergie du rebond ne disparaît pas, elle se transforme en chaleur dans l’huile. »
- Correction : « L’amortisseur, lui, ne porte rien : il freine seulement les mouvements. »

**Le catalyseur** (`erreur-catalyseur`, section `revision9`)

- « Ces métaux ne sont pas consommés : ils favorisent des réactions chimiques. »
- ✘ **Il nettoie les gaz dès le démarrage, même froid.** (phrase fausse)
- « Le catalyseur trois voies ne fonctionne bien que dans une fenêtre très étroite autour du mélange stœchiométrique, 14,7 d’air pour 1 d’essence. »
- Correction : « Froid, il laisse tout passer. »

**Batterie et alternateur** (`erreur-alternateur`, section `revision9`)

- « La batterie stocke l’énergie et alimente le démarreur. »
- ✘ **Pour tester l’alternateur, on débranche la batterie moteur tournant.** (phrase fausse)
- « Un voltmètre aux bornes, moteur tournant, suffit : 13,8 à 14,5 V indique que l’alternateur charge. »
- Correction : « L’électronique de la voiture peut recevoir des pointes de tension qui l’abîment. »

### Aides qui s’effacent (1)

**Calculer un temps d’injection** (`guide-injection`, section `revision7`)

1. Un cylindre a avalé 300 mg d’air. L’injecteur débite 2,5 mg/ms. Combien de temps reste-t-il ouvert ?
   - Masse d’essence : on divise la masse d’air par 14,7. `300 ÷ 14,7 ≈ 20,4 mg`
   - Temps d’ouverture : on divise la masse d’essence par le débit. `20,4 ÷ 2,5 ≈ 8,2 ms`
2. Même injecteur (2,5 mg/ms), cette fois avec 200 mg d’air.
   - Masse d’essence : on divise la masse d’air par 14,7. `200 ÷ 14,7 ≈ 13,6 mg`
   - Temps d’ouverture : on divise la masse d’essence par le débit. `13,6 ÷ 2,5 ≈ 5,4 ms`
3. Même injecteur (2,5 mg/ms), avec 450 mg d’air. Combien de temps reste-t-il ouvert ?
   - Masse d’essence : on divise la masse d’air par 14,7. `450 ÷ 14,7 ≈ 30,6 mg`
   - Temps d’ouverture : on divise la masse d’essence par le débit. `30,6 ÷ 2,5 ≈ 12,2 ms`

## Mathématiques

### Aides qui s’effacent (3)

**Multiplier deux complexes** (`guide-produit`, section `m-calcul`)

1. Calcule (1 + 2i)(3 − i).
   - On développe. `3 − i + 6i − 2i²`
   - On remplace i² par −1 : que devient −2i² ? `−2i² = +2`
   - On regroupe les parties réelles et les parties imaginaires. `3 + 5i + 2 = 5 + 5i`
2. Calcule (2 + i)(1 + 3i).
   - On développe. `2 + 6i + i + 3i²`
   - On remplace i² par −1 : que devient 3i² ? `3i² = −3`
   - On regroupe les parties réelles et les parties imaginaires. `2 + 7i − 3 = −1 + 7i`
3. Calcule (3 − 2i)(2 + i).
   - On développe. `6 + 3i − 4i − 2i²`
   - On remplace i² par −1 : que devient −2i² ? `−2i² = +2`
   - On regroupe les parties réelles et les parties imaginaires. `6 − i + 2 = 8 − i`

**Trouver un module** (`guide-module`, section `m-plan`)

1. Quel est le module de 3 + 4i ?
   - On calcule a² + b². `9 + 16 = 25`
   - On prend la racine carrée. `√25 = 5`
2. Quel est le module de 6 − 8i ?
   - On calcule a² + b². `36 + 64 = 100`
   - On prend la racine carrée. `√100 = 10`
3. Quel est le module de 5 + 12i ?
   - On calcule a² + b². `25 + 144 = 169`
   - On prend la racine carrée. `√169 = 13`

**Multiplier en forme polaire** (`guide-polaire`, section `m-polaire`)

1. z₁ a un module de 2 et un angle de 30°. z₂ a un module de 3 et un angle de 45°. Où est z₁ × z₂ ?
   - Les modules se multiplient. `2 × 3 = 6`
   - Les angles s’additionnent. `30° + 45° = 75°`
2. z₁ : module 4, angle 20°. z₂ : module 0,5, angle 100°. Où est z₁ × z₂ ?
   - Les modules se multiplient. `4 × 0,5 = 2`
   - Les angles s’additionnent. `20° + 100° = 120°`
3. z a un module de 4 et un angle de 30°. Où est z × i ?
   - Les modules se multiplient. Celui de i vaut 1. `4 × 1 = 4`
   - Les angles s’additionnent. Celui de i vaut 90°. `30° + 90° = 120°`

## Électronique

### Aides qui s’effacent (4)

**Courant et puissance** (`guide-ohm`, section `el-ohm`)

1. 5 V aux bornes d’une résistance de 330 Ω. Quel courant, et quelle puissance ?
   - Courant : I = U ÷ R. `5 ÷ 330 ≈ 0,015 A = 15 mA`
   - Puissance : P = U × I, avec I en ampères. `5 × 0,0152 ≈ 0,076 W`
2. 12 V aux bornes de 600 Ω. Quel courant, et quelle puissance ?
   - Courant : I = U ÷ R. `12 ÷ 600 = 0,02 A = 20 mA`
   - Puissance : P = U × I, avec I en ampères. `12 × 0,02 = 0,24 W`
3. 9 V aux bornes de 1 kΩ. Quel courant, et quelle puissance ?
   - Courant : I = U ÷ R. `9 ÷ 1 000 = 0,009 A = 9 mA`
   - Puissance : P = U × I, avec I en ampères. `9 × 0,009 = 0,081 W`

**Choisir la résistance d’une LED** (`guide-led`, section `el-led`)

1. Alimentation 9 V, LED rouge (2 V), courant voulu 10 mA. Quelle résistance acheter ?
   - Tension qui reste pour la résistance : U alim − U LED. `9 − 2 = 7 V`
   - On divise par le courant, en ampères. `7 ÷ 0,010 = 700 Ω`
   - On prend la valeur courante au-dessus : 680, 820 ou 1 000 Ω ? `820 Ω`
2. Alimentation 5 V, LED rouge (2 V), courant voulu 10 mA. Quelle résistance acheter ?
   - Tension qui reste pour la résistance : U alim − U LED. `5 − 2 = 3 V`
   - On divise par le courant, en ampères. `3 ÷ 0,010 = 300 Ω`
   - On prend la valeur courante au-dessus : 270, 330 ou 390 Ω ? `330 Ω`
3. Alimentation 5 V, LED bleue (3,1 V), courant voulu 10 mA. Quelle résistance acheter ?
   - Tension qui reste pour la résistance : U alim − U LED. `5 − 3,1 = 1,9 V`
   - On divise par le courant, en ampères. `1,9 ÷ 0,010 = 190 Ω`
   - On prend la valeur courante au-dessus : 180, 220 ou 270 Ω ? `220 Ω`

**Temps de charge d’un condensateur** (`guide-tau`, section `el-condo`)

1. R = 10 kΩ et C = 100 µF. Que vaut τ, et quand le condensateur est-il chargé à plus de 99 % ?
   - τ = R × C, en ohms et en farads. `10 000 × 0,0001 = 1 s`
   - Plus de 99 % : on attend 5 τ. `5 × 1 = 5 s`
2. R = 47 kΩ et C = 100 µF. Que vaut τ, et quand est-il chargé à plus de 99 % ?
   - τ = R × C, en ohms et en farads. `47 000 × 0,0001 = 4,7 s`
   - Plus de 99 % : on attend 5 τ. `5 × 4,7 = 23,5 s`
3. R = 2 kΩ et C = 100 µF. Que vaut τ, et quand est-il chargé à plus de 99 % ?
   - τ = R × C, en ohms et en farads. `2 000 × 0,0001 = 0,2 s`
   - Plus de 99 % : on attend 5 τ. `5 × 0,2 = 1 s`

**Le pont diviseur** (`guide-diviseur`, section `el-capteurs`)

1. Alimentation 5 V, R haut = 1 kΩ, R bas = 1 kΩ. Quelle tension en sortie ?
   - Part du bas : R bas ÷ (R haut + R bas). `1 ÷ (1 + 1) = 0,5`
   - Sortie : U alim × part du bas. `5 × 0,5 = 2,5 V`
2. Alimentation 5 V, R haut = 1 kΩ, R bas = 4 kΩ. Quelle tension en sortie ?
   - Part du bas : R bas ÷ (R haut + R bas). `4 ÷ (1 + 4) = 0,8`
   - Sortie : U alim × part du bas. `5 × 0,8 = 4 V`
3. Alimentation 5 V, R haut = 30 kΩ, R bas = 10 kΩ. Quelle tension en sortie ?
   - Part du bas : R bas ÷ (R haut + R bas). `10 ÷ (30 + 10) = 0,25`
   - Sortie : U alim × part du bas. `5 × 0,25 = 1,25 V`

## Comparaisons entre cours

**Moteur de voiture, moteur de moto** (`moteur`)

Qu’est-ce qui est identique dans les deux moteurs, et qu’est-ce qui change ?

- automobile, `cycle` : « Quatre temps font donc deux tours complets, soit 720°. »
- moto, `mo-moteur` : « Le principe est strictement le même que pour une voiture essence. »
- Pareil : Les quatre temps, et deux tours de vilebrequin par cycle.
- Différent : Le régime, plus haut sur la moto, et la taille des pièces.

**Un cylindre ou quatre** (`monocylindre`)

Pourquoi le volant moteur compte-t-il autant sur un monocylindre ?

- automobile, `volant` : « Sur un monocylindre, le creux entre deux poussées est énorme, donc le volant doit être lourd. »
- moto, `mo-mono` : « Sur un cycle de 720°, un monocylindre n’a qu’un seul temps moteur de 180°. »
- Pareil : Dans les deux cas, le volant garde l’élan entre deux poussées.
- Différent : Un monocylindre pousse une fois tous les deux tours, un 4 cylindres tous les demi-tours.

**L’embrayage au pied, l’embrayage à la main** (`embrayage`)

Qu’est-ce qui change entre l’embrayage d’une voiture et celui d’une moto ?

- automobile, `transmission` : « Sans embrayage, le moteur serait relié en permanence aux roues. »
- moto, `mo-compare` : « Main gauche, en général multidisque dans un bain d’huile »
- Pareil : Le rôle : couper et relier le moteur et la boîte, en douceur.
- Différent : La commande (pédale ou main gauche), le nombre de disques (un ou plusieurs) et le milieu (à sec ou dans l’huile).

**Pourquoi pas de différentiel sur une moto** (`differentiel`)

À quoi sert le différentiel, et pourquoi la moto s’en passe-t-elle ?

- automobile, `transmission` : « Dans un virage, la roue extérieure fait un plus grand trajet que la roue intérieure : elles doivent tourner à des vitesses différentes. »
- moto, `mo-transmission` : « Le différentiel laisse les deux roues d’un essieu tourner à des vitesses différentes dans un virage ; une moto n’en a pas besoin, elle n’a qu’une roue motrice. »
- Pareil : Les deux amènent la puissance de la boîte jusqu’à la roue.
- Différent : La voiture partage la puissance entre deux roues motrices, la moto n’en a qu’une.

**Le PWM, dans la voiture et sur l’Arduino** (`pwm`)

Comment régler une puissance avec une sortie qui ne sait faire que tout ou rien ?

- automobile, `alimentation` : « il ouvre et ferme l’interrupteur très vite, et c’est la proportion de temps passée « allumé » qui règle la puissance moyenne. »
- electronique, `el-pwm` : « Pour faire « à moitié » avec une sortie numérique, on l’allume et l’éteint très vite : c’est la PWM (modulation de largeur d’impulsion). »
- Pareil : Le rapport cyclique : la part du temps passée allumé.
- Différent : La tension et la vitesse : 12 V et 100 fois par seconde dans l’exemple de la voiture, 5 V et environ 490 fois par seconde sur l’Arduino.

**Lire un capteur, dans la voiture et sur l’Arduino** (`capteur`)

Comment une tension devient-elle un nombre ?

- automobile, `alimentation` : « Avec 10 bits, il y a 1 024 valeurs possibles (de 0 à 1 023) réparties entre 0 V et 5 V : chaque pas vaut environ 4,9 mV. »
- electronique, `el-micro` : « A0 à A5, valeurs de 0 à 1023 »
- Pareil : Le même convertisseur 10 bits : 0 V donne 0, 2,5 V donne environ 512, 5 V donne 1 023.
- Différent : Ce qu’on mesure : la pédale ou la température du moteur d’un côté, le capteur que tu branches de l’autre.

**La loi d’Ohm, du démarreur à la LED** (`ohm`)

Pourquoi le démarreur tire-t-il des centaines d’ampères, et ton montage quelques milliampères ?

- automobile, `electricite` : « Le courant est énorme : le moteur du démarreur a une résistance très faible, de l’ordre de 0,04 Ω. »
- electronique, `el-ohm` : « Exemple : 5 V sur 330 Ω donnent 5 ÷ 330 = 0,015 A, soit 15 mA. »
- Pareil : La formule : I = U ÷ R.
- Différent : La résistance : 0,04 Ω pour le démarreur, 330 Ω dans le montage. Moins ça freine, plus il passe de courant.

**Voiture ou moto ?** (section `mo-revision1`) : les lignes du tableau du chapitre « Moto et voiture : ce qui change », relues dans la page.
