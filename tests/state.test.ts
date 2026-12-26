import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { Rng } from '../src/core/rng';
import { createCreature } from '../src/core/creature/instance';
import { createNewGame, takeUid, type GameState } from '../src/state/game-state';
import {
  PARTY_MAX,
  addCreature,
  depositFromParty,
  faint,
  healParty,
  recordSteps,
  rewardBattleFriendship,
  withdrawToParty,
} from '../src/state/party';
import { PC_BOXES, PC_BOX_SIZE, countStored } from '../src/state/pc-storage';
import { createWorldState } from '../src/state/world';
import {
  SAVE_KEY,
  SAVE_VERSION,
  deleteSave,
  hasSave,
  parseSave,
  readSave,
  serializeSave,
  writeSave,
  type StorageLike,
} from '../src/state/save';
import { peekSave, removeSave } from '../src/state/session';
import { deleteQuestion, titleEntries } from '../src/ui/title-menu';

class MemoryStorage implements StorageLike {
  private data = new Map<string, string>();
  getItem(key: string) {
    return this.data.get(key) ?? null;
  }
  setItem(key: string, value: string) {
    this.data.set(key, value);
  }
  removeItem(key: string) {
    this.data.delete(key);
  }
}

let state: GameState;
const give = (species: number, level = 5) =>
  addCreature(state, createCreature({ species, level, uid: takeUid(state), rng: new Rng(species) }));

beforeEach(() => {
  state = createNewGame('Alex', new Rng(1));
});

describe('nouvelle partie', () => {
  it('démarre vide, avec un PC de 12 boîtes de 30 places', () => {
    expect(state.player.name).toBe('Alex');
    expect(state.party).toEqual([]);
    expect(state.pc.boxes).toHaveLength(PC_BOXES);
    expect(state.pc.boxes.every((b) => b.slots.length === PC_BOX_SIZE)).toBe(true);
    expect(state.player.trainerId).toBeGreaterThanOrEqual(10000);
  });
});

describe('équipe et PC', () => {
  it('envoie la 7e créature au PC et l’inscrit au Codex', () => {
    for (let i = 1; i <= PARTY_MAX; i++) expect(give(i).to).toBe('party');
    const seventh = give(10);
    expect(seventh.to).toBe('pc');
    expect(countStored(state.pc)).toBe(1);
    expect(state.codex.caught).toEqual([1, 2, 3, 4, 5, 6, 10]);
  });

  it('refuse de déposer la dernière créature capable de combattre', () => {
    give(1);
    give(4);
    const second = state.party[1];
    if (second) faint(second);
    expect(depositFromParty(state, 0)).toBeNull();
    expect(depositFromParty(state, 1)).not.toBeNull();
    expect(state.party).toHaveLength(1);
  });

  it('retire une créature du PC vers l’équipe', () => {
    for (let i = 1; i <= 7; i++) give(i);
    const position = { box: 0, slot: 0 };
    expect(withdrawToParty(state, position)).toBeNull(); // équipe pleine
    depositFromParty(state, 5);
    expect(state.party).toHaveLength(5);
    expect(withdrawToParty(state, position)?.species).toBe(7);
  });
});

describe('Amitié dans la partie', () => {
  it('monte tous les 128 pas', () => {
    give(1);
    expect(recordSteps(state, 127)).toBe(0);
    expect(recordSteps(state, 1)).toBe(1);
    expect(state.party[0]?.friendship).toBe(71);
    expect(recordSteps(state, 300)).toBe(2);
    expect(state.counters.friendshipSteps).toBe(44);
    expect(state.counters.steps).toBe(428);
  });

  it('monte au Centre de Soins seulement si la créature avait besoin de soins', () => {
    give(1);
    give(4);
    const hurt = state.party[1];
    if (hurt) hurt.hp = 1;
    expect(healParty(state)).toEqual([hurt?.uid]);
    expect(state.party[0]?.friendship).toBe(70);
    expect(state.party[1]?.friendship).toBe(72);
  });

  it('baisse au K.O. et monte après un combat gagné', () => {
    give(1);
    give(4);
    const [a, b] = state.party;
    if (!a || !b) throw new Error('équipe incomplète');
    faint(b);
    expect(b.friendship).toBe(69);
    rewardBattleFriendship([a, b]);
    expect(a.friendship).toBe(72);
    expect(b.friendship).toBe(69);
  });
});

