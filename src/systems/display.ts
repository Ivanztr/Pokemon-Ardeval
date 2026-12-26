/**
 * Taille d'affichage : l'écran virtuel de 240 × 160 est toujours agrandi d'un nombre entier de fois
 * (en pixels de l'écran, même si Windows agrandit l'affichage), et centré dans la fenêtre.
 * Sans cela, certains pixels du jeu seraient plus larges que d'autres.
 */
import Phaser from 'phaser';
import { ZOOM, integerScale } from '../config';

/** Rapport entre la taille affichée (en pixels CSS) et celle du canevas. */
export function displayZoom(): number {
  const ratio = window.devicePixelRatio || 1;
  return integerScale(window.innerWidth * ratio, window.innerHeight * ratio) / ratio / ZOOM;
}

/** Suit la taille de la fenêtre et le changement d'écran. */
export function fitDisplay(game: Phaser.Game): void {
  const apply = () => {
    const zoom = displayZoom();
    if (Math.abs(game.scale.zoom - zoom) > 0.0001) game.scale.setZoom(zoom);
  };
  window.addEventListener('resize', apply);
  game.events.once(Phaser.Core.Events.READY, apply);
}
