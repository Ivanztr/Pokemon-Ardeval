# Pokémon Ardéval – Bible du jeu

Dec 11, 2026 · @Ivan

## Vision et piliers

Ardéval est un fan-game Pokémon complet : les 151 premiers Pokémon, les mécaniques de la 1re génération modernisées, la Méga-Évolution, une région originale aux biomes variés et une histoire à deux plot twists. Ce document est la référence : en cas de doute, il fait foi sur le prompt et sur le code.

- **Plateforme** : jeu web, Phaser 3 + TypeScript, vue de dessus 16x16 style Game Boy Color.
- **Thème central** : le lien contre le contrôle. On ne domine pas un Pokémon, on le comprend.
- **Pilier 1, un biome = une identité** : chaque ville a son environnement, et chaque arène le type qui lui correspond.
- **Pilier 2, des méchants humains** : chaque membre de la Team Éclipse a une raison d'agir, jusqu'au simple sbire.
- **Pilier 3, une histoire qui se relit** : les deux twists sont annoncés par des indices discrets dès le début.
- **Pilier 4, un post-game qui récompense** : légendaires, revanches, Tour Aurore, puis Orion au sommet du Mont Zénith.
- **Public** : joueurs nostalgiques de Rouge/Bleu et Or/Argent ; difficulté légèrement supérieure aux jeux officiels.

## Lore d'Ardéval

Les huit badges d'arène sont, sans que personne ne s'en souvienne, les morceaux d'une clé qui ouvre le sanctuaire où dort Mew.

### Le Prisme Originel

- Il y a des siècles, le souffle de Mew endormi sous le Plateau Aurore a donné naissance à un cristal : le Prisme Originel.
- Son énergie déclenche la Méga-Évolution quand un dresseur et son Pokémon partagent un lien sincère.
- Pour qu'aucun humain ne s'en empare, les fondateurs de la Ligue l'ont brisé en huit fragments, confiés aux huit premiers Champions d'Arène.
- Chaque badge d'arène est encore taillé dans un éclat de son fragment. Réunis entre les mains d'un dresseur reconnu par les huit Champions, ils reforment la clé du Sanctuaire Originel.

### Prismatech et la Prismite

- Prismatech, entreprise basée à Voltaria, extrait la Prismite, une roche dérivée du Prisme.
- Elle en tire l'« énergie Méga », vendue comme propre et miraculeuse, qui alimente toute la région.
- Ses mines empoisonnent le marais de Brumemarais : villageois malades, Pokémon du marais disparus.
- Prismatech fabrique aussi des « Amplificateurs Prisme », qui forcent la Méga-Évolution sans lien (la Méga Forcée).

### L'incident de l'Île Cendrée (il y a 20 ans)

- Le « Projet M2 », dirigé en secret par la Professeure Aubépine avec son assistant Kaël, crée Mewtwo à partir de cellules de Mew.
- Mewtwo s'échappe, détruit le laboratoire et tue toute l'équipe de recherche, sauf Aubépine et Kaël.
- Aubépine fait accuser Kaël, qui fuit et abandonne sa femme et son bébé, le joueur.

### Les gardiens

- Artikodin (Pic Glacé), Électhor (Pics Orageux) et Sulfura (Cœur du Volcan) veillent sur les trois réserves naturelles de Prismite.
- Mew dort dans le Sanctuaire Originel, sous le Plateau Aurore.

## La région d'Ardéval

Ardéval compte 12 villes, 24 routes et 15 lieux spéciaux. Le sud est doux et verdoyant, le nord de plus en plus extrême, jusqu'au Plateau Aurore. Chaque ville a un Centre Pokémon et un Poké Mart, sauf Clairpré.

### Villes

