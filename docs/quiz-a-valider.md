# Quiz à valider (151 questions)

Chaque quiz est placé à la fin d’une partie du cours. Pour chaque question : les quatre choix (la bonne réponse est en gras, précédée de ✔), l’explication affichée après la réponse, et la section du cours d’où vient la question. Les choix seront mélangés à l’affichage.

Rien de tout cela n’est encore dans le site. Dis-moi pour chaque quiz : gardé, à modifier (avec la question concernée), ou supprimé.

## Mécanique auto

### Séance 1 · Le moteur d’ensemble (`auto-1`, après la section `revision`)

1. Combien de tours de vilebrequin dure un cycle à quatre temps ?
   - ✔ **Deux tours complets, soit 720°**
   - Un tour, soit 360°
   - Quatre tours
   - Un demi-tour
   - Explication : Un temps est une course du piston, donc un demi-tour de vilebrequin. Quatre temps font deux tours.
   - Source : `cycle`

2. Que désigne le chiffre dans « V6 » ?
   - Le nombre de pistons par rangée
   - ✔ **Le nombre de cylindres**
   - Le nombre de soupapes
   - Le nombre de bougies
   - Explication : Le chiffre compte des cylindres, pas des pistons. Un V6 a deux rangées de trois cylindres.
   - Source : `configs`

3. Pourquoi un 4 cylindres tourne-t-il rond ?
   - Parce que tous les cylindres poussent en même temps
   - Parce que ses pistons sont plus lourds
   - Parce qu’il a quatre volants moteur
   - ✔ **Les cycles sont décalés d’un demi-tour : à tout moment, un cylindre pousse**
   - Explication : Un seul temps sur quatre produit de l’énergie, mais sur un 4 cylindres il n’y a jamais de trou.
   - Source : `decalage`

4. Pourquoi un monocylindre a-t-il un volant plus lourd qu’un 4 cylindres ?
   - Parce qu’il tourne plus vite
   - ✔ **Une seule poussée tous les deux tours : le creux d’énergie à traverser est énorme**
   - Parce qu’il a moins de pistons à refroidir
   - Parce qu’il a un embrayage plus gros
   - Explication : Le volant stocke l’excédent quand la poussée dépasse la consommation, et le rend quand elle manque.
   - Source : `volant`

5. On double le régime d’un volant. Par combien l’énergie stockée est-elle multipliée ?
   - Par 16
   - Par 2
   - Par 8
   - ✔ **Par 4**
   - Explication : L’énergie vaut ½ · J · ω² : ω est au carré, donc doubler le régime multiplie l’énergie par 4.
   - Source : `physique`

### Séance 2 · La distribution et le jeu aux soupapes (`auto-2`, après la section `revision2`)

1. Qu’est-ce qui ouvre les soupapes, et qu’est-ce qui les referme ?
   - ✔ **La came les ouvre, un ressort les referme**
   - Le piston les ouvre, un ressort les referme
   - La bougie les ouvre, la came les referme
   - Un ressort les ouvre, la came les referme
   - Explication : Une came est une bosse sur un axe qui tourne, l’arbre à cames.
   - Source : `distribution`

2. Pourquoi l’arbre à cames tourne-t-il deux fois moins vite que le vilebrequin ?
   - Parce que l’arbre à cames est plus lourd
   - ✔ **Chaque soupape ne s’ouvre qu’une fois par cycle de 720°, soit tous les deux tours**
   - Parce que les soupapes sont plus lentes que les pistons
   - Parce que la courroie patine volontairement
   - Explication : Roue de came de 40 dents ÷ roue de vilebrequin de 20 dents = 2.
   - Source : `distribution`

3. Avec une roue de came de 40 dents, de combien une dent sautée décale-t-elle la distribution du vilebrequin ?
   - 36°
   - 40°
   - 9°
   - ✔ **18°**
   - Explication : 360° ÷ 40 = 9° d’arbre à cames, donc 9° × 2 = 18° de vilebrequin.
   - Source : `distribution`

4. Que risque-t-on si la courroie casse sur un moteur interférent ?
   - Rien, le moteur s’arrête sans dégât
   - Le moteur tourne mais sans puissance
   - ✔ **Les pistons heurtent les soupapes restées ouvertes**
   - Seul le démarreur est abîmé
   - Explication : Soupapes tordues, pistons abîmés, parfois la culasse : c’est la grosse facture. Sur un moteur non interférent, la casse est limitée.
   - Source : `distribution`

5. Quel jeu aux soupapes est le piège dangereux ?
   - Un jeu nul à chaud
   - Aucun : tous les jeux sont sans danger
   - Un jeu trop grand : la soupape reste ouverte
   - ✔ **Un jeu trop faible : à chaud, la soupape ne ferme plus, sans aucun bruit**
   - Explication : Dans le doute, un peu trop de jeu vaut mieux que pas assez.
   - Source : `jeu`

### Séance 3 · La lubrification (`auto-3`, après la section `revision3`)

1. Quel est le rôle de l’huile, parmi ces propositions ?
   - Lubrifier et augmenter la compression en brûlant
   - Seulement lubrifier
   - Lubrifier et remplacer le liquide de refroidissement
   - ✔ **Lubrifier, refroidir, nettoyer, protéger, étanchéifier**
   - Explication : L’huile aide le refroidissement sans le remplacer.
   - Source : `huile`

2. Où va l’huile après avoir lubrifié ?
   - Elle est brûlée dans les cylindres
   - ✔ **Elle retombe par gravité dans le carter**
   - Elle est évacuée par l’échappement
   - Elle repart vers le réservoir de liquide de refroidissement
   - Explication : La pompe l’envoie sous pression dans les canaux percés dans le bloc et la culasse ; elle retombe ensuite dans le carter.
   - Source : `huile`

3. Que surveille le voyant rouge d’huile ?
   - L’âge de l’huile
   - ✔ **La pression d’huile dans le circuit**
   - Le niveau d’huile dans le carter
   - La température de l’huile
   - Explication : Le niveau se lit à la jauge, à l’arrêt et sur sol plat.
   - Source : `huile`

4. Le voyant rouge d’huile s’allume en roulant. Que fait-on ?
   - On ajoute de l’huile en roulant
   - ✔ **On s’arrête dès que possible en sécurité et on coupe le moteur, puis on vérifie le niveau**
   - On continue jusqu’au garage
   - On accélère pour faire monter la pression
   - Explication : Quelques dizaines de secondes sans pression peuvent suffire à abîmer le moteur.
   - Source : `huile`

5. Pourquoi un niveau d’huile trop haut est-il mauvais ?
   - Le filtre se bouche immédiatement
   - La pompe aspire de l’air
   - L’huile devient trop froide
   - ✔ **Le vilebrequin fouette l’huile, qui mousse et lubrifie mal**
   - Explication : Il y a aussi un risque de surpression : joints qui fuient, huile envoyée dans les cylindres, fumée bleue.
   - Source : `huile`

### Séance 4 · Le refroidissement (`auto-4`, après la section `revision4`)

1. Pourquoi ne cherche-t-on pas à refroidir le plus possible ?
   - Parce que le liquide gèlerait
   - Parce que la culasse se fissurerait
   - ✔ **Un moteur trop froid consomme plus, s’use plus vite et pollue plus**
   - Parce que le thermostat ne s’ouvrirait plus
   - Explication : On vise environ 90 °C pour le liquide.
   - Source : `refroidissement`

2. Comment le thermostat s’ouvre-t-il ?
   - Un moteur électrique commandé par le calculateur
   - Une pompe l’ouvre sous pression
   - Le conducteur l’ouvre depuis le tableau de bord
   - ✔ **Une cire dans une capsule fond et se dilate à chaud, et pousse sur une tige**
   - Explication : C’est de la dilatation, la même idée que le jeu aux soupapes. L’ouverture commence vers 85 à 90 °C.
   - Source : `refroidissement`

