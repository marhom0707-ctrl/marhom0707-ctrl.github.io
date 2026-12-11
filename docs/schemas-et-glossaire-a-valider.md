# Schémas interactifs et glossaire : à valider

Rien de ce qui suit n'est dans le site. Chaque ligne vient du texte des cours ; rien n'est inventé. Pour chaque ligne, répondre : **gardé**, **à modifier** (avec la modification) ou **supprimé**.

---

## A. Schémas interactifs

### A.1 Ce qui existe déjà (conservé tel quel)

| Cours | Sections avec schéma manipulable |
|---|---|
| Automobile | cycle, physique, distribution, jeu, huile, refroidissement, transmission, freins, alimentation, direction, suspension, echappement, electricite |
| Moto | mo-vue, mo-transmission, mo-moteur, mo-regime, mo-mono |
| Cryptographie | c-enigma, c-cesar, c-vigenere, c-rsa, c-qubit |
| Mathématiques | m-calcul, m-plan, m-polaire, m-fleches |
| Impression 3D | i3-machine, i3-couches, i3-familles, i3-materiaux, i3-slicer, i3-supports, i3-premiere, i3-depannage, i3-cout |
| Électronique | el-intro, el-ohm, el-serie, el-symboles, el-code, el-condo, el-led, el-transistor, el-logique, el-capteurs, el-bread, el-multi, el-programme, el-pwm, el-depannage |
| Mythologie | schémas fixes seulement (my-origines, my-cronos, my-guerre, my-enfers, my-persephone, my-thesee) |
| Major System, échecs, solfège | exercices propres à chaque cours |

### A.2 Schémas nouveaux proposés

Tous reprennent des données déjà écrites dans le cours. Aucun ne demande de texte nouveau, sauf mention contraire.

| N° | Cours · section | Ce que fait le lecteur | Données utilisées |
|---|---|---|---|
| 1 | Automobile · cycle | Clique sur une pièce du moteur (piston, bielle, vilebrequin, soupapes, bougie) : elle s'allume sur le schéma et son rôle s'affiche. | La légende du cours, mot pour mot. |
| 2 | Automobile · (début du cours) | Vue d'ensemble de la voiture : clique sur un système (moteur, transmission, freins, direction, suspension, échappement, électricité) : une phrase du cours et un lien vers le chapitre. | Une phrase d'introduction de chaque chapitre, mot pour mot. |
| 3 | Automobile · refroidissement, électricité, huile, transmission | « Symptôme → cause » : choisir un symptôme dans une liste, voir la cause listée dans le cours. Même principe que le dépannage de l'impression 3D. | Les tableaux de diagnostic déjà présents. |
| 4 | Cryptographie · c-vigenere | Chiffrement pas à pas : lettre du message, lettre de la clé, décalage, lettre obtenue, une étape à la fois. | Le mécanisme et l'exemple du cours (clé LOUP). |
| 5 | Cryptographie · (nouvelle section ou schéma en fin de cours) | Frise chronologique cliquable : Al-Kindi (IXe s.), César, Vigenère (XVIe s.), Babbage (1854), Kasiski (1863), Rejewski (1932), Bomba (1938), Bletchley Park (1939-1940), RSA (1977), Shor (1994), NIST (2024). Un clic affiche la phrase du cours. | Les dates et phrases déjà écrites. |
| 6 | Mythologie · my-origines à my-enfers | Arbre généalogique cliquable : Chaos, Gaïa, Ouranos, les trois groupes d'enfants (Titans, Cyclopes, Hécatonchires), Cronos, les Olympiens, les Enfers. Un clic sur un nom affiche la carte correspondante. | Les cartes et phrases déjà écrites. |
| 7 | Mythologie · my-romains | Association noms grecs / noms romains : relier chaque dieu grec à son nom romain, avec correction. | Le tableau du cours. |
| 8 | Mythologie · my-persephone | Curseur « combien de temps aux Enfers » qui montre les deux versions du cours (un tiers de l'année, la moitié de l'année). | Les deux versions déjà dans le cours. |

### A.3 Idées écartées ou à ton accord

| Idée | Pourquoi elle n'est pas dans la liste |
|---|---|
| Enigma complète avec les rotors | Demande les tables de câblage des rotors, absentes du cours. À ajouter seulement si tu les fournis. |
| RSA avec calcul pas à pas | Demande un exemple chiffré (petits nombres) absent du cours. Même condition. |
| Montage d'un circuit libre en électronique | Ce serait un outil nouveau, pas un schéma du cours. |

