# Sprites des Pokémon

Depuis le 26 décembre 2026, le jeu utilise les vrais Pokémon de la 1re génération, à partir de fichiers PNG. Les anciennes créatures dessinées par le code (`designs.ts`) ne servent plus.

## Remplacer un sprite

1. Remplacer le PNG dans `data-src/sprites/`, en gardant le même nom de fichier.
2. Lancer :

   ```powershell
   npm run build:data
   ```

| Dossier | Contenu |
| --- | --- |
| `data-src/sprites/pokemon/face/` | les 151 Pokémon vus de face (adversaire, Codex, résumé, PC) |
| `data-src/sprites/pokemon/dos/` | les 151 Pokémon vus de dos (Pokémon du joueur en combat) |
| `data-src/sprites/mega/face/` et `dos/` | les 15 formes Méga |

Le fond du PNG doit être transparent. Ne pas retoucher les planches de `public/sprites/` : elles sont refabriquées à chaque build.

## Ce que fait le build

- [scripts/lib/creatures/sources.ts](../scripts/lib/creatures/sources.ts) lit les fichiers et relie chaque forme Méga à son PNG (`MEGA_FILES`).
- [scripts/lib/creatures/render.ts](../scripts/lib/creatures/render.ts) place chaque dessin dans une case de 64 × 64, centré, les pieds sur la même ligne, et écrit trois planches :
  - `creatures-front.png` et `creatures-back.png`, 151 cases chacune ;
  - `awakened.png`, quatre cases par Méga : face, dos, puis les mêmes avec des fissures rouges pour l'Éveil Forcé.
- Les Méga fournies sont plus petites que les autres sprites : elles sont agrandies deux fois, avec un lissage des angles.
- Le build s'arrête si un fichier manque ou si une image est vide.

[src/systems/creature-sprites.ts](../src/systems/creature-sprites.ts) découpe ensuite les planches dans le jeu. [tests/sprites.test.ts](../tests/sprites.test.ts) vérifie que rien n'est vide, rogné ou manquant.

Aperçu agrandi de toutes les planches :

```powershell
npx tsx scripts/dev/preview-sprites.ts <dossier> 1 151
```

## Noms, statistiques et textes

- `data-src/species/families-1.ts` à `families-5.ts` : nom, types, statistiques, taille, poids, texte du Codex, attaques apprises et évolution.
- `data-src/awakenings.ts` : les 15 Méga et leurs Gemmes.

Noms, types, statistiques, tailles et poids sont ceux des jeux récents. **Données nouvelles, à relire :**

- les textes du Codex, écrits pour Ardéval ;
- les attaques apprises par chaque Pokémon, choisies parmi les 165 attaques du jeu ;
- les équipes de l'après-jeu modifiées, listées dans [post-game-nouveautes.md](post-game-nouveautes.md).

Les identifiants internes (`gem_pyroram_forge`, `marmontagne`…) gardent les anciens noms : les changer casserait les sauvegardes existantes. Ils ne s'affichent jamais.
