import { describe, expect, it } from 'vitest';
import { maxHp } from '../../src/core/creature/instance';
import { maxPp } from '../../src/core/creature/move-slot';
import { battleUse, fieldUsableOn, fieldUse, targetNote, useRareCandy } from '../../src/core/inventory/field-use';
import { applyItemToCreature, hasEffectOn, needsMoveChoice } from '../../src/core/inventory/item-effects';
import { ableToLearn, machineCompatibility } from '../../src/core/inventory/machines';
import { canUseFieldMove, fieldMachine } from '../../src/core/world/field-moves';
import { getCreature, getItem, getMachine, getMove } from '../../src/data';
import { battle, messages, mon } from '../battle/helpers';

describe('soins', () => {
  it('rend des PV sans dépasser le maximum, et donne de l’Amitié', () => {
    const c = mon(4, 30);
    c.hp = maxHp(c) - 10;
    const friendship = c.friendship;
    const r = applyItemToCreature('potion', c, 'Salamèche');
    expect(r).toMatchObject({ used: true, hpGained: 10 });
    expect(r.messages).toEqual(['Salamèche récupère 10 PV !']);
    expect(c.hp).toBe(maxHp(c));
    expect(c.friendship).toBe(friendship + 2);
    expect(applyItemToCreature('potion', c, 'Salamèche').used).toBe(false);
  });

  it('distingue Guérison (PV + statut) et Total Soin (statut seul)', () => {
    const a = mon(4, 30);
    a.hp = 1;
    a.status = 'par';
    applyItemToCreature('full_restore', a, 'A');
    expect([a.hp, a.status]).toEqual([maxHp(a), null]);
    const b = mon(4, 30);
    b.hp = 1;
    b.status = 'brn';
    const r = applyItemToCreature('full_heal', b, 'B');
    expect([b.hp, b.status]).toEqual([1, null]);
    expect(r.messages).toEqual(["B n'est plus brûlé !"]);
  });

  it('ne soigne que le bon statut', () => {
    const c = mon(4, 30);
    c.status = 'slp';
    c.sleepTurns = 2;
    expect(hasEffectOn('antidote', c)).toBe(false);
    expect(hasEffectOn('wake_up', c)).toBe(true);
    applyItemToCreature('wake_up', c, 'C');
    expect([c.status, c.sleepTurns]).toEqual([null, 0]);
    c.status = 'tox';
    expect(hasEffectOn('antidote', c)).toBe(true);
    expect(hasEffectOn('paralyze_heal', c)).toBe(false);
  });

  it('soigne la confusion avec Total Soin en combat', () => {
    const c = mon(4, 30);
    expect(hasEffectOn('full_heal', c)).toBe(false);
    expect(hasEffectOn('full_heal', c, { confused: true })).toBe(true);
    expect(applyItemToCreature('full_heal', c, 'C', { confused: true }).curedConfusion).toBe(true);
  });

  it('ranime avec la moitié (Rappel) ou tous les PV (Rappel Max)', () => {
    const c = mon(4, 30);
    expect(hasEffectOn('revive', c)).toBe(false);
    c.hp = 0;
    expect(hasEffectOn('potion', c)).toBe(false);
    applyItemToCreature('revive', c, 'C');
    expect(c.hp).toBe(Math.floor(maxHp(c) / 2));
    c.hp = 0;
    applyItemToCreature('max_revive', c, 'C');
    expect(c.hp).toBe(maxHp(c));
  });
});

describe('PP', () => {
  it('Huile : 10 PP à une attaque choisie', () => {
    const c = mon(4, 30, { moves: ['ember_flick', 'shoulder_bash'] });
    expect(needsMoveChoice('ether')).toBe(true);
    expect(hasEffectOn('ether', c)).toBe(false);
    c.moves[1]!.pp = 0;
    expect(hasEffectOn('ether', c, { moveIndex: 0 })).toBe(false);
    expect(hasEffectOn('ether', c, { moveIndex: 1 })).toBe(true);
    const r = applyItemToCreature('ether', c, 'C', { moveIndex: 1 });
    expect(r.ppRestored).toBe(Math.min(10, maxPp('shoulder_bash', 0)));
    expect(r.messages[0]).toBe(`Les PP de ${getMove('shoulder_bash').name} sont restaurés !`);
  });

  it('Élixir Max : tous les PP de chaque attaque', () => {
    const c = mon(4, 30, { moves: ['ember_flick', 'shoulder_bash'] });
    c.moves[0]!.pp = 1;
    c.moves[1]!.pp = 0;
    expect(needsMoveChoice('max_elixir')).toBe(false);
    applyItemToCreature('max_elixir', c, 'C');
    expect(c.moves.map((m) => m.pp)).toEqual([maxPp('ember_flick', 0), maxPp('shoulder_bash', 0)]);
  });

  it('PP Plus : +20 % des PP de base, trois fois au plus', () => {
    const c = mon(4, 30, { moves: ['ember_flick'] });
    const base = getMove('ember_flick').pp;
    for (let i = 1; i <= 3; i++) {
      expect(applyItemToCreature('pp_up', c, 'C', { moveIndex: 0 }).used).toBe(true);
      expect(c.moves[0]).toMatchObject({ ppUps: i, pp: base + Math.floor((base * i) / 5) });
    }
    expect(hasEffectOn('pp_up', c, { moveIndex: 0 })).toBe(false);
  });
});