| # | Ville | Biome | Arène | Particularités |
| --- | --- | --- | --- | --- |
| 1 | Clairpré | Prairie | Aucune | Départ, labo d'Aubépine, maisons du joueur et de Léo |
| 2 | Roccabrune | Collines rocheuses, mines | Roche (Gaspard) | Village taillé dans la falaise, entrée des Mines |
| 3 | Sylvebois | Forêt ancienne | Plante (Mila) | Cabanes perchées, arène dans un arbre millénaire |
| 4 | Port-Azur | Côte, plages | Eau (Néréa) | Port, marché, phare, arène-aquarium |
| 5 | Voltaria | Métropole industrielle | Électrik (Ivan Ohm) | Siège de Prismatech, centrale, métro |
| 6 | Brumemarais | Marais | Aucune | Village sur pilotis, Tour des Âmes, ville clé du lore |
| 7 | Dunesol | Désert | Sol (Samira) | Oasis, bazar, arène dans une pyramide |
| 8 | Cendrecime | Volcan | Feu (Ignace) | Ville dans la caldeira, forges, sources chaudes |
| 9 | Givrecime | Montagne enneigée | Glace (Hilda) | Chalets au sommet, téléphérique |
| 10 | Fleurville | Champs de fleurs | Aucune | Pension Pokémon, concours de beauté |
| 11 | Célestia | Cité antique au-dessus des nuages | Psy (Elio) | Ville-temple, mer de nuages |
| 12 | Plateau Aurore | Sommet nordique | Ligue | Conseil 4, Champion, Panthéon, Tour Aurore |

### Routes (dans l'ordre de progression)

| Route | Relie | Biome | Obstacle ou condition |
| --- | --- | --- | --- |
| R1 | Clairpré → Roccabrune | Prairie | Aucun |
| R2 | Roccabrune → Mines de Roccabrune | Sentier rocheux | Aucun |
| R3 | Mines → Forêt de Sylvebois | Lisière boisée | Aucun |
| R4 | Sylvebois → R5 | Rivière forestière | Arbre à couper (Coupe) |
| R5 | R4 → Port-Azur | Plage | Aucun |
| R6 | Port-Azur → Voltaria | Pont maritime | Aucun |
| R7 | Voltaria → Pics Orageux | Zone industrielle | Grille fermée jusqu'à l'Acte 3 |
| R8 | Voltaria → Brumemarais | Marécages | Pluie permanente |
| R9 | Brumemarais → Dunesol | Dunes | Lunettes Sable |
| R10 | Dunesol → R11 | Canyon Écarlate | Rochers (Force) en option |
| R11 | R10 → Cendrecime | Pentes volcaniques | Bottes Ignifugées |
| R12 | Cendrecime → R13 | Côte de lave refroidie | Aucun |
| R13 | R12 → R14 | Forêt de conifères | Aucun |
| R14 | R13 → Givrecime | Col enneigé | Forfait Téléphérique ou montée à pied |
| R15 | Givrecime → Lac Miroir | Toundra | Aucun |
| R16 | Lac Miroir → Fleurville | Champs de fleurs | Aucun |
| R17 | Fleurville → R18 | Falaises de Ventcourt | Vent qui pousse le joueur |
| R18 | R17 → Célestia | Sentier des nuages | Aucun |
| R19 | Port-Azur → Île Corallia | Mer tropicale | Surf |
| R20 | Célestia → Route Victoire | Plateau d'altitude | 8 badges |
| R21 | Route Victoire → Plateau Aurore | Toundra aux aurores | Aucun |
| R22 | Cendrecime → Île Cendrée | Mer volcanique | Surf |
| R23 | Voltaria → Fleurville | Raccourci de campagne | Ouvert après le badge 8 |
| R24 | Givrecime → Mont Zénith | Sentier gelé | Post-game (voir Orion) |

### Lieux spéciaux