3. Aiguille de température très haute, radiateur froid au toucher. Quelle est la cause probable ?
   - Un thermostat bloqué ouvert
   - Un niveau d’huile trop haut
   - ✔ **Un thermostat bloqué fermé**
   - Un motoventilateur trop puissant
   - Explication : Le liquide ne va pas au radiateur.
   - Source : `refroidissement`

4. À quoi sert le motoventilateur ?
   - ✔ **À aspirer l’air à travers le radiateur quand la voiture roule trop lentement**
   - À chauffer l’habitacle
   - À refroidir l’huile
   - À faire circuler le liquide dans le bloc
   - Explication : Il est commandé par un capteur de température. Une surchauffe seulement à l’arrêt ou dans les bouchons le met en cause.
   - Source : `refroidissement`

5. Pourquoi ne faut-il jamais ouvrir le bouchon à chaud ?
   - Le vase d’expansion se vide
   - Le thermostat se bloque
   - Le liquide s’évapore immédiatement
   - ✔ **Le circuit est sous pression : le liquide peut jaillir brûlant**
   - Explication : Le niveau se lit sur le vase d’expansion, moteur froid, entre les repères mini et maxi.
   - Source : `refroidissement`

### Séance 5 · La transmission (`auto-5`, après la section `revision5`)

1. Pourquoi le disque d’embrayage doit-il patiner au démarrage ?
   - ✔ **Le moteur tourne déjà et les roues sont à l’arrêt : le couple doit monter progressivement**
   - Pour changer de rapport sans effort
   - Pour refroidir le volant moteur
   - Pour aligner les pignons de la boîte
   - Explication : Serrer d’un coup forcerait le moteur à passer de 1 000 tr/min à presque zéro : il cale, ou la voiture bondit.
   - Source : `transmission`

2. Au repos, sans toucher à la pédale, l’embrayage est-il serré ou desserré ?
   - Desserré : un ressort écarte le disque
   - ✔ **Serré : un ressort pousse en permanence le plateau contre le disque**
   - Serré uniquement quand le moteur tourne
   - Desserré tant que le contact est coupé
   - Explication : Si la commande lâche, la voiture reste entraînée au lieu de perdre soudain toute transmission.
   - Source : `transmission`

3. La boîte multiplie le couple par 3 avec un moteur à 3 000 tr/min. À quelle vitesse tourne la sortie ?
   - ✔ **1 000 tr/min**
   - 9 000 tr/min
   - 300 tr/min
   - 3 000 tr/min
   - Explication : La puissance (couple × vitesse de rotation) se conserve aux pertes près : couple × 3, vitesse ÷ 3.
   - Source : `transmission`

4. Quel est le rôle du synchro ?
   - ✔ **Égaliser la vitesse du baladeur et celle du pignon avant que les griffes s’emboîtent**
   - Multiplier le couple
   - Relier le moteur aux roues
   - Répartir la puissance entre les deux roues
   - Explication : Une bague conique frotte comme un petit embrayage. Un synchro usé se reconnaît au grattement au passage d’un rapport.
   - Source : `transmission`

5. Pourquoi un différentiel est-il nécessaire dans un virage ?
   - Pour bloquer la roue intérieure
   - Pour augmenter le couple
   - Pour freiner la roue extérieure
   - ✔ **Les deux roues parcourent des distances différentes et doivent tourner à des vitesses différentes**
   - Explication : Vitesse gauche + vitesse droite = 2 × vitesse de la cage.
   - Source : `transmission`

### Séance 6 · Les freins (`auto-6`, après la section `revision6`)

1. Pourquoi transmet-on la force du frein par un liquide plutôt que par de l’air ?
   - L’air ne peut pas circuler dans les tuyaux
   - Un liquide chauffe moins
   - Un liquide est plus léger
   - ✔ **Un liquide ne se comprime pas : la pression passe tout de suite jusqu’aux étriers**
   - Explication : La pression, c’est la force divisée par la surface : P = F ÷ S.
   - Source : `freins`

2. Un piston de sortie a une surface dix fois plus grande que celui d’entrée, avec 100 N à l’entrée. Quelle force en sortie, et que perd-on ?
   - 1 000 N, sans rien perdre
   - ✔ **1 000 N, et on perd en course : le grand piston avance dix fois moins**
   - 100 N, et on perd en pression
   - 10 N, et on gagne en course
   - Explication : On gagne en force ce qu’on perd en distance, et le travail reste le même.
   - Source : `freins`

3. À 100 km/h au lieu de 50, que devient l’énergie à dissiper au freinage ?
   - ✔ **Elle est multipliée par 4**
   - Elle est multipliée par 8
   - Elle est multipliée par 2
   - Elle ne change pas
   - Explication : L’énergie cinétique vaut ½ m v² : la vitesse est au carré.
   - Source : `freins`

4. Pourquoi la vapeur dans le liquide de frein est-elle dangereuse ?
   - Le disque se déforme
   - Le liquide fuit par les joints
   - Les plaquettes s’usent plus vite
   - ✔ **Les bulles se compriment : la pédale devient molle et le freinage s’effondre d’un coup**
   - Explication : Rien ne fuit : ce sont les bulles qui bloquent le transfert de pression.
   - Source : `freins`

5. Quelles sont les trois phases du cycle ABS ?
   - Ouverture, fermeture, attente
   - ✔ **Maintien, relâchement, remontée**
   - Aspiration, compression, détente
   - Freinage, blocage, déblocage
   - Explication : Sur une vraie voiture, le cycle se répète 10 à 20 fois par seconde environ. La pédale vibre, il faut continuer d’appuyer à fond.
   - Source : `freins`

### Séance 7 · L’alimentation et le calculateur (`auto-7`, après la section `revision7`)

1. Quand on appuie sur l’accélérateur, que commande directement la pédale ?
   - L’essence
   - Le régime du ventilateur
   - La température du liquide
   - ✔ **L’air : elle ouvre le papillon, et l’essence suit**
   - Explication : Le calculateur calcule l’essence à partir de l’air entré.
   - Source : `alimentation`

2. Quelle masse d’air faut-il pour brûler 1 kg d’essence, au mélange stœchiométrique ?
   - Environ 1,47 kg
   - Environ 147 kg
   - Environ 5 kg
   - ✔ **Environ 14,7 kg**
   - Explication : C’est le mélange stœchiométrique, ou lambda = 1.
   - Source : `alimentation`

3. Un cylindre a avalé 300 mg d’air. Quelle masse d’essence faut-il ?
   - ✔ **Environ 20,4 mg**
   - Environ 300 mg
   - Environ 2 mg
   - Environ 4 410 mg
   - Explication : 300 ÷ 14,7 ≈ 20,4 mg, soit environ 8,2 ms avec un injecteur de 2,5 mg/ms.
   - Source : `alimentation`

4. À quoi sert la sonde lambda ?
   - À mesurer la température du catalyseur
   - À mesurer la pression d’huile
   - À mesurer le débit d’air entrant
   - ✔ **À mesurer l’oxygène dans l’échappement pour corriger le mélange**
   - Explication : Si elle voit trop d’oxygène, le mélange est trop pauvre : le calculateur allonge l’injection. C’est la boucle fermée.
   - Source : `alimentation`

5. Un capteur donne 2,5 V à un convertisseur 10 bits sur 5 V. Quelle valeur lit le calculateur ?
   - ✔ **512**
   - 2 500
   - 1 024
   - 250
   - Explication : 2,5 ÷ 5 × 1 024 = 512, soit 1000000000 en binaire.
   - Source : `alimentation`

### Séance 8 · La direction et la suspension (`auto-8`, après la section `revision8`)

