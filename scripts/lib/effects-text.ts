/** Résumés courts, en français, des effets d'attaque et des évolutions (documentation générée). */
import type { BoostableStat, Evolution, MajorStatus, MoveData, MoveEffect, Weather } from '../../src/data/schema';

const STATUS: Record<MajorStatus, string> = {
  brn: 'Brûlure',
  frz: 'Gel',
  par: 'Paralysie',
  psn: 'Poison',
  tox: 'Poison grave',
  slp: 'Sommeil',
};

const STAT: Record<BoostableStat, string> = {
  atk: 'Atq',
  def: 'Déf',
  spa: 'AtqSpé',
  spd: 'DéfSpé',
  spe: 'Vit',
  acc: 'Précision',
  eva: 'Esquive',
};

export const WEATHER: Record<Weather, string> = {
  sun: 'Soleil',
  rain: 'Pluie',
  sand: 'Tempête de sable',
  hail: 'Grêle',
};

const fraction = (f: number) => {
  if (Math.abs(f - 1 / 2) < 1e-9) return '1/2';
  if (Math.abs(f - 1 / 3) < 1e-9) return '1/3';
  if (Math.abs(f - 1 / 4) < 1e-9) return '1/4';
  return String(f);
};

const changes = (c: Partial<Record<BoostableStat, number>>) =>
  Object.entries(c)
    .map(([k, v]) => `${STAT[k as BoostableStat]} ${v > 0 ? '+' : ''}${v}`)
    .join(', ');

export function effectText(effect: MoveEffect): string {
  switch (effect.kind) {
    case 'status':
      return STATUS[effect.status];
    case 'confuse':
      return 'Confusion';
    case 'flinch':
      return 'Peur';
    case 'triStatus':
      return 'Brûlure, gel ou paralysie';
    case 'statChange':
      return `${effect.target === 'self' ? 'Lanceur' : 'Cible'} : ${changes(effect.changes)}`;
    case 'multiHit':
      return effect.min === effect.max ? `${effect.min} coups` : `${effect.min} à ${effect.max} coups`;
    case 'recoil':
      return `Contrecoup ${fraction(effect.fraction)}`;
    case 'drain':
      return `Draine ${fraction(effect.fraction)}${effect.requiresSleepingTarget ? ' (cible endormie)' : ''}`;
    case 'ohko':
      return 'K.O. en un coup';
    case 'fixedDamage':
      return `${effect.amount} PV fixes`;
    case 'levelDamage':
      return 'Dégâts = niveau';
    case 'randomLevelDamage':
      return 'Dégâts = 0,5 à 1,5 × niveau';
    case 'halveHp':
      return 'Moitié des PV restants';
    case 'counter':
      return 'Renvoie ×2 les dégâts physiques';
    case 'bide':
      return 'Encaisse 2 tours, rend ×2';
    case 'charge': {
      const parts = ['2 tours'];
      if (effect.invulnerable === 'air') parts.push('intouchable dans les airs');
      if (effect.invulnerable === 'underground') parts.push('intouchable sous terre');
      if (effect.skipIn) parts.push(`immédiat sous ${WEATHER[effect.skipIn]}`);
      if (effect.boostOnCharge) parts.push(changes(effect.boostOnCharge));
      return parts.join(', ');
    }
    case 'recharge':
      return 'Repos au tour suivant';
    case 'rampage':
      return '2-3 tours puis confusion';
    case 'trap':
      return 'Piège 4-5 tours';
    case 'selfDestruct':
      return 'Le lanceur tombe K.O.';
    case 'crashOnMiss':
      return 'Blesse le lanceur en cas d’échec';
    case 'heal':
      return `Soigne ${fraction(effect.fraction)} des PV`;
    case 'rest':
      return 'Dort 2 tours, PV au max';
    case 'leechSeed':
      return 'Draine 1/8 par tour';
    case 'mist':
      return 'Protège des baisses de stats';
    case 'haze':
      return 'Annule les stats modifiées';
    case 'screen':
      return effect.screen === 'light' ? 'Réduit les dégâts spéciaux' : 'Réduit les dégâts physiques';
    case 'focusEnergy':
      return 'Critiques fréquents';
    case 'substitute':
      return 'Crée un leurre';
    case 'transform':
      return 'Copie la cible';
    case 'mimic':
      return "Copie la dernière attaque";
    case 'metronome':
      return 'Attaque au hasard';
    case 'mirrorMove':
      return 'Renvoie la dernière attaque';
    case 'disable':
      return 'Bloque une attaque';
    case 'conversion':
      return 'Change de type';
    case 'roar':
      return 'Fait fuir (sauvage)';
    case 'teleport':
      return 'Fuit (sauvage)';
    case 'rage':
      return 'Atq +1 à chaque coup reçu';
    case 'payDay':
      return 'Rapporte de l’argent';
    case 'weather':
      return `${WEATHER[effect.weather]} 5 tours`;
    case 'struggle':
      return 'Sans type, perte de 1/4 des PV';
  }
}

export function moveEffectSummary(m: MoveData): string {
  const parts: string[] = [];
  if (m.effect) {
    const text = effectText(m.effect);
    parts.push(m.effectChance !== null ? `${text} (${m.effectChance} %)` : text);
  }
  if (m.priority !== 0) parts.push(`Priorité ${m.priority > 0 ? '+' : ''}${m.priority}`);
  if (m.critStage > 0) parts.push('Critique élevé');
  if (m.weatherAccuracy) {
    for (const [w, acc] of Object.entries(m.weatherAccuracy)) {
      parts.push(`${WEATHER[w as Weather]} : ${acc === null ? 'infaillible' : `${acc} %`}`);
    }
  }
  return parts.join(' · ') || '—';
}

export function evolutionText(e: Evolution, targetName: string, itemName: (id: string) => string): string {
  switch (e.method) {
    case 'level':
      return `${targetName} (niv. ${e.level})`;
    case 'item':
      return `${targetName} (${itemName(e.item)})`;
    case 'bond':
      return `${targetName} (niv. ${e.level} ou ${itemName(e.item)})`;
  }
}