| Lieu | Biome | Rôle |
| --- | --- | --- |
| Mines de Roccabrune | Grotte sur plusieurs niveaux | Chariots, Force, Prismite volée par les Ombres |
| Forêt de Sylvebois | Forêt labyrinthe | Insecte et Plante, forage Prismatech |
| Grotte Marine | Grotte côtière inondée | Surf, Pokémon Eau rares |
| Tour des Âmes | Tour hantée | Spectres, Lentille Spectrale, Ectoplasmite |
| Ruines de Dunesol | Ruines antiques | Fresques du Prisme, fossiles, Ptéraïte |
| Canyon Écarlate | Canyon rouge | Sol et Roche |
| Cœur du Volcan | Profondeurs du volcan | Sulfura, Dracaufite Y |
| Pic Glacé | Sommet gelé | Artikodin |
| Pics Orageux | Falaises foudroyées | Électhor |
| Falaises de Ventcourt | Falaises ventées | Pokémon Vol, Roucarnite |
| Île Corallia | Jungle, mangrove | Réserve Safari, Scarabruite |
| Lac Miroir | Lac de montagne | Île centrale, Léviatorite |
| Île Cendrée | Île volcanique | Labo abandonné du Projet M2, Caverne Interdite (post-game) |
| Route Victoire | Grotte de cristal | Dernier donjon avant la Ligue |
| Sanctuaire Originel | Sous le Plateau Aurore | Climax de l'histoire, Mew |
| Mont Zénith | Plus haut sommet | Post-game, Orion |

### CS et badges

| CS | Obtenue | Utilisable avec |
| --- | --- | --- |
| Coupe | Mila, Sylvebois | Badge 2 (Sève) |
| Flash | Gardien du phare, Port-Azur | Badge 3 (Marée) |
| Surf | Néréa, après son badge | Badge 4 (Volt) |
| Force | Bazar de Dunesol | Badge 5 (Dune) |
| Vol | Ignace, après son badge | Badge 6 (Brasier) |

## Personnages principaux

| Personnage | Rôle | Personnalité | Secret ou arc |
| --- | --- | --- | --- |
| Le joueur | Héros, 12 ans, de Clairpré | Muet, choix de nom et d'apparence | Fils de Kaël, sans le savoir |
| Léo | Rival, petit-fils d'Aubépine | Fier, compétitif, loyal | Admire sa grand-mère ; brisé par le twist final, il choisit le joueur |
| Pr. Iris Aubépine | Professeure régionale | Chaleureuse, « la grand-mère de la région » | Vraie méchante : dirigeait le Projet M2 et manipule le joueur |
| Hélène | Mère du joueur | Douce, inquiète | Sait que Kaël est innocent mais se tait pour protéger son enfant |
| Gérald Fontaine | PDG de Prismatech | Arrogant, ambitieux | Fausse piste : marionnette financée par Aubépine |
| Kaël | Chef de la Team Éclipse | Calme, déterminé, rongé par la culpabilité | Père du joueur, accusé à tort il y a 20 ans |
| Orion | Légende du post-game | Silencieux | Ancien Champion qu'Aubépine avait choisi avant le joueur |

### Starters

Aubépine propose Bulbizarre, Salamèche ou Carapuce, au niveau 5. Léo prend celui qui a l'avantage de type sur le choix du joueur.

### Équipes de Léo

| Rencontre | Lieu | Niveau max | Méga |
| --- | --- | --- | --- |
| 1 | Labo de Clairpré | 5 | Non |
| 2 | Route 3 | 14 | Non |
| 3 | Port-Azur | 24 | Non |
| 4 | Voltaria | 32 | Non |
| 5 | Cendrecime | 42 | Non |
| 6 | Célestia | 52 | Non |
| 7 | Entrée de la Route Victoire | 58 | Oui, son starter |
| Revanche | Clairpré (post-game, hebdomadaire) | 72 | Oui |

Le détail des équipes est dans le tableur d'équilibrage.

## Team Éclipse