1. Comment le pignon et la crémaillère transforment-ils le mouvement ?
   - Le pignon pousse directement les roues
   - La crémaillère tourne et fait avancer le pignon
   - ✔ **Le pignon tourne avec le volant et fait coulisser la crémaillère de gauche à droite**
   - Le volant déplace un câble relié aux roues
   - Explication : Les biellettes poussent ou tirent un bras fixé sur la fusée.
   - Source : `direction`

2. Le volant fait 500° d’un côté et les roues braquent de 35°. Quel est le rapport de démultiplication environ ?
   - 500
   - 35
   - ✔ **14**
   - 5
   - Explication : 500 ÷ 35 ≈ 14.
   - Source : `direction`

3. Pourquoi la direction est-elle plus lourde à l’arrêt qu’en roulant ?
   - Parce que les roues sont plus lourdes
   - Parce que l’assistance est coupée
   - Parce que la crémaillère est bloquée
   - ✔ **À l’arrêt, le pneu doit glisser sur le sol pour pivoter**
   - Explication : En roulant, le pneu roule déjà et le braquage est beaucoup plus facile.
   - Source : `direction`

4. Quel est le rôle de l’amortisseur ?
   - Porter la voiture
   - Limiter le roulis en virage
   - ✔ **Dissiper l’énergie du rebond en chaleur ; il ne porte rien**
   - Guider la roue vers le haut et le bas
   - Explication : La force qu’il oppose est proportionnelle à la vitesse du mouvement : F = c × v.
   - Source : `suspension`

5. À quoi sert la barre antiroulis ?
   - À guider la roue sans avancer ni reculer
   - À porter le poids de la voiture
   - À amortir les bosses
   - ✔ **À limiter l’inclinaison de la caisse en virage**
   - Explication : Elle relie les deux roues d’un même essieu. Plus rigide, elle réduit le roulis mais relie les deux roues : c’est le compromis entre tenue de route et confort.
   - Source : `suspension`

### Séance 9 · L’échappement et l’électricité (`auto-9`, après la section `revision9`)

1. Que deviennent les NOx dans le catalyseur ?
   - ✔ **De l’azote N₂, par réduction**
   - De l’eau et du CO₂
   - Du CO₂, par oxydation
   - Ils traversent sans changement
   - Explication : Le CO devient du CO₂ et les HC du CO₂ et de l’eau, par oxydation.
   - Source : `echappement`

2. Pourquoi un trajet très court pollue-t-il proportionnellement plus ?
   - Le moteur consomme plus d’huile
   - Le silencieux n’a pas eu le temps de chauffer
   - ✔ **Le catalyseur n’agit qu’une fois assez chaud, vers 270 °C pour le traitement de la moitié des polluants**
   - Le filtre à particules est plein
   - Explication : Froid, il laisse tout passer. C’est pourquoi on le place près du moteur.
   - Source : `echappement`

3. Comment un silencieux atténue-t-il le bruit ?
   - Par réduction de la température des gaz seulement
   - ✔ **Par détente, absorption et réflexion**
   - Par catalyse et oxydation
   - Par refroidissement et filtration
   - Explication : Le compromis : plus on éteint le bruit, plus on oppose de résistance au passage des gaz.
   - Source : `echappement`

4. Le démarreur tire 250 A sous 10 V. Quelle puissance est-ce ?
   - ✔ **2,5 kW**
   - 25 kW
   - 25 W
   - 260 W
   - Explication : P = U × I = 10 × 250 = 2 500 W.
   - Source : `electricite`

5. Pourquoi l’alternateur délivre-t-il environ 14 V alors que la batterie en fait 12,6 ?
   - Parce que la batterie est en série avec l’alternateur
   - Parce que la tension baisse dans les câbles
   - Parce que les phares consomment 14 V
   - ✔ **Pour recharger une batterie, il faut lui imposer une tension plus haute que la sienne**
   - Explication : Le régulateur garde la tension entre 14 et 14,4 V quel que soit le régime.
   - Source : `electricite`

## Moto

### Séance 1 · La moto d’ensemble (`moto-1`, après la section `mo-revision1`)

1. Par rapport à la voiture, comment le moteur est-il souvent monté sur une moto ?
   - Posé sur des supports souples, la caisse porte tout
   - ✔ **Boulonné au cadre, dont il fait partie : c’est un élément porteur**
   - Suspendu au bras de la roue arrière
   - Monté sur un berceau séparé, comme un bloc indépendant
   - Explication : Le tableau « Moto et voiture » donne : moteur souvent boulonné au cadre, dont il fait partie ; sur la voiture, il est posé sur des supports souples.
   - Source : `mo-compare`

2. Où se trouve la boîte de vitesses sur la plupart des motos ?
   - Dans un bloc séparé, avec son propre lubrifiant
   - Dans la roue arrière
   - ✔ **Dans le même carter que le moteur, souvent avec la même huile**
   - Sous la selle, reliée au moteur par un arbre
   - Explication : Sur la moto, la boîte est dans le même carter que le moteur, souvent avec la même huile. C’est la voiture qui a un bloc séparé avec son propre lubrifiant.
   - Source : `mo-compare`

3. Comment est commandé l’embrayage d’une moto, en général ?
   - ✔ **À la main gauche, multidisque dans un bain d’huile**
   - À la pédale, monodisque à sec
   - À la main droite, monodisque à sec
   - Au pied gauche, multidisque à sec
   - Explication : Moto : main gauche, en général multidisque dans un bain d’huile. Voiture : pédale, en général monodisque à sec.
   - Source : `mo-compare`

4. Quelle est la transmission finale la plus courante sur une moto ?
   - Le cardan
   - ✔ **La chaîne**
   - La courroie
   - L’arbre de transmission avec différentiel
   - Explication : La chaîne est le choix courant, surtout sur les petites cylindrées : légère, simple, pas chère. Courroie et cardan existent aussi.
   - Source : `mo-transmission`

5. Pourquoi une moto n’a-t-elle pas besoin de différentiel ?
   - Elle est trop légère pour que ça serve
   - Sa chaîne absorbe la différence de vitesse
   - ✔ **Elle n’a qu’une roue motrice**
   - Elle ne prend jamais de virage serré
   - Explication : Le différentiel laisse les deux roues d’un essieu tourner à des vitesses différentes dans un virage. Une moto n’a qu’une roue motrice.
   - Source : `mo-transmission`

### Séance 2 · Le moteur quatre-temps (`moto-2`, après la section `mo-revision2`)

1. Combien de tours de vilebrequin faut-il pour un cycle quatre-temps complet ?
   - Un tour (360°)
   - ✔ **Deux tours (720°)**
   - Quatre tours (1 440°)
   - Une demi-tour (180°)
   - Explication : Un temps est une course du piston. Le cycle en compte quatre, donc deux tours de vilebrequin, soit 720°.
   - Source : `mo-moteur`

2. Que désigne l’alésage ?
   - La distance parcourue par le piston entre le PMH et le PMB
   - Le volume balayé par le piston
   - ✔ **Le diamètre du cylindre**
   - Le nombre de cylindres
   - Explication : L’alésage est le diamètre du cylindre. La course est la distance entre le PMH et le PMB. La cylindrée est le volume balayé.
   - Source : `mo-cycle`

3. Avec un alésage de 52 mm, une course de 58,6 mm et un seul cylindre, quelle est la cylindrée, environ ?
   - 62 cm³
   - ✔ **124 cm³**
   - 248 cm³
   - 500 cm³
   - Explication : π ÷ 4 × 5,2² × 5,86 ≈ 124,4 cm³. La fiche constructeur donne 124,7 cm³ : l’écart vient de l’arrondi des cotes.
   - Source : `mo-cycle`

4. Sur un cycle de 720°, que fait un monocylindre ?
   - Il a quatre temps moteur de 180°
   - Il a deux temps moteur de 360°
   - ✔ **Il n’a qu’un seul temps moteur, de 180°**
   - Il n’en a aucun : le volant moteur fournit tout
   - Explication : Un monocylindre n’a qu’un seul temps moteur de 180°. Le reste du temps, c’est le volant moteur qui garde l’élan.
   - Source : `mo-mono`

