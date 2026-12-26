# Ardéval

Fan-jeu Pokémon non officiel, au tour par tour, dans une région originale. 151 Pokémon, 15 formes Méga, 8 arènes, une Ligue et un après-jeu.

## Jouer

Il faut [Node.js](https://nodejs.org/) (version 20 ou plus). Dans ce dossier :

```powershell
npm install
```

```powershell
npm run dev
```

Puis ouvrir <http://localhost:5173>. La première commande ne sert qu'une fois.

### Commandes

| Action | Clavier | Manette |
| --- | --- | --- |
| Se déplacer | Flèches | Croix ou stick gauche |
| Valider, parler | Z | A |
| Annuler ; courir (maintenir) | X | B |
| Menu | Entrée | Start |
| Vélo sur la carte ; Éveil en combat | Maj | Select |

La partie s'enregistre avec Menu → Sauvegarder. Elle reste dans le navigateur utilisé : vider ses données efface la partie. À l'écran titre, « Supprimer la partie » l'efface aussi, après confirmation. Il n'y a qu'une partie à la fois et pas de sauvegarde automatique.

## Version publiable

```powershell
npm run build
```

```powershell
npm run preview
```

Le dossier `dist/` contient alors tout le jeu. Il se dépose tel quel sur n'importe quel hébergement de site statique. Ouvrir `dist/index.html` par un double-clic ne marche pas : le navigateur bloque le chargement des cartes sans serveur.

Les Pokémon et leurs sprites appartiennent à leurs ayants droit (voir [CREDITS.md](CREDITS.md)) : mieux vaut garder cette version pour un usage privé.

## Vérifier

| Commande | Rôle |
| --- | --- |
| `npm test` | tous les tests, dont trois parties complètes simulées |
| `npm run build:data` | recompile les données après un changement dans `data-src/` |
| `npm run build:checkpoints` | recalcule les points de passage du mode debug (après un changement d'histoire, de carte ou d'objet) |
| `npm run balance` | mesure la difficulté de chaque combat important |

**Mode debug** : dans le menu de la carte avec `npm run dev`, ou en ajoutant `?debug` à l'adresse d'une version publiée. Il permet de passer à un acte, à l'après-jeu ou au Mont Zénith.

## S'y retrouver

- [ARCHITECTURE.md](ARCHITECTURE.md) : organisation du code.
- [docs/](docs/) : références du jeu et données nouvelles, phase par phase.
- [docs/refonte-graphique.md](docs/refonte-graphique.md) : la refonte des graphismes, phase par phase.
- [docs/sprites-pokemon.md](docs/sprites-pokemon.md) : changer le sprite ou les infos d'un Pokémon.
- [CREDITS.md](CREDITS.md) : origine des images, de la police et des sons.
- [docs/post-game-nouveautes.md](docs/post-game-nouveautes.md) : l'après-jeu et tout ce qui y a été inventé.