describe('améliorations', () => {
  it('PV Plus : +10 EV, avec la hausse des PV actuels', () => {
    const c = mon(4, 50);
    const before = { max: maxHp(c), hp: c.hp };
    for (let i = 0; i < 4; i++) applyItemToCreature('hp_up', c, 'C');
    expect(c.evs.hp).toBe(40);
    expect(maxHp(c) - before.max).toBe(c.hp - before.hp);
    expect(maxHp(c)).toBeGreaterThan(before.max);
  });

  it('respecte 252 EV par stat et 510 au total', () => {
    const c = mon(4, 50);
    c.evs = { hp: 0, atk: 250, def: 0, spa: 0, spd: 0, spe: 0 };
    expect(applyItemToCreature('protein', c, 'C').evGained).toBe(2);
    expect(hasEffectOn('protein', c)).toBe(false);
    c.evs = { hp: 252, atk: 252, def: 6, spa: 0, spd: 0, spe: 0 };
    expect(hasEffectOn('zinc', c)).toBe(false);
  });

  it('Super Bonbon : un niveau de plus, rien au niveau 100', () => {
    const c = mon(4, 15);
    const r = useRareCandy(c);
    expect(c.level).toBe(16);
    expect(r?.levelsGained).toBe(1);
    expect(r?.evolution?.to).toBe(5);
    expect(useRareCandy(mon(4, 100))).toBeNull();
    expect(fieldUsableOn('rare_candy', mon(4, 100))).toBe(false);
  });
});

describe('usages du sac', () => {
  it('classe chaque objet', () => {
    expect(fieldUse('potion')).toBe('creature');
    expect(fieldUse('protein')).toBe('creature');
    expect(fieldUse('rare_candy')).toBe('rareCandy');
    expect(fieldUse('thunder_stone')).toBe('evolution');
    expect(fieldUse('DT06')).toBe('machine');
    expect(fieldUse('gem_pyroram_forge')).toBe('hold');
    expect(fieldUse('sphere')).toBe('notNow');
    expect(fieldUse('x_attack')).toBe('notNow');
    expect(fieldUse('bicycle')).toBe('notNow');
  });

  it('dit sur qui s’utilise un objet en combat', () => {
    expect(battleUse(getItem('sphere'))).toBe('foe');
    expect(battleUse(getItem('ether'))).toBe('party');
    expect(battleUse(getItem('x_speed'))).toBe('active');
    expect(battleUse(getItem('protein'))).toBe('none');
    expect(battleUse(getItem('bicycle'))).toBe('none');
  });

  it('indique quelles créatures une pierre fait évoluer', () => {
    expect(targetNote('thunder_stone', mon(25, 20))).toBe('POSSIBLE');
    expect(targetNote('thunder_stone', mon(4, 20))).toBe('IMPOSSIBLE');
    expect(fieldUsableOn('thunder_stone', mon(25, 20))).toBe(true);
  });
});

