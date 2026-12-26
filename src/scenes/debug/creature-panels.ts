/**
 * Panneaux du mode debug : infos, stats (IV, EV) et faiblesses d'une créature.
 */
import type Phaser from 'phaser';
import { PALETTE } from '../../config';
import { getCreature, getMove, getNature, getType } from '../../data';
import { STAT_KEYS, type TypeId } from '../../data/schema';
import { computeStats, displayName, type CreatureInstance } from '../../core/creature/instance';
import { maxPp } from '../../core/creature/move-slot';
import { expToNextLevel } from '../../core/creature/progression';
import { GROWTH_NAMES, levelProgress } from '../../core/stats/experience';
import { AWAKENING_FRIENDSHIP, FRIENDSHIP_MAX } from '../../core/stats/friendship';
import { EV_MAX_TOTAL, LEVEL_MAX, sumStats } from '../../core/stats/stats';
import { defensiveProfile } from '../../core/types/chart';
import { ensureCreatureTexture, spriteScale } from '../../systems/creature-sprites';
import { FRIENDSHIP_TONE, XP_TONE, drawBar, drawHpBar } from '../../ui/bars';
import { drawFrame } from '../../ui/frame';
import { STAT_SHORT, dexNumber } from '../../ui/labels';
import { addText } from '../../ui/text';
import { TYPE_CHIP_WIDTH, addTypeChip, addTypeTag } from '../../ui/type-tag';

export function drawInfoPage(scene: Phaser.Scene, layer: Phaser.GameObjects.Container, creature: CreatureInstance): void {
  const species = getCreature(creature.species);
  const nature = getNature(creature.nature);
  const stats = computeStats(creature);
  const g = scene.add.graphics();
  drawFrame(g, 100, 13, 140, 135);
  const add = (o: Phaser.GameObjects.GameObject) => layer.add(o);
  add(g);
  add(addText(scene, 106, 16, displayName(creature)));
  add(addText(scene, 106, 27, `n° ${dexNumber(species.id)} · ${species.name.fr}`, { font: 'small', color: PALETTE.textMuted }));
  add(scene.add.image(220, 31, ensureCreatureTexture(scene, species.id)).setScale(spriteScale(1)));
  species.types.forEach((t, i) => add(addTypeTag(scene, 106 + i * 43, 36, t)));

  const natureEffect = nature.up && nature.down ? ` (+${STAT_SHORT[nature.up]} −${STAT_SHORT[nature.down]})` : ' (neutre)';
  add(addText(scene, 106, 48, `Niveau ${creature.level} · ${nature.name}${natureEffect}`, { font: 'small' }));

  add(addText(scene, 106, 58, `PV ${creature.hp} / ${stats.hp}`, { font: 'small' }));
  drawHpBar(g, 166, 61, 68, creature.hp, stats.hp);

  const progress = levelProgress(species.growthRate, creature.level, creature.exp);
  const xpText = creature.level >= LEVEL_MAX ? `XP ${creature.exp} · niveau max` : `XP ${creature.exp} · encore ${expToNextLevel(creature)}`;
  add(addText(scene, 106, 68, xpText, { font: 'small' }));
  drawBar(g, 106, 78, 128, 4, progress.ratio, XP_TONE);

  const awakening = creature.friendship >= AWAKENING_FRIENDSHIP;
  add(
    addText(scene, 106, 84, `Amitié ${creature.friendship} / ${FRIENDSHIP_MAX}${awakening ? ' · Éveil possible' : ''}`, {
      font: 'small',
      color: awakening ? PALETTE.friendship : PALETTE.text,
    }),
  );
  drawBar(g, 106, 94, 128, 4, creature.friendship / FRIENDSHIP_MAX, FRIENDSHIP_TONE);
  const mark = 106 + Math.round((126 * AWAKENING_FRIENDSHIP) / FRIENDSHIP_MAX);
  g.fillStyle(PALETTE.dark, 1);
  g.fillRect(mark, 92, 1, 8);

  creature.moves.forEach((slot, i) => {
    const move = getMove(slot.id);
    const y = 103 + i * 11;
    g.fillStyle(Number.parseInt(getType(move.type).color.replace('#', ''), 16), 1);
    g.fillRect(106, y + 3, 4, 4);
    add(addText(scene, 113, y, move.name, { font: 'small' }));
    add(addText(scene, 234, y, `PP ${slot.pp}/${maxPp(slot.id, slot.ppUps)}`, { font: 'small', color: PALETTE.textMuted }).setOrigin(1, 0));
  });
}