La Team Éclipse veut empêcher que les huit badges soient réunis, parce que son chef sait ce qu'Aubépine prépare. Personne ne la croit, alors elle agit par la force : vols, sabotages, attaques d'arènes. Ses méthodes font de vraies victimes, ce qui rend le joueur légitime de la combattre.

- **Emblème** : une lune qui masque un soleil. Uniformes sombres, foulard gris.
- **Règle interne** : aucune Méga-Évolution, jamais. Ils la voient comme l'arme de Prismatech.
- **Objectifs visibles** : voler la Prismite, saboter Prismatech, voler les badges dans les arènes.
- **Objectif réel** : empêcher la clé du Sanctuaire de se reformer.

### Membres

| Membre | Rôle | Type favori | Motivation |
| --- | --- | --- | --- |
| Kaël | Chef | Mixte (Sol, Feu, Insecte) | Accusé à tort du Projet M2, il a abandonné sa famille pour la protéger et veut arrêter Aubépine |
| Sabine | Admin | Poison | Ancienne mineuse de Prismatech, née à Brumemarais : la pollution a rendu son village malade |
| Torin | Admin | Combat | Ancien Champion d'Arène déchu pour avoir dénoncé la corruption de Prismatech |
| Nyx | Admin | Spectre | Orpheline recueillie par Kaël ; elle aide le joueur en secret à partir de l'Acte 3 |
| Ombres | Sbires | Variés | Chacun a sa raison (village pollué, emploi perdu, Pokémon malade) et la raconte après sa défaite |

### Exemples de répliques d'Ombres après défaite

- « Mon père a perdu son travail à la mine. Prismatech ne lui a même pas dit merci. »
- « Mon Ponyta tousse depuis qu'ils ont ouvert le forage. Tu trouves ça normal, toi ? »
- « On est les méchants, hein ? Attends de voir qui tire les ficelles. »

### Sécurité de Prismatech

Les gardes de Prismatech utilisent la Méga Forcée (Amplificateurs Prisme). C'est ce qui fait de Fontaine le suspect idéal pendant l'Acte 2.

## Champions d'Arène et Ligue

Le niveau de l'as monte de 14 (badge 1) à 65 (Champion). Les équipes complètes et les niveaux sont dans le tableur d'équilibrage.

### Les 8 Champions d'Arène

| # | Champion | Ville | Type | Badge | Personnalité | Énigme de l'arène | As |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | Gaspard | Roccabrune | Roche | Granit | Vieux mineur bourru au grand cœur | Aiguiller des wagonnets de mine | Onix 14 |
| 2 | Mila | Sylvebois | Plante | Sève | Botaniste rêveuse | Activer des fleurs qui font pousser des ponts de lianes | Saquedeneu 20 |
| 3 | Néréa | Port-Azur | Eau | Marée | Ancienne surfeuse, énergique | Bassins à courants | Staross 26 |
| 4 | Ivan Ohm | Voltaria | Électrik | Volt | Ingénieur excentrique | Interrupteurs et barrières électriques | Élektek 31 |
| 5 | Samira | Dunesol | Sol | Dune | Archéologue sage et mystérieuse | Sables mouvants et dalles à marcher dans l'ordre | Rhinocorne 37 |
| 6 | Ignace | Cendrecime | Feu | Brasier | Forgeron passionné et explosif | Plateformes au-dessus de la lave | Arcanin 43 |
| 7 | Hilda | Givrecime | Glace | Glacier | Alpiniste calme, amie de Kaël | Glissades sur la glace et blocs à pousser | Lokhlass 48 |
| 8 | Elio | Célestia | Psy | Céleste | Enfant prodige qui « voit » l'avenir | Téléporteurs et salles en miroir | Méga-Alakazam 53 |

### La Ligue du Plateau Aurore

