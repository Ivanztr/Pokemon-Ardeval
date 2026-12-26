/**
 * 50 Disques Techniques (DT) et 5 Disques d'Exploration (DE).
 * Les DE remplacent les CS : mêmes fonctions sur la carte, mêmes badges requis que dans la bible
 * (Coupe → badge 2, Flash → badge 3, Surf → badge 4, Force → badge 5, Vol → badge 6).
 */
import type { FieldUse, MachineRule } from '../src/data/schema';
import type { MoveId } from './moves';

export interface MachineSrc<I extends string = string> {
  id: I;
  move: MoveId;
  rule: MachineRule | 'field';
  field: { use: FieldUse; badge: number } | null;
}

const dt = <I extends string>(id: I, move: MoveId, rule: MachineRule): MachineSrc<I> => ({
  id,
  move,
  rule,
  field: null,
});

const de = <I extends string>(id: I, move: MoveId, use: FieldUse, badge: number): MachineSrc<I> => ({
  id,
  move,
  rule: 'field',
  field: { use, badge },
});

export const MACHINES_SRC = [
  dt('DT01', 'shattering_fist', 'type'),
  dt('DT02', 'war_dance', 'physical'),
  dt('DT03', 'squall', 'type'),
  dt('DT04', 'creeping_venom', 'universal'),
  dt('DT05', 'fatal_cut', 'explicit'),
  dt('DT06', 'mass_slam', 'universal'),
  dt('DT07', 'rush', 'universal'),
  dt('DT08', 'all_out_rush', 'universal'),
  dt('DT09', 'tide_pulse', 'type'),
  dt('DT10', 'frost_bolt', 'type'),
  dt('DT11', 'whiteout', 'type'),
  dt('DT12', 'absolute_ray', 'finals'),
  dt('DT13', 'heavy_clouds', 'type'),
  dt('DT14', 'brutal_throw', 'type'),
  dt('DT15', 'backlash', 'type'),
  dt('DT16', 'grand_toss', 'type'),
  dt('DT17', 'grudge_strike', 'universal'),
  dt('DT18', 'great_sap', 'type'),
  dt('DT19', 'chloro_beam', 'type'),
  dt('DT20', 'ancestral_ire', 'type'),
  dt('DT21', 'electric_arc', 'type'),
  dt('DT22', 'sky_bolt', 'type'),
  dt('DT23', 'major_quake', 'type'),
  dt('DT24', 'gaping_rift', 'explicit'),
  dt('DT25', 'burrow', 'type'),
  dt('DT26', 'psychokinesis', 'type'),
  dt('DT27', 'prism_screen', 'special'),
  dt('DT28', 'buzz', 'type'),
  dt('DT29', 'afterimages', 'universal'),
  dt('DT30', 'mirror_wall', 'special'),
  dt('DT31', 'scorching_sky', 'type'),
  dt('DT32', 'sleet', 'type'),
  dt('DT33', 'implosion', 'explicit'),
  dt('DT34', 'conflagration', 'type'),
  dt('DT35', 'shard_rain', 'type'),
  dt('DT36', 'focused_assault', 'universal'),
  dt('DT37', 'second_wind', 'type'),
  dt('DT38', 'dream_feast', 'type'),
  dt('DT39', 'sky_plunge', 'type'),
  dt('DT40', 'nap', 'universal'),
  dt('DT41', 'numbing_field', 'type'),
  dt('DT42', 'simoom', 'type'),
  dt('DT43', 'rockfall', 'type'),
  dt('DT44', 'triple_prism', 'type'),
  dt('DT45', 'decoy', 'universal'),
  dt('DT46', 'toxic_deluge', 'type'),
  dt('DT47', 'spectral_orb', 'type'),
  dt('DT48', 'crushing_jaw', 'type'),
  dt('DT49', 'brass_salvo', 'type'),
  dt('DT50', 'stardust', 'type'),
  de('DE01', 'reap', 'cut', 2),
  de('DE02', 'glow', 'flash', 3),
  de('DE03', 'breaker_wave', 'surf', 4),
  de('DE04', 'push', 'strength', 5),
  de('DE05', 'take_flight', 'fly', 6),
] as const;

export type MachineId = (typeof MACHINES_SRC)[number]['id'];

/** Attaques enseignées par les DE, utilisées dans les listes `field` des familles. */
export type FieldMoveId = 'reap' | 'glow' | 'breaker_wave' | 'push' | 'take_flight';
