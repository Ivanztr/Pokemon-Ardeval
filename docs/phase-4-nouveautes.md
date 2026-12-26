# Phase 4 — données nouvelles à reporter

Tout ce qui suit a été ajouté pour le combat. Rien de tout cela ne figure dans la bible ni dans le tableur. Chaque ligne est donc une proposition à valider ou à corriger.

## Repris tel quel du cahier des charges

- **Dégâts :** `floor(floor(floor(2·Niv/5 + 2) · Puissance · Atq/Déf) / 50) + 2`, puis dans cet ordre :
  1. STAB 1,5 (2 avec Adaptabilité) ;
  2. efficacité ;
  3. critique 1,5 (taux 1/24) ;
  4. aléatoire 0,85–1,00 ;
  5. brûlure 0,5 (attaques physiques) ;
  6. météo.
- **Ordre d'action :** priorité, puis Vitesse (paralysie et stages compris), égalité tirée au sort.
- **Stages :** de −6 à +6 pour toutes les stats, la précision et l'esquive.
- **Capture :** formule officielle, de 0 à 3 secousses.
- **Fuite :** formule officielle. On ne peut pas fuir un dresseur.
- **Météo :**
  - 5 tours si une attaque la lance, tout le combat si un talent la lance ;
  - météo de zone : désert = Sable, sommets enneigés = Grêle, volcan = Soleil, marais = Pluie.
- **Défaite :** retour au dernier Centre de Soins, la moitié de l'argent est perdue.
- **Éveil Prisme :**
  - conditions : Bracelet Prisme, Gemme tenue, Amitié ≥ 150 ;
  - sinon, message « [X] ne répond pas encore au Bracelet… » ;
  - un seul par combat et par camp, au début du tour ;
  - la nouvelle Vitesse compte au tour suivant ;
  - stats recalculées, PV actuels conservés ;
  - retour à la forme normale au K.O. ou en fin de combat.
- **Éveil Forcé :**
  - pas d'Amitié requise ;
  - aura rouge et sprite fissuré ;
  - +10 % de dégâts ;
  - perte de 1/16 des PV max à chaque fin de tour ;
  - l'Amplificateur se brise quand la créature est battue.

## Objets de combat (`data-src/battle-items.ts`)

| Objet | Effet | Remarque |
| --- | --- | --- |
| Sphère | capture ×1 | |
| Super Sphère | capture ×1,5 | |
| Hyper Sphère | capture ×2 | |
| Sphère Maîtresse | capture assurée | refusée contre Orion (règle `allowMasterSphere`) |
| Sphère Safari | capture ×1,5 | prévue pour la Réserve Safari de l'Île Corallia |
| Potion | +20 PV | |
| Super Potion | +60 PV | |
| Hyper Potion | +120 PV | |
| Potion Max | tous les PV | |
| Total Soin | tous les PV, soigne statut et confusion | |
| Rappel | ranime avec la moitié des PV | |
| Bracelet Prisme | objet clé | |
| Amplificateur Prisme | objet clé | |

Les prix et les boutiques arrivent en phase 5.

## Argent

- La monnaie s'appelle provisoirement **« pièces »** (`src/core/money.ts`). La bible ne la nomme pas.
- Prime d'un dresseur : sa valeur de prime × le niveau de sa dernière créature.
- Défaite : perte de la moitié de l'argent, arrondie à l'unité inférieure.

## Choix de mécaniques (valeurs modernes habituelles)

| Mécanique | Valeur retenue |
| --- | --- |
| Paralysie | Vitesse ×0,5 ; 25 % de chances de ne pas agir |
| Brûlure | 1/16 des PV max par tour |
| Poison | 1/8 par tour |
| Poison grave | n/16 par tour (n augmente de 1 à chaque tour) |
| Sommeil | 1 à 3 tours ; Sieste : 2 tours |
| Gel | 20 % de chances de dégel par tour ; une attaque Feu dégèle |
| Confusion | 2 à 5 tours ; 1 chance sur 3 de se frapper (puissance 40) |
| Coup critique | taux 1/24, 1/8, 1/2, puis 1 selon le palier. Il ignore les baisses de l'attaquant, les hausses du défenseur et les écrans. |
| Attaques à coups multiples | 2, 3, 4 ou 5 coups (35 / 35 / 15 / 15 %) |
| Piège (Enlacement…) | 4 à 5 tours, 1/8 des PV par tour |
| Semence Vorace | 1/8 par tour |
| Écran Prisme, Paroi Miroir, Voile Givré | 5 tours |
| Verrou | 4 tours |
| Imitation, Reflet Vivant | attaques copiées à 5 PP |
| Lutte Désespérée | contrecoup de 1/4 des PV max |
| Attaque ratée qui fait chuter | 1/2 des PV max |
| K.O. en un coup | échoue si la cible a un niveau plus élevé ; précision 30 + écart de niveaux |
| Pièces Volantes | 5 × niveau du lanceur, ramassées en fin de combat |
| Clameur, Bourrasque, Saut Prismatique | terminent un combat sauvage, échouent contre un dresseur |
| Attaques Électrik de statut | sans effet sur le type Sol |
| Attaques sonores | passent à travers le Leurre |
| Météo lancée par une attaque sur une zone à météo | la météo de la zone revient après les 5 tours |
| Amplificateur sans Gemme tenue | la créature prend la première forme Éveillée de son espèce |

