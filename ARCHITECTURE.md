# Architecture d'Ardéval

Ce document décrit l'organisation complète du projet, phase par phase, et la façon dont les données circulent entre la carte et les combats. Il est complété à chaque phase.

## Principes

1. **La logique est séparée de Phaser.** Tout ce qui calcule (stats, XP, types, dégâts, capture, effets d'attaques, IA) vit dans `src/core/` et n'importe jamais Phaser. On peut donc tout tester avec Vitest, sans navigateur.
2. **Les données sont séparées du code.** Les sources de conception sont écrites en TypeScript typé dans `data-src/`. Le script `scripts/build-data.ts` les compile en JSON dans `src/data/` et refuse de les écrire si une seule règle est violée.
3. **Un seul état de jeu, sérialisable.** `GameState` (équipe, PC, sac, drapeaux d'histoire, position, argent, temps de jeu) est la seule source de vérité. La sauvegarde est ce même objet, en JSON versionné dans `localStorage`.
4. **Les scènes communiquent par messages typés.** La carte envoie un `BattleRequest` au combat, qui renvoie un `BattleResult`. Aucune variable globale partagée.
5. **L'aléatoire est injectable.** Toute la logique reçoit un générateur à graine (`src/core/rng.ts`), ce qui rend les combats reproductibles dans les tests.

## Arborescence cible

Les fichiers marqués « P1 » existent dès la phase 1. Les autres sont arrivés dans la phase indiquée ; « PG » désigne le post-game, « RG » la refonte graphique ([docs/refonte-graphique.md](docs/refonte-graphique.md)).

```
ardeval/
├─ ARCHITECTURE.md                      P1 · README.md (lancer, jouer, vérifier)   PG · CREDITS.md   RG
├─ package.json · tsconfig.json         P1
├─ index.html · vite.config.ts          P2 (premier écran jouable)
├─ data-src/                            P1  sources de conception, TypeScript typé
│  ├─ types.ts                          P1  les 18 types (nom, couleur) · P3 abréviation et table d'efficacité
│  ├─ abilities.ts                      P1  les 14 talents des formes Éveillées
│  ├─ terms.ts                          P1  vocabulaire du jeu (nom des créatures, Codex, Sphères…)
│  ├─ items/                            P5  tous les objets (remplace items.ts de P1 et battle-items.ts de P4)
│  │  ├─ define.ts · index.ts
│  │  └─ evolution.ts · balls.ts · medicine.ts · boosts.ts · key-items.ts (objets rares et fossiles)
│  ├─ machines.ts                       P1  50 DT + 5 DE
│  ├─ awakenings.ts                     P1  les 15 formes Éveillées
│  ├─ natures.ts                        P2  les 25 natures
│  ├─ moves/                            P1  les 165 attaques
│  │  ├─ define.ts · index.ts
│  │  └─ normal.ts · elements-a.ts · elements-b.ts · elements-c.ts
│  ├─ species/                          P1  les 151 créatures, par famille d'évolution
│  │  ├─ define.ts · index.ts
│  │  └─ families-1.ts … families-5.ts
│  ├─ shops.ts                          P5  les 11 boutiques et leur stock
│  ├─ world/                            P6  le monde ouvert
│  │  ├─ define.ts                      P6  aides d'écriture des cartes (portes, PNJ, dresseurs, scripts…)
│  │  ├─ biomes.ts                      P6  les 30 biomes · RG gammes prises dans la palette commune
│  │  ├─ encounters.ts                  P6  les 38 zones de l'onglet Rencontres
│  │  ├─ trainers/ define · gyms · routes · index   P6  dresseurs des arènes, de la Ligue et des routes
│  │  │            story.ts                    P7  Léo (3 variantes), Éclipse, Prismatech, Aubépine
│  │  │            postgame.ts                 PG  Tournée, Ligue revanche, Léo, Maître de la Tour, Orion
│  │  ├─ maps/                          P6  les 115 cartes, dessinées en texte, par région (109 en P6)
│  │  │  generic · clairpre · roccabrune · sylvebois · port-azur · voltaria · brumemarais
│  │  │  dunesol · cendrecime · givrecime · fleurville · celestia · story (P7 : siège, tour, police, Panthéon)
│  │  │  tour-aurore (PG : hall et arène)
│  │  └─ index.ts                       P6  liste des cartes, départ, Centre générique, refuge
│  │  └─ region.ts                      P8  carte de la région : terrain, îles, lieux et routes
│  ├─ audio/themes.ts                   P8  les 39 thèmes musicaux, en notation
│  ├─ palette.ts                        RG  les 64 couleurs communes (décor, personnages, interface)
│  ├─ people.ts                         RG  peau, coiffure, tenue et accessoires de chaque personnage
│  ├─ portraits.ts                      P8  les 30 portraits
│  └─ dialogues/                        P7  écrits directement en JSON : act1 à act4 et postgame (scènes),
│                                           characters (noms affichés), trainers (répliques de combat)
├─ scripts/
│  ├─ build-data.ts                     P1  compile, valide et écrit src/data/*.json
│  └─ lib/
│     ├─ derive.ts                      P1  calcule les champs dérivés (stade, XP de base, EV, DT…)
│     ├─ validate.ts                    P1  toutes les règles d'intégrité
│     ├─ validate-items.ts              P5  objets, poches, prix, effets et boutiques
│     ├─ report.ts                      P1  génère docs/generated/*.md
│     ├─ creatures/                     P6  sprites des Pokémon : sources (lit data-src/sprites) · render (planches PNG)
│     │  raster (pixel art, portraits et carte) · designs, parts, templates (ne servent plus)
│     ├─ world/                         P6  compile-map (texte → Tiled, liaisons entre cartes)
│     │  validate-world (accessibilité, dresseurs, zones, conditions) · build-world
│     │  visuals (tuiles peintes → jeux de tuiles) · png · world-report (docs/generated/monde.md)
│     ├─ art/                           RG  dessin du décor : canvas · catalogue · map-painter · terrain
│     │                                     masses · trees · buildings · furniture · objects · title (titre, logo)
│     │  people/ body · hair · props · compose · sheet   planche des personnages
│     │  scenery (arbres et rochers) · battle/ recipes (décor de chaque biome) · brush
│     │                    grounds · walls · platforms · backdrops · fx-sheet (planche des effets)
│     ├─ playthrough/                   P9  planner (chemins et cibles) · simulator (joue l'histoire)
│     │                                     obtain (151 Pokémon) · checks (barrages, pièges)
│     │                                     balance (joueur simulé) · checkpoints (mode debug)
│     ├─ story/ validate-story.ts       P7  assemble les scènes et vérifie acteurs, chemins, objets, combats
│     ├─ world/ region-art · build-region  P8  image et données de la carte de la région
│     ├─ portraits/render.ts            P8  dessine la planche des portraits
│     ├─ audio/build-music.ts           P8  vérifie les thèmes (mesures, biomes couverts)
│     (à côté : build-checkpoints.ts et balance.ts, lancés à part)          P9
│     └─ effects-text.ts                P1  texte français des effets d'attaques
│  └─ dev/                              RG  aperçus (police, titre, personnages, cartes, combat, effets) et montage de captures
├─ src/
│  ├─ main.ts                           P2  configuration Phaser, enregistrement des scènes
│  ├─ config.ts                         P2  écran virtuel 240 × 160, agrandissement entier, couleurs de l'interface, scènes
│  ├─ data/
│  │  ├─ schema.ts                      P1  types partagés par le jeu et le script
│  │  ├─ *.json                         P1  données générées (ne pas éditer à la main)
│  │  └─ index.ts                       P2  accès typé (Map par id)
│  ├─ core/                             logique pure, sans Phaser
│  │  ├─ rng.ts                         P2
│  │  ├─ stats/  natures.ts · stats.ts · experience.ts · friendship.ts          P2
│  │  ├─ creature/ instance.ts · move-slot.ts · learnset.ts · evolution.ts      P2
│  │  │            progression.ts (XP, niveaux, récompenses) · progression-events.ts
│  │  ├─ types/  chart.ts (multiplicateurs, doubles types) · messages.ts        P3
│  │  ├─ battle/ types.ts · events.ts (événements rejoués par l'écran)          P4
│  │  │          core.ts (état, PV, stages) · engine.ts (tours, objets, K.O.)
│  │  │          battler.ts · stages.ts · damage.ts · status.ts · weather.ts
│  │  │          capture.ts · flee.ts · items.ts · ai.ts · awakening.ts
│  │  │          end-of-turn.ts · setup.ts (combats sauvages et de dresseur)
│  │  │          ai-perfect.ts (Orion)                                        PG
│  │  │          moves/ checks.ts · damaging.ts · status-moves.ts · execute.ts
│  │  ├─ money.ts                       P4  argent (pièces), perte en cas de défaite · P5 plafond
│  │  ├─ french.ts                      P5  élision (« d'Agnelume », « du Plateau Aurore »)
│  │  ├─ inventory/ bag.ts (quantités) · pockets.ts (poches) · item-effects.ts   P5
│  │  │             field-use.ts (usage hors combat) · machines.ts (DT/DE)
│  │  │             held.ts (objet tenu) · shop.ts (achat, vente)
│  │  └─ world/  badges.ts · field-moves.ts (DE et badges)                       P5
│  │             tiles.ts (tuiles et comportements) · map-model.ts (lecture Tiled)  P6
│  │             movement.ts (pas, glace, vent, rebords, Surf, rochers) · geometry.ts
│  │             conditions.ts (« badge:3 & !starter:1 ») · encounters.ts (herbes, grotte, pêche)
│  │             trainer-sight.ts · pension.ts · contest.ts (concours) · tiled.ts
│  │             story.ts (format des scènes) · puzzles.ts (énigmes et solveur)  P7
│  │             region.ts (lieu d'une carte, curseur de la carte)                P8
│  │  ├─ player-name.ts                 P7  règles du nom du joueur
│  │  ├─ codex.ts                       P8  statuts, compteurs, habitats
│  │  ├─ debug/checkpoints.ts           P9  passer directement à un acte, équipe d'essai
│  │  ├─ world/statics.ts               P9  créatures fixes qui reviennent si on ne les a pas capturées
│  │  ├─ world/rematch.ts               PG  revanches au jour ou à la semaine, drapeaux du post-game
│  │  ├─ world/league.ts                PG  défi de la Ligue revanche
│  │  ├─ world/tower.ts                 PG  Tour Aurore : adversaires, points, échanges
│  │  ├─ world/drawn-team.ts            PG  équipe tirée d'une réserve (Orion)
│  │  ├─ creature/best-moves.ts         PG  meilleures attaques d'une espèce à un niveau
│  ├─ state/  game-state.ts · party.ts · pc-storage.ts · save.ts (migrations)   P2
│  │          session.ts (partie en cours)                                      P2
│  │          battle-outcome.ts (suites d'un combat : argent, capture, Codex)   P4
│  │          world.ts (mode de déplacement, Centre, villes visitées, pension, Safari) P6
│  ├─ scenes/ base-scene.ts · Boot · Preload · Title · Evolution                P2
│  │          Debug (mode debug, ex-labo) · debug/ battle-flows · world-flows
│  │                creature-panels · presets · host                           P9 · TypeChart P3
│  │          Battle                                                            P4
│  │          Bag (sac hors combat) · Shop (Acheter, Vendre)                    P5
│  │          shop-counters.ts (Boutique en pièces, comptoir de la Tour en points)  PG
│  │          Overworld · Pc (boîtes) · Safari (Réserve de Corallia)            P6
│  │          overworld/ world-view (rendu Tiled) · actor (déplacements animés)
│  │                     map-objects (PNJ, dresseurs, objets, barrages) · interact (bouton A)
│  │                     npc-scripts (soins, boutique, cadeaux, échanges, fossiles, pension,
│  │                     Safari, vélos, téléphérique, concours) · key-items (Vélo, cannes,
│  │                     Cherche-Objet, Flûte) · start-menu · effects (météo, nuit) · banner · host
│  │                     story-runner (joue les scènes) · cinematics (rideau, éclairs, générique)
│  │                     puzzle-room (leviers, dalles, sables mouvants)       P7
│  │                     battle-transition (losanges, Sphère géante, éclats)   P8 · RG
│  │                     map-layers (calques animés, herbes par ligne)         RG
│  │                     ground-fx (poussière, traces, herbes, sillage, portes)   RG
│  │                     rematch (revanches, hôte de la Ligue) · tower (séries, comptoir)  PG
│  ├─ systems/ input.ts (clavier + manette)                                     P2
│  │           creature-sprites.ts (planches des Pokémon découpées en textures)  P6
│  │           looks.ts (cases des personnages) · world-sprites.ts               P6 · RG
│  │           display.ts (agrandissement en nombre entier)                      RG
│  │           portraits.ts                                                     P8
│  │           audio/ arrange (thème → notes, pur) · sounds (effets, cris)       P8
│  │                  player (Web Audio) · battle-music (thème et transition)
│  └─ ui/     text · frame · widget (pile d'interface) · message-box · menu     P2
│             font/ glyphs (police pixel, 2 tailles) · metrics (mesure et coupure)   RG
│             sprites (curseurs, icônes, Sphère) · badges                       RG
│             number-picker · info-panel · bars · type-tag · labels · kit
│             learn-move (oubli d'attaque) · progress (niveaux, stats gagnées)
│             battle/ hud.ts (PV et XP animés) · menus.ts (actions, attaques,   P4
│                     bouton ÉVEIL)
│                     backdrop-layout · creature · ball (Sphère) · awakening   RG
│                     timing · weather-badge
│                     fx/ catalogue · paint · shapes · styles (18 types × 3)    RG
│                         pick (attaque → effet) · player · reactions · safari
│             ambience/ particles (moteur, pur) · kinds (feuilles, pluie…)      RG
│                       layer · weather
│             party-panel (équipe, avec mention APTE…) · quantity-picker        P5
│             bag/ bag-view.ts (poches) · move-picker.ts · use-flows.ts
│             name-entry (saisie du nom)                                        P7
│             party-menu · battle/backdrop.ts (décor du biome)                  P8
│             screens/ screen-view (base) · codex · summary · profile
│                      region-map · options
├─ public/maps/                         P6  les 115 cartes au format Tiled (JSON, générées)
├─ public/tilesets/                     P6  un jeu de tuiles PNG par biome (généré)
├─ public/sprites/                      P6  planches des Pokémon : face, dos, formes Éveillées (générées)
│                                       P8  region.png · portraits.png · RG people.png · props.png · title.png · logo.png (générés)
│                                       RG  battle/<biome>.png (30 décors) · battle-fx.png (effets)
├─ tests/                               P1  Vitest (données), puis une suite par module
│  └─ fixtures/spreadsheet-evolutions.ts   P1  les 72 évolutions de l'onglet Pokédex du tableur
│     fixtures/type-chart.ts             P3  la table d'efficacité en grille, référence indépendante
│  battle/ helpers.ts (combats scriptés) · formulas · engine · moves      P4
│  inventory/ bag-shop · item-use · french.test.ts (à la racine)          P5
│  world-rules.test.ts (Safari, concours) · state.test.ts (migration v1 → v2)   P6
│  sprites.test.ts (apparences complètes, sprites non vides et reproductibles)  P6
│  story.test.ts (scènes valides) · world/puzzles.test.ts (les 8 arènes résolues)  P7
│  art.test.ts (palette, personnages, cartes peintes, agrandissement entier)  RG
│  battle-art.test.ts (décors, effets des 165 attaques, ambiances)            RG
│  ui.test.ts (couleurs, police, chaque texte mesuré dans sa boîte)          RG
│  phase8.test.ts (Codex, carte, portraits, musiques, sons, options)         P8
│  battle/awakening.test.ts (les 15 formes et les 14 talents, un par un)     P9
│  world/rules.test.ts (météo des biomes, créatures fixes, duel amical)      P9
│  world/postgame.test.ts (calendrier, Ligue, Tour, Orion, accès dans l'ordre)  PG
│  battle/perfect-ai.test.ts (décisions de l'IA d'Orion, force mesurée)      PG
│  playthrough/ starter-1 · 4 · 7 (partie complète) · order · traps
│               balance · checkpoints                                       P9
└─ docs/
   ├─ (références : bible, tableur, carte)
   ├─ phase-1-nouveautes.md             P1  correspondance des 151 rôles et données nouvelles à reporter
   ├─ phase-2-nouveautes.md             P2  natures, Amitié, PC et textes nouveaux à reporter
   ├─ phase-3-nouveautes.md             P3  abréviations des types, choix d'affichage
   ├─ phase-4-nouveautes.md             P4  objets de combat, choix de mécaniques, textes à reporter
   ├─ phase-5-nouveautes.md             P5  prix, stocks des boutiques, règles d'objets à reporter
   ├─ phase-6-nouveautes.md             P6  cartes, PNJ, règles du monde et données inventées
   ├─ phase-7-nouveautes.md             P7  histoire, lieux, énigmes et données inventées
   ├─ phase-8-nouveautes.md             P8  portraits, musiques, décors et options inventés
   ├─ phase-9-nouveautes.md             P9  défauts corrigés, règles nouvelles, mode debug
   ├─ post-game-nouveautes.md           PG  ordre, règles, équipes et textes inventés
   ├─ plan-graphique.md · refonte-graphique.md  RG  plan, changements et choix inventés
   ├─ captures/  avant · phase-1 · phase-2 · phase-3 · comparaisons                     RG
   ├─ sprites-pokemon.md                P6  sprites des Pokémon : fichiers, build, remplacement
   ├─ sprites-ardelins.md               P6  ancienne méthode (ne sert plus)
   └─ generated/  bestiaire.md · attaques.md (P1) · types.md (P3) · objets.md (P5) · monde.md (P6)
```

## Pipeline des données

```
data-src/*.ts ──► scripts/build-data.ts ──► src/data/*.json ──► src/data/index.ts ──► core/ et scenes/
                    │ derive.ts : stade, XP de base, EV, compatibilités DT/DE
                    │ validate.ts : arrête tout si une règle est violée
                    │ validate-items.ts : objets, prix, boutiques
                    │ world/ : cartes → public/maps/*.json (Tiled) et public/tilesets/*.png
                    │ art/ : décor peint, planche des personnages, titre et logo → public/sprites/
                    │ creatures/ : data-src/sprites → public/sprites/*.png (cases 64 × 64)
                    └ report.ts  : docs/generated/bestiaire.md, attaques.md, types.md, objets.md et monde.md
```

- `npm run build:data -- --partial` sert pendant l'écriture des cartes : une carte voisine absente, un dresseur ou une zone pas encore placés deviennent des avertissements. Sans ce drapeau, le build refuse d'écrire.

- Les sources sont en TypeScript pour profiter du typage : une attaque mal orthographiée dans un learnset fait échouer `npm run typecheck`, puis la validation.
- Les JSON générés sont déterministes (pas d'horodatage) : une modification de source produit un diff lisible.
- Le test `tests/data.test.ts` vérifie que les JSON committés correspondent exactement aux sources.

## Flux entre la carte et le combat

```mermaid
sequenceDiagram
    participant OW as OverworldScene
    participant GS as GameState
    participant BS as BattleScene
    participant BE as BattleEngine (core, pur)
    OW->>OW: pas dans les herbes, ligne de vue d'un dresseur ou script
    OW->>GS: lit l'équipe, le sac, les drapeaux
    OW->>BS: scene.sleep() puis scene.launch('Battle', BattleRequest)
    BS->>BE: new BattleEngine(request, rng)
    loop chaque tour
        BS->>BE: BattleAction (joueur) + action de l'IA
        BE-->>BS: BattleEvent[] (messages, dégâts, statuts, Éveil, capture…)
        BS->>BS: joue les événements dans l'ordre (texte, animations, barres de PV)
    end
    BE-->>BS: BattleResult
    BS->>GS: applyBattleResult(result)
    BS->>OW: scene.stop('Battle') puis scene.wake('Overworld', result)
    OW->>OW: suites : évolutions, nouvelles attaques, dialogue, retour au Centre si défaite
```

En phase 4, c'est le labo qui lance les combats. La carte (phase 6) utilisera exactement le même `BattleRequest`. Les fonctions de `core/battle/setup.ts` le construisent : `wildBattle` et `trainerBattle`.

### `BattleRequest` (carte → combat)

| Champ | Rôle |
| --- | --- |
| `rules` | `kind` (`wild` ou `trainer`), fuite et capture autorisées, Sphère Maîtresse autorisée (refusée contre Orion), `zoneWeather` et lieu de retour en cas de défaite (`center` ou `refuge` du Mont Zénith) |
| `party` | équipe du joueur : les PV, PP, statut, XP, EV et Amitié sont modifiés directement |
| `foes` | la créature sauvage, ou l'équipe du dresseur dans l'ordre d'envoi |
| `trainer` | titre, nom, prime par niveau, niveau d'IA, objets de soin, Bracelet et Amplificateur Prisme (`null` en combat sauvage) |
| `playerHasBracelet` | le joueur possède le Bracelet Prisme |
| `bag` | sac du joueur : les Sphères et les objets utilisés sont retirés directement |

Avec la demande, la carte transmet à l'écran le biome (décor) et la musique à reprendre ensuite.

### `BattleResult` (combat → carte)

| Champ | Rôle |
| --- | --- |
| `outcome` | `win`, `lose`, `flee`, `caught` ou `foeFled` (Hurlement, Téléport) |
| `prizeMoney` | prime gagnée contre un dresseur |
| `payDay` | pièces ramassées pendant le combat |
| `caught` | créature capturée (l'écran la range dans l'équipe ou au PC) |
| `levelledUp` | créatures qui ont pris au moins un niveau : on vérifie leurs évolutions après le combat |
| `seen` | espèces vues, inscrites au Codex |

`state/battle-outcome.ts` applique ce résultat à la partie : Codex, capture, argent gagné ou perte de la moitié, et soins après une défaite. Les formes Éveillées sont déjà annulées.

### Pourquoi un moteur pur

`BattleEngine` ne connaît ni Phaser ni l'écran. Il reçoit des actions et renvoie une liste d'événements. Conséquences :

- les tests Vitest jouent des combats entiers avec une graine fixe ;
- l'IA (y compris celle d'Orion) peut simuler des tours sans rien afficher ;
- la scène de combat ne fait qu'afficher : elle peut changer de style sans toucher aux règles.

## Combat (phase 4)

- **Deux couches dans le moteur.** `BattleCore` (`core.ts`) tient l'état : camps, créatures actives, météo, PV, stages, statuts. `BattleEngine` (`engine.ts`) déroule les tours. Il trie les actions dans cet ordre : fuite, puis changement ou objet, puis attaques (priorité, Vitesse, tirage). Il gère aussi les Éveils en début de tour, les K.O., les remplacements et la fin du combat.
- **Enveloppe de combat.** Chaque créature active est enveloppée dans un `Battler`. Celui-ci porte ce qui ne dure que le combat : stages, états volatils, forme Éveillée, Morphing, types et talent du moment. L'instance de la créature ne garde que ce qui persiste.
- **Événements.** Chaque événement contient une photo de l'état (`BattlerView`). L'écran les rejoue un par un sans jamais relire le moteur, ce qui permet d'animer les barres de PV à leur rythme.
- **Attaques.** `moves/execute.ts` déroule une attaque en plusieurs étapes :
  - préparation ;
  - PP ;
  - précision (`checks.ts`) ;
  - dégâts et effets secondaires (`damaging.ts`), ou bien effets de statut (`status-moves.ts`).

  Les 165 attaques passent par ces quatre fichiers.
- **IA** (`ai.ts`). Une créature sauvage choisit au hasard. Un dresseur prend l'attaque au meilleur score, avec un peu de hasard. Un champion se soigne sous 25 % de ses PV et lance l'Éveil dès qu'il est possible.
- **Écran.** `BattleScene` affiche les menus, envoie les actions au moteur et rejoue ses événements. Après le combat, il applique le résultat, puis lance les évolutions une par une avec l'écran d'évolution.

## Objets et boutiques (phase 5)

- **Sac.** Le sac est un simple dictionnaire `{ idObjet: quantité }` dans `GameState` (pas de migration de sauvegarde). Chaque objet porte sa poche dans les données (`pocket`) : Objets, Sphères, DT/DE, Gemmes d'Éveil, Objets rares. L'ordre d'affichage est celui des données.
- **Effets.** `core/inventory/item-effects.ts` applique un objet à une créature (soin, statut, rappel, PP, PP Plus, EV) et renvoie les messages. Le combat (`BattleEngine.applyMedicine`) et le sac hors combat utilisent la même fonction, donc les mêmes règles et les mêmes textes.
- **Usage hors combat.** `field-use.ts` classe chaque objet : soin sur une créature, Super Bonbon, pierre d'évolution, DT/DE, objet à tenir, ou « pas le moment ». Les enchaînements d'écran (choix de la créature, de l'attaque, apprentissage) sont dans `ui/bag/use-flows.ts`.
- **Combat.** L'écran de combat ouvre la même vue du sac (`BagView`), limitée aux poches Objets et Sphères et aux objets utilisables en combat.
- **Boutiques.** `ShopScene` reçoit l'identifiant d'une boutique (`shops.json`). Achat et vente passent par `core/inventory/shop.ts`, testé sans Phaser. La carte (phase 6) ouvrira la boutique avec le même appel que le labo.
- **DE sur la carte.** `core/world/field-moves.ts` dit si une DE peut servir hors combat (badge requis et créature qui connaît l'attaque). La carte de la phase 6 appellera `canUseFieldMove` devant un arbre, un rocher ou une étendue d'eau.

## Monde ouvert (phase 6)

- **Cartes en texte.** Chaque carte de `data-src/world/maps/` est un tableau de lignes : un caractère par tuile (`,` sol, `"` hautes herbes, `~` eau, `I` glace, `H` roche brûlante, `}` vent…) et des marqueurs (`1`–`9`, `a`–`z`) décrits dans la légende (portes, PNJ, dresseurs, objets, barrages). `compile-map.ts` en fait des cartes Tiled : un calque de tuiles et un calque d'objets aux propriétés typées.
- **Liaisons.** Une carte déclare ses voisines par bord. Le décalage est calculé en alignant les ouvertures (4 cases), et le build vérifie que la voisine revient par le bord opposé. Les bâtiments génériques (Centre de Soins, Boutique) ramènent à la porte d'où l'on vient (`@return`).
- **Validation.** `validate-world.ts` vérifie que chaque objet est accessible depuis une entrée (glissades, vent, rebords, Surf et Bottes compris ; les barrages s'effacent quand leur condition est remplie). Il vérifie aussi que chaque dresseur est placé une fois et une seule, que chaque zone de rencontres sert au moins une fois, que les statiques correspondent au tableur et que les conditions et objets existent.
- **Déplacements.** `core/world/movement.ts` décide de chaque pas (marche, course, Vélo, Surf, glace, vent, rebords, rochers poussés) sans Phaser. Les tests et la validation l'utilisent aussi. `OverworldScene` anime le résultat, gère la caméra, les rencontres et la ligne de vue des dresseurs.
- **Conditions.** Un PNJ, un objet ou un barrage peut dépendre d'un badge, d'un objet, d'un drapeau, du starter ou du nombre de captures (`showIf`, `unless`, `requires`). Une scène jouée pose le drapeau `ev:<id>`, ce qui permet d'ouvrir une porte ou de faire apparaître un personnage après elle.
- **Combats.** La carte construit le même `BattleRequest` que le labo : météo imposée par la carte, retour au Centre ou au refuge du Mont Zénith (cartes `refuge`). Une victoire sur un dresseur pose le drapeau `beat:<id>`.
- **Écrans par-dessus la carte.** Sac, boutique, PC, Safari et combat se lancent par-dessus la carte et la rappellent à la fin, comme l'évolution.

## Histoire et énigmes (phase 7)

- **Une scène est une donnée.** Chaque scène de `data-src/dialogues/*.json` a un déclencheur (`enter` : arrivée sur une carte, `auto` : condition devenue vraie, `zone` : case au sol, `talk` : parler à quelqu'un, `call` : appelée par une autre), une condition, et une liste d'étapes : dire, marcher, apparaître, combattre, donner, poser un drapeau, choisir, effet d'écran… Le format est décrit dans `core/world/story.ts`.
- **Lecture.** `StoryRunner` joue les étapes une à une. Une scène terminée pose `ev:<id>` et ne se rejoue pas, sauf `repeat`. Un combat perdu l'interrompt ; à la reprise, les combats déjà gagnés sont sautés. Avant chaque réplique, la caméra glisse si le personnage qui parle est hors de l'écran ou caché par la boîte de dialogue.
- **Validation.** Le build refuse une scène qui cite un personnage, un acteur, un dresseur, un objet ou une carte inconnus, ou un chemin mal écrit.
- **Énigmes.** Un levier ou une suite de dalles pilote un drapeau `pz:<carte>:<groupe>`. Des calques conditionnels (`overlays`) changent alors des tuiles : pont, barrière, liane. Le solveur `explorePuzzle` explore tous les états possibles. Le build vérifie ainsi que chaque champion est atteignable ; les tests vérifient en plus que, là où il y a un mécanisme, on ne passe pas sans lui.

## Menus, carte et son (phase 8)

- **Écrans plein cadre.** `ui/screens/` : chaque vue hérite de `ScreenView` (en-tête, cadres, textes) et s'ouvre par `await vue.open()` au-dessus de n'importe quelle scène. Le résumé sert ainsi sur la carte, au PC et en combat.
- **Portraits.** `UiKit.sayAs(nom, texte)` affiche le nom, et le portrait si ce nom en a un (`portraitForName`). Les scènes d'histoire n'ont rien à préciser.
- **Son.** Aucun fichier audio. `arrange` transforme un thème en notes datées (fonction pure, testée) ; `player` les programme une demi-seconde à l'avance avec Web Audio. Le navigateur n'autorise le son qu'après une touche ou un clic : la musique demandée avant démarre à ce moment-là. L'onglet caché suspend tout.
- **Vitesse des animations.** `setAnimationRate` règle l'horloge des effets de l'écran ; les pauses (`wait`) la suivent.

## Simulateur d'aventure et mode debug (phase 9)

- **Planificateur.** `planner.ts` lit une partie et cherche la chose utile la plus proche : scène, combat, cadeau, objet, zone de rencontres. Il utilise les vraies cartes, les vraies conditions et `movement.ts`. Il ne modifie rien : il a donc aussi pu piloter le vrai jeu dans le navigateur.
- **Simulateur.** `simulator.ts` suit ces chemins pas à pas et applique les effets des scènes, des cadeaux et des combats (supposés gagnés). Les tests vérifient ainsi que l'histoire se termine, que tout s'obtient et qu'aucune case n'est un piège.
- **Équilibrage.** `balance.ts` rejoue tous les combats du parcours avec `BattleEngine` et une équipe qui progresse vraiment.
- **Points de passage.** `src/data/checkpoints.json` est produit par le simulateur ; un test signale un fichier périmé. Le mode debug le charge à la demande.

## Post-game

- **Aucun changement de sauvegarde.** Tout tient dans les drapeaux de la partie : `rematch:<id>` (jour ou semaine de la dernière victoire), `wins:<id>`, `league:run`, `league:won`, `tower:streak`, `tower:points`, `legend`. Une partie commencée avant la version 1.0 continue donc normalement.
- **Revanches.** `rematch.ts` compare la date du jour à la clé enregistrée. Un PNJ avec le script `rematch(id)` propose le combat ou annonce le délai. Un Champion d'Arène le fait de lui-même après le générique (champ `rematch` de ses données).
- **Ligue revanche.** L'hôte pose `league:run` ; chaque salle montre alors l'autre version de son membre et referme sa porte. Une défaite retire le drapeau.
- **Tour Aurore.** `towerParty` copie l'équipe au niveau 50 : le combat ne touche jamais les originaux. Les adversaires sont tirés dans les données, avec `bestMoves` pour leurs attaques.
- **Accès à Orion.** `tour:complete` et `league:won` → scène `pg-gardien` → `orion_open` → Route 24. La scène `pg-orion` donne ensuite le badge et pose `legend`. Un test vérifie cet ordre.
- **Sommet.** L'effet `blizzard` réduit la vue autour du joueur. `calmIf` décrit une carte dont la météo cesse quand une condition est remplie.
- **IA parfaite.** `ai-perfect.ts` prévoit la pire attaque du joueur, calcule les dégâts avec les vraies formules, puis choisit entre frapper, se renforcer, endormir, se reposer ou changer. Elle ne lit pas l'ordre du joueur.

## Écrans et interface (phase 2)

- Chaque écran hérite de `BaseScene` : caméra ×4 sur l'écran virtuel, contrôles et pile d'interface (`UiStack`). À chaque image, seul l'élément du dessus de la pile lit les boutons.
- Les enchaînements s'écrivent avec `await` (`UiKit` : `say`, `confirm`, `choose`, `pickNumber`, `panel`).
- L'écran d'évolution est lancé par-dessus l'écran courant et le rappelle à la fin (`onDone`). L'écran de combat (phase 4), le sac et la boutique (phase 5) fonctionnent de la même façon. L'ordre des scènes dans `main.ts` fixe l'ordre d'affichage : l'évolution, lancée depuis le sac, s'affiche par-dessus lui.
- La partie en cours est dans `state/session.ts` (état, générateur aléatoire, sauvegarde).

## Sauvegarde

Un seul objet JSON dans `localStorage`, sous la forme `{ version, savedAt, state }`. Version actuelle : 4. La version 2 (phase 6) ajoute `world` : mode de déplacement, dernier Centre, villes visitées, pension, Safari. La version 3 (phase 7) ouvre le post-game aux parties où Valérian est déjà battu. La version 4 (phase 8) ajoute la vitesse des animations et les volumes. Chaque changement de format ajoute une migration numérotée (`save.ts`), appliquée au chargement. Les données de jeu (`src/data`) ne sont jamais copiées dans la sauvegarde : seuls les identifiants le sont.

L'écran titre lit la sauvegarde (`peekSave`), la reprend ou l'efface (`removeSave`, dans `state/session.ts`). Les lignes de son menu et la question posée avant d'effacer sont dans `ui/title-menu.ts`. Une sauvegarde illisible peut être supprimée, pas reprise.

## Correspondance avec les phases

| Phase | Contenu principal |
| --- | --- |
| 1 | Sources de données, `build-data`, JSON générés, tests d'intégrité |
| 2 | Natures, stats, XP, Amitié, instance de créature, évolution, sauvegarde, premier écran |
| 3 | Table des types et messages d'efficacité |
| 4 | Moteur de combat complet, effets des 165 attaques, météo, capture, IA, Éveil et Éveil Forcé, scène de combat |
| 5 | Objets, sac à poches, boutiques, DT/DE (règles de terrain prêtes pour la carte) |
| 6 | 109 cartes Tiled, déplacements (course, Vélo, Surf, glace, vent), biomes et météo, rencontres et pêche, PNJ et dresseurs, PC, pension, Safari, concours, DE sur la carte |
| 7 | Histoire en 4 actes, dialogues, cinématiques, énigmes des 8 arènes, retour de Kaël après le générique |
| 8 | Codex, équipe, résumé, profil, options, carte de la région, 27 portraits, décors et transitions de combat, 38 thèmes, effets sonores et cris |
| 9 | Simulateur de partie complète, tests des 14 talents et des 15 formes, équilibrage, mode debug, défauts corrigés |
| Post-game | Tournée des Champions, Ligue revanche, Léo, Tour Aurore, Mont Zénith et Orion, version 1.0 |
