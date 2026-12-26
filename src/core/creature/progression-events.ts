/** Événements produits par la progression d'une créature, joués ensuite par l'interface. */
import type { StatBlock } from '../../data/schema';

export type ProgressEvent =
  /** Nouveau niveau, avec les stats avant et après. */
  | { kind: 'levelUp'; level: number; before: StatBlock; after: StatBlock }
  /** Attaque apprise automatiquement (moins de 4 attaques connues). */
  | { kind: 'moveLearned'; move: string }
  /** 4 attaques connues : le joueur doit choisir d'en oublier une ou de renoncer. */
  | { kind: 'movePrompt'; move: string };