---

## B. Glossaire

Définition = phrase du cours, copiée mot pour mot. Un clic sur le terme ouvre la section. Les ids d'automobile n'ont pas de préfixe.

**Marqueurs.** Les lignes marquées (faible) ont une phrase qui définit mal le terme : proposer une autre phrase du cours, ou supprimer.

### Automobile

| Terme | Définition | Section |
|---|---|---|
| Cylindre | Le cylindre est le tube fixe, le piston est la pièce qui coulisse dedans. | configs |
| Temps (cycle à quatre temps) | Un temps, c’est une course du piston, de haut en bas ou de bas en haut. | cycle |
| Volant moteur | C’est un disque lourd fixé au bout du vilebrequin. | volant |
| Moment d’inertie, vitesse angulaire | J est le moment d’inertie : il dit comment la masse est répartie autour de l’axe. ω est la vitesse angulaire : tr/min ÷ 60 × 2π. | physique |
| Distribution | L’ensemble, avec la courroie ou la chaîne qui le fait tourner, s’appelle la distribution. | distribution |
| Came | Une came, c’est une bosse sur un axe qui tourne : elle pousse la soupape au bon moment, et un ressort la referme. | distribution |
| Arbre à cames | L’axe s’appelle l’arbre à cames. | distribution |
| Jeu aux soupapes | Cette réserve est un petit espace laissé à froid entre la came et la tige : le jeu aux soupapes. | jeu |
| Pompe à huile | C’est une pompe à huile, entraînée par le vilebrequin ou par la chaîne, qui la fait monter. | huile |
| Thermostat | C’est une vanne qui contient de la cire, scellée dans une petite capsule. | refroidissement |
| Radiateur (faible) | De fines ailettes laissent passer l’air, qui emporte la chaleur du liquide. | refroidissement |
| Motoventilateur (faible) | Aspire l’air à travers le radiateur quand la voiture roule trop lentement pour qu’il passe seul. | refroidissement |
| Embrayage (faible) | Sans embrayage, le moteur serait relié en permanence aux roues. | transmission |
| Synchro | Entre les deux, une bague conique, le synchro, frotte comme un petit embrayage et amène les deux pièces à la même vitesse. | transmission |
| Baladeur | Quand tu bouges le levier, une pièce appelée le baladeur, qui glisse sur l’arbre mais tourne avec lui, vient s’accrocher au pignon choisi et le solidarise avec l’arbre. | transmission |
| Différentiel | Le différentiel répartit la puissance entre les roues tout en les laissant tourner chacune à son rythme. | transmission |
| Différentiel autobloquant | Pour y remédier, un différentiel autobloquant (ou à glissement limité) utilise le même principe que l’embrayage : des disques qui frottent relient les deux côtés, d’autant plus fort que les roues tournent à des vitesses différentes. | transmission |
| Servofrein (faible) | Le servofrein est le boîtier rond derrière la pédale. | freins |
| Fading | Si les freins surchauffent, par exemple dans une longue descente, les plaquettes perdent de leur efficacité : c’est le fading. | freins |
| Frein moteur (faible) | On rétrograde pour que le moteur retienne la voiture. | freins |
| ABS | L’ABS relâche très brièvement la pression d’une roue sur le point de se bloquer, puis la reprend, plusieurs fois par seconde. | freins |
| Papillon | Le volet s’appelle le papillon. | alimentation |
| Mélange stœchiométrique | On l’appelle le mélange stœchiométrique, ou lambda = 1. | alimentation |
| Sonde lambda | La sonde lambda, placée dans l’échappement, mesure l’oxygène qui reste après la combustion. | alimentation |
| Calculateur (ECU) (faible) | Le calculateur (ou ECU) est un petit ordinateur. | alimentation |
| PWM (voiture) | Il utilise donc la modulation de largeur d’impulsion (PWM) : il ouvre et ferme l’interrupteur très vite, et c’est la proportion de temps passée « allumé » qui règle la puissance moyenne. | alimentation |
| Bus CAN | Plutôt que de tirer un fil entre chaque paire, ils sont tous branchés sur la même paire de fils torsadés, le bus CAN. | alimentation |
| Crémaillère | Le volant fait tourner une colonne, au bout de laquelle un petit pignon engrène avec une barre dentée, la crémaillère. | direction |
| Parallélisme | Le parallélisme : si les deux roues ne sont pas parfaitement réglées l’une par rapport à l’autre, elles se « battent » et les pneus s’usent de façon anormale sur un bord. | direction |
| Barre antiroulis | La barre antiroulis est une barre de métal en U qui relie les deux roues d’un même essieu à travers la caisse. | suspension |
| Catalyseur | Le catalyseur est un bloc en céramique traversé de milliers de petits canaux en nid d’abeille, recouverts d’une fine couche de métaux précieux (platine, palladium, rhodium). | echappement |
| Filtre à particules (faible) | Le filtre à particules (FAP, ou DPF) l’arrête. | echappement |
| Alternateur | Quand le moteur tourne, la courroie entraîne l’alternateur, dont la poulie est plus petite que celle du vilebrequin (rapport de l’ordre de 2,5) : à 800 tr/min moteur, il tourne déjà à environ 2 000 tr/min. | electricite |
| Démarreur | Le démarreur, un moteur électrique, lance le moteur thermique jusqu’à ce qu’il tourne seul. | electricite |
| Pont de diodes | Un pont de diodes (des composants qui ne laissent passer le courant que dans un sens) « redresse » les trois phases : à chaque instant, la tension continue suit la plus haute des différences entre phases. | electricite |

