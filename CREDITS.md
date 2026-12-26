# Crédits

## Images, police et sons

Tout est original et fabriqué par les scripts de ce dossier, **sauf les Pokémon** (voir plus bas).

| Élément | Fabriqué par |
| --- | --- |
| Décor : 30 jeux de tuiles, maisons, arbres, meubles | `scripts/lib/art/` |
| Personnages de la carte et objets | `data-src/people.ts`, `scripts/lib/art/people/` |
| Décors de combat et effets d'attaque | `scripts/lib/art/battle/`, `src/ui/battle/fx/` |
| Particules, météo et effets de pas | `src/ui/ambience/`, `src/scenes/overworld/ground-fx.ts` |
| Portraits | `data-src/portraits.ts`, `scripts/lib/portraits/` |
| Écran titre et logo | `scripts/lib/art/title.ts` |
| Carte de la région | `scripts/lib/world/region-art.ts` |
| Police pixel (deux tailles, accents français) | `src/ui/font/glyphs.ts` |
| Icônes, cadres et barres de l'interface | `src/ui/sprites.ts`, `frame.ts`, `bars.ts` |
| Musiques, bruitages et cris | `data-src/audio/`, `src/systems/audio/` |

Le dossier `sprites-gen5-151` ne sert pas au jeu et n'est pas copié dans `dist/`.

## Pokémon

- **Pokémon, noms et sprites des 151** : © Nintendo, Creatures Inc., GAME FREAK inc. Fichiers fournis pour ce jeu, dans `data-src/sprites/pokemon/`.
- **Sprites des 15 Méga** : Kidkatt, Larryturbo et Princess-Phoenix, [Mega Evolution Pokémon Overworld Sprites](https://www.deviantart.com/larryturbo/art/Mega-Evolution-Pokemon-Overworld-Sprites-809876921). Fichiers dans `data-src/sprites/mega/`.

Ardéval est un fan-jeu non officiel, sans lien avec ces sociétés ni approuvé par elles.

## Logiciels

- [Phaser](https://phaser.io/) 3.90, licence MIT : le seul programme extérieur présent dans le jeu.
- Vite, TypeScript, Vitest et tsx servent à le construire et à le tester.
