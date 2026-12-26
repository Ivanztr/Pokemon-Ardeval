# Phase 5 — données nouvelles à reporter

La bible et le tableur nomment les objets clés, les Gemmes, les DT/DE et quelques lieux. Ils ne donnent ni prix, ni stock de boutique, ni règle d'usage. Tout ce qui suit est donc une proposition, à valider ou à corriger. La liste complète des objets, avec effets, prix et descriptions, est générée dans [generated/objets.md](generated/objets.md).

## Repris des références

- **Objets clés du cahier des charges :** Bracelet Prisme, Vélo, Canne, Super Canne, Méga Canne, Cherche-Objet, Lunettes Sable, Bottes Ignifugées, Forfait Téléphérique, Lentille Spectrale, Badge d'accès Prismatech, Journal de Recherche brûlé, Laissez-passer de la Ligue.
- **Noms des cannes.** « Méga Canne » vient de l'onglet Rencontres du tableur.
- **Lieux cités dans les descriptions** (bible et tableur) :
  - Lunettes Sable → Route 9 ;
  - Bottes Ignifugées → pentes volcaniques et Cœur du Volcan ;
  - Forfait Téléphérique → Givrecime ;
  - Lentille Spectrale → Tour des Âmes ;
  - fossiles ranimés au labo de Voltaria ;
  - Réserve Safari de l'Île Corallia.
- **Journal de Recherche brûlé :** « Projet M2 », nom du directeur illisible (bible, Acte 2). La description ne dit rien de plus et ne dévoile aucun twist.
- **Les 15 Gemmes d'Éveil**, une par forme Éveillée (phase 1), et les **50 DT et 5 DE** (phase 1).
- **Badges requis pour les DE hors combat :**

  | DE | Badge requis |
  | --- | --- |
  | DE01 Fauchage | 2 (Sève) |
  | DE02 Lueur | 3 (Marée) |
  | DE03 Déferlante | 4 (Volt) |
  | DE04 Poussée | 5 (Dune) |
  | DE05 Envol | 6 (Brasier) |

- **Noms des badges** (bible) : Granit, Sève, Marée, Volt, Dune, Brasier, Glacier, Céleste, et Zénith pour le neuvième.

## Objets ajoutés (absents du cahier des charges)

| Objet | Pourquoi | Statut |
| --- | --- | --- |
| Flûte des Cimes | la « Poké Flûte » du tableur (Ronflex des Routes 13 et 16), renommée | nom inventé |
| Bon de Vélo | contrepartie du Vélo au « magasin de vélos de Voltaria » | inventé, lieu compris |
| Fossile Dôme, Fossile Mâchoire, Vieil Ambre | fossiles du tableur ; « Fossile Nautile » devient « Fossile Mâchoire » | rangés dans « Objets rares » |
| Huile, Huile Max, Élixir, Élixir Max | soins de PP | inventés |
| Anti-Para, Anti-Brûle, Antigel, Réveil | soins de statut un par un | inventés |
| Rappel Max | ranime avec tous les PV | inventé |
| Attaque +, Défense +, Vitesse +, Spécial +, Muscle +, Défense Spé | objets de combat | inventés |
| PV Plus, Protéine, Fer, Carbone, Calcium, Zinc, PP Plus, Super Bonbon | objets d'entraînement | inventés |

## Correction d'un nom de la phase 4

En phase 4, « Total Soin » rendait tous les PV et soignait le statut. Désormais :

- **Guérison** (`full_restore`) rend tous les PV et soigne le statut et la confusion ;
- **Total Soin** (`full_heal`) soigne seulement le statut (et la confusion en combat).

Une sauvegarde de la phase 4 qui contient l'identifiant `full_restore` garde donc son effet, mais l'objet s'appelle maintenant « Guérison ».

## Prix (en pièces)

