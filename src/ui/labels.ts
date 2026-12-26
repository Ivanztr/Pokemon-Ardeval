/** Libellés français réutilisés par les écrans. */
import { getMove, getType } from '../data';
import type { MoveCategory, StatKey } from '../data/schema';

export const STAT_LABELS: Record<StatKey, string> = {
  hp: 'PV',
  atk: 'Attaque',
  def: 'Défense',
  spa: 'Atq. Spé.',
  spd: 'Déf. Spé.',
  spe: 'Vitesse',
};

export const STAT_SHORT: Record<StatKey, string> = {
  hp: 'PV',
  atk: 'Atq',
  def: 'Déf',
  spa: 'AtqSpé',
  spd: 'DéfSpé',
  spe: 'Vit',
};

export const CATEGORY_LABELS: Record<MoveCategory, string> = {
  physical: 'Physique',
  special: 'Spéciale',
  status: 'Statut',
};

/** « Sol · Physique · Puiss. 80 · Préc. 100 » */
export function moveSummary(moveId: string): string {
  const m = getMove(moveId);
  const parts = [getType(m.type).name, CATEGORY_LABELS[m.category]];
  if (m.power !== null) parts.push(`Puiss. ${m.power}`);
  parts.push(`Préc. ${m.accuracy ?? '—'}`);
  return parts.join(' · ');
}

/** Temps de jeu « 3:07 ». */
export function formatPlayTime(ms: number): string {
  const totalMinutes = Math.floor(ms / 60000);
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  return `${hours}:${String(minutes).padStart(2, '0')}`;
}

/** Numéro du Codex sur trois chiffres. */
export function dexNumber(id: number): string {
  return String(id).padStart(3, '0');
}
