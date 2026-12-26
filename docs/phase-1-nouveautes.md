# Phase 1 : données nouvelles ou renommées

Ce document liste tout ce qui n'existe pas tel quel dans la bible, le tableur ou la skill, pour pouvoir le reporter dans ces références. Les chiffres détaillés (stats, learnsets, machines, attaques) sont dans [bestiaire.md](generated/bestiaire.md) et [attaques.md](generated/attaques.md), régénérés par `npm run build:data`.

## 1. Principe : un Ardelin par rôle

L'Ardelin n° N reprend le rôle du n° N du tableur :

- même place dans sa famille, et même niveau ou même objet d'évolution que dans l'onglet Pokédex ;
- habitat compatible avec les zones de l'onglet Rencontres ;
- type conservé quand le rôle sert dans une équipe typée (arènes, Conseil 4, admins).

Pour mettre le tableur à jour, il suffit donc de remplacer chaque nom par celui de la colonne « Ardelin ». Les niveaux, les taux et les méthodes d'obtention ne changent pas.

Repris tel quel du tableur :

- les niveaux d'évolution ;
- les cinq pierres : Pierre Feu, Pierre Eau, Pierre Plante, Pierre Foudre, Pierre Lune ;
- Fossile Dôme et Vieil Ambre ;
- les badges requis pour les capacités de terrain.

Le test `tests/data.test.ts` compare chaque évolution aux 72 évolutions de l'onglet Pokédex.

## 2. Table de correspondance des 151 rôles

Les types sont nouveaux : ils suivent la créature, pas le rôle, sauf pour les équipes typées.