5. À quel moment du cycle tombe l’étincelle inutile d’un monocylindre à étincelle perdue ?
   - En fin d’admission
   - En début de compression
   - En fin de combustion
   - ✔ **En fin d’échappement**
   - Explication : La bougie étincelle à chaque tour. Une seule étincelle est utile, celle de la fin de compression. L’autre tombe en fin d’échappement et ne sert à rien.
   - Source : `mo-mono`

## Cryptographie

### Les chiffres historiques (`crypto-1`, après la section `c-vigenere`)

1. Qu’appelle-t-on un crib ?
   - Un réglage des rotors d’Enigma
   - Une erreur de câblage de la machine
   - Une clé de chiffrement partagée en secret
   - ✔ **Un bout de texte probable d’un message, comme un bulletin météo ou « rien à signaler »**
   - Explication : Les messages allemands contenaient des formules prévisibles. On appelle ces bouts de texte probables des cribs.
   - Source : `c-enigma`

2. Quel défaut d’Enigma aide à éliminer des positions du crib ?
   - ✔ **Elle ne chiffre jamais une lettre en elle-même**
   - Elle ne chiffre que les voyelles
   - Ses rotors ne tournent qu’une fois par message
   - Elle chiffre toujours une lettre de la même façon
   - Explication : Si une lettre du crib tombe sur la même lettre du message codé, cet alignement est impossible.
   - Source : `c-enigma`

3. Combien de décalages utiles le chiffre de César offre-t-il ?
   - ✔ **25**
   - 3
   - 26
   - 100
   - Explication : Il n’y a que 25 décalages utiles : n’importe qui peut tous les essayer en quelques minutes.
   - Source : `c-cesar`

4. La lettre la plus fréquente d’un texte français codé par un César est K. On pense que c’est un E. Quel est le décalage ?
   - 7
   - 5
   - ✔ **6**
   - 4
   - Explication : De E à K : E, F, G, H, I, J, K, soit 6 crans.
   - Source : `c-cesar`

5. Pourquoi le chiffre de Vigenère résiste-t-il à l’analyse de fréquence simple ?
   - Il supprime les lettres les plus fréquentes
   - Sa clé change à chaque message sans jamais se répéter
   - Il utilise un alphabet de 52 lettres
   - ✔ **Un même E est codé différemment selon la lettre de la clé qui tombe dessus**
   - Explication : La clé est un mot : chaque lettre donne un décalage, appliqués l’un après l’autre. Aucune lettre codée ne sort plus du lot.
   - Source : `c-vigenere`

### La cryptographie moderne (`crypto-2`, après la section `c-qubit`)

1. Avec quelle clé chiffre-t-on un message destiné à quelqu’un, dans la cryptographie à clé publique ?
   - Sa propre clé privée
   - La clé privée du destinataire
   - ✔ **La clé publique du destinataire**
   - Une clé secrète partagée avec lui à l’avance
   - Explication : On chiffre avec la clé publique du destinataire, il déchiffre avec sa clé privée.
   - Source : `c-rsa`

2. Sur quelle difficulté repose la sécurité de RSA ?
   - Trouver la lettre la plus fréquente d’un texte
   - Deviner un mot de passe court
   - ✔ **Retrouver deux grands nombres premiers à partir de leur produit**
   - Retrouver la clé du jour parmi quelques milliers de réglages
   - Explication : Multiplier deux très grands nombres premiers est instantané ; retrouver ces deux nombres à partir du produit est hors de portée.
   - Source : `c-rsa`

3. Dans l’algorithme de Shor, quelle étape confie-t-on à la partie quantique ?
   - ✔ **Trouver la période de la suite**
   - Multiplier les deux nombres premiers
   - Choisir le nombre a au hasard
   - Calculer le pgcd final
   - Explication : La partie quantique trouve la période par interférence. Choisir a et calculer le pgcd restent des étapes classiques.
   - Source : `c-quantique`

4. Un qubit a pour amplitudes α = 0,6 et β = 0,8. Quelle est la probabilité de mesurer 1 ?
   - 80 %
   - ✔ **64 %**
   - 36 %
   - 14 %
   - Explication : On met l’amplitude au carré : 0,8² = 0,64. Pour 0, on a 0,6² = 0,36, et 0,36 + 0,64 = 1.
   - Source : `c-qubit`

5. Que signifie « récolter maintenant, déchiffrer plus tard » ?
   - Récolter les clés privées des utilisateurs
   - Chiffrer les messages en deux fois, le soir
   - ✔ **Stocker aujourd’hui des messages chiffrés pour les lire quand l’ordinateur quantique existera**
   - Changer de clé tous les jours
   - Explication : Des acteurs stockent des messages chiffrés aujourd’hui pour les lire le jour où la machine existera.
   - Source : `c-quantique`

## Mathématiques

### Les bases (`maths-1`, après la section `m-calcul`)

1. Comment le nombre i est-il défini ?
   - Comme la racine carrée de tout nombre négatif, sans règle de départ
   - ✔ **Par la seule règle i² = −1**
   - Par la règle i = √2
   - Par la règle i² = 1
   - Explication : x² = −1 n’a aucune solution réelle. On invente donc un nombre i défini par une seule règle : i² = −1.
   - Source : `m-pourquoi`

2. Quelle est la partie imaginaire du nombre 3 + 4i ?
   - 7
   - 4i
   - ✔ **4**
   - 3
   - Explication : Pour a + bi, la partie imaginaire est b, pas bi. Ici b = 4.
   - Source : `m-pourquoi`

3. Que vaut i³ ?
   - ✔ **−i**
   - 1
   - i
   - −1
   - Explication : i³ = i² × i = −1 × i = −i.
   - Source : `m-pourquoi`

4. Que vaut (2 + i)(1 + 3i) ?
   - 3 + 4i
   - 2 + 3i
   - 5 + 7i
   - ✔ **−1 + 7i**
   - Explication : On développe : 2 + 6i + i + 3i², et i² = −1. Cela donne 2 + 7i − 3 = −1 + 7i.
   - Source : `m-calcul`

5. Que vaut le produit de 1 + 2i par son conjugué ?
   - 5i
   - 1 − 4i
   - −3
   - ✔ **5**
   - Explication : Le conjugué est 1 − 2i. Le produit est a² + b² = 1 + 4 = 5, un réel positif.
   - Source : `m-calcul`

### La géométrie des complexes (`maths-2`, après la section `m-fleches`)

1. Quel est le module de 6 + 8i ?
   - ✔ **10**
   - 14
   - 48
   - 2
   - Explication : Le module est √(a² + b²) = √(36 + 64) = √100 = 10.
   - Source : `m-plan`

2. Que devient e^(iθ) pour θ = 180° ?
   - ✔ **−1**
   - 1
   - i
   - −i
   - Explication : Aux quatre quarts de tour : 0° donne 1, 90° donne i, 180° donne −1, 270° donne −i.
   - Source : `m-polaire`

3. Que fait la multiplication par i dans le plan complexe ?
   - Une rotation de 180°
   - Une symétrie par rapport à l’axe réel
   - Un agrandissement par 2
   - ✔ **Une rotation de 90°**
   - Explication : Multiplier par i fait tourner de 90°, ce qui explique que les puissances de i se répètent tous les 4 pas.
   - Source : `m-polaire`

4. Quand on multiplie deux nombres complexes, que deviennent leurs modules et leurs angles ?
   - Les modules et les angles s’additionnent
   - Les modules et les angles se multiplient
   - ✔ **Les modules se multiplient, les angles s’additionnent**
   - Les modules s’additionnent, les angles se multiplient
   - Explication : C’est la règle d’or : modules multipliés, angles additionnés. Multiplier par un nombre de module 1 est donc une simple rotation.
   - Source : `m-polaire`

