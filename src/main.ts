/**
 * Point d'entrée : configuration de Phaser et liste des écrans.
 * Le canevas fait 960 × 640 (écran virtuel 240 × 160 agrandi 4 fois) ; systems/display.ts l'affiche en
 * agrandissement entier, pour que chaque pixel du jeu garde la même taille.
 */
import Phaser from 'phaser';
import { CANVAS_HEIGHT, CANVAS_WIDTH } from './config';
import { BagScene } from './scenes/BagScene';
import { BattleScene } from './scenes/BattleScene';
import { BootScene } from './scenes/BootScene';
import { EvolutionScene } from './scenes/EvolutionScene';
import { DebugScene } from './scenes/DebugScene';
import { OverworldScene } from './scenes/OverworldScene';
import { PcScene } from './scenes/PcScene';
import { SafariScene } from './scenes/SafariScene';
import { PreloadScene } from './scenes/PreloadScene';
import { ShopScene } from './scenes/ShopScene';
import { TitleScene } from './scenes/TitleScene';
import { TypeChartScene } from './scenes/TypeChartScene';
import { currentSession, hasSession } from './state/session';
import { initAudio } from './systems/audio/player';
import { displayZoom, fitDisplay } from './systems/display';

initAudio();

const game = new Phaser.Game({
  type: Phaser.AUTO,
  parent: 'game',
  width: CANVAS_WIDTH,
  height: CANVAS_HEIGHT,
  backgroundColor: '#101010',
  pixelArt: true,
  scale: {
    mode: Phaser.Scale.NONE,
    autoCenter: Phaser.Scale.CENTER_BOTH,
    zoom: displayZoom(),
  },
  input: { gamepad: true },
  // Le son est synthétisé par src/systems/audio : le gestionnaire de Phaser ne sert pas.
  audio: { noAudio: true },
  // Ordre d'affichage : un écran lancé par-dessus un autre doit venir après lui (l'évolution en dernier).
  // La carte vient avant les écrans qu'elle lance (debug, combat, sac, Boutique, PC).
  scene: [BootScene, PreloadScene, TitleScene, OverworldScene, DebugScene, TypeChartScene, BattleScene, BagScene, ShopScene, PcScene, SafariScene, EvolutionScene],
});

fitDisplay(game);

// En développement seulement : accès depuis la console du navigateur pour inspecter la partie.
if (import.meta.env.DEV) {
  (globalThis as unknown as { ardeval: unknown }).ardeval = {
    game,
    session: () => (hasSession() ? currentSession() : null),
  };
}