describe('DT et DE', () => {
  it('suit la compatibilité de l’espèce et les attaques connues', () => {
    const c = mon(4, 30, { moves: ['ember_flick'] });
    const able = getCreature(4).machines[0]!;
    const unable = ['DT01', 'DT03', 'DT05', 'DT09'].find((id) => !getCreature(4).machines.includes(id))!;
    expect(machineCompatibility(c, able)).toBe('able');
    expect(machineCompatibility(c, unable)).toBe('unable');
    expect(targetNote(able, c)).toBe('APTE');
    expect(ableToLearn([c], unable)).toEqual([]);
  });

  it('signale une attaque déjà apprise', () => {
    const id = getCreature(4).machines[0]!;
    const c = mon(4, 30, { moves: ['ember_flick'] });
    c.moves.push({ id: getMachine(id).move, pp: 1, ppUps: 0 });
    expect(machineCompatibility(c, id)).toBe('learned');
  });

  it('demande le badge et une créature qui connaît la capacité', () => {
    const cutter = mon(1, 20, { moves: ['reap'] });
    expect(fieldMachine('cut').id).toBe('DE01');
    expect(canUseFieldMove({ badges: [1], party: [cutter] }, 'cut')).toMatchObject({ ok: false, reason: 'badge' });
    expect(canUseFieldMove({ badges: [1, 2], party: [mon(4, 20)] }, 'cut')).toMatchObject({ ok: false, reason: 'nobody' });
    expect(canUseFieldMove({ badges: [1, 2], party: [mon(4, 20), cutter] }, 'cut')).toMatchObject({ ok: true, user: cutter });
    const fly = canUseFieldMove({ badges: [1, 2, 3, 4, 5], party: [cutter] }, 'fly');
    expect(fly.ok === false && fly.message).toBe(`Il faut le Badge Brasier pour utiliser ${getMove('take_flight').name} hors combat.`);
  });
});

describe('objets en combat', () => {
  it('Attaque + monte l’Attaque de la créature active d’un stage', () => {
    const hero = mon(4, 30, { moves: ['ember_flick'] });
    const { engine, bag } = battle({ party: [hero], foes: [mon(143, 30, { moves: ['stiffen'] })], bag: { x_attack: 1 } });
    expect(engine.canUseBattleItem('x_attack')).toBe(true);
    const log = messages(engine.submitAction({ kind: 'item', itemId: 'x_attack', targetUid: hero.uid }));
    expect(log).toContain('Vous utilisez Attaque + !');
    expect(log).toContain("L'Attaque de Salamèche monte !");
    expect(engine.active('player').stages.atk).toBe(1);
    expect(bag['x_attack']).toBeUndefined();
  });

  it('Muscle + et Défense Spé ne servent qu’une fois', () => {
    const hero = mon(4, 30, { moves: ['ember_flick'] });
    const { engine } = battle({
      party: [hero],
      foes: [mon(143, 30, { moves: ['stiffen'] })],
      bag: { dire_hit: 2, guard_spec: 2 },
    });
    engine.submitAction({ kind: 'item', itemId: 'dire_hit', targetUid: hero.uid });
    expect(engine.active('player').volatile.focusEnergy).toBe(true);
    expect(engine.canUseBattleItem('dire_hit')).toBe(false);
    engine.submitAction({ kind: 'item', itemId: 'guard_spec', targetUid: hero.uid });
    expect(engine.side('player').mist).toBeGreaterThan(0);
    expect(engine.canUseBattleItem('guard_spec')).toBe(false);
  });

  it('Antidote soigne le poison de la créature active et met à jour l’affichage', () => {
    const hero = mon(4, 30, { moves: ['ember_flick'] });
    hero.status = 'psn';
    const { engine, bag } = battle({ party: [hero], foes: [mon(143, 30, { moves: ['stiffen'] })], bag: { antidote: 1 } });
    const events = engine.submitAction({ kind: 'item', itemId: 'antidote', targetUid: hero.uid });
    expect(messages(events)).toContain("Salamèche n'est plus empoisonné !");
    expect(events.some((e) => e.kind === 'status' && e.side === 'player' && e.status === null)).toBe(true);
    expect(hero.status).toBeNull();
    expect(bag['antidote']).toBeUndefined();
  });

  it('Huile en combat : sur l’attaque choisie', () => {
    const hero = mon(4, 30, { moves: ['ember_flick', 'shoulder_bash'] });
    hero.moves[1]!.pp = 0;
    const { engine } = battle({ party: [hero], foes: [mon(143, 30, { moves: ['stiffen'] })], bag: { ether: 1 } });
    expect(engine.canUseItemOn('ether', hero, 0)).toBe(false);
    engine.submitAction({ kind: 'item', itemId: 'ether', targetUid: hero.uid, moveIndex: 1 });
    expect(hero.moves[1]!.pp).toBe(Math.min(10, maxPp('shoulder_bash', 0)));
  });

  it('ne consomme pas un objet sans effet', () => {
    const hero = mon(4, 30, { moves: ['ember_flick'] });
    const { engine, bag } = battle({ party: [hero], foes: [mon(143, 30, { moves: ['stiffen'] })], bag: { potion: 1 } });
    const log = messages(engine.submitAction({ kind: 'item', itemId: 'potion', targetUid: hero.uid }));
    expect(log).toContain("Ça n'aura aucun effet.");
    expect(bag['potion']).toBe(1);
  });
});