5. Deux flèches de taille 0,5 sont alignées. Quelle est la probabilité, sachant qu’elle vaut le carré de la taille de la somme ?
   - 25 %
   - ✔ **100 %**
   - 50 %
   - 0 %
   - Explication : Alignées, la somme a pour taille 1, et 1² = 1, soit 100 %. Opposées, la somme est nulle : 0 %.
   - Source : `m-fleches`

### Aller plus loin (`maths-3`, après la section `m-revision`)

1. Pourquoi écrit-on |α|² et non α² pour la probabilité d’une amplitude ?
   - Parce que α est toujours un nombre réel
   - Parce que |α|² est toujours égal à 1
   - ✔ **Parce que α² peut être négatif ou complexe, alors que |α|² est toujours un réel positif**
   - Parce que α² est toujours supérieur à 1
   - Explication : Si α est complexe, α² peut valoir par exemple −1, ce qui ne peut pas être une probabilité. Le carré du module est toujours un réel positif.
   - Source : `m-usages`

2. Pour l’amplitude d’un qubit, à quoi sert la phase ?
   - ✔ **Elle ne change pas la mesure directe, mais décide des interférences**
   - Elle fixe directement la probabilité de mesurer 0
   - Elle donne le nombre de qubits utilisés
   - Elle ne sert à rien tant qu’on ne mesure pas
   - Explication : Le module donne la probabilité. La phase ne change rien à la mesure directe, mais décide des interférences.
   - Source : `m-usages`

3. Deux nombres complexes de même module et d’angles opposés, à 180° d’écart : que vaut leur somme ?
   - ✔ **0**
   - Le double de leur module
   - 1
   - Leur module
   - Explication : Ils s’annulent : c’est l’interférence destructive.
   - Source : `m-fleches`

4. En dehors du quantique, où le cours dit-il qu’on retrouve les nombres complexes ?
   - ✔ **En électricité et dans l’étude des ondes**
   - En cuisine et en couture
   - Dans le seul calcul de la cylindrée
   - En mécanique automobile uniquement
   - Explication : On retrouve aussi les nombres complexes en électricité et dans l’étude des ondes, où la phase décrit un décalage.
   - Source : `m-usages`

## Mythologie

### Les origines (`myth-1`, après la section `my-guerre`)

1. Que veut dire « Chaos » chez les Grecs ?
   - Le premier dieu, créateur du monde
   - ✔ **Un grand vide béant, où rien n’existe encore**
   - Le royaume des morts
   - Un grand désordre où tout se mélange
   - Explication : Le mot ne veut pas dire « désordre » : c’est un grand vide béant, où rien n’existe encore.
   - Source : `my-origines`

2. Qui Ouranos enferme-t-il dans le Tartare dès leur naissance ?
   - Les Titans et les Cyclopes
   - ✔ **Les Cyclopes et les Hécatonchires**
   - Seulement Cronos
   - Les douze Titans
   - Explication : Ouranos trouve les Cyclopes et les Hécatonchires monstrueux et les jette dans le Tartare. Il ne touche pas aux Titans.
   - Source : `my-origines`

3. Qui détrône Ouranos, avec une faucille fabriquée par Gaïa ?
   - ✔ **Cronos, le plus jeune des Titans**
   - Zeus
   - Océan
   - Japet
   - Explication : Cronos tend une embuscade à son père, le mutile et prend le pouvoir à sa place.
   - Source : `my-origines`

4. Comment Zeus échappe-t-il à Cronos, qui avale ses enfants ?
   - ✔ **Rhéa donne à Cronos une pierre emmaillotée à la place du bébé**
   - Gaïa le fait disparaître sous la terre
   - Hadès le sauve en le déguisant
   - Zeus se cache dans le Tartare
   - Explication : Rhéa accouche en cachette en Crète. Cronos avale la pierre sans vérifier, et Zeus grandit caché.
   - Source : `my-cronos`

5. Combien de temps dure la Titanomachie, la guerre entre les jeunes dieux et les Titans ?
   - Cent ans
   - Un an
   - ✔ **Dix ans**
   - Trois ans
   - Explication : La libération des enfants de Cronos déclenche une guerre de dix ans. Les Titans perdent et sont enfermés dans le Tartare.
   - Source : `my-guerre`

### Les dieux et les Enfers (`myth-2`, après la section `my-persephone`)

1. Pourquoi Hadès n’est-il pas compté parmi les douze dieux de l’Olympe ?
   - ✔ **Il vit aux Enfers**
   - Il refuse de siéger au conseil
   - Il n’est pas le frère de Zeus
   - Il est mort dans la guerre contre les Titans
   - Explication : Hadès est frère de Zeus, mais il vit aux Enfers, donc on ne le compte pas parmi les douze.
   - Source : `my-olympe`

2. Quelle déesse naît toute armée de la tête de Zeus ?
   - ✔ **Athéna**
   - Héra
   - Artémis
   - Aphrodite
   - Explication : Athéna, déesse de la sagesse et de la stratégie militaire, est née tout armée de la tête de Zeus.
   - Source : `my-olympe`

3. Quel est le rôle de Charon aux Enfers ?
   - Juge des âmes
   - Roi des Enfers
   - ✔ **Passeur : il se fait payer par une pièce posée sur la bouche du défunt**
   - Gardien de l’entrée : il empêche les morts de ressortir
   - Explication : Charon est le passeur. Le gardien de l’entrée est Cerbère, le chien à trois têtes.
   - Source : `my-enfers`

4. Qui sont les trois juges des Enfers ?
   - Hadès, Perséphone et Minos
   - ✔ **Minos, Rhadamanthe et Éaque**
   - Rhadamanthe, Sisyphe et Tantale
   - Minos, Charon et Cerbère
   - Explication : Trois juges examinent les âmes : Minos, Rhadamanthe et Éaque.
   - Source : `my-enfers`

5. Où finit la grande majorité des morts, les gens ordinaires ?
   - ✔ **Dans les Prairies d’Asphodèles, sans récompense ni punition**
   - Aux Champs Élysées
   - Sur l’Olympe
   - Dans le Tartare
   - Explication : Les justes vont aux Champs Élysées, les grands criminels et les Titans au Tartare. Les gens ordinaires finissent dans les Prairies d’Asphodèles.
   - Source : `my-enfers`

6. Pourquoi Perséphone doit-elle passer une partie de l’année aux Enfers ?
   - Zeus l’a condamnée pour avoir désobéi
   - Déméter l’y envoie pour protéger les récoltes
   - Elle a promis à Hadès de revenir chaque hiver
   - ✔ **Elle a mangé des grains de grenade aux Enfers, ce qui la lie à ce monde**
   - Explication : Perséphone a mangé des grains de grenade aux Enfers. Le compromis : une partie de l’année chez Hadès (l’hiver), le reste avec sa mère.
   - Source : `my-persephone`

### Les héros (`myth-3`, après la section `my-persee`)

1. Qui est Minos ?
   - Le constructeur du Labyrinthe
   - Le roi d’Athènes, père de Thésée
   - Le monstre mi-homme mi-taureau
   - ✔ **Un roi de Crète, fils de Zeus et d’Europe, devenu juge des Enfers**
   - Explication : Minos est un roi de Crète. Le Minotaure est le monstre, et c’est Dédale qui construit le Labyrinthe.
   - Source : `my-minos`

2. Que donne Ariane à Thésée pour sortir du Labyrinthe ?
   - Une épée et des sandales
   - Une carte du Labyrinthe
   - ✔ **Une pelote de fil qu’il déroule derrière lui**
   - Un bouclier poli
   - Explication : Ariane lui donne une pelote de fil qu’il déroule derrière lui pour retrouver la sortie. L’épée et les sandales, c’est ce qu’Égée a caché sous un rocher.
   - Source : `my-thesee`

