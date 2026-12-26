/**
 * Démarrage : vérifie que les données générées sont présentes et cohérentes,
 * puis passe au chargement. En cas de problème, affiche l'erreur au lieu d'un écran noir.
 */
import { SCENES } from '../config';
import { CREATURES, META, MOVES, NATURES } from '../data';
import { addText } from '../ui/text';
import { BaseScene } from './base-scene';

export class BootScene extends BaseScene {
  constructor() {
    super(SCENES.boot);
  }

  create(): void {
    this.setupView();
    const problems: string[] = [];
    if (CREATURES.length !== META.counts.creatures) problems.push('créatures');
    if (MOVES.length !== META.counts.moves) problems.push('attaques');
    if (NATURES.length !== META.counts.natures) problems.push('natures');
    if (problems.length > 0) {
      addText(this, 10, 10, `Données incomplètes (${problems.join(', ')}).\nLancez « npm run build:data ».`, {
        wrapWidth: 220,
      });
      return;
    }
    this.scene.start(SCENES.preload);
  }
}