| N° | Rôle dans le tableur | Ardelin | Nom anglais | Types |
|---:|---|---|---|---|
| 1 | Bulbizarre | Blairgeon | Budger | Plante |
| 2 | Herbizarre | Blaironce | Brambadger | Plante |
| 3 | Florizarre | Tertrebrousse | Moundbrock | Plante / Sol |
| 4 | Salamèche | Agnelume | Emberlamb | Feu |
| 5 | Reptincel | Bélibraise | Cinderam | Feu |
| 6 | Dracaufeu | Pyrobélier | Pyroram | Feu |
| 7 | Carapuce | Poulpeau | Octadrop | Eau |
| 8 | Carabaffe | Encreflot | Inkurrent | Eau |
| 9 | Tortank | Scaphopoulpe | Diveropus | Eau |
| 10 | Chenipan | Chenillune | Lunarva | Insecte |
| 11 | Chrysacier | Cocolune | Lunacoon | Insecte |
| 12 | Papilusion | Phalénor | Gildmoth | Insecte / Fée |
| 13 | Aspicot | Larvicule | Grublet | Insecte / Poison |
| 14 | Coconfort | Cocolame | Pupaxe | Insecte / Poison |
| 15 | Dardargnan | Pinçoreille | Pincerwig | Insecte / Poison |
| 16 | Roucool | Pioulette | Peeplark | Normal / Vol |
| 17 | Roucoups | Alouvent | Gustlark | Normal / Vol |
| 18 | Roucarnage | Hautevolée | Highsoar | Normal / Vol |
| 19 | Rattata | Campagnou | Volepip | Normal |
| 20 | Rattatac | Campagrol | Volegnaw | Normal |
| 21 | Piafabec | Condorin | Condorlet | Normal / Vol |
| 22 | Rapasdepic | Canyondor | Canyondor | Normal / Vol |
| 23 | Abo | Sangsou | Leechlet | Poison |
| 24 | Arbok | Sangsuvase | Mudleech | Poison / Sol |
| 25 | Pikachu | Étinceloir | Sparkdor | Électrique |
| 26 | Raichu | Fulguroir | Boltdor | Électrique |
| 27 | Sabelette | Varanito | Monitot | Sol |
| 28 | Sablaireau | Varanoxe | Dunemonitor | Sol |
| 29 | Nidoran♀ | Gilettin | Gilaby | Poison |
| 30 | Nidorina | Gilarmure | Gilarmor | Poison |
| 31 | Nidoqueen | Gilatyran | Gilatyrant | Poison / Sol |
| 32 | Nidoran♂ | Épinox | Quillox | Poison |
| 33 | Nidorino | Piquépine | Spinehog | Poison |
| 34 | Nidoking | Porcéroc | Quillrock | Poison / Sol |
| 35 | Mélofée | Quartzelle | Quartzel | Roche / Fée |
| 36 | Mélodelfe | Géodiane | Geodiana | Roche / Fée |
| 37 | Goupix | Colibrase | Emberhum | Feu / Vol |
| 38 | Feunard | Colisoleil | Sunhummer | Feu / Vol |
| 39 | Rondoudou | Écurose | Squirrose | Fée / Plante |
| 40 | Grodoudou | Écurbouquet | Bouquirrel | Fée / Plante |
| 41 | Nosferapti | Grottinet | Cavift | Poison / Vol |
| 42 | Nosferalto | Ombrinet | Duskwift | Poison / Vol |
| 43 | Mystherbe | Baienoire | Inkberry | Plante / Poison |
| 44 | Ortide | Morellune | Moonshade | Plante / Poison |
| 45 | Rafflesia | Belladame | Belladame | Plante / Poison |
| 46 | Paras | Champinombre | Shadowcap | Plante / Spectre |
| 47 | Parasect | Mycéspectre | Mycewraith | Plante / Spectre |
| 48 | Mimitoss | Ibiscribe | Scribis | Psy / Vol |
| 49 | Aéromite | Hiéribis | Glyphibis | Psy / Vol |
| 50 | Taupiqueur | Lombrix | Wormud | Sol |
| 51 | Triopikeur | Lombrigant | Gigaworm | Sol |
| 52 | Miaouss | Martrelin | Martling | Normal |
| 53 | Persian | Martroit | Rooftail | Normal / Ténèbres |
| 54 | Psykokwak | Macarelle | Puffling | Eau / Vol |
| 55 | Akwakwak | Macaroi | Puffking | Eau / Vol |
| 56 | Férosinge | Mangouzou | Mongling | Combat |
| 57 | Colossinge | Furangouste | Furongoose | Combat |
| 58 | Caninos | Faonbraise | Cinderfawn | Feu |
| 59 | Arcanin | Cerfardent | Blazestag | Feu |
| 60 | Ptitard | Racinelle | Rootling | Eau |
| 61 | Têtarte | Pilotin | Stiltroot | Eau |
| 62 | Tartard | Palétuvoir | Mangrovern | Eau / Plante |
| 63 | Abra | Lévrêve | Dreamhare | Psy |
| 64 | Kadabra | Lévoyant | Seerhare | Psy |
| 65 | Alakazam | Lévoracle | Hareacle | Psy |
| 66 | Machoc | Musaret | Shrewlet | Combat |
| 67 | Machopeur | Musalutte | Shrewstle | Combat |
| 68 | Mackogneur | Musatitan | Shrewtitan | Combat |
| 69 | Chétiflor | Drosine | Sundewling | Plante / Poison |
| 70 | Boustiflor | Droséral | Sundrosa | Plante / Poison |
| 71 | Empiflor | Droséravore | Devourose | Plante / Poison |
| 72 | Tentacool | Nudibelle | Nudibell | Eau / Poison |
| 73 | Tentacruel | Nudiréale | Nudiregal | Eau / Poison |
| 74 | Racaillou | Galetou | Pebbleby | Roche |
| 75 | Gravalanch | Moellonce | Rubblebrute | Roche |
| 76 | Grolem | Falaisor | Cliffhulk | Roche / Combat |
| 77 | Ponyta | Poncelet | Pumicle | Feu / Roche |
| 78 | Galopa | Magmaponce | Pumiclast | Feu / Roche |
| 79 | Ramoloss | Bernardin | Hermitot | Eau |
| 80 | Flagadoss | Perlermite | Pearlmit | Eau / Psy |
| 81 | Magnéti | Bobinou | Coilby | Électrique / Acier |
| 82 | Magnéton | Pylonarque | Pylonarch | Électrique / Acier |
| 83 | Canarticho | Paonacre | Peaglory | Fée / Vol |
| 84 | Doduo | Outardeau | Bustlet | Normal / Vol |
| 85 | Dodrio | Outarduc | Bustarch | Normal / Vol |
| 86 | Otaria | Phoquelin | Sealet | Eau |
| 87 | Lamantine | Morsegivre | Walrice | Eau / Glace |
| 88 | Tadmorv | Goudrinet | Tarblot | Poison |
| 89 | Grotadmorv | Goudrogre | Tarogre | Poison |
| 90 | Kokiyas | Oursinet | Urchip | Eau |
| 91 | Crustabri | Oursigivre | Frostchin | Eau / Glace |
| 92 | Fantominus | Brumelin | Mistwisp | Spectre / Poison |
| 93 | Spectrum | Brumanteau | Shroudmist | Spectre / Poison |
| 94 | Ectoplasma | Miasmire | Miasmire | Spectre / Poison |
| 95 | Onix | Basaltisaure | Basaltosaur | Roche / Sol |
| 96 | Soporifik | Hypnaïe | Hypnaye | Psy |
| 97 | Hypnomade | Songaïe | Mesmaye | Psy / Ténèbres |
| 98 | Krabby | Homardin | Lobling | Eau |
| 99 | Krabboss | Homarteau | Hammerclaw | Eau |
| 100 | Voltorbe | Ampoulin | Glowbie | Électrique |
| 101 | Électrode | Grilampe | Burstbulb | Électrique |
| 102 | Noeunoeuf | Glandelot | Acornet | Plante / Psy |
| 103 | Noadkoko | Chênoracle | Oracoak | Plante / Psy |
| 104 | Osselait | Chacalot | Jackalet | Sol |
| 105 | Ossatueur | Dunacal | Dunejack | Sol / Ténèbres |
| 106 | Kicklee | Gerbatteur | Jerbrawl | Combat |
| 107 | Tygnon | Boxquille | Boxquill | Eau / Combat |
| 108 | Excelangue | Capyzen | Capyzen | Normal |
| 109 | Smogo | Égoutrat | Sewrat | Poison |
| 110 | Smogogo | Cloacarat | Gutterking | Poison / Ténèbres |
| 111 | Rhinocorne | Musquin | Muskit | Sol / Roche |
| 112 | Rhinoféros | Musquaroc | Muskrock | Sol / Roche |
| 113 | Leveinard | Tapidoux | Tapiruff | Normal |
| 114 | Saquedeneu | Phasmarbre | Branchstalk | Plante |
| 115 | Kangourex | Sarimère | Mopossum | Normal |
| 116 | Hypotrempe | Exocelle | Glidefin | Eau |
| 117 | Hypocéan | Exocielle | Skyfin | Eau / Vol |
| 118 | Poissirène | Torpilline | Torpeling | Eau / Électrique |
| 119 | Poissoroy | Fulgoraie | Voltray | Eau / Électrique |
| 120 | Stari | Boréaline | Borelly | Eau |
| 121 | Staross | Aurorène | Auroraine | Eau / Psy |
| 122 | M. Mime | Lorimirage | Lorimirage | Psy / Fée |
| 123 | Insécateur | Jaguarbre | Jungaguar | Ténèbres / Plante |
| 124 | Lippoutou | Blizzaduc | Blizzowl | Glace / Psy |
| 125 | Élektek | Fulgolynx | Stormlynx | Électrique |
| 126 | Magmar | Crapaumagma | Magmatoad | Feu / Sol |
| 127 | Scarabrute | Acridor | Acridor | Insecte |
| 128 | Tauros | Aurochor | Aurochor | Normal / Combat |
| 129 | Magicarpe | Brochetin | Pikefry | Eau |
| 130 | Léviator | Brochabysse | Abysspike | Eau |
| 131 | Lokhlass | Licornarval | Narwhorn | Eau / Glace |
| 132 | Métamorph | Mimétis | Mimetis | Normal |
| 133 | Évoli | Tritonelle | Newtwink | Normal |
| 134 | Aquali | Tritonde | Newtide | Eau |
| 135 | Voltali | Électriton | Newtvolt | Électrique |
| 136 | Pyroli | Ignitriton | Newtflare | Feu |
| 137 | Porygon | Pixélys | Pixelith | Normal |
| 138 | Amonita | Plaquin | Platefin | Roche / Eau |
| 139 | Amonistar | Cuirassor | Armorjaw | Roche / Eau |
| 140 | Kabuto | Glyptin | Glyptot | Roche / Sol |
| 141 | Kabutops | Glyptodôme | Glyptodome | Roche / Sol |
| 142 | Ptéra | Fossilibelle | Fossifly | Roche / Insecte |
| 143 | Ronflex | Marmontagne | Marmountain | Normal |
| 144 | Artikodin | Nivéalis | Nivealis | Glace / Psy |
| 145 | Électhor | Fulgibex | Fulgibex | Électrique / Combat |
| 146 | Sulfura | Obsidours | Obsidursa | Feu / Roche |
| 147 | Minidraco | Vouivrelle | Wyvlet | Dragon |
| 148 | Draco | Vouivrance | Wyverance | Dragon |
| 149 | Dracolosse | Vouivraurore | Aurowyvern | Dragon / Fée |
| 150 | Mewtwo | Synthérion | Syntherion | Psy |
| 151 | Mew | Aurélys | Aurelys | Psy / Fée |