3. Pourquoi la mer Égée porte-t-elle ce nom ?
   - Égée y a construit la flotte de Thésée
   - Égée y a été enterré avec ses richesses
   - Thésée y a tué le Minotaure
   - ✔ **Égée s’y jette en voyant des voiles noires, croyant son fils Thésée mort**
   - Explication : Thésée oublie de hisser les voiles blanches. Égée voit des voiles noires, croit son fils mort et se jette dans la mer.
   - Source : `my-thesee`

4. Quelle prophétie pousse Acrisios à enfermer sa fille Danaé ?
   - Son royaume sera détruit par la mer
   - ✔ **Il sera tué par son petit-fils**
   - Zeus le punira de son orgueil
   - Sa fille épousera un monstre
   - Explication : Un oracle annonce à Acrisios, roi d’Argos, qu’il sera tué par son petit-fils. La prophétie se réalise par accident, lors de jeux.
   - Source : `my-persee`

5. Comment Persée évite-t-il de croiser le regard de Méduse ?
   - Il l’approche les yeux fermés
   - ✔ **Il ne la regarde que dans le reflet de son bouclier**
   - Il porte un casque sans fente
   - Il attend qu’elle dorme
   - Explication : Persée approche en ne la regardant que dans le reflet de son bouclier poli, offert par Athéna.
   - Source : `my-persee`

6. Qu’a de particulier Méduse parmi les trois Gorgones ?
   - Elle est la seule à avoir des serpents à la place des cheveux
   - Elle est la seule à pétrifier du regard
   - Elle est la fille de Zeus
   - ✔ **Elle est la seule des trois à être mortelle**
   - Explication : Les Gorgones ont toutes des serpents à la place des cheveux et un regard qui change en pierre, mais Méduse est la seule mortelle.
   - Source : `my-persee`

### Pour réviser (`myth-4`, après la section `my-reviser`)

1. Quel est le nom romain de Zeus ?
   - ✔ **Jupiter**
   - Neptune
   - Mars
   - Saturne
   - Explication : Zeus devient Jupiter chez les Romains.
   - Source : `my-romains`

2. Quel dieu grec s’appelle Mars chez les Romains ?
   - Hermès
   - Apollon
   - ✔ **Arès**
   - Héphaïstos
   - Explication : Arès, dieu de la guerre brute, devient Mars.
   - Source : `my-romains`

3. Quel est le nom romain d’Aphrodite ?
   - ✔ **Vénus**
   - Diane
   - Cérès
   - Junon
   - Explication : Aphrodite, déesse de l’amour, devient Vénus.
   - Source : `my-romains`

4. Quel dieu garde le même nom chez les Grecs et chez les Romains ?
   - Éros
   - ✔ **Apollon**
   - Hermès
   - Hadès
   - Explication : Dans la table, Apollon s’appelle Apollon dans les deux langues.
   - Source : `my-romains`

5. Quel est le nom romain de Cronos ?
   - Neptune
   - Pluton
   - ✔ **Saturne**
   - Jupiter
   - Explication : Cronos devient Saturne. Hadès devient Pluton, Poséidon devient Neptune.
   - Source : `my-romains`

## Impression 3D

### Séance 1 · Comprendre (`i3-1`, après la section `i3-revision1`)

1. Quel est le terme officiel de l’impression 3D ?
   - La stéréolithographie
   - La modélisation numérique
   - La fabrication soustractive
   - ✔ **La fabrication additive**
   - Explication : L’impression 3D ajoute de la matière par fines couches empilées, à partir d’un modèle numérique. Le terme officiel est fabrication additive.
   - Source : `i3-intro`

2. Que décrit un fichier STL ?
   - Le volume plein de l’objet, avec son remplissage
   - Le matériau et la température à utiliser
   - La liste des mouvements de la machine
   - ✔ **Seulement la surface de l’objet, avec une multitude de petits triangles**
   - Explication : Un STL ne décrit que la surface. Le G-code, produit par le slicer, est la liste des mouvements.
   - Source : `i3-chaine`

3. Dans l’analogie du gâteau, que représente le G-code ?
   - Le four
   - La photo du gâteau
   - Le moule
   - ✔ **La recette pas à pas que la machine suit sans réfléchir**
   - Explication : Le STL est la photo du gâteau, le G-code est la recette. Si la recette est mauvaise, la machine l’exécute quand même.
   - Source : `i3-chaine`

4. Avec une buse de 0,4 mm, quelle épaisseur de couche est un bon réglage de départ ?
   - ✔ **0,2 mm**
   - 0,02 mm
   - 1 mm
   - 0,4 mm
   - Explication : Avec une buse de 0,4 mm, 0,2 mm est un bon réglage de départ.
   - Source : `i3-couches`

5. Pourquoi imprime-t-on un crochet couché plutôt que debout ?
   - Pour que le crochet refroidisse plus vite
   - ✔ **La liaison entre couches est plus faible : l’effort ne doit pas les séparer**
   - Pour économiser du fil
   - Parce que la machine ne sait pas imprimer en hauteur
   - Explication : La pièce est anisotrope : elle casse plus facilement entre les couches, comme du bois qui se fend dans le sens des fibres.
   - Source : `i3-couches`

### Séance 2 · Choisir (`i3-2`, après la section `i3-revision2`)

1. Quelles sont les deux familles de machines qu’on croise surtout à la maison ?
   - Le fil fondu et le jet de liant
   - ✔ **Le fil fondu (FDM) et la résine**
   - Le frittage laser et la résine
   - Le dépôt d’énergie et le fil fondu
   - Explication : Toutes les machines se rangent en sept catégories, mais à la maison on croise surtout le fil fondu (1) et la résine (2).
   - Source : `i3-familles`

2. Pourquoi la résine demande-t-elle plus de précautions que le fil ?
   - Parce qu’elle ne peut pas être lavée
   - ✔ **Non durcie, elle contient des monomères dangereux par contact et inhalation**
   - Parce qu’elle produit des pièces plus fragiles
   - Parce qu’elle chauffe à plus de 400 °C
   - Explication : Tant qu’elle n’est pas complètement durcie, la résine contient des monomères dangereux. L’INRS recommande un poste ventilé ou fermé et des gants.
   - Source : `i3-resine`

3. Quel critère d’achat supprime « la principale galère des débutants » ?
   - ✔ **La calibration automatique du plateau**
   - Un volume d’impression de 25 cm
   - Un écran couleur
   - Un prix inférieur à 200 €
   - Explication : La calibration automatique du plateau est le premier critère de la liste.
   - Source : `i3-achat`

4. Que provoque un fil qui a pris l’humidité ?
   - Une impression plus rapide
   - ✔ **Des crépitements, des bulles, des fils et une surface granuleuse**
   - Une pièce plus solide
   - Un changement de couleur uniquement
   - Explication : À la chauffe, l’eau se vaporise : crépitements, bulles, fils, surface granuleuse.
   - Source : `i3-materiaux`

5. Comment protéger les bobines de l’humidité ?
   - Les chauffer avant chaque rangement
   - Les laisser sur l’imprimante en permanence
   - Les ranger près d’une fenêtre
   - ✔ **Les ranger en boîte hermétique avec un déshydratant**
   - Explication : Remède : bobines en boîte hermétique avec déshydratant, et séchage si besoin selon le fabricant.
   - Source : `i3-materiaux`

### Séance 3 · Installer en sécurité (`i3-3`, après la section `i3-revision3`)

1. Parmi ces emplacements, lequel faut-il éviter ?
   - Un meuble stable et rigide
   - Une pièce aérable et peu occupée
   - Une surface qui ne brûle pas facilement
   - ✔ **La chambre**
   - Explication : À éviter : chambre, juste à côté du bureau, cuisine, près de rideaux ou de papiers, salle de bain humide, dehors, passage des animaux.
   - Source : `i3-installer`