export function drawStatsPage(scene: Phaser.Scene, layer: Phaser.GameObjects.Container, creature: CreatureInstance): void {
  const species = getCreature(creature.species);
  const nature = getNature(creature.nature);
  const stats = computeStats(creature);
  const g = scene.add.graphics();
  drawFrame(g, 100, 13, 140, 135);
  const add = (o: Phaser.GameObjects.GameObject) => layer.add(o);
  add(g);
  add(addText(scene, 106, 16, `${displayName(creature)} · stats`));
  const header = { font: 'small', color: PALETTE.textMuted } as const;
  add(addText(scene, 106, 30, 'nature', header));
  add(addText(scene, 134, 30, '+', { font: 'small', color: PALETTE.accent }));
  add(addText(scene, 141, 30, '−', { font: 'small', color: PALETTE.xp }));
  add(addText(scene, 178, 30, 'Valeur', header).setOrigin(1, 0));
  add(addText(scene, 204, 30, 'IV', header).setOrigin(1, 0));
  add(addText(scene, 232, 30, 'EV', header).setOrigin(1, 0));
  STAT_KEYS.forEach((k, i) => {
    const y = 40 + i * 11;
    const color = nature.up === k ? PALETTE.accent : nature.down === k ? PALETTE.xp : PALETTE.text;
    add(addText(scene, 106, y, STAT_SHORT[k], { font: 'small', color }));
    add(addText(scene, 178, y, k === 'hp' ? `${creature.hp}/${stats.hp}` : `${stats[k]}`, { font: 'small' }).setOrigin(1, 0));
    add(addText(scene, 204, y, `${creature.ivs[k]}`, { font: 'small' }).setOrigin(1, 0));
    add(addText(scene, 232, y, `${creature.evs[k]}`, { font: 'small' }).setOrigin(1, 0));
  });
  const small = { font: 'small', color: PALETTE.textMuted } as const;
  add(addText(scene, 106, 107, `EV : ${sumStats(creature.evs)} / ${EV_MAX_TOTAL}   Base : ${species.bst}`, { font: 'small' }));
  add(addText(scene, 106, 117, `Courbe : ${GROWTH_NAMES[species.growthRate]}   XP base : ${species.baseXp}`, small));
  add(addText(scene, 106, 126, `Dresseur : ${creature.ot.name} (n° ${creature.ot.id})`, small));
  add(addText(scene, 106, 135, `Rencontre : ${creature.met.place}, niv. ${creature.met.level}`, small));
}

/** Page 3 : ce que chaque type d'attaque inflige à la créature (multiplicateurs cumulés). */
export function drawDefensePage(scene: Phaser.Scene, layer: Phaser.GameObjects.Container, creature: CreatureInstance): void {
  const species = getCreature(creature.species);
  const profile = defensiveProfile(species.types);
  const g = scene.add.graphics();
  drawFrame(g, 100, 13, 140, 135);
  const add = (o: Phaser.GameObjects.GameObject) => layer.add(o);
  add(g);
  add(addText(scene, 106, 16, `${displayName(creature)} · défense`));
  species.types.forEach((t, i) => add(addTypeTag(scene, 106 + i * 43, 28, t)));

  const groups: Array<{ label: string; types: TypeId[]; color: number }> = [
    { label: 'Faible ×4', types: profile.quadruple, color: PALETTE.hpLow },
    { label: 'Faible ×2', types: profile.double, color: PALETTE.hpLow },
    { label: 'Résiste ×½', types: profile.half, color: PALETTE.good },
    { label: 'Résiste ×¼', types: profile.quarter, color: PALETTE.good },
    { label: 'Immunité ×0', types: profile.immune, color: PALETTE.frameOuter },
  ];
  const perRow = 4;
  let y = 41;
  for (const group of groups) {
    if (group.types.length === 0) continue;
    add(addText(scene, 106, y, group.label, { font: 'small', color: group.color }));
    group.types.forEach((t, i) => {
      add(addTypeChip(scene, 154 + (i % perRow) * (TYPE_CHIP_WIDTH + 1), y + Math.floor(i / perRow) * 11, t));
    });
    y += Math.ceil(group.types.length / perRow) * 11 + 2;
  }
  add(addText(scene, 106, Math.max(y, 124), `Neutre ×1 : ${profile.neutral.length} types`, { font: 'small', color: PALETTE.textMuted }));
  add(addText(scene, 106, Math.max(y, 124) + 10, 'Entrée › Règles › Table des types', { font: 'small', color: PALETTE.textMuted }));
}