| Rang | Nom | Type | Personnalité | As |
| --- | --- | --- | --- | --- |
| Conseil 4 n°1 | Vipéra | Poison | Chimiste au sourire inquiétant | Nidoking 59 |
| Conseil 4 n°2 | Bastien | Combat | Ancien boxeur, maître de Torin | Mackogneur 60 |
| Conseil 4 n°3 | Octavia | Spectre | Médium théâtrale | Méga-Ectoplasma 61 |
| Conseil 4 n°4 | Azur | Dragon | Dompteur solitaire | Méga-Léviator 62 |
| Champion | Valérian | Mixte | Champion noble, a remplacé Orion il y a 15 ans | Méga-Kangourex 65 |

## Histoire acte par acte

L'histoire tient en quatre actes : la Team Éclipse paraît coupable, puis Prismatech, puis la vérité tombe au Panthéon. Le schéma visuel est sur le Whiteboard du projet.

### Acte 1 — Le départ (badges 1 à 3)

1. Clairpré : Aubépine présente le monde, choix du nom et du starter, premier combat contre Léo.
2. Roccabrune : des Ombres volent de la Prismite dans les Mines. Gaspard est furieux. Badge Granit.
3. Sylvebois : la Team Éclipse sabote un forage de Prismatech et libère des Pokémon blessés enfermés sur le site. Premier doute du joueur. Badge Sève.
4. Port-Azur : la Team Éclipse attaque l'arène pour voler le stock de Badges Marée. Le joueur la repousse. Badge Marée.
5. Aubépine arrive juste après et remet le Bracelet Prisme et la Méga-Gemme du starter : « Il te faut tous les badges. Je crois en toi. »

### Acte 2 — La fausse piste (badges 4 à 6)

1. Voltaria : Fontaine présente le « Projet Prisme ». La Team Éclipse sabote la centrale et plonge la ville dans le noir. Combat contre l'admin Torin.
2. Infiltration du siège de Prismatech : les gardes utilisent la Méga Forcée. Le joueur soupçonne Fontaine. Badge Volt.
3. Brumemarais : le joueur découvre la pollution des mines. L'admin Sabine raconte son histoire ; des Ombres soignent des villageois. Tour des Âmes.
4. Dunesol : dans les ruines, les fresques racontent le Prisme brisé en huit fragments. La partie sur les badges est effacée. Badge Dune.
5. Cendrecime : la Team Éclipse attaque l'arène d'Ignace. Badge Brasier.
6. Île Cendrée : le joueur suit Kaël jusqu'au labo abandonné et trouve le Journal de Recherche brûlé (« Projet M2 », nom du directeur illisible).
7. Combat contre Kaël. Il retire son masque. **Twist n°1 : Kaël est le père du joueur.** Il supplie d'arrêter de collecter les badges, sans pouvoir tout dire.

### Acte 3 — Vérités cachées (badges 7 et 8)

1. Retour à Clairpré : Hélène avoue que Kaël est son mari et qu'il a fui après « l'accident de l'Île Cendrée ».
2. Givrecime : Hilda raconte que Kaël a été accusé de la création de Mewtwo, sans qu'elle y croie jamais. Badge Glacier. Rencontre avec Artikodin au Pic Glacé.
3. Pics Orageux et Cœur du Volcan : la Team Éclipse tente de détruire les réserves de Prismite. Électhor et Sulfura apparaissent.
4. Célestia : assaut final de la Team Éclipse sur la tour Prismatech. Le joueur bat Fontaine, arrêté. Kaël est arrêté aussi, après un appel anonyme. Tout le monde croit l'histoire terminée. Badge Céleste.

### Acte 4 — La Ligue et le twist final