## Intelligence artificielle (`src/core/battle/ai.ts`)

- **Sauvage :** choisit une attaque au hasard.
- **Dresseur :** choisit l'attaque au meilleur score (dégâts espérés, précision, bonus si elle met K.O.).
  - 10 % de choix au hasard ;
  - léger bruit sur les scores (±0,2).
- **Champion :**
  - se soigne sous 25 % des PV, avec l'objet le plus fort qu'il possède ;
  - lance l'Éveil dès qu'il le peut ;
  - bruit réduit (±0,1).
- **Parfait (prévu pour Orion et la Ligue) :** même logique, sans hasard.
- **Remplacements :** les dresseurs envoient leurs créatures dans l'ordre de leur équipe.
- **Amitié :** les créatures des dresseurs ont toujours 255 d'Amitié. Ainsi, l'Éveil d'un champion ne dépend que de son Bracelet et de sa Gemme.

## Textes nouveaux

Ce sont des messages de combat en français, à relire.

**Début de combat**
- « Un X sauvage apparaît ! »
- « [Titre Nom] vous défie ! »
- « [Titre Nom] envoie X ! »
- « En avant, X ! »

**Noms en combat**
- La créature adverse est appelée « X sauvage » ou « X ennemi », sans article.

**Éveil**
- « La Gemme … réagit au Bracelet Prisme ! » (pour l'adversaire : « … de [Titre Nom] ! »)
- « X devient [forme] ! »
- « L'Amplificateur Prisme force l'éveil de X ! »
- « L'Éveil Forcé fait souffrir X ! »
- « L'Amplificateur Prisme de X se brise ! » puis « X semble soulagé… »

**Fin de combat**
- Fuite refusée : « Impossible ! On ne fuit pas un combat de dresseur ! »
- Défaite :
  - « Vous perdez N pièces… »
  - « Vous vous précipitez au Centre de Soins le plus proche… »
  - « Vous vous réfugiez au refuge du Mont Zénith… » (combat d'Orion)
- Capture :
  - « Et hop ! X est capturé ! »
  - messages de secousses ratées
  - « Les données de X sont ajoutées au Codex ! »

**Rythme des messages**
- Les messages passent seuls après une courte pause : 1,1 s, 0,75 s ou 0,38 s selon la vitesse du texte. A ou B les accélère.
- Les montées de niveau et la défaite attendent un appui.

## Écran de combat

- **Bouton ÉVEIL :** il occupe la 3e ligne du panneau de droite, dans le menu des attaques. On y va avec Droite depuis la colonne de droite. Maj l'active aussi.
- **Bouton armé :** « ◆ ÉVEIL ✓ ». L'Éveil a lieu au début du tour, avant toutes les attaques.
- **Fenêtre d'état :** un losange suit le nom d'une créature Éveillée. Il est rose prisme pour l'Éveil Prisme et rouge pour l'Éveil Forcé.
- **Météo :** un voile coloré couvre le terrain et le nom de la météo s'affiche à droite.

## Labo (écran de test, pas des données de l'histoire)

**Nouvelles actions**
- Combat sauvage : on choisit l'espèce et le niveau.
- Combat de dresseur, contre l'un de ces adversaires :

  | Adversaire | Équipe | Particularités |
  | --- | --- | --- |
  | Dresseur d'essai | 2 créatures au hasard | prime 20 |
  | Champion d'essai | une créature au hasard + Brochabysse | Brochabysse tient sa Gemme ; 2 Hyper Potions et le Bracelet ; prime 100 |
  | Garde Prismatech | Miasmire | Amplificateur Prisme ; prime 40 |

- Tenir sa Gemme d'Éveil.
- Amitié +50.

**Menu principal**
- Remplir le sac de test : Bracelet, Sphères et soins.
- Météo de zone : aucune, Soleil, Pluie, Sable ou Grêle.
- Argent affiché dans le titre du menu.

**Combat lancé**
- La créature sélectionnée passe en tête d'équipe et mène le combat.

## Prévu pour la suite

- **Phase 5 :**
  - prix des objets ;
  - sac à poches ;
  - Potion Max, Total Soin et Rappel en boutique.
- **Phase 6 :**
  - lancement des combats depuis la carte (herbes, ligne de vue) ;
  - décor du biome ;
  - météo de zone réelle ;
  - retour au dernier Centre visité.
- **Phase 7 :**
  - vrais dresseurs (tableur, onglet Dresseurs), dont les gardes Prismatech, Fontaine et Aubépine ;
  - scène « soulagée » complète après l'Amplificateur brisé (dialogue) ;
  - Orion et son refuge.
- **Phase 8 :** cris et musique (le « cri » actuel est une petite animation sans son).