2. Que dit le cours sur les émissions du PLA ?
   - Il n’émet rien
   - Il n’émet que des gaz, pas de particules
   - Il émet plus que l’ABS
   - ✔ **Il en émet, en général moins que l’ABS : il faut quand même aérer**
   - Explication : En fondant le plastique, la machine libère des particules ultrafines et des composés organiques volatils, même avec du PLA, qui en émet en général moins que l’ABS.
   - Source : `i3-securite`

3. Que se passe-t-il lors d’un emballement thermique ?
   - La buse se bouche et la machine s’arrête
   - ✔ **Le capteur de température lâche : la machine croit être froide et chauffe sans fin**
   - Le plateau se décolle en pleine impression
   - Le ventilateur tourne trop vite
   - Explication : C’est le scénario à connaître : il faut vérifier que la protection correspondante existe.
   - Source : `i3-securite`

4. Pourquoi les chutes de fil sont-elles dangereuses pour un lapin ?
   - Elles sont toxiques au simple contact
   - ✔ **Il peut les ronger et les avaler : risque d’obstruction digestive**
   - Elles lui brûlent les pattes
   - Elles attirent les insectes
   - Explication : Un lapin ronge et peut avaler : il faut ramasser tout de suite les chutes, supports et purges.
   - Source : `i3-animaux`

5. Pourquoi un objet imprimé n’est-il pas de la vaisselle ?
   - Il rend la nourriture amère
   - ✔ **Les rainures entre les couches retiennent résidus et bactéries et se nettoient mal**
   - Il est toujours trop lourd
   - Le plastique fond au contact de l’eau
   - Explication : Les rainures entre les couches retiennent résidus et bactéries, les additifs sont souvent inconnus, et la buse en laiton n’est pas adaptée au contact alimentaire.
   - Source : `i3-contact`

### Séance 4 · Réussir (`i3-4`, après la section `i3-revision4`)

1. Que signifie « ND » dans une licence Creative Commons ?
   - Interdit de partager le modèle
   - Demande de citer l’auteur
   - ✔ **Interdit les versions modifiées**
   - Interdit l’usage commercial
   - Explication : « BY » demande de citer l’auteur, « NC » interdit l’usage commercial, « ND » interdit les versions modifiées.
   - Source : `i3-modeles`

2. Quel remplissage le cours donne-t-il comme réglage de départ ?
   - ✔ **10 à 20 %**
   - 50 à 60 %
   - 0 %
   - 100 %
   - Explication : Le tableau des réglages donne 10 à 20 % de remplissage, 2 à 3 parois et une hauteur de couche de 0,2 mm.
   - Source : `i3-slicer`

3. À partir de quel angle par rapport à la verticale un support devient-il utile, en repère courant ?
   - Environ 15°
   - Environ 5°
   - ✔ **Environ 45°**
   - Environ 90°
   - Explication : Au-delà d’environ 45° par rapport à la verticale, un support devient utile (cela dépend de la machine et du fil).
   - Source : `i3-supports`

4. Comment doit être le fil sur le plateau pour une bonne première couche ?
   - Collé avec de la colle
   - Posé sans toucher le plateau
   - ✔ **Légèrement écrasé**
   - Très écrasé, jusqu’à être transparent
   - Explication : Presque tout se joue au début : le fil doit être légèrement écrasé sur le plateau.
   - Source : `i3-premiere`

5. Quel jeu laisser entre deux pièces qui s’emboîtent, comme point de départ ?
   - ✔ **Environ 0,2 à 0,4 mm**
   - Environ 2 mm
   - Environ 5 mm
   - 0 mm
   - Explication : C’est un point de départ, à ajuster sur ta machine.
   - Source : `i3-modeles`

### Séance 5 · Dépanner et budget (`i3-5`, après la section `i3-revision5`)

1. Quelle méthode de dépannage le cours recommande-t-il ?
   - ✔ **Un seul changement à la fois, puis un petit test**
   - Remplacer d’abord la machine
   - Changer tous les réglages d’un coup
   - Ne rien toucher et recommencer
   - Explication : Si tu changes trois paramètres, tu ne sauras pas lequel a agi.
   - Source : `i3-depannage`

2. Quel est le coût de matière d’une pièce de 25 g avec une bobine à 20 €/kg ?
   - 5 €
   - 0,05 €
   - ✔ **0,50 €**
   - 2,50 €
   - Explication : 25 g = 0,025 kg, et 0,025 × 20 = 0,50 €.
   - Source : `i3-cout`

3. Quel est le coût d’électricité de 5 heures à 100 W, avec un kWh à 0,20 € ?
   - 1 €
   - ✔ **0,10 €**
   - 0,01 €
   - 0,50 €
   - Explication : 5 h × 0,1 kW = 0,5 kWh, et 0,5 × 0,20 = 0,10 €.
   - Source : `i3-cout`

4. Pour laquelle de ces pièces le cours déconseille-t-il l’impression maison ?
   - Un porte-clés
   - Un patin souple en TPU
   - ✔ **Une pièce de freinage de moto**
   - Un support de téléphone
   - Explication : Pas de pièce maison pour ce qui engage la sécurité : freinage ou direction de la moto, charge au-dessus de la tête, électricité sur secteur.
   - Source : `i3-projets`

5. Que vérifie-t-on avant chaque impression, selon le tableau d’entretien ?
   - Le filtre du caisson
   - Le changement de la buse
   - ✔ **Plateau propre, buse sans amas, rien dans les axes**
   - La tension des courroies et le graissage
   - Explication : Avant chaque impression : plateau propre, buse sans amas, rien dans les axes. Courroies, vis, ventilateurs et graissage se contrôlent régulièrement ; la buse se change au besoin.
   - Source : `i3-entretien`

## Électronique

### Séance 1 · Le circuit et la loi d’Ohm (`el-1`, après la section `el-revision1`)

1. Quelle est la différence entre l’électricité et l’électronique, selon le cours ?
   - L’électricité est dangereuse, l’électronique ne l’est jamais
   - ✔ **L’électricité transporte surtout de l’énergie ; l’électronique traite de l’information avec des courants souvent faibles**
   - L’électricité est en continu, l’électronique en alternatif
   - L’électronique n’utilise pas de pile
   - Explication : Un grille-pain, c’est de l’électricité ; le circuit qui règle un tensiomètre, c’est de l’électronique.
   - Source : `el-intro`

2. Qu’est-ce qu’un court-circuit ?
   - Une résistance trop forte
   - ✔ **Relier directement le + au − sans récepteur**
   - Un interrupteur ouvert
   - Une pile déchargée
   - Explication : Plus rien ne freine le courant : le fil et la pile chauffent, avec un risque de brûlure ou de feu.
   - Source : `el-intro`

3. Quelle grandeur se mesure en ohms ?
   - Le courant
   - La tension
   - La puissance
   - ✔ **La résistance**
   - Explication : Tension : volt. Courant : ampère. Résistance : ohm. La puissance se mesure en watts.
   - Source : `el-grandeurs`

4. 5 V aux bornes de 330 Ω : quel courant ?
   - Environ 1,5 A
   - ✔ **Environ 15 mA**
   - Environ 66 mA
   - Environ 1,5 mA
   - Explication : I = U ÷ R = 5 ÷ 330 = 0,015 A, soit 15 mA.
   - Source : `el-ohm`

5. Deux résistances de 1 kΩ en parallèle : quelle résistance totale ?
   - ✔ **500 Ω**
   - 2 kΩ
   - 250 Ω
   - 1 kΩ
   - Explication : En parallèle, (R1 × R2) ÷ (R1 + R2) = 1 000 000 ÷ 2 000 = 500 Ω, plus petite que la plus petite des deux.
   - Source : `el-serie`

