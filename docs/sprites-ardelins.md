# Sprites des Ardelins — données nouvelles à reporter

> **Ancienne méthode.** Les Ardelins ont été remplacés par les Pokémon le 26 décembre 2026 : voir [sprites-pokemon.md](sprites-pokemon.md). `designs.ts`, `parts.ts` et `templates.ts` ne servent plus au jeu.

Les références ne donnent aucun visuel des créatures. Les sprites sont donc entièrement nouveaux et dessinés par le code, sans aucun fichier d'image extérieur. Chaque Ardelin garde le concept de sa famille écrit dans `data-src/species` : le blaireau-jardin, le bélier de forge, le poulpe scaphandrier, le loir électrique, la martre des toits…

## Comment ils sont faits

- **Apparence.** [scripts/lib/creatures/designs.ts](../scripts/lib/creatures/designs.ts) contient une ligne par Ardelin :
  - un gabarit de silhouette, parmi 16 (quadrupède, bipède, humanoïde, oiseau, poisson de profil, serpent, insecte, larve, gelée, plante, poulpe, crabe, objet, golem, spectre, méduse) ;
  - la taille du stade ;
  - trois couleurs (corps, accent, crème) ;
  - des détails (oreilles, cornes, queue, ailes, décor du dos, bras, taches…) ;
  - un regard.
- **Moteur.** [scripts/lib/creatures/](../scripts/lib/creatures/) peint ces formes en pixel art de 48 × 48 :
  - chaque forme reçoit trois teintes (clair, base, ombre) et un contour sombre de sa couleur ;
  - la vue de dos cache le visage et le ventre, et montre la queue et le dos ;
  - une créature trop grande est réduite pour tenir dans sa case.
- **Build.** `npm run build:data` écrit trois planches PNG dans `public/sprites/` :
  - `creatures-front.png` et `creatures-back.png`, avec 151 cases chacune ;
  - `awakened.png`, avec quatre cases par forme Éveillée : face, dos, face fissurée, dos fissuré (Éveil Forcé).

  Le build s'arrête si un Ardelin n'a pas d'apparence ou si son sprite est vide.
- **Jeu.** [src/systems/creature-sprites.ts](../src/systems/creature-sprites.ts) charge les planches et en découpe une texture par créature. Le joueur voit sa créature de dos en combat.
- **Tests.** [tests/sprites.test.ts](../tests/sprites.test.ts) vérifie que :
  - chaque Ardelin et chaque forme Éveillée a une apparence ;
  - aucun sprite n'est vide ni rogné ;
  - la vue de dos est différente de la vue de face ;
  - deux builds donnent les mêmes octets.
- **Aperçu agrandi**, pendant la mise au point :

  ```powershell
  npx tsx scripts/dev/preview-sprites.ts <dossier> 1 151
  ```

## Choix à valider

- Couleurs, silhouettes et regards de chaque Ardelin (la ligne correspondante de `designs.ts`).
- **Formes Éveillées** : la silhouette de l'espèce, un peu plus grande, avec une crête de prisme tricolore, une couleur d'accent nouvelle et un détail en plus (couronne, auréole, lames, ailes…). L'Éveil Forcé ajoute des fissures sombres et des éclats rouges.
- **Poissons** : vus de profil. De dos, ils regardent vers l'adversaire.
