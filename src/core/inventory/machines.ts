/**
 * DT et DE : chaque disque est un objet de la poche DT/DE (même identifiant que la machine).
 * Comme dans les jeux récents, un disque ne s'use pas : on le garde après l'avoir appris.
 * La compatibilité vient des données de l'espèce (`machines`).
 */
import { getCreature, getItem, getMachine } from '../../data';
import type { MachineData } from '../../data/schema';
import type { CreatureInstance } from '../creature/instance';
import { knowsMove } from '../creature/learnset';

export type MachineCompatibility = 'able' | 'unable' | 'learned';

export const COMPATIBILITY_LABELS: Record<MachineCompatibility, string> = {
  able: 'APTE',
  unable: 'PAS APTE',
  learned: 'APPRISE',
};

export function isMachineItem(itemId: string): boolean {
  return getItem(itemId).category === 'machine';
}

export function machineOf(itemId: string): MachineData {
  return getMachine(itemId);
}

/** La créature peut-elle apprendre l'attaque de ce disque ? */
export function machineCompatibility(creature: CreatureInstance, machineId: string): MachineCompatibility {
  const machine = getMachine(machineId);
  if (knowsMove(creature, machine.move)) return 'learned';
  return getCreature(creature.species).machines.includes(machine.id) ? 'able' : 'unable';
}

/** Créatures de l'équipe qui peuvent apprendre ce disque. */
export function ableToLearn(party: readonly CreatureInstance[], machineId: string): CreatureInstance[] {
  return party.filter((c) => machineCompatibility(c, machineId) === 'able');
}
