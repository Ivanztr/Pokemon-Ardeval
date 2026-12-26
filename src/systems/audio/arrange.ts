/**
 * Arrangeur : transforme un thème (mélodie en degrés, accords, motifs) en notes datées.
 * Fonction pure, sans son : testée hors du navigateur. La boucle joue le thème deux fois,
 * la seconde avec la mélodie plus douce et une tierce ajoutée, pour qu'elle lasse moins vite.
 */
import type { MusicTheme, ScaleMode } from '../../data/schema';

export type Channel = 'lead' | 'bass' | 'arp' | 'drum';
export type Drum = 'kick' | 'snare' | 'hat' | 'bell' | 'drip';

export interface NoteEvent {
  channel: Channel;
  /** Temps (en noires) depuis le début de la boucle. */
  at: number;
  /** Durée (en noires). */
  length: number;
  /** Hauteur MIDI (60 = do central) ; pour la batterie, voir `drum`. */
  midi: number;
  /** 0 à 1. */
  volume: number;
  drum?: Drum;
}

export interface Arrangement {
  notes: NoteEvent[];
  /** Durée de la boucle (en noires). */
  beats: number;
}

export const SCALES: Record<ScaleMode, readonly number[]> = {
  major: [0, 2, 4, 5, 7, 9, 11],
  minor: [0, 2, 3, 5, 7, 8, 10],
  dorian: [0, 2, 3, 5, 7, 9, 10],
  phrygian: [0, 1, 3, 5, 7, 8, 10],
  lydian: [0, 2, 4, 6, 7, 9, 11],
  mixolydian: [0, 2, 4, 5, 7, 9, 10],
  harmonic: [0, 2, 3, 5, 7, 8, 11],
  phrygianDominant: [0, 1, 4, 5, 7, 8, 10],
};

const NOTE_NAMES: Record<string, number> = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };

/** « F#3 » → 54. */
export function noteToMidi(note: string): number {
  const m = /^([A-G])(#?)(\d)$/.exec(note);
  if (!m) throw new Error(`Note invalide : ${note}`);
  return 12 * (Number(m[3]) + 1) + NOTE_NAMES[m[1]!]! + (m[2] ? 1 : 0);
}

export function midiToFrequency(midi: number): number {
  return 440 * 2 ** ((midi - 69) / 12);
}

/** Hauteur d'un degré (1 = tonique ; 8 = l'octave ; 0 ou négatif : au-dessous). */
export function degreeToMidi(root: number, mode: ScaleMode, degree: number): number {
  const scale = SCALES[mode];
  const index = degree - 1;
  const octave = Math.floor(index / 7);
  return root + octave * 12 + scale[index - octave * 7]!;
}

const TOKEN = /^(#?)([1-7])([',]*)$/;

/** Signe de la mélodie : note, prolongation « - », silence « . » ; null si le signe est inconnu. */
export function parseToken(token: string): { kind: 'note'; degree: number; sharp: boolean } | { kind: 'hold' } | { kind: 'rest' } | null {
  if (token === '-') return { kind: 'hold' };
  if (token === '.') return { kind: 'rest' };
  const m = TOKEN.exec(token);
  if (!m) return null;
  const shift = [...m[3]!].reduce((sum, c) => sum + (c === "'" ? 7 : -7), 0);
  return { kind: 'note', degree: Number(m[2]) + shift, sharp: m[1] === '#' };
}

const signs = (bar: string): string[] => bar.split(/\s+/);

/** Problèmes d'un thème (liste vide : il peut être joué). */
export function checkTheme(theme: MusicTheme): string[] {
  const errors: string[] = [];
  const steps = theme.beatsPerBar * 2;
  if (theme.chords.length !== theme.lead.length) errors.push(`${theme.chords.length} accords pour ${theme.lead.length} mesures`);
  if (theme.chords.some((c) => !Number.isInteger(c) || c < 1 || c > 7)) errors.push('accord hors de 1–7');
  if (!/^[A-G]#?\d$/.test(theme.root)) errors.push(`tonique invalide « ${theme.root} »`);
  if (!(theme.bpm >= 40 && theme.bpm <= 220)) errors.push(`tempo invalide (${theme.bpm})`);
  theme.lead.map(signs).forEach((bar, i) => {
    if (bar.length !== steps) errors.push(`mesure ${i + 1} : ${bar.length} signes au lieu de ${steps}`);
    for (const token of bar) if (!parseToken(token)) errors.push(`mesure ${i + 1} : signe inconnu « ${token} »`);
  });
  return errors;
}

function melody(theme: MusicTheme, root: number, offset: number, volume: number, thirds: boolean): NoteEvent[] {
  const notes: NoteEvent[] = [];
  let current: NoteEvent[] = [];
  let at = offset;
  for (const bar of theme.lead) {
    for (const raw of signs(bar)) {
      const token = parseToken(raw);
      if (token?.kind === 'hold') for (const n of current) n.length += 0.5;
      else if (token?.kind === 'note') {
        const midi = degreeToMidi(root, theme.mode, token.degree) + (token.sharp ? 1 : 0);
        current = [{ channel: 'lead', at, length: 0.5, midi, volume }];
        if (thirds) current.push({ channel: 'arp', at, length: 0.5, midi: degreeToMidi(root, theme.mode, token.degree - 2), volume: volume * 0.5 });
        notes.push(...current);
      } else current = [];
      at += 0.5;
    }
  }
  return notes;
}

function bassBar(theme: MusicTheme, root: number, chord: number, at: number): NoteEvent[] {
  const low = root - (root >= 55 ? 24 : 12);
  const pitch = (degree: number) => degreeToMidi(low, theme.mode, degree);
  const note = (beat: number, length: number, degree: number, volume = 0.8): NoteEvent => ({ channel: 'bass', at: at + beat, length, midi: pitch(degree), volume });
  const bar = theme.beatsPerBar;
  switch (theme.bass) {
    case 'slow':
      return [note(0, bar, chord)];
    case 'root':
      return [note(0, bar / 2, chord), note(bar / 2, bar / 2, chord)];
    case 'walk':
      return [note(0, 1, chord), note(1, 1, chord + 4, 0.6), note(2, 1, chord), note(3, 1, chord + 2, 0.6)].filter((n) => n.at < at + bar);
    case 'pump':
      return Array.from({ length: bar * 2 }, (_, i) => note(i / 2, 0.4, i % 4 === 3 ? chord + 4 : chord, i % 2 ? 0.55 : 0.8));
    case 'waltz':
      return [note(0, 1, chord), note(1, 0.8, chord + 4, 0.45), note(2, 0.8, chord + 4, 0.45)].filter((n) => n.at < at + bar);
  }
}

function arpBar(theme: MusicTheme, root: number, chord: number, at: number): NoteEvent[] {
  if (theme.arp === 'none') return [];
  const base = root >= 60 ? root - 12 : root;
  const shapes: Record<'up' | 'alt' | 'broken', readonly number[]> = {
    up: [0, 2, 4, 7, 4, 2, 4, 7],
    alt: [0, 4, 2, 4],
    broken: [0, 4, 7, 4, 2, 7, 4, 7],
  };
  const shape = shapes[theme.arp];
  return Array.from({ length: theme.beatsPerBar * 2 }, (_, i) => ({
    channel: 'arp' as const,
    at: at + i / 2,
    length: 0.45,
    midi: degreeToMidi(base, theme.mode, chord + shape[i % shape.length]!),
    volume: i % 2 ? 0.3 : 0.42,
  }));
}

/** Batterie : [temps, instrument, volume]. */
const DRUMS: Record<Exclude<MusicTheme['drums'], 'none'>, ReadonlyArray<readonly [number, Drum, number]>> = {
  soft: [[0, 'kick', 0.5], [1, 'hat', 0.25], [2, 'kick', 0.35], [2.5, 'hat', 0.2], [3, 'hat', 0.25]],
  march: [[0, 'kick', 0.7], [1, 'snare', 0.4], [2, 'kick', 0.6], [2.5, 'snare', 0.25], [3, 'snare', 0.45], [3.5, 'snare', 0.25]],
  rock: [[0, 'kick', 0.9], [0.5, 'hat', 0.3], [1, 'snare', 0.7], [1.5, 'hat', 0.3], [2, 'kick', 0.8], [2.5, 'kick', 0.6], [3, 'snare', 0.7], [3.5, 'hat', 0.35]],
  desert: [[0, 'kick', 0.7], [0.75, 'hat', 0.35], [1.5, 'kick', 0.5], [2, 'snare', 0.3], [2.75, 'hat', 0.35], [3, 'kick', 0.5], [3.5, 'hat', 0.3]],
  drip: [[1.5, 'drip', 0.4], [3.25, 'drip', 0.25]],
  bells: [[0, 'bell', 0.35], [2, 'bell', 0.22]],
  tick: [[0, 'hat', 0.35], [1, 'hat', 0.2], [2, 'hat', 0.35], [2.5, 'hat', 0.15], [3, 'hat', 0.2]],
};

function drumBar(theme: MusicTheme, at: number): NoteEvent[] {
  if (theme.drums === 'none') return [];
  return DRUMS[theme.drums]
    .filter(([beat]) => beat < theme.beatsPerBar)
    .map(([beat, drum, volume]) => ({ channel: 'drum' as const, at: at + beat, length: 0.25, midi: 0, volume, drum }));
}

/** Toutes les notes de la boucle, dans l'ordre du temps. */
export function arrange(theme: MusicTheme): Arrangement {
  const root = noteToMidi(theme.root);
  const pass = theme.lead.length * theme.beatsPerBar;
  const notes: NoteEvent[] = [];
  for (const second of [false, true]) {
    const offset = second ? pass : 0;
    notes.push(...melody(theme, root, offset, second ? 0.75 : 0.9, second));
    theme.chords.forEach((chord, i) => {
      const at = offset + i * theme.beatsPerBar;
      notes.push(...bassBar(theme, root, chord, at), ...arpBar(theme, root, chord, at), ...drumBar(theme, at));
    });
  }
  notes.sort((a, b) => a.at - b.at);
  return { notes, beats: pass * 2 };
}