### Séance 2 · Les composants (`el-2`, après la section `el-revision2`)

1. Quel symbole désigne une diode qui émet de la lumière ?
   - ✔ **La LED**
   - Le condensateur
   - Le transistor NPN
   - La masse
   - Explication : Une LED est une diode qui émet de la lumière.
   - Source : `el-symboles`

2. Une résistance porte les anneaux marron, noir, rouge, or. Quelle est sa valeur ?
   - 10 Ω à ± 5 %
   - ✔ **1 kΩ à ± 5 %**
   - 100 Ω à ± 5 %
   - 10 kΩ à ± 5 %
   - Explication : 1, 0, puis × 100 : 1 000 Ω. L’anneau or indique ± 5 %.
   - Source : `el-code`

3. Quelle est la constante de temps d’un condensateur de 100 µF à travers 10 kΩ ?
   - ✔ **1 seconde**
   - 1 000 secondes
   - 10 secondes
   - 0,1 seconde
   - Explication : τ = R × C = 10 000 × 0,0001 = 1 seconde.
   - Source : `el-condo`

4. Pourquoi faut-il toujours une résistance en série avec une LED ?
   - Parce qu’une LED n’a pas de sens de montage
   - Pour qu’elle brille moins longtemps
   - Pour changer sa couleur
   - ✔ **Une fois sa tension de seuil atteinte, son courant grimpe très vite**
   - Explication : Une LED ne se comporte pas comme une résistance : sans limitation, le courant la détruit.
   - Source : `el-led`

5. Quelle patte d’une LED est l’anode ?
   - La patte longue, vers le −
   - La patte courte, vers le +
   - ✔ **La patte longue, vers le +**
   - Les deux pattes sont équivalentes
   - Explication : Patte longue = anode (vers le +) ; patte courte et méplat = cathode (vers le −).
   - Source : `el-led`

### Séance 3 · Transistor, logique et capteurs (`el-3`, après la section `el-revision3`)

1. Comment appelle-t-on la patte de commande d’un transistor NPN ?
   - L’émetteur
   - Le collecteur
   - ✔ **La base**
   - L’anode
   - Explication : Un petit courant dans la base autorise un courant bien plus grand entre collecteur et émetteur.
   - Source : `el-transistor`

2. Pourquoi place-t-on une diode de roue libre aux bornes d’un moteur ?
   - Pour limiter le courant de démarrage
   - ✔ **Pour absorber le pic de tension qui apparaît à la coupure**
   - Pour faire tourner le moteur plus vite
   - Pour remplacer la résistance
   - Explication : Un moteur, un relais ou une électrovanne renvoie un pic de tension à la coupure ; la diode est montée à l’envers par rapport à l’alimentation.
   - Source : `el-transistor`

3. Une porte ET reçoit A = 1 et B = 0. Quelle est la sortie ?
   - ✔ **0**
   - Elle est indéterminée
   - Elle dépend de la tension
   - 1
   - Explication : Il faut les deux entrées à 1 pour que la sortie d’un ET soit à 1.
   - Source : `el-logique`

4. Que donne un pont diviseur sous 5 V avec deux résistances égales ?
   - 0 V
   - ✔ **2,5 V**
   - 10 V
   - 5 V
   - Explication : U sortie = U alim × R bas ÷ (R haut + R bas) : avec deux résistances égales, la moitié.
   - Source : `el-capteurs`

5. Quand la lumière augmente, que fait la tension de sortie du montage à photorésistance ?
   - Elle ne change pas
   - Elle baisse, car la photorésistance augmente
   - Elle s’inverse
   - ✔ **Elle monte, car la photorésistance diminue**
   - Explication : Plus il y a de lumière, plus la photorésistance diminue, et plus la tension de sortie monte.
   - Source : `el-capteurs`

### Séance 4 · Monter chez soi en sécurité (`el-4`, après la section `el-revision4`)

1. Que se passe-t-il si les deux pattes d’une résistance sont dans la même demi-rangée de la platine ?
   - La résistance fonctionne normalement
   - Le courant est divisé par deux
   - La résistance chauffe plus
   - ✔ **Elles sont reliées entre elles : la résistance est court-circuitée**
   - Explication : Sous les trous, des lamelles métalliques relient les trous d’une demi-rangée.
   - Source : `el-bread`

2. Comment branche-t-on le multimètre pour mesurer une tension ?
   - Sur le secteur
   - Directement aux bornes de la pile, sans composant
   - ✔ **En parallèle, aux bornes**
   - En série, en ouvrant le circuit
   - Explication : Tension : en parallèle. Courant : en série, en ouvrant le circuit.
   - Source : `el-multi`

3. Au-delà de quelle tension une tension est-elle potentiellement mortelle, selon l’INRS cité dans le cours ?
   - ✔ **50 V**
   - 5 V
   - 500 V
   - 12 V
   - Explication : L’INRS rappelle qu’au-delà de 50 V une tension est potentiellement mortelle, et qu’un courant de 40 mA peut tuer.
   - Source : `el-securite`

4. Que fait-on d’une batterie lithium gonflée ?
   - On la perce pour laisser sortir le gaz
   - On la jette à la poubelle
   - ✔ **On ne la recharge pas, et on l’apporte en point de collecte**
   - On la recharge lentement
   - Explication : Ne jamais recharger une batterie lithium gonflée, déformée, percée ou qui fuit ; en fin de vie : point de collecte, jamais la poubelle.
   - Source : `el-securite`

5. Pourquoi éviter de respirer les fumées de soudure ?
   - Elles viennent surtout de l’étain, qui est toxique à froid
   - ✔ **Elles viennent surtout du flux ; la colophane peut provoquer un asthme allergique**
   - Elles sont sans danger avec un fer à 250 °C
   - Elles ne sont dangereuses que pour les animaux
   - Explication : Les fumées viennent surtout du flux. L’INRS conseille l’alliage sans plomb, le captage des fumées, et ni nourriture ni boisson au poste.
   - Source : `el-souder`

### Séance 5 · Programmer un microcontrôleur (`el-5`, après la section `el-revision5`)

1. Quelle est la différence entre setup() et loop() ?
   - setup lit les capteurs, loop commande les sorties
   - ✔ **setup s’exécute une fois au démarrage ; loop se répète sans fin**
   - Les deux s’exécutent une seule fois
   - setup se répète sans fin ; loop s’exécute une fois
   - Explication : Dans le programme de clignotement, pinMode est dans setup, et allumer puis éteindre est dans loop.
   - Source : `el-programme`

2. Quel courant maximal le cours donne-t-il par broche d’un Uno R3 ?
   - 2 A
   - 2 mA
   - ✔ **20 mA**
   - 200 mA
   - Explication : Au-delà, passer par un transistor.
   - Source : `el-micro`

3. Avec analogWrite(9, 64), quel est environ le rapport cyclique ?
   - 50 %
   - 75 %
   - ✔ **25 %**
   - 64 %
   - Explication : analogWrite accepte de 0 à 255 : 64 ÷ 255, soit environ 25 %.
   - Source : `el-pwm`

4. analogRead renvoie 512 sur un Uno R3. Quelle tension cela représente-t-il ?
   - Environ 0,5 V
   - ✔ **Environ 2,5 V**
   - Environ 5 V
   - Environ 512 V
   - Explication : analogRead donne une valeur de 0 à 1023 : 512 correspond à environ la moitié de 5 V.
   - Source : `el-pwm`

5. Peut-on brancher directement un petit moteur sur une broche de la carte ?
   - Oui, avec une LED en série
   - ✔ **Non : il demande trop de courant**
   - Oui, avec un condensateur
   - Oui, si la tension est de 5 V
   - Explication : Il faut un transistor, une diode de roue libre et une alimentation adaptée.
   - Source : `el-micro`