| Objet | Prix |
| --- | --: |
| Potion | 200 |
| Super Potion | 700 |
| Hyper Potion | 1 500 |
| Potion Max | 2 500 |
| Guérison | 3 000 |
| Total Soin | 400 |
| Antidote, Anti-Para, Anti-Brûle, Antigel, Réveil | 200 |
| Rappel | 2 000 |
| Rappel Max | 4 000 |
| Huile | 1 200 |
| Huile Max | 2 000 |
| Élixir | 3 000 |
| Élixir Max | 4 500 |
| Attaque + | 500 |
| Défense + | 550 |
| Vitesse +, Spécial + | 350 |
| Muscle + | 650 |
| Défense Spé | 700 |
| PV Plus, Protéine, Fer, Carbone, Calcium, Zinc, PP Plus | 9 800 |
| Super Bonbon | 4 800 |
| Pierres d'évolution | 2 100 |
| Sphère | 200 |
| Super Sphère | 600 |
| Hyper Sphère | 800 |
| DT (toutes) | 3 000 |

**Sans prix**, donc ni achetables ni revendables :

- Sphère Maîtresse et Sphère Safari ;
- Câble de Lien ;
- Gemmes d'Éveil, DE, objets clés et fossiles.

## Règles du commerce

- La revente rapporte la moitié du prix, arrondie à l'unité inférieure.
- Au plus 999 exemplaires d'un même objet dans le sac, et 99 par achat ou par vente.
- L'argent est plafonné à 999 999 pièces. Les primes et les ventes s'arrêtent au plafond.
- Une DT ne s'use pas : on ne l'achète qu'une fois, et la boutique répond « Vous avez déjà la DTxx ! ». Une DE ne se vend pas.
- Les objets rares, Gemmes et fossiles : « Désolé, je ne peux pas racheter ça. »

## Stock des 11 boutiques

Comme le dit la bible, chaque ville a une Boutique, sauf Clairpré. Les stocks, eux, sont inventés : ils suivent la progression, avec de meilleurs soins et de meilleures Sphères à mesure qu'on avance.

| # | Ville | Stock |
| --: | --- | --- |
| 1 | Roccabrune | Sphère, Potion, Antidote, Anti-Para, Anti-Brûle |
| 2 | Sylvebois | Sphère, Potion, Super Potion, Antidote, Anti-Para, Anti-Brûle, Antigel, Réveil |
| 3 | Port-Azur | Sphère, Super Sphère, Potion, Super Potion, soins de statut, Attaque +, Défense +, Vitesse +, Spécial + |
| 4 | Voltaria (grand magasin) | Sphère, Super Sphère, Super Potion, Hyper Potion, Total Soin, Rappel, soins de statut, les six objets de combat, les six vitamines, les pierres Feu, Eau, Plante, Foudre et Lune, DT06, DT07, DT17, DT29, DT40, DT45 |
| 5 | Brumemarais | Sphère, Super Sphère, Super Potion, soins de statut, Total Soin, Rappel |
| 6 | Dunesol | Super Sphère, Hyper Sphère, Super Potion, Hyper Potion, soins de statut, Total Soin, Rappel |
| 7 | Cendrecime | Super Sphère, Hyper Sphère, Hyper Potion, Potion Max, Anti-Brûle, Total Soin, Rappel, Attaque +, Défense +, Vitesse +, Spécial + |
| 8 | Givrecime | Super Sphère, Hyper Sphère, Hyper Potion, Potion Max, Antigel, Total Soin, Rappel, Muscle +, Défense Spé |
| 9 | Fleurville | Super Sphère, Hyper Sphère, Super Potion, Hyper Potion, Total Soin, Rappel, Pierre Eau, Pierre Foudre, Pierre Feu |
| 10 | Célestia | Hyper Sphère, Hyper Potion, Potion Max, Guérison, Total Soin, Rappel, DT02, DT27, DT30, DT36 |
| 11 | Plateau Aurore | Super Sphère, Hyper Sphère, Hyper Potion, Potion Max, Guérison, Total Soin, Rappel |