1. Combat final contre Léo à l'entrée de la Route Victoire, avec la Méga de son starter.
2. Route Victoire, Conseil 4, Champion Valérian. Le joueur devient Maître de la Ligue.
3. Au Panthéon, les huit badges s'élèvent et forment une clé de lumière. Le Sanctuaire Originel s'ouvre. Aubépine entre en applaudissant.
4. **Twist n°2 : Aubépine est la vraie méchante.** Elle lance l'Onde Prisme pour mettre tous les Pokémon de la région en Méga Forcée.
5. Léo se range aux côtés du joueur. Nyx fait évader Kaël, qui arrive au Sanctuaire.
6. Combat contre Aubépine, puis contre Méga-Mewtwo Y en Méga Forcée (niveau 70).
7. Mew se réveille. Le starter du joueur méga-évolue de lui-même et brise l'Onde Prisme. Mewtwo s'enfuit. Aubépine se rend.
8. Épilogue : Kaël est innocenté et rentre chez lui. La Team Éclipse devient les Gardiens du Prisme. Léo rend visite à sa grand-mère en prison. Panthéon, générique.

## Plot twists et indices

Les deux twists doivent surprendre au premier passage et paraître évidents au second. Chaque indice ci-dessous doit être placé dans le jeu, sans jamais être souligné.

### Twist n°1 : Kaël est le père du joueur (fin de l'Acte 2)

| Indice | Où | Quand |
| --- | --- | --- |
| Hélène change de sujet dès qu'on parle de la Team Éclipse | Maison du joueur | Acte 1 |
| Kaël épargne le Pokémon du joueur pendant l'attaque de Port-Azur | Arène de Port-Azur | Acte 1 |
| Kaël a le même pendentif que celui rangé dans le tiroir de la chambre du joueur | Chambre, puis cinématique de Voltaria | Actes 1 et 2 |
| Un Ombre dit « le chef parle souvent d'un gamin de Clairpré » | Brumemarais | Acte 2 |

### Twist n°2 : Aubépine est la vraie méchante (Panthéon)

| Indice | Où | Quand |
| --- | --- | --- |
| Aubépine arrive toujours juste après une attaque de la Team Éclipse | Port-Azur, Voltaria, Cendrecime | Actes 1 à 3 |
| Elle demande régulièrement à « voir les badges » | Dialogues après chaque badge | Tout le jeu |
| Sur une vieille photo d'équipe de son labo, un visage est rayé au feutre (Kaël) | Labo de Clairpré | Acte 1 |
| Le logo Prismatech apparaît sur du matériel du labo | Labo de Clairpré | Acte 1 |
| Un vieil homme se souvient d'une « chercheuse aux cheveux gris » venue avant l'ouverture des mines | Brumemarais | Acte 2 |
| Les Pokémon du labo semblent avoir peur d'elle (animation de recul) | Labo de Clairpré | Tout le jeu |
| L'appel anonyme qui fait arrêter Kaël vient d'un numéro de Clairpré (mentionné par un policier) | Célestia | Acte 3 |
| Fontaine, en prison, dit « vous n'avez arrêté que la marionnette » | Commissariat de Célestia | Acte 3, optionnel |

### La motivation d'Aubépine

Il y a 20 ans, Mewtwo a tué toute son équipe sous ses yeux. Depuis, elle est convaincue que la puissance des Pokémon menace l'humanité. Elle veut capturer Mew et utiliser le Prisme reformé pour lancer l'Onde Prisme : tous les Pokémon de la région en Méga Forcée, obéissants et contrôlés. Elle ne pouvait pas réunir les badges elle-même, car seul un dresseur reconnu par les huit Champions peut le faire. D'où le joueur.

## Dialogues clés

Ces répliques fixent le ton de chaque personnage. Celles d'Aubépine ont un double sens qui se révèle au twist final.

### Aubépine (double sens)

- Intro : « Bienvenue dans le monde des Pokémon ! Ici, chaque lien compte… et chaque badge aussi. »
- Remise du starter : « Prends-en soin. Il t'aidera à aller là où je ne peux plus aller. »
- Après Port-Azur : « Il te faut tous les badges. Je crois en toi, vraiment. »
- Après chaque badge : « Montre-moi ça… Magnifique. Plus que quelques-uns. »
- Après l'arrestation de Kaël : « Certaines personnes ne méritent pas qu'on les écoute. »
- Au Panthéon : « Merci, mon enfant. Tu as fait exactement ce que j'attendais de toi. »
- Motivation : « J'ai vu ce qu'un Pokémon peut faire à des humains. Plus jamais. Je ne fais que protéger le monde. »
- Après sa défaite : « Ce lien… c'est donc ça que je n'ai jamais voulu voir. »

