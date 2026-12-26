/**
 * Effets sonores et cris : des suites de sons simples, décrites ici et jouées par player.ts.
 * Les cris sont calculés à partir du numéro et du poids du Pokémon : toujours le même cri pour la
 * même créature, grave si elle est lourde. Aucun enregistrement.
 */
import { Rng } from '../../core/rng';

export interface Tone {
  /** « noise » : souffle filtré autour de la fréquence. */
  wave: 'square' | 'pulse' | 'triangle' | 'sawtooth' | 'sine' | 'noise';
  from: number;
  /** Fréquence d'arrivée (glissando). */
  to?: number;
  /** Début et durée, en secondes. */
  at: number;
  dur: number;
  vol: number;
}

const seq = (wave: Tone['wave'], freqs: readonly number[], step: number, vol: number, last = step): Tone[] =>
  freqs.map((from, i) => ({ wave, from, at: i * step, dur: i === freqs.length - 1 ? last : step, vol }));

export const SOUNDS = {
  cursor: [{ wave: 'square', from: 880, at: 0, dur: 0.03, vol: 0.16 }],
  confirm: seq('square', [660, 990], 0.04, 0.2, 0.06),
  cancel: seq('square', [520, 390], 0.04, 0.18, 0.06),
  denied: seq('square', [150, 130], 0.08, 0.25, 0.12),
  menu: seq('pulse', [520, 780, 1040], 0.035, 0.18, 0.06),
  text: [{ wave: 'square', from: 420, at: 0, dur: 0.018, vol: 0.06 }],
  save: seq('triangle', [523, 659, 784, 1047], 0.09, 0.4, 0.25),
  item: seq('pulse', [659, 784, 1047, 1319], 0.07, 0.24, 0.22),
  keyItem: seq('pulse', [523, 659, 784, 1047, 784, 1047], 0.1, 0.26, 0.4),
  badge: [
    ...seq('pulse', [523, 523, 523, 698, 880, 784, 880, 1047], 0.13, 0.28, 0.7),
    ...seq('triangle', [262, 262, 262, 349, 440, 392, 440, 523], 0.13, 0.4, 0.7),
  ],
  heal: seq('triangle', [784, 784, 784, 659, 1047], 0.16, 0.45, 0.4),
  buy: seq('square', [988, 1319], 0.06, 0.2, 0.16),
  bump: [{ wave: 'square', from: 130, to: 70, at: 0, dur: 0.08, vol: 0.22 }, { wave: 'noise', from: 400, at: 0, dur: 0.05, vol: 0.4 }],
  door: [{ wave: 'noise', from: 900, to: 300, at: 0, dur: 0.12, vol: 0.22 }, { wave: 'square', from: 220, to: 330, at: 0.05, dur: 0.08, vol: 0.12 }],
  jump: [{ wave: 'square', from: 260, to: 620, at: 0, dur: 0.16, vol: 0.18 }],
  splash: [{ wave: 'noise', from: 1400, to: 400, at: 0, dur: 0.3, vol: 0.3 }],
  cut: [{ wave: 'noise', from: 2600, to: 900, at: 0, dur: 0.1, vol: 0.35 }, { wave: 'noise', from: 2200, to: 600, at: 0.12, dur: 0.12, vol: 0.35 }],
  fly: [{ wave: 'noise', from: 400, to: 2400, at: 0, dur: 0.5, vol: 0.28 }, { wave: 'triangle', from: 300, to: 1200, at: 0, dur: 0.5, vol: 0.25 }],
  exclaim: seq('square', [988, 1480], 0.06, 0.26, 0.2),
  switch: seq('square', [330, 494], 0.06, 0.22, 0.1),
  solved: seq('triangle', [523, 659, 784, 1047, 1319], 0.08, 0.4, 0.35),
  wrong: [{ wave: 'sawtooth', from: 180, to: 90, at: 0, dur: 0.35, vol: 0.22 }],
  fall: [{ wave: 'triangle', from: 700, to: 90, at: 0, dur: 0.6, vol: 0.35 }],
  encounter: [...[0, 0.12, 0.24, 0.36].map((at): Tone => ({ wave: 'pulse', from: 330 + at * 1400, to: 660 + at * 1400, at, dur: 0.11, vol: 0.26 }))],
  hit: [{ wave: 'noise', from: 900, to: 200, at: 0, dur: 0.14, vol: 0.5 }, { wave: 'square', from: 200, to: 80, at: 0, dur: 0.1, vol: 0.25 }],
  faint: [{ wave: 'square', from: 420, to: 60, at: 0, dur: 0.5, vol: 0.28 }],
  statUp: [{ wave: 'pulse', from: 400, to: 1100, at: 0, dur: 0.3, vol: 0.2 }],
  statDown: [{ wave: 'pulse', from: 800, to: 260, at: 0, dur: 0.3, vol: 0.2 }],
  status: [{ wave: 'sawtooth', from: 300, to: 420, at: 0, dur: 0.12, vol: 0.18 }, { wave: 'sawtooth', from: 420, to: 260, at: 0.12, dur: 0.18, vol: 0.18 }],
  recover: seq('triangle', [659, 784, 988], 0.09, 0.4, 0.2),
  exp: [{ wave: 'triangle', from: 440, to: 1100, at: 0, dur: 0.45, vol: 0.22 }],
  levelUp: seq('pulse', [659, 659, 659, 880, 1109], 0.07, 0.26, 0.28),
  throw: [{ wave: 'sine', from: 300, to: 900, at: 0, dur: 0.28, vol: 0.3 }],
  shake: [{ wave: 'square', from: 240, to: 200, at: 0, dur: 0.05, vol: 0.26 }, { wave: 'square', from: 200, to: 250, at: 0.08, dur: 0.05, vol: 0.2 }],
  caught: seq('pulse', [784, 988, 1175, 1568], 0.1, 0.28, 0.5),
  escape: [{ wave: 'noise', from: 600, to: 2200, at: 0, dur: 0.18, vol: 0.4 }],
  awaken: [{ wave: 'sawtooth', from: 110, to: 880, at: 0, dur: 1, vol: 0.2 }, { wave: 'triangle', from: 220, to: 1760, at: 0.1, dur: 0.95, vol: 0.3 }, { wave: 'noise', from: 3000, at: 1.05, dur: 0.3, vol: 0.3 }],
  shatter: [{ wave: 'noise', from: 4000, to: 1200, at: 0, dur: 0.4, vol: 0.4 }, ...seq('triangle', [2093, 1760, 1397, 1047], 0.06, 0.25, 0.3)],
  flee: seq('square', [523, 440, 349, 262], 0.05, 0.2, 0.08),
  flash: [{ wave: 'noise', from: 5000, to: 1500, at: 0, dur: 0.25, vol: 0.25 }],
  rumble: [{ wave: 'sawtooth', from: 62, to: 44, at: 0, dur: 0.6, vol: 0.24 }, { wave: 'noise', from: 260, at: 0, dur: 0.6, vol: 0.6 }],
} as const satisfies Record<string, readonly Tone[]>;

export type SoundId = keyof typeof SOUNDS;

/** Cri d'un Pokémon : deux à quatre syllabes. */
export function cryTones(species: number, weightKg: number): Tone[] {
  const rng = new Rng(species * 7919 + 13);
  const base = Math.max(110, Math.min(1100, 1150 / (1 + weightKg) ** 0.36));
  const syllables = rng.int(2, 4);
  const wave = rng.pick(['pulse', 'square', 'sawtooth'] as const);
  const tones: Tone[] = [];
  let at = 0;
  for (let i = 0; i < syllables; i++) {
    const dur = rng.int(6, 17) / 100;
    const from = base * (0.75 + rng.int(0, 80) / 100);
    tones.push({ wave, from, to: from * (0.6 + rng.int(0, 90) / 100), at, dur, vol: 0.24 });
    if (rng.int(0, 2) === 0) tones.push({ wave: 'noise', from: from * 2, at, dur: dur * 0.8, vol: 0.12 });
    at += dur + rng.int(0, 3) / 100;
  }
  return tones;
}
