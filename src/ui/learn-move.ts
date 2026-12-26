/**
 * Apprentissage d'une attaque quand 4 sont déjà connues :
 * le joueur choisit l'attaque à oublier, ou renonce.
 */
import Phaser from 'phaser';
import { PALETTE } from '../config';
import { getMove } from '../data';
import { displayName, type CreatureInstance } from '../core/creature/instance';
import { learnMove } from '../core/creature/learnset';
import { maxPp } from '../core/creature/move-slot';
import type { BaseScene } from '../scenes/base-scene';
import { drawFrame } from './frame';
import type { UiKit } from './kit';
import { moveSummary } from './labels';
import { Menu } from './menu';
import { addText } from './text';

/** Déroule le choix complet. Retourne vrai si l'attaque a été apprise. */
export async function promptMoveLearning(scene: BaseScene, kit: UiKit, creature: CreatureInstance, moveId: string): Promise<boolean> {
  const name = displayName(creature);
  const move = getMove(moveId).name;
  for (;;) {
    await kit.say(`${name} veut apprendre ${move}, mais connaît déjà quatre attaques.`);
    if (await kit.confirm(`Oublier une attaque pour faire de la place à ${move} ?`)) {
      const index = await chooseMoveToForget(scene, kit, creature, moveId);
      if (index !== null) {
        const forgotten = getMove(creature.moves[index]?.id ?? moveId).name;
        learnMove(creature, moveId, index);
        await kit.say(`${name} oublie ${forgotten}…`);
        await kit.say(`… et apprend ${move} !`);
        return true;
      }
    }
    if (await kit.confirm(`Renoncer à apprendre ${move} ?`)) {
      await kit.say(`${name} n'a pas appris ${move}.`);
      return false;
    }
  }
}

/** Liste des 4 attaques connues, avec le détail de celle surlignée et de la nouvelle. */
async function chooseMoveToForget(scene: BaseScene, kit: UiKit, creature: CreatureInstance, moveId: string): Promise<number | null> {
  kit.close();
  const g = scene.add.graphics();
  drawFrame(g, 0, 0, 240, 44);
  const newLine = addText(scene, 7, 4, `Nouvelle : ${getMove(moveId).name}`, { color: PALETTE.accentDark });
  const newDetail = addText(scene, 7, 16, moveSummary(moveId), { font: 'small' });
  const current = addText(scene, 7, 28, '', { font: 'small', color: PALETTE.textMuted });
  const info = scene.add.container(0, 116, [g, newLine, newDetail, current]).setDepth(930);

  const menu = new Menu(scene, scene.ui, {
    x: 70,
    y: 30,
    width: 170,
    title: 'Quelle attaque oublier ?',
    items: creature.moves.map((m) => ({ label: getMove(m.id).name, right: `PP ${m.pp}/${maxPp(m.id, m.ppUps)}` })),
    onHighlight: (i) => {
      const slot = creature.moves[i];
      current.setText(slot ? `${getMove(slot.id).name} : ${moveSummary(slot.id)}` : '');
    },
  });
  const choice = await menu.choose();
  menu.destroy();
  info.destroy();
  return choice;
}