### Moto

| Terme | Définition | Section |
|---|---|---|
| Transmission primaire | La transmission primaire est cachée dans le moteur : elle relie le vilebrequin à l’embrayage et à la boîte. | mo-transmission |
| Alésage | L’alésage est le diamètre du cylindre. | mo-cycle |
| Course | La course est la distance parcourue par le piston entre le PMH et le PMB. | mo-cycle |
| Cylindrée | La cylindrée est le volume balayé par le piston : | mo-cycle |

### Électronique

| Terme | Définition | Section |
|---|---|---|
| Court-circuit | Court-circuit : relier directement le + au − sans récepteur. | el-intro |
| Courant continu (DC) | Continu (DC) : toujours le même sens (pile, USB, batterie). | el-grandeurs |
| Constante de temps | À travers une résistance, cela prend du temps : la constante de temps τ = R × C. | el-condo |
| Diode | Une diode est une valve anti-retour. | el-led |
| LED | Une LED est une diode qui émet de la lumière. | el-led |
| Transistor | Un transistor NPN a trois pattes : base (la commande), collecteur et émetteur (le chemin commandé). | el-transistor |
| Diode de roue libre | Un moteur, un relais ou une électrovanne renvoie un pic de tension à la coupure : on place une diode de roue libre à ses bornes, montée à l’envers par rapport à l’alimentation. | el-transistor |
| Circuit intégré | Et un circuit intégré, la petite puce noire, en rassemble de quelques-uns à des milliards sur un morceau de silicium. | el-transistor |
| Pont diviseur | Pour transformer ce changement en tension, on met deux résistances en série : c’est le pont diviseur. | el-capteurs |
| Microcontrôleur | C’est un ordinateur minuscule sur une puce, qui répète en boucle : lire des entrées → décider → agir sur des sorties. | el-micro |
| PWM (électronique) | Pour faire « à moitié » avec une sortie numérique, on l’allume et l’éteint très vite : c’est la PWM (modulation de largeur d’impulsion). | el-pwm |
| Très basse tension | La très basse tension va jusqu’à 50 V en alternatif et 120 V en continu. | el-securite |

« Effet Joule » est écarté : la seule phrase (« La puissance, 5 × 0,015 = 0,076 W, part en chaleur (effet Joule). ») est un exemple chiffré, pas une définition.

### Impression 3D

| Terme | Définition | Section |
|---|---|---|
| Fabrication additive (faible) | Le terme officiel est fabrication additive. | i3-intro |
| G-code | Il produit le G-code, la liste des mouvements, et estime durée et grammes. | i3-chaine |
| Anisotrope | La pièce est anisotrope : elle casse plus facilement entre les couches, comme du bois qui se fend dans le sens des fibres. | i3-couches |
| Emballement thermique | Le scénario à connaître est l’emballement thermique : le capteur de température lâche, la machine croit être froide et chauffe sans fin. | i3-securite |
| Particules ultrafines | En fondant le plastique, la machine libère des particules ultrafines (moins de 100 nanomètres) et des composés organiques volatils, même avec du PLA. | i3-securite |
| Calibration automatique du plateau (faible) | Calibration automatique du plateau : elle supprime la principale galère des débutants. | i3-achat |

### Cryptographie

