/** Phase 8 : Codex, carte de la région, portraits, musiques, transitions et options. */
import { describe, expect, it } from 'vitest';
import { BIOMES, CREATURES, ENCOUNTERS, MUSIC, PORTRAITS, REGION, TRAINERS, WORLD } from '../src/data';
import { codexCounts, codexStatus, habitatsOf, nextKnown, noHabitatHint } from '../src/core/codex';
import { DIRS } from '../src/core/world/geometry';
import { nextSpot, spotOfMap } from '../src/core/world/region';
import { memberSpecs, trainerBattle, trainerInfo, trainerRules, trainerTeam, wildBattle, wildCreature } from '../src/core/battle/setup';
import { Rng } from '../src/core/rng';
import { createNewGame } from '../src/state/game-state';
import { parseSave, serializeSave } from '../src/state/save';
import { ANIMATION_RATE } from '../src/state/session';
import { arrange, checkTheme, degreeToMidi, midiToFrequency, noteToMidi, parseToken } from '../src/systems/audio/arrange';
import { battleMusic, battleTransition } from '../src/systems/audio/battle-music';
import { SOUNDS, cryTones } from '../src/systems/audio/sounds';

describe('Codex', () => {
  const codex = { seen: [3, 10, 150], caught: [10] };

  it('distingue inconnu, vu et capturé', () => {
    expect([codexStatus(codex, 1), codexStatus(codex, 3), codexStatus(codex, 10)]).toEqual(['unknown', 'seen', 'caught']);
    expect(codexCounts(codex)).toEqual({ seen: 3, caught: 1, total: 151 });
  });

  it('passe d’une entrée connue à la suivante, en bouclant', () => {
    expect(nextKnown(codex, 3, 1)).toBe(10);
    expect(nextKnown(codex, 150, 1)).toBe(3);
    expect(nextKnown(codex, 3, -1)).toBe(150);
    expect(nextKnown({ seen: [7], caught: [] }, 7, 1)).toBe(7);
  });

  it('retrouve chaque rencontre sauvage dans les habitats, et chaque habitat sur la carte', () => {
    for (const zone of ENCOUNTERS) {
      for (const slot of Object.values(zone.tables).flat()) {
        expect(habitatsOf(slot!.species).some((h) => h.zone === zone.id)).toBe(true);
      }
      expect(REGION.zoneSpots[zone.id]?.length, zone.id).toBeGreaterThan(0);
    }
  });

  it('donne une piste pour les Pokémon sans habitat', () => {
    for (const c of CREATURES) if (habitatsOf(c.id).length === 0) expect(noHabitatHint(c.id)).toMatch(/^Aucun habitat connu/);
  });
});

describe('Carte de la région', () => {
  it('montre 12 villes et 24 routes, dans l’image', () => {
    expect(REGION.spots.filter((s) => s.kind === 'city')).toHaveLength(12);
    expect(REGION.spots.filter((s) => s.kind === 'route')).toHaveLength(24);
    for (const s of REGION.spots) {
      expect(s.x > 0 && s.x < REGION.width && s.y > 0 && s.y < REGION.height, s.id).toBe(true);
    }
    expect(new Set(REGION.spots.map((s) => s.id)).size).toBe(REGION.spots.length);
  });

  it('situe toutes les cartes, et les intérieurs génériques d’après la provenance', () => {
    const ids = new Set(REGION.spots.map((s) => s.id));
    for (const m of WORLD.maps) {
      const generic = REGION.mapSpot[m.id] === undefined;
      const spot = spotOfMap(REGION, m.id, 'clairpre');
      expect(spot !== null && ids.has(spot), m.id).toBe(true);
      if (generic) expect(m.kind).toBe('interior');
    }
  });

  it('atteint tous les lieux avec les flèches', () => {
    const start = REGION.spots[0]!;
    const seen = new Set([start.id]);
    const queue = [start];
    for (let s = queue.shift(); s; s = queue.shift()) {
      for (const dir of DIRS) {
        const next = nextSpot(REGION.spots, s, dir);
        if (next && !seen.has(next.id)) {
          seen.add(next.id);
          queue.push(next);
        }
      }
    }
    expect(REGION.spots.filter((s) => !seen.has(s.id)).map((s) => s.id)).toEqual([]);
  });

  it('atteint toutes les villes pendant le choix de l’Envol', () => {
    const cities = REGION.spots.filter((s) => s.kind === 'city');
    const seen = new Set([cities[0]!.id]);
    const queue = [cities[0]!];
    for (let s = queue.shift(); s; s = queue.shift()) {
      for (const dir of DIRS) {
        const next = nextSpot(cities, s, dir);
        if (next && !seen.has(next.id)) {
          seen.add(next.id);
          queue.push(next);
        }
      }
    }
    expect(seen.size).toBe(cities.length);
  });
});

describe('Portraits', () => {
  it('couvre les personnages principaux, un nom n’appelant qu’un portrait', () => {
    const names = PORTRAITS.flatMap((p) => p.names);
    expect(new Set(names).size).toBe(names.length);
    for (const name of ['Léo', 'Hélène', 'Kaël', 'Sabine', 'Torin', 'Nyx', 'Valérian']) expect(names).toContain(name);
    // Le Maître de la Tour n'a pas de nom : son portrait est cité par ses données.
    for (const t of TRAINERS) {
      if ((t.ai !== 'champion' && t.ai !== 'perfect') || t.title === 'Rival') continue;
      if (t.portrait) expect(PORTRAITS.map((p) => p.id), t.id).toContain(t.portrait);
      else expect(names, t.id).toContain(t.name);
    }
  });
});