## 3. Méga-Évolution → Éveil Prisme

Les règles de la skill ne changent pas :

- Bracelet Prisme, Gemme tenue et Amitié d'au moins 150 ;
- une seule par combat et par camp ;
- stats recalculées, PV actuels inchangés ;
- retour à la forme normale au K.O. ou en fin de combat.

La table de stats de la skill est remplacée par celle-ci. Chaque forme garde les PV de base de la créature et ajoute exactement 100 au total des stats, comme les formes Méga d'origine. Chaque talent reprend l'effet du talent du rôle.

Les lieux d'obtention des Gemmes sont ceux de la bible ; seuls les noms changent.

| Rôle (skill) | Forme Éveillée | Types | PV/Atq/Déf/AtqSpé/DéfSpé/Vit | Talent (rôle) | Gemme (rôle) |
|---|---|---|---|---|---|
| Méga-Florizarre | Tertrebrousse Éveillé | Plante/Sol | 90/124/128/82/108/98 | Manteau Moussu (Isograisse) | Gemme Tertrebrousse (Florizarrite) |
| Méga-Dracaufeu X | Pyrobélier Éveillé (Forge) | Feu/Acier | 84/140/110/105/78/117 | Assaut Brut (Griffe Dure) | Gemme Pyrobélier Forge (Dracaufite X) |
| Méga-Dracaufeu Y | Pyrobélier Éveillé (Solaire) | Feu/Psy | 84/100/90/135/98/127 | Aube Ardente (Sécheresse) | Gemme Pyrobélier Solaire (Dracaufite Y) |
| Méga-Tortank | Scaphopoulpe Éveillé | Eau/Acier | 84/88/128/134/116/80 | Canons de Laiton (Méga Blaster) | Gemme Scaphopoulpe (Tortankite) |
| Méga-Dardargnan | Pinçoreille Éveillé | Insecte/Poison | 70/138/77/33/75/137 | Affinité Pure (Adaptabilité) | Gemme Pinçoreille (Dardargnite) |
| Méga-Roucarnage | Hautevolée Éveillé | Normal/Vol | 76/100/80/102/76/136 | Visée Parfaite (Annule Garde) | Gemme Hautevolée (Roucarnite) |
| Méga-Alakazam | Lévoracle Éveillé | Psy | 60/50/60/165/100/165 | Esprit Miroir (Calque) | Gemme Lévoracle (Alakazamite) |
| Méga-Flagadoss | Perlermite Éveillé | Eau/Psy | 88/80/165/120/117/25 | Coquille de Nacre (Coque Armure) | Gemme Perlermite (Flagadossite) |
| Méga-Ectoplasma | Miasmire Éveillé | Spectre/Poison | 66/64/88/159/104/119 | Emprise Brumeuse (Marque Ombre) | Gemme Miasmire (Ectoplasmite) |
| Méga-Kangourex | Sarimère Éveillée | Normal | 110/115/110/55/95/105 | Duo Maternel (Amour Filial) | Gemme Sarimère (Kangourexite) |
| Méga-Scarabrute | Acridor Éveillé | Insecte/Vol | 75/148/93/55/82/147 | Souffle Céleste (Peau Céleste) | Gemme Acridor (Scarabruite) |
| Méga-Léviator | Brochabysse Éveillé | Eau/Ténèbres | 85/148/102/75/108/112 | Fureur Abyssale (Brise Moule) | Gemme Brochabysse (Léviatorite) |
| Méga-Ptéra | Fossilibelle Éveillée | Roche/Vol | 78/144/94/60/83/146 | Assaut Brut (Griffe Dure) | Gemme Fossilibelle (Ptéraïte) |
| Méga-Mewtwo X | Synthérion Éveillé (Lame) | Psy/Combat | 104/170/108/150/98/150 | Cœur Inflexible (Impassible) | Gemme Synthérion Lame (Mewtwoïte X) |
| Méga-Mewtwo Y | Synthérion Éveillé (Esprit) | Psy | 104/130/80/185/118/163 | Veille Éternelle (Insomnia) | Gemme Synthérion Esprit (Mewtwoïte Y) |