Le stock exact de Voltaria est dans [generated/objets.md](generated/objets.md).

## Règles d'usage

- **Poches :** Objets, Sphères, DT/DE, Gemmes d'Éveil, Objets rares. Le sac de combat ne montre que les poches Objets et Sphères, et seulement les objets utilisables en combat.
- **Objets de combat :** +1 stage. « Spécial + » monte l'Attaque Spéciale. Muscle + rend les critiques plus probables (même effet que Souffle Calme). Défense Spé protège les stats du camp pendant 5 tours (même effet que Voile Givré). Chaque objet est refusé s'il n'aurait aucun effet : stage déjà à +6, effet déjà actif.
- **Vitamines :** +10 EV par prise, dans la limite des EV de la phase 2 (252 par stat, 510 au total), sans autre plafond. Le PV Plus monte aussi les PV actuels.
- **PP Plus :** +20 % de PP max sur une attaque, 3 fois au plus.
- **Super Bonbon :** donne juste assez d'XP pour le niveau suivant. Les attaques apprises et l'évolution suivent comme après un combat.
- **Huile et Élixir :** on peut les donner à une créature K.O.
- **Objets tenus :** seules les Gemmes d'Éveil se tiennent. Donner une Gemme à la mauvaise espèce est permis, avec l'avertissement « Elle ne réagira qu'avec [espèce]. ». L'ancienne Gemme revient dans le sac.
- **DT et DE :** le disque ne s'use pas. La liste de l'équipe indique APTE, PAS APTE ou APPRISE.
- **Amitié :** un objet qui rend des PV, soigne un statut ou ranime compte comme un soin pour l'Amitié, en combat comme hors combat (même gain qu'au Centre de Soins). Les objets de PP n'en donnent pas.
- **Objets rares et fossiles :** « Ce n'est pas le moment d'utiliser ça ! ». Leur usage sur la carte (Vélo, Cannes, Cherche-Objet, Flûte, laissez-passer…) arrive avec la carte en phase 6.

## Textes nouveaux

- **Boutique :**
  - « Bienvenue à la Boutique de [ville] ! » (« du Plateau Aurore ») ;
  - « … ça fera X. D'accord ? », « Voici pour vous. Merci ! » ;
  - « Je vous en donne X. D'accord ? », « Vous vendez N × [objet] et recevez X. » ;
  - « Merci de votre visite ! ».
- **Sac :**
  - « Ce n'est pas le moment d'utiliser ça ! » et « Ça n'aura aucun effet. » ;
  - « Le disque DExx contient [attaque]. », « [créature] tient maintenant [objet]. » ;
  - « Vous jetez N × [objet]. ».
- **Combat :** « Vous utilisez [objet] sur [créature] ! », « [créature] se concentre profondément ! », « Un voile givré enveloppe l'équipe de [créature] ! ».
- **Élision :** tous les messages élident désormais « de » devant une voyelle (« L'Attaque d'Agnelume monte ! », « Les PP de Petit Cri… »). Le « h » est traité comme aspiré (« de Hautevolée »).

## Corrections hors objets

- **Manette :** le jeu lisait la première manette branchée. Sur la machine de test, c'est un volant Thrustmaster dont un axe reste à 1 au repos, et le curseur des menus descendait tout seul. Le jeu ne lit plus que la première manette au format standard (`src/systems/input.ts`) : le volant est ignoré et la manette sans fil est bien prise.

## Ce qui reste pour les phases suivantes

- **Phase 6 :**
  - usage des objets rares et des DE sur la carte (`canUseFieldMove` est prêt) ;
  - Boutiques et Centres de Soins placés dans les villes ;
  - objets ramassés au sol et objets cachés (Cherche-Objet) ;
  - fossiles ranimés à Voltaria.
- **Phase 7 :** remise des objets clés par l'histoire (Bracelet Prisme, Forfait, Journal…) et dialogues des vendeurs.
- **Phase 8 :** accès au sac depuis le menu principal de la carte.