### Léo

- Premier combat : « Ma grand-mère m'a appris tout ce qu'il faut savoir. Prépare-toi ! »
- Après le twist n°1 : « Ton père ? Le chef d'Éclipse ? … Je suis là, d'accord ? »
- Au twist final : « Grand-mère… dis-moi que c'est une blague. Dis-le ! » puis « Je me bats avec toi. »

### Kaël

- Port-Azur : « Rentre chez toi, gamin. Tu ne sais pas pour qui tu travailles. »
- Twist n°1 : « J'aurais voulu te le dire autrement. Je suis ton père. Arrête les badges, je t'en supplie. »
- Épilogue : « Je suis rentré. Pour de bon, cette fois. »

### Autres

- Hélène : « Ton père était un homme bon. Ne laisse personne te dire le contraire. »
- Fontaine (arrestation) : « Vous n'avez arrêté que la marionnette. »
- Nyx : « Kaël m'a sauvée. Toi, t'as encore le choix de le sauver. »
- Orion (unique phrase, après sa défaite) : « Tu as fait ce que je n'ai pas eu le courage de faire. Merci. »

## Post-game et Orion

Après le générique, le joueur se réveille à Clairpré. Le post-game se débloque dans cet ordre et culmine avec Orion au sommet du Mont Zénith.

1. **Légendaires** : Mewtwo (niv. 70) dans la Caverne Interdite de l'Île Cendrée, avec les Mewtwoïtes X et Y au fond. Artikodin, Électhor et Sulfura capturables au niveau 50. Mew (niv. 30) au Sanctuaire Originel quand le Pokédex compte 150 Pokémon capturés.
2. **Kaël** offre les Méga-Gemmes des deux autres starters, puis propose un combat bonus (Méga-Scarabrute, niv. 70).
3. **Tournée des Champions** : les 8 Champions rejouables une fois par jour (jour réel), niveaux 60 à 70, une Méga quand c'est possible.
4. **Ligue revanche** : niveaux 70 à 75.
5. **Léo**, devenu assistant du nouveau professeur, propose une revanche hebdomadaire à Clairpré (niv. 72, avec sa Méga).
6. **Tour Aurore** : 7 combats d'affilée sans soin, Pokémon ramenés au niveau 50. Les Points Aurore s'échangent contre boosts, CT rares et Super Bonbons. Au 49e combat d'affilée, le Maître de la Tour utilise une Méga.
7. **Orion**, au sommet du Mont Zénith.

### Orion, la Légende silencieuse

- **Lore** : Champion invaincu il y a 15 ans. Aubépine l'avait choisi avant le joueur pour réunir les badges. Il a senti le piège, brisé ses badges, abandonné son titre et disparu.
- **Indices dans le jeu principal** : un portrait voilé au Panthéon, des PNJ qui parlent d'un « ancien Champion disparu », Hilda qui évoque « un garçon qui montait toujours plus haut ».
- **Déblocage** : avoir battu les 8 Champions de la Tournée et la Ligue revanche. Le gardien du téléphérique de Givrecime ouvre la Route 24.
- **Mont Zénith** : trois parties (grotte gelée, falaises enneigées, sommet), Grêle permanente, Pokémon sauvages niv. 60 à 70, un seul refuge avec un lit à mi-chemin, pas de Centre Pokémon.
- **Le combat** : Orion de dos face au vide, il se retourne, son seul dialogue est « … ». Musique unique, Grêle pendant tout le combat, pas de fuite ni de Master Ball. Une défaite renvoie au refuge.
- **Récompenses** : la neige s'arrête et le soleil se lève. Orion dit sa seule phrase. Il donne le Badge Zénith (9e badge caché) et le titre « Légende d'Ardéval ». Le portrait du Panthéon se dévoile, avec le joueur à côté d'Orion. Orion redescend ensuite à la Ligue, rejouable une fois par semaine avec une équipe différente.