## 4. Vocabulaire renommé

| Bible, tableur ou skill | Nouveau terme |
|---|---|
| Pokémon Ardéval (titre) | Ardéval |
| Pokémon | Ardelin, Ardelins |
| Pokédex | Codex |
| Poké Ball | Sphère (la liste complète des Sphères viendra en phase 5) |
| Centre Pokémon | Centre de Soins |
| Boutique Pokémon | Boutique |
| Méga-Évolution, bouton MÉGA | Éveil Prisme, bouton ÉVEIL |
| Méga Forcée | Éveil Forcé |
| Méga-Gemme | Gemme d'Éveil |
| énergie Méga | énergie Prisme |
| CT | DT (Disque Technique) |
| CS | DE (Disque d'Exploration) |
| type Électrik | type Électrique |

Bracelet Prisme et Amplificateur Prisme ne changent pas.

## 5. Objets et capacités de terrain

| Tableur | Nouveau |
|---|---|
| CS Coupe | DE01 Fauchage (badge 2, Mila) |
| CS Flash | DE02 Lueur (badge 3, gardien du phare) |
| CS Surf | DE03 Déferlante (badge 4, Néréa) |
| CS Force | DE04 Poussée (badge 5, Bazar de Dunesol) |
| CS Vol | DE05 Envol (badge 6, Ignace) |
| Câble Link | Câble de Lien |
| Fossile Nautile | Fossile Mâchoire (ranime Plaquin, n° 138) |
| Poké Flûte | à renommer en phase 5 (proposition : Flûte des Cimes) |

Les conditions de la bible qui citent Coupe ou Surf (Dardargnite, Scarabruite, Léviatorite) deviennent Fauchage et Déferlante.

## 6. Écarts avec la bible

- **Les trois gardiens ne sont plus des oiseaux.** Lieux et niveau 50 inchangés :
  - Artikodin devient Nivéalis, une hermine Glace/Psy, au Pic Glacé ;
  - Électhor devient Fulgibex, un bouquetin Électrique/Combat, aux Pics Orageux ;
  - Sulfura devient Obsidours, un ours Feu/Roche, au Cœur du Volcan.
- **Mewtwo devient Synthérion, et Mew devient Aurélys.** Le Projet M2 garde son nom, et Synthérion est créé à partir des cellules d'Aurélys, comme dans la bible. Aucun texte du Codex ne dit qui dirigeait le projet.
- **Évoli devient Tritonelle**, toujours offerte à Fleurville, avec trois évolutions par Pierre Eau, Pierre Foudre et Pierre Feu.
- **Ronflex devient Marmontagne**, toujours sur les Routes 13 et 16.
- **La skill parle des « types et stats modernes (PokeAPI) » et des « 165 attaques de la 1re génération ».** Ils sont remplacés par des stats et 165 attaques originales. Le nombre de 165 est conservé.
- **Il n'y a pas d'évolution par Amitié** : le tableur n'en prévoit aucune. L'Amitié sert à l'Éveil Prisme (au moins 150).

## 7. Données inventées

Aucune de ces données n'a de source dans la bible ou le tableur.

**Créatures**

- Noms français et anglais, types, stats de base, tailles, poids et textes du Codex des 151.
- Le total des stats reste proche de celui du rôle, mais la répartition est propre à chaque créature. Elle a été vérifiée pour ne recopier aucune stat d'origine.
- Courbe de croissance de chaque famille.
- Learnsets.

**Combat et objets**

- Les 165 attaques : nom, type, puissance, précision, PP, effet.
- Les 14 talents.
- Le contenu des 50 DT.
- La couleur d'interface des 18 types.

**Valeurs calculées par `scripts/lib/derive.ts`** (quand la source ne les fixe pas)

- **Taux de capture** :
  - légendaire : 3 ;
  - mythique : 45 ;
  - base : 190 si le total est d'au plus 300, sinon 120 ;
  - intermédiaire : 90 ;
  - forme finale : 45 ;
  - sans évolution : 45, 60 ou 90 selon le total.
- **XP de base** : total des stats multiplié par :
  - 0,20 pour une base ;
  - 0,35 pour un intermédiaire ;
  - 0,45 pour une forme finale ou un légendaire ;
  - 0,38 pour une créature sans évolution.
- **EV donnés** : 1, 2 ou 3 points sur la meilleure stat, partagés avec la deuxième quand elle est à moins de 10 %.
- **Compatibilité des DT** : règle de la machine (toutes, formes finales, type, physique, spécial ou liste), plus la couverture de types de la famille et les ajouts explicites. Une évolution apprend tout ce qu'apprend sa pré-évolution.
- **Compatibilité des DE** :
  - Fauchage : Plante ou Insecte ;
  - Envol : Vol ;
  - Déferlante : Eau ;
  - Poussée : Combat, Roche ou Sol avec une Attaque d'au moins 70 ;
  - Lueur : Électrique, Psy ou Fée ;
  - plus quelques ajouts par famille.

Comme leurs rôles, les n° 10, 11, 13, 14, 129 et 132 (Chenillune, Cocolune, Larvicule, Cocolame, Brochetin, Mimétis) n'apprennent aucune machine.