describe('Musiques', () => {
  it('convertit les notes et les degrés', () => {
    expect(noteToMidi('A4')).toBe(69);
    expect(midiToFrequency(69)).toBe(440);
    expect(degreeToMidi(60, 'major', 8)).toBe(72);
    expect(degreeToMidi(60, 'minor', 3)).toBe(63);
    expect(degreeToMidi(60, 'major', 0)).toBe(59);
    expect(parseToken("#4'")).toEqual({ kind: 'note', degree: 11, sharp: true });
    expect(parseToken('9')).toBeNull();
  });

  it('a un thème valide pour chaque biome', () => {
    for (const b of BIOMES) expect(MUSIC.some((m) => m.id === b.id), b.id).toBe(true);
    for (const theme of MUSIC) expect(checkTheme(theme), theme.id).toEqual([]);
  });

  it('refuse une mesure trop courte', () => {
    const theme = { ...MUSIC[0]!, lead: ['1 - 3', ...MUSIC[0]!.lead.slice(1)] };
    expect(checkTheme(theme)[0]).toContain('3 signes au lieu de 8');
  });

  it('arrange des boucles jouables : notes ordonnées, dans la boucle et audibles', () => {
    for (const theme of MUSIC) {
      const { notes, beats } = arrange(theme);
      expect(beats).toBe(theme.lead.length * theme.beatsPerBar * 2);
      let last = 0;
      for (const n of notes) {
        expect(n.at).toBeGreaterThanOrEqual(last);
        last = n.at;
        expect(n.at + n.length, theme.id).toBeLessThanOrEqual(beats + 0.001);
        expect(n.volume > 0 && n.volume <= 1).toBe(true);
        if (n.channel !== 'drum') expect(n.midi >= 21 && n.midi <= 108, `${theme.id} ${n.channel} ${n.midi}`).toBe(true);
      }
    }
  });

  it('choisit la musique d’après l’adversaire', () => {
    const rng = new Rng(1);
    const player = { party: [wildCreature(1, 5, rng, 'test')], bag: {} };
    expect(battleMusic(wildBattle(player, wildCreature(16, 5, rng, 'test'), null))).toBe('battle-wild');
    expect(battleMusic(wildBattle(player, wildCreature(144, 50, rng, 'test'), null))).toBe('battle-legend');
    const against = (name: string) => {
      const t = TRAINERS.find((x) => x.name === name)!;
      return battleMusic(trainerBattle(player, trainerInfo(t), trainerTeam(memberSpecs(t.team), rng), trainerRules(null, 'center')));
    };
    expect(against('Théo')).toBe('battle-trainer');
    expect(against('Gaspard')).toBe('battle-champion');
    expect(against('Sabine')).toBe('battle-eclipse');
    expect([battleTransition('battle-wild'), battleTransition('battle-trainer'), battleTransition('battle-legend')]).toEqual(['slats', 'iris', 'shards']);
  });
});

describe('Effets sonores', () => {
  const playable = (tones: ReadonlyArray<{ from: number; to?: number; dur: number; vol: number; at: number }>) =>
    tones.length > 0 && tones.every((t) => t.from > 0 && (t.to ?? 1) > 0 && t.dur > 0 && t.vol > 0 && t.vol <= 1 && t.at >= 0);

  it('ne contient que des sons jouables', () => {
    for (const [id, tones] of Object.entries(SOUNDS)) expect(playable(tones), id).toBe(true);
  });

  it('donne à chaque Pokémon son propre cri, toujours le même', () => {
    const cries = CREATURES.map((c) => cryTones(c.id, c.dex.weightKg));
    for (const c of cries) expect(playable(c)).toBe(true);
    expect(new Set(cries.map((c) => JSON.stringify(c))).size).toBe(151);
    expect(cryTones(25, 6)).toEqual(cryTones(25, 6));
  });
});

describe('Options', () => {
  const save = (options: unknown, version = 4) => {
    const file = JSON.parse(serializeSave(createNewGame('Alex', new Rng(3)))) as { version: number; state: Record<string, unknown> };
    file.version = version;
    file.state.options = options;
    return parseSave(JSON.stringify(file));
  };

  it('migre une sauvegarde v3 : animations oui/non → vitesse, et volumes par défaut', () => {
    const off = save({ textSpeed: 'fast', animations: false }, 3);
    const on = save({ textSpeed: 'slow', animations: true }, 3);
    if (!off.ok || !on.ok) throw new Error(off.ok ? 'on' : off.error);
    expect(off.save.state.options).toEqual({ textSpeed: 'fast', animationSpeed: 'off', music: 6, sfx: 8 });
    expect(on.save.state.options).toEqual({ textSpeed: 'slow', animationSpeed: 'normal', music: 6, sfx: 8 });
  });

  it('refuse des options abîmées', () => {
    expect(save({ textSpeed: 'normal', animationSpeed: 'normal', music: 6, sfx: 8 }).ok).toBe(true);
    expect(save({ textSpeed: 'normal', animationSpeed: 'turbo', music: 6, sfx: 8 }).ok).toBe(false);
    expect(save({ textSpeed: 'normal', animationSpeed: 'normal', music: 11, sfx: 8 }).ok).toBe(false);
  });

  it('accélère de plus en plus', () => {
    expect(ANIMATION_RATE.slow < ANIMATION_RATE.normal && ANIMATION_RATE.normal < ANIMATION_RATE.fast && ANIMATION_RATE.fast < ANIMATION_RATE.off).toBe(true);
  });
});