describe('menu de l’écran titre', () => {
  afterEach(() => vi.unstubAllGlobals());
  const actions = () => titleEntries(peekSave()).map((e) => e.action);

  it('propose de continuer ou de supprimer seulement s’il y a une partie', () => {
    const storage = new MemoryStorage();
    vi.stubGlobal('localStorage', storage);
    expect(actions()).toEqual(['new']);
    state.player.playTimeMs = 3_725_000;
    writeSave(storage, state);
    expect(actions()).toEqual(['continue', 'new', 'delete']);
    expect(titleEntries(peekSave())[0]!.label).toBe('Continuer (Alex, 1:02)');
    expect(deleteQuestion(peekSave()!)).toContain('Alex, 1:02');
  });

  it('efface la partie, et elle seule', () => {
    const storage = new MemoryStorage();
    vi.stubGlobal('localStorage', storage);
    storage.setItem('autre', 'reste');
    writeSave(storage, state);
    expect(removeSave()).toBe(true);
    expect(peekSave()).toBeNull();
    expect(storage.getItem('autre')).toBe('reste');
    expect(actions()).toEqual(['new']);
  });

  it('laisse supprimer une sauvegarde illisible, sans proposer de la reprendre', () => {
    const storage = new MemoryStorage();
    vi.stubGlobal('localStorage', storage);
    storage.setItem(SAVE_KEY, '{abîmée');
    expect(actions()).toEqual(['new', 'delete']);
    expect(deleteQuestion(peekSave()!)).toContain('illisible');
    expect(removeSave()).toBe(true);
    expect(peekSave()).toBeNull();
  });

  it('dit que rien n’a été effacé si le stockage est indisponible', () => {
    vi.stubGlobal('localStorage', undefined);
    expect(removeSave()).toBe(false);
  });
});

describe('sauvegarde', () => {
  it('relit exactement ce qui a été écrit', () => {
    give(1, 12);
    give(25, 20);
    state.flags.intro = true;
    const storage = new MemoryStorage();
    writeSave(storage, state, new Date('2026-12-12T10:00:00Z'));
    expect(hasSave(storage)).toBe(true);
    const loaded = readSave(storage);
    expect(loaded.ok).toBe(true);
    if (!loaded.ok) return;
    expect(loaded.save.version).toBe(SAVE_VERSION);
    expect(loaded.save.savedAt).toBe('2026-12-12T10:00:00.000Z');
    expect(loaded.save.state).toEqual(state);
    deleteSave(storage);
    expect(hasSave(storage)).toBe(false);
  });

  it('écrit un objet { version, savedAt, state }', () => {
    const file = JSON.parse(serializeSave(state, new Date(0)));
    expect(Object.keys(file)).toEqual(['version', 'savedAt', 'state']);
  });

  it('refuse un JSON illisible ou une version future sans planter', () => {
    expect(parseSave('{pas du json').ok).toBe(false);
    const future = JSON.stringify({ version: 99, savedAt: '', state });
    const result = parseSave(future);
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error).toContain('plus récente');
  });

  it('refuse une sauvegarde abîmée', () => {
    give(1);
    const broken = structuredClone(state);
    const first = broken.party[0];
    if (first) first.species = 999;
    const result = parseSave(JSON.stringify({ version: 1, savedAt: '', state: broken }));
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error).toContain('espèce inconnue');
  });

  it('refuse des PV supérieurs au maximum', () => {
    give(1);
    const broken = structuredClone(state);
    const first = broken.party[0];
    if (first) first.hp = 9999;
    expect(parseSave(JSON.stringify({ version: 1, savedAt: '', state: broken })).ok).toBe(false);
  });

  it('applique les migrations dans l’ordre', () => {
    const old = { version: 1, savedAt: '', state: { ...state, legacy: 'x' } };
    const migrations = {
      1: (s: Record<string, unknown>) => ({ ...s, step1: true }),
      2: (s: Record<string, unknown>) => ({ ...s, step2: (s.step1 as boolean) === true }),
    };
    const result = parseSave(JSON.stringify(old), migrations, 3);
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.migratedFrom).toBe(1);
    expect(result.save.version).toBe(3);
    expect((result.save.state as unknown as Record<string, unknown>).step2).toBe(true);
  });

  it('migre une sauvegarde v1 (phases 1 à 5) en ajoutant l’état du monde', () => {
    give(1);
    const { world: _world, ...v1 } = state;
    const result = parseSave(JSON.stringify({ version: 1, savedAt: '', state: v1 }));
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.migratedFrom).toBe(1);
    expect(result.save.version).toBe(SAVE_VERSION);
    expect(result.save.state.world).toEqual(createWorldState());
    expect(result.save.state.party).toEqual(state.party);
  });

  it('migre une sauvegarde v2 (phase 6) : Valérian battu → post-game ouvert', () => {
    const beaten = parseSave(JSON.stringify({ version: 2, savedAt: '', state: { ...state, flags: { 'beat:valerian': true } } }));
    expect(beaten.ok).toBe(true);
    if (!beaten.ok) return;
    expect(beaten.migratedFrom).toBe(2);
    expect(beaten.save.state.flags.postgame).toBe(true);
    const fresh = parseSave(JSON.stringify({ version: 2, savedAt: '', state: { ...state, flags: {} } }));
    expect(fresh.ok).toBe(true);
    expect(fresh.ok && fresh.save.state.flags.postgame === true).toBe(false);
  });

  it('signale une migration manquante', () => {
    const result = parseSave(JSON.stringify({ version: 1, savedAt: '', state }), {}, 2);
    expect(result.ok).toBe(false);
  });

  it('range la sauvegarde sous une seule clé', () => {
    const storage = new MemoryStorage();
    writeSave(storage, state);
    expect(storage.getItem(SAVE_KEY)).not.toBeNull();
  });
});
