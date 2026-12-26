/**
 * Fin de tour, dans cet ordre :
 *  1. météo (tour décompté, message, dégâts du Sable et de la Grêle) ;
 *  2. pour chaque créature (la plus rapide d'abord) : Vampigraine (Semence Vorace), brûlure ou
 *     poison, piège, Éveil Forcé (1/16 des PV max) ;
 *  3. fin des écrans, de Voile Givré et de Verrou ;
 *  4. remise à zéro de la peur et des compteurs du tour.
 */
import { getMove } from '../../data';
import { battlerMaxHp, effectiveSpeed } from './battler';
import type { BattleCore } from './core';
import { STATUS_HURT, statusDamage } from './status';
import type { Battler, SideId } from './types';
import { WEATHER_CONTINUE, WEATHER_END, WEATHER_HURT, takesWeatherDamage } from './weather';
import { ofName } from '../french';

export const LEECH_SEED_FRACTION = 1 / 8;
export const TRAP_FRACTION = 1 / 8;
export const WEATHER_FRACTION = 1 / 16;
export const FORCED_AWAKENING_FRACTION = 1 / 16;

/** Créatures sur le terrain, la plus rapide d'abord (égalité tirée au sort). */
export function bySpeed(core: BattleCore): Battler[] {
  const p = core.active('player');
  const f = core.active('foe');
  const sp = effectiveSpeed(p);
  const sf = effectiveSpeed(f);
  if (sp !== sf) return sp > sf ? [p, f] : [f, p];
  return core.rng.chance(50) ? [p, f] : [f, p];
}

function chip(core: BattleCore, b: Battler, fraction: number): number {
  return core.loseHp(b, Math.max(1, Math.floor(battlerMaxHp(b) * fraction)));
}

function weatherPhase(core: BattleCore): void {
  const w = core.weather;
  if (!w) return;
  if (w.turns !== null) {
    w.turns -= 1;
    if (w.turns <= 0) {
      core.say(WEATHER_END[w.type]);
      core.weather = null;
      if (core.zoneWeather) {
        // La météo de la zone revient.
        core.weather = { type: core.zoneWeather, turns: null, source: 'zone' };
        core.emit({ kind: 'weather', weather: core.zoneWeather });
        core.say(WEATHER_CONTINUE[core.zoneWeather]);
      } else {
        core.emit({ kind: 'weather', weather: null });
        return;
      }
    } else {
      core.say(WEATHER_CONTINUE[w.type]);
    }
  } else {
    core.say(WEATHER_CONTINUE[w.type]);
  }
  const type = core.currentWeather();
  const hurt = type ? WEATHER_HURT[type] : undefined;
  if (!type || !hurt) return;
  for (const b of bySpeed(core)) {
    if (core.isFainted(b) || !takesWeatherDamage(b, type)) continue;
    core.say(hurt(core.name(b)));
    chip(core, b, WEATHER_FRACTION);
  }
}

function battlerPhase(core: BattleCore, b: Battler): void {
  const v = b.volatile;
  const name = core.name(b);

  if (v.leechSeed && !core.isFainted(b)) {
    const drained = chip(core, b, LEECH_SEED_FRACTION);
    core.say(`La graine draine l'énergie ${ofName(name)} !`);
    const foe = core.foeOf(b);
    if (!core.isFainted(foe)) core.gainHp(foe, drained);
  }

  if (!core.isFainted(b)) {
    const status = b.creature.status;
    const damage = statusDamage(b);
    if (damage > 0 && status) {
      core.say(STATUS_HURT[status]?.(name) ?? `${name} souffre !`);
      core.loseHp(b, damage);
    }
  }

  if (v.trap && !core.isFainted(b)) {
    const moveName = getMove(v.trap.moveId).name;
    v.trap.turns -= 1;
    if (v.trap.turns <= 0) {
      v.trap = null;
      core.say(`${name} est libéré ${ofName(moveName)} !`);
    } else {
      core.say(`${name} est blessé par ${moveName} !`);
      chip(core, b, TRAP_FRACTION);
    }
  }

  if (b.forced && !core.isFainted(b)) {
    core.say(`L'Éveil Forcé fait souffrir ${name} !`);
    chip(core, b, FORCED_AWAKENING_FRACTION);
  }
}

function countersPhase(core: BattleCore): void {
  for (const id of ['player', 'foe'] as SideId[]) {
    const side = core.side(id);
    const owner = core.name(core.active(id));
    if (side.screens.reflect > 0 && --side.screens.reflect === 0)
      core.say(`L'effet de Paroi Miroir prend fin pour l'équipe ${ofName(owner)}.`);
    if (side.screens.light > 0 && --side.screens.light === 0)
      core.say(`L'effet d'Écran Prisme prend fin pour l'équipe ${ofName(owner)}.`);
    if (side.mist > 0 && --side.mist === 0) core.say(`Le voile givré de l'équipe ${ofName(owner)} se dissipe.`);
    const b = core.active(id);
    const disabled = b.volatile.disabled;
    if (disabled && --disabled.turns <= 0) {
      b.volatile.disabled = null;
      if (!core.isFainted(b)) core.say(`${getMove(disabled.moveId).name} ${ofName(core.name(b))} n'est plus bloquée.`);
    }
  }
}

export function endOfTurn(core: BattleCore): void {
  weatherPhase(core);
  for (const b of bySpeed(core)) battlerPhase(core, b);
  countersPhase(core);
  for (const id of ['player', 'foe'] as SideId[]) {
    const v = core.active(id).volatile;
    v.flinch = false;
    v.physicalDamageThisTurn = 0;
    v.hitThisTurn = false;
    core.active(id).actedThisTurn = false;
  }
}