| Terme | Définition | Section |
|---|---|---|
| Crib | On appelle ces bouts de texte probables des cribs. | c-enigma |
| Clé publique, clé privée | Dans les années 1970, la cryptographie à clé publique règle le problème avec deux clés liées : une clé publique, que tout le monde peut voir, et une clé privée, que tu gardes pour toi. | c-rsa |
| RSA | RSA porte les initiales de ses inventeurs, Rivest, Shamir et Adleman (1977, publié en 1978). | c-rsa |
| Qubit | Un ordinateur quantique utilise des qubits, qui peuvent être dans un mélange des deux états. | c-quantique |
| Sphère de Bloch | On visualise un qubit comme un point sur une sphère, la sphère de Bloch. | c-qubit |
| Intrication | Avec plusieurs qubits, leurs états peuvent être liés au point qu’on ne puisse plus les décrire séparément. | c-qubit |
| Algorithme de Shor | En 1994, le mathématicien Peter Shor a montré qu’un ordinateur quantique assez puissant pourrait factoriser de très grands nombres en un temps raisonnable, donc retrouver les deux nombres premiers de RSA. | c-quantique |
| Cryptographie post-quantique | D’où la course à la cryptographie post-quantique : en août 2024, le NIST a publié ses premiers standards (dont ML-KEM, ex-Kyber, pour échanger des clés). | c-quantique |
| Chiffre de Vigenère | Dans le chiffre de Vigenère (XVIe siècle), la clé est un mot, par exemple LOUP. | c-vigenere |

### Mathématiques

| Terme | Définition | Section |
|---|---|---|
| Nombre complexe | Un nombre complexe s’écrit alors a + bi, où a et b sont deux nombres réels ordinaires : | m-pourquoi |
| Partie réelle, partie imaginaire | La partie réelle est la position vers la droite, la partie imaginaire est la position vers le haut. | m-plan |
| Conjugué | Conjugué : le conjugué de z = a + bi est z̄ = a − bi (on change le signe de la partie imaginaire). | m-calcul |
| Phase (argument) | La phase (ou argument) est l’angle du point, mesuré depuis l’axe réel vers la droite, dans le sens inverse des aiguilles d’une montre. | m-plan |
| Module, forme polaire | Un point du plan peut aussi se repérer par sa distance au centre r (le module) et son angle θ (la phase). | m-polaire |

### Mythologie

| Terme | Définition | Section |
|---|---|---|
| Chaos | Au départ, il y a le Chaos, et ce mot ne veut pas dire « désordre » : c’est un grand vide béant, où rien n’existe encore. | my-origines |
| Cyclopes, Hécatonchires | …les trois Cyclopes, des géants avec un seul œil rond au milieu du front ; les trois Hécatonchires, des géants à cent bras et cinquante têtes chacun. | my-origines |
| Titanomachie | La libération des enfants de Cronos déclenche la Titanomachie, une guerre de dix ans entre les jeunes dieux et les Titans. | my-guerre |
| Styx | Pour y entrer, les morts traversent le Styx, le fleuve qui sépare les vivants des morts. | my-enfers |
| Charon | Le passeur Charon se fait payer par une pièce posée sur la bouche du défunt. | my-enfers |
| Cerbère | À l’entrée, Cerbère, un chien à trois têtes, empêche les morts de ressortir. | my-enfers |
| Champs Élysées | Les justes vont aux Champs Élysées. | my-enfers |
| Prairies d’Asphodèles | La grande majorité, les gens ordinaires, finit dans les Prairies d’Asphodèles, sans récompense ni punition. | my-enfers |
| Labyrinthe, Minotaure | Il fait construire par Dédale le Labyrinthe pour y enfermer le Minotaure, un monstre mi-homme mi-taureau. | my-minos |

« Tartare » est écarté : la phrase trouvée (« Tartare, les profondeurs sous la terre, un abîme sombre. », my-origines) est une entrée de légende ; à garder si tu le souhaites.

---

## Points à décider

1. Les lignes (faible) : garder telles quelles, remplacer la phrase, ou supprimer.
2. Le cours moto « Cylindrée » et le cours de maths « Nombre complexe » : la phrase du cours se termine par deux-points, la formule suit. Le glossaire afficherait la phrase seule avec un lien vers la section. Acceptable ?
3. Où mettre le glossaire : une page à part (lettre par lettre) accessible depuis la barre du haut, avec les termes aussi retrouvables par la recherche. À confirmer.