| Pokémon | Niveau | Attaques |
| --- | --- | --- |
| Lokhlass | 80 | Laser Glace, Surf, Tonnerre, Repos |
| Ronflex | 82 | Plaquage, Séisme, Damoclès, Repos |
| Arcanin | 82 | Déflagration, Damoclès, Morsure, Agilité |
| Ectoplasma | 83 | Psyko, Tonnerre, Hypnose, Dévorêve |
| Dracolosse | 84 | Ultralaser, Séisme, Blizzard, Agilité |
| Dracaufeu (Méga X) | 85 | Déflagration, Séisme, Tranche, Danse Lames |

Toute l'équipe a des IV à 31, des EV et natures optimisés, aucun objet de soin et une IA parfaite.

## Systèmes de jeu (résumé)

Les formules exactes sont dans le prompt et la skill du projet. Ce résumé sert de repère rapide.

- **Stats** : formule de la 3e génération, IV 0–31, EV 252 max par stat et 510 au total, 25 natures.
- **XP** : 4 courbes de croissance, niveau max 100, bonus ×1,5 contre les dresseurs, partage entre participants.
- **Types** : 18 types modernes et table d'efficacité moderne.
- **Combat** : priorité puis Vitesse, STAB ×1,5, critique ×1,5 (1/24), aléatoire 0,85–1,00, statuts majeurs et volatils, les 165 attaques de la 1re génération.
- **Météo** : Soleil, Pluie, Tempête de Sable, Grêle. Elle est imposée dans quatre biomes : désert (Sable), sommets enneigés (Grêle), volcan (Soleil), marais (Pluie).
- **Amitié** : 0–255. Il faut au moins 150 pour méga-évoluer.
- **Méga-Évolution** : Bracelet Prisme et Méga-Gemme requis, une par combat et par camp, 15 formes (stats et talents dans le prompt).
- **Méga Forcée** : Amplificateurs Prisme. Pas d'Amitié requise, +10 % de dégâts, perte de 1/16 des PV max à chaque fin de tour. Utilisée par Prismatech et Aubépine, jamais par la Team Éclipse.
- **Capture** : formule officielle, 0 à 3 secousses.
- **Défaite** : retour au dernier Centre Pokémon et perte de la moitié de l'argent (au refuge sur le Mont Zénith).

### Emplacements des Méga-Gemmes

| Méga-Gemme | Lieu | Condition |
| --- | --- | --- |
| Gemme du starter (Florizarrite, Dracaufite X ou Tortankite) | Port-Azur, offerte par Aubépine | Badge 3 |
| Dardargnite | Forêt de Sylvebois | Coupe |
| Flagadossite | Plage de Port-Azur | Cherche-Objet |
| Kangourexite | Pension de Fleurville | Faire garder un Pokémon 500 pas |
| Scarabruite | Jungle de l'Île Corallia | Surf |
| Roucarnite | Falaises de Ventcourt | Aucune |
| Ectoplasmite | Sommet de la Tour des Âmes | Lentille Spectrale |
| Ptéraïte | Ruines de Dunesol | Quête des fossiles |
| Dracaufite Y | Cœur du Volcan | Bottes Ignifugées |
| Léviatorite | Île du Lac Miroir | Surf |
| Alakazamite | Célestia, offerte par Elio | Badge 8 |
| Gemmes des deux autres starters | Offertes par Kaël | Post-game |
| Mewtwoïte X et Y | Caverne Interdite | Post-game |
