/**
 * Musiques provisoires (phase 8) : des mélodies originales, jouées par un petit synthétiseur
 * (src/systems/audio) — aucun fichier audio. Un thème par biome, plus le titre et les combats.
 *
 * Notation de `lead` : des mesures séparées par « | », et dans chaque mesure un signe par croche.
 *   1 à 7 : degré de la gamme ; ' : octave au-dessus ; , : octave au-dessous ;
 *   # : demi-ton au-dessus ; - : prolonge la note ; . : silence.
 * `chords` : le degré de l'accord de chaque mesure. 8 croches par mesure (6 en 3/4).
 */
import type { MusicTheme } from '../../src/data/schema';

type Src = Omit<MusicTheme, 'beatsPerBar' | 'lead' | 'chords'> & { beatsPerBar?: number; lead: string; chords: string };

const t = (src: Src): MusicTheme => ({
  beatsPerBar: 4,
  ...src,
  chords: src.chords.trim().split(/\s+/).map(Number),
  lead: src.lead.split('|').map((bar) => bar.trim()),
});

export const THEMES: readonly MusicTheme[] = [
  // --- Écrans et combats --------------------------------------------------------------------------
  t({
    id: 'title', name: 'Le lien', bpm: 96, root: 'D4', mode: 'major', wave: 'pulse', bass: 'walk', arp: 'up', drums: 'march',
    chords: '1 5 6 3 4 1 4 5',
    lead: "1 - 3 - 5 - 1' - | 7 - 5 - 2' - - - | 1' - 6 - 3' - 1' - | 7 - - - 5 - 3 - | 4 - 6 - 1' - 6 - | 5 - 3 - 1 - 3 - | 4 - 5 - 6 - 1' - | 2' - - - 7 - 5 -",
  }),
  t({
    id: 'battle-wild', name: 'Rencontre sauvage', bpm: 164, root: 'A3', mode: 'minor', wave: 'pulse', bass: 'pump', arp: 'broken', drums: 'rock',
    chords: '1 1 6 7 1 4 5 5',
    lead: "1' . 1' 7 1' - 3' - | 2' . 1' 7 5 - - - | 6 . 6 5 6 - 1' - | 7 . 6 5 7 - - - | 1' . 1' 7 1' - 3' - | 4' - 3' 2' 1' - 6 - | 5 - 7 - 2' - 7 - | 5 #5 6 #6 7 - 2' -",
  }),
  t({
    id: 'battle-trainer', name: 'Duel de dresseurs', bpm: 158, root: 'E3', mode: 'minor', wave: 'square', bass: 'pump', arp: 'broken', drums: 'rock',
    chords: '1 7 6 7 1 7 4 5',
    lead: "5 - 5 1' - 7 1' - | 2' - 7 5 - 7 2' - | 3' - 2' 1' - 6 1' - | 2' - - - 7 - 5 - | 5' - 4' 3' - 1' 3' - | 4' - 3' 2' - 7 2' - | 1' - 6 4 6 - 1' - | 7 - 5 - 7 - 2' -",
  }),
  t({
    id: 'battle-champion', name: 'Le Champion', bpm: 172, root: 'D3', mode: 'harmonic', wave: 'square', bass: 'pump', arp: 'up', drums: 'rock',
    chords: '1 4 5 1 6 4 5 5',
    lead: "1' - 1' - 5 - 1' 2' | 3' - 2' 1' 4' - - - | 5' - 4' 3' 2' - 7 - | 1' - - - 5 - 3 - | 6 - 1' - 3' - 1' 6 | 4' - 3' 2' 1' - 6 - | 5 - 7 - 2' - 4' - | 3' 2' 7 5 7 - 2' -",
  }),
  t({
    id: 'battle-eclipse', name: 'L’ombre de l’Éclipse', bpm: 150, root: 'C3', mode: 'phrygian', wave: 'sawtooth', bass: 'pump', arp: 'broken', drums: 'rock',
    chords: '1 2 1 7 1 2 6 7',
    lead: "1' - - 5 - - 1' - | 2' - - 6 - - 2' - | 1' - 7 - 5 - 3 - | 7 - - - . . 5 6 | 1' - - 5 - - 3' - | 4' - 3' 2' - - 6 - | 6 - 1' - 3' - 2' - | 7 - - - 2' - 7 -",
  }),
  t({
    id: 'battle-legend', name: 'Le prisme éveillé', bpm: 140, root: 'F#3', mode: 'harmonic', wave: 'sawtooth', bass: 'pump', arp: 'up', drums: 'rock',
    chords: '1 1 6 5 1 4 6 5',
    lead: "1' - - - 7 - 1' - | 3' - - - 2' - 1' - | 6 - - - 1' - 6 - | 5 - - - 7 - - - | 1' - 3' - 5' - 3' - | 4' - - - 3' - 1' - | 6' - 5' - 3' - 1' - | 2' - - - 7 - 5 -",
  }),
  // Combat du sommet du Mont Zénith, et lui seul (cahier des charges : « musique unique »). Une ligne qui monte,
  // retombe, et remonte un peu plus haut à chaque fois.
  t({
    id: 'battle-orion', name: 'La légende silencieuse', bpm: 148, root: 'B2', mode: 'harmonic', wave: 'triangle', bass: 'pump', arp: 'broken', drums: 'rock',
    chords: '1 6 4 5 1 3 6 5 4 1 6 7 1 4 5 1',
    lead: "1' - - - . . 5 - | 1' - 2' - 3' - - - | 4' - - 3' 1' - 6 - | 7 - - - . . 5 - | 1' - 2' - 3' - 5' - | 5' - - 4' 3' - 2' - | 1' - 3' - 6' - 5' - | 5' - - - 4' - 2' - | 6' - - 5' 4' - 1' - | 3' - 5' - 1' - - - | 6 - 1' - 3' - 6' - | 7' - - - 5' - 2' - | 3' - 2' 1' 5 - 1' - | 4' - 6' - 5' 4' 3' - | 2' - 7 - 5 - 7 - | 1' - - - - - - .",
  }),
  t({
    id: 'victory', name: 'Victoire', bpm: 132, root: 'G4', mode: 'major', wave: 'pulse', bass: 'walk', arp: 'up', drums: 'march',
    chords: '1 4 5 1',
    lead: "5 5 5 - 1' - 3' - | 4' - 3' 2' 1' - 6 - | 7 - 5 7 2' - 7 - | 1' - - - 5 - - -",
  }),
  t({
    id: 'evolution', name: 'Métamorphose', bpm: 120, root: 'E4', mode: 'lydian', wave: 'triangle', bass: 'root', arp: 'up', drums: 'none',
    chords: '1 2 1 2',
    lead: "1 - 3 - 5 - 7 - | 2 - #4 - 6 - 1' - | 3 - 5 - 7 - 2' - | 4 - 6 - 1' - 2' -",
  }),
  // --- Biomes ---------------------------------------------------------------------------------------
  t({
    id: 'prairie', name: 'Les prés de Clairpré', bpm: 108, root: 'C4', mode: 'major', wave: 'pulse', bass: 'walk', arp: 'alt', drums: 'soft',
    chords: '1 4 5 1 6 4 5 1',
    lead: "5 - 3 4 5 - 1' - | 6 - 4 5 6 - - - | 7 - 5 6 7 - 2' - | 1' - - - . . 5 - | 3' - 2' 1' 6 - - - | 4 - 5 6 1' - 6 - | 5 - 6 5 4 3 2 - | 1 - - - . . . .",
  }),
  t({
    id: 'hills', name: 'Falaises de Roccabrune', bpm: 100, root: 'G3', mode: 'mixolydian', wave: 'square', bass: 'walk', arp: 'none', drums: 'march',
    chords: '1 7 4 1 1 7 4 5',
    lead: "1 - 5 - 5 6 5 - | 4 - 2 - 7, - - - | 4 - 6 - 6 1' 6 - | 5 - 3 - 1 - - - | 1' - 7 6 5 - 3 - | 4 - 5 4 2 - - - | 6 - 5 4 6 - 1' - | 5 - - - 2 - - -",
  }),
  t({
    id: 'cave', name: 'Galeries', bpm: 76, root: 'E3', mode: 'phrygian', wave: 'triangle', bass: 'slow', arp: 'broken', drums: 'drip',
    chords: '1 2 1 7',
    lead: "5 - - - . . 3 - | 4 - 6 - - - . . | 5 - - - 1 - - - | 7, - 2 - - - . .",
  }),
  t({
    id: 'forest', name: 'Sous les arbres anciens', bpm: 92, root: 'F3', mode: 'dorian', wave: 'triangle', bass: 'root', arp: 'up', drums: 'soft',
    chords: '1 4 1 7 1 4 6 5',
    lead: "5 - 1' - 7 - 5 - | 6 - - - 4 - 6 - | 5 - 3 - 1 - 3 - | 2 - - - . . . . | 1' - 3' - 2' - 1' - | 6 - 1' - 6 - 4 - | 3 - 6 - 5 - 3 - | 5 - - - 2 - - -",
  }),
  t({
    id: 'beach', name: 'Port-Azur', bpm: 116, root: 'A3', mode: 'major', wave: 'pulse', bass: 'walk', arp: 'alt', drums: 'soft',
    chords: '1 5 4 5 1 3 4 5',
    lead: "3 . 5 6 - 5 3 - | 2 . 5 7 - 5 2 - | 4 . 6 1' - 6 4 - | 5 - - - . . 5 - | 3' . 2' 1' - 5 3 - | 7 . 1' 7 - 5 3 - | 6 . 5 4 - 6 1' - | 7 - 5 - 2 - - -",
  }),
  t({
    id: 'sea', name: 'Le large', bpm: 88, beatsPerBar: 3, root: 'D4', mode: 'major', wave: 'pulse', bass: 'waltz', arp: 'none', drums: 'none',
    chords: '1 4 1 5 6 4 5 1',
    lead: "5 - 3 - 1 - | 6 - - - 4 - | 5 - 3 - 5 - | 2 - - - - - | 1' - 6 - 3 - | 4 - 6 - 1' - | 7 - 5 - 2 - | 1 - - - - -",
  }),
  t({
    id: 'city', name: 'Voltaria la nuit', bpm: 128, root: 'B3', mode: 'minor', wave: 'square', bass: 'pump', arp: 'broken', drums: 'rock',
    chords: '1 6 3 7 1 6 4 5',
    lead: "1' . 5 . 1' - 2' - | 3' - 1' - 6 - - - | 5 . 3 . 5 - 7 - | 2' - - - 7 - - - | 1' . 5 . 3' - 2' - | 1' - 6 - 3 - 6 - | 4 . 6 . 1' - 6 - | 5 - - - 7 - 2' -",
  }),
  t({
    id: 'marsh', name: 'Brumes', bpm: 72, root: 'C#3', mode: 'minor', wave: 'triangle', bass: 'slow', arp: 'broken', drums: 'drip',
    chords: '1 6 4 5',
    lead: "3 - - 2 1 - - - | 6 - - 5 3 - - - | 4 - - 6 5 4 - - | 5 - - - 2 - - -",
  }),
  t({
    id: 'desert', name: 'Dunes d’or', bpm: 96, root: 'D3', mode: 'phrygianDominant', wave: 'square', bass: 'root', arp: 'none', drums: 'desert',
    chords: '1 2 1 7 1 2 4 1',
    lead: "1 - 2 3 - 2 1 - | 2 - 4 3 2 - - - | 5 - 4 3 - 2 3 - | 2 - 1 7, 1 - - - | 1' - 7 6 5 - - - | 6 - 5 4 3 - 2 - | 4 - 3 2 3 - 2 - | 1 - - - . . . .",
  }),
  t({
    id: 'ruins', name: 'Les fresques', bpm: 80, root: 'D3', mode: 'phrygianDominant', wave: 'triangle', bass: 'slow', arp: 'broken', drums: 'drip',
    chords: '1 2 7 1',
    lead: "5 - - 4 3 - - - | 6 - - 5 4 - - - | 2 - 4 - 7 - - - | 5 - - - 1 - - -",
  }),
  t({
    id: 'canyon', name: 'Canyon Écarlate', bpm: 104, root: 'E3', mode: 'mixolydian', wave: 'sawtooth', bass: 'walk', arp: 'none', drums: 'desert',
    chords: '1 7 4 1',
    lead: "1' - 5 - 6 5 3 - | 4 - 2 - 7, - 2 - | 4 - 6 - 1' 6 4 - | 5 - - - 3 1 - -",
  }),
  t({
    id: 'volcano', name: 'La caldeira', bpm: 112, root: 'C3', mode: 'harmonic', wave: 'sawtooth', bass: 'pump', arp: 'none', drums: 'march',
    chords: '1 6 4 5 1 6 5 1',
    lead: "1 - 3 - 5 - 3 - | 6 - - 5 3 - - - | 4 - 6 - 1' - 6 - | 5 - - - 7 - - - | 1' - 7 1' 3' - 1' - | 6 - 1' 6 3 - - - | 5 - 4 3 2 - 7, - | 1 - - - . . . .",
  }),
  t({
    id: 'ashcoast', name: 'Cendres froides', bpm: 78, root: 'G3', mode: 'minor', wave: 'triangle', bass: 'root', arp: 'broken', drums: 'soft',
    chords: '1 4 6 5',
    lead: "5 - - - 3 - 1 - | 4 - - - 6 - - - | 3 - 5 - 6 - 3 - | 2 - - - 5 - - -",
  }),
  t({
    id: 'conifer', name: 'La sapinière', bpm: 98, root: 'A3', mode: 'dorian', wave: 'pulse', bass: 'walk', arp: 'alt', drums: 'soft',
    chords: '1 4 7 1',
    lead: "1 3 5 - 1' - 5 - | 6 - 4 - 6 - 1' - | 7 - 5 4 2 - - - | 3 - 2 - 1 - - -",
  }),
  t({
    id: 'snow', name: 'Neige sur Givrecime', bpm: 84, root: 'E4', mode: 'major', wave: 'triangle', bass: 'root', arp: 'up', drums: 'bells',
    chords: '1 6 4 5 3 6 4 5',
    lead: "5 - - 3 5 - 1' - | 6 - - - 3 - - - | 4 - - 6 1' - 6 - | 5 - - - 2 - - - | 7 - - 5 7 - 2' - | 1' - - 6 3 - - - | 4 - 3 - 4 - 6 - | 5 - - - - - . .",
  }),
  t({
    id: 'tundra', name: 'La lande gelée', bpm: 80, root: 'B3', mode: 'dorian', wave: 'triangle', bass: 'slow', arp: 'up', drums: 'soft',
    chords: '1 7 4 1',
    lead: "1 - 2 - 5 - - - | 4 - - - 2 - 7, - | 4 - 6 - 5 - 4 - | 3 - - - 1 - - -",
  }),
  t({
    id: 'lake', name: 'Le Lac Miroir', bpm: 70, beatsPerBar: 3, root: 'F4', mode: 'lydian', wave: 'triangle', bass: 'waltz', arp: 'none', drums: 'none',
    chords: '1 2 1 5',
    lead: "5 - 7 - 3 - | #4 - - - 6 - | 5 - 3 - 7, - | 2 - - - - -",
  }),
  t({
    id: 'flowers', name: 'Fleurville', bpm: 112, beatsPerBar: 3, root: 'G4', mode: 'major', wave: 'pulse', bass: 'waltz', arp: 'none', drums: 'bells',
    chords: '1 4 5 1 6 2 5 1',
    lead: "3 - 5 - 3 - | 4 - 6 - 4 - | 5 - 7 - 2' - | 1' - - - 5 - | 6 - 1' - 6 - | 4 - 2 - 4 - | 7 - 5 - 2 - | 1 - - - . .",
  }),
  t({
    id: 'cliffs', name: 'Vents de Ventcourt', bpm: 124, root: 'D4', mode: 'mixolydian', wave: 'pulse', bass: 'walk', arp: 'up', drums: 'soft',
    chords: '1 7 4 5',
    lead: "1' - 5 6 1' - 2' - | 3' - 2' 1' 7 - - - | 6 - 4 6 1' - 6 - | 5 - - - 2' - - -",
  }),
  t({
    id: 'clouds', name: 'La mer de nuages', bpm: 86, root: 'A3', mode: 'lydian', wave: 'triangle', bass: 'root', arp: 'up', drums: 'bells',
    chords: '1 2 6 5 1 2 3 5',
    lead: "3 - 5 - 7 - - - | 6 - #4 - 2 - - - | 1' - 7 - 6 - 3 - | 5 - - - . . . . | 3' - 2' - 7 - 5 - | 6 - 1' - 2' - - - | 7 - 5 - 3 - 5 - | 2 - - - 5 - - -",
  }),
  t({
    id: 'plateau', name: 'Les hauteurs', bpm: 100, root: 'C4', mode: 'dorian', wave: 'square', bass: 'walk', arp: 'none', drums: 'march',
    chords: '1 4 7 1',
    lead: "1 - 5 - 4 3 2 - | 4 - 6 - 1' - - - | 7 - 6 5 4 - 2 - | 1 - 3 - 5 - - -",
  }),
  t({
    id: 'crystal', name: 'Route Victoire', bpm: 118, root: 'F#3', mode: 'minor', wave: 'pulse', bass: 'pump', arp: 'broken', drums: 'march',
    chords: '1 3 7 4 1 3 6 5',
    lead: "1 - 3 - 5 - 1' - | 7 - 5 - 3 - - - | 2 - 4 - 7 - 2' - | 1' - 6 - 4 - - - | 5 - 1' - 3' - 2' - | 1' - 7 - 5 - 3 - | 6 - 1' - 3' - 1' - | 2' - - - 5 - 7 -",
  }),
  t({
    id: 'aurora', name: 'Sous les aurores', bpm: 90, root: 'D4', mode: 'major', wave: 'pulse', bass: 'walk', arp: 'up', drums: 'march',
    chords: '1 3 4 1 6 3 4 5',
    lead: "1 - - 2 3 - 5 - | 7 - 5 - 3 - - - | 6 - - 5 4 - 6 - | 5 - - - 1 - - - | 1' - - 7 6 - 3 - | 7 - - 5 3 - 5 - | 4 - 5 - 6 - 1' - | 2' - - - 5 - - -",
  }),
  t({
    id: 'tower', name: 'Les âmes', bpm: 66, root: 'C3', mode: 'harmonic', wave: 'triangle', bass: 'slow', arp: 'broken', drums: 'drip',
    chords: '1 4 6 5',
    lead: "3 - - 2 1 - 7, - | 4 - - - 6 - - - | 1' - - 6 3 - - - | 7 - - - 5 - - -",
  }),
  t({
    id: 'jungle', name: 'Île Corallia', bpm: 122, root: 'E3', mode: 'mixolydian', wave: 'square', bass: 'walk', arp: 'alt', drums: 'desert',
    chords: '1 4 1 7 1 4 7 1',
    lead: "5 . 5 3 5 - 6 - | 6 . 4 6 1' - 6 - | 5 . 3 5 1' - - - | 7 - 4 - 2 - - - | 1' . 1' 5 6 - 5 - | 4 . 4 6 1' - 2' - | 7 - 6 5 4 - 2 - | 1 - - - . . . .",
  }),
  t({
    id: 'storm', name: 'Pics Orageux', bpm: 132, root: 'G3', mode: 'harmonic', wave: 'sawtooth', bass: 'pump', arp: 'none', drums: 'march',
    chords: '1 6 4 5',
    lead: "1' - - 5 3 - 5 - | 6 - - 3 1 - 3 - | 4 - - 6 1' - 6 - | 7 - 5 - 2 - 5 -",
  }),
  t({
    id: 'sanctuary', name: 'Le Sanctuaire', bpm: 64, root: 'D4', mode: 'lydian', wave: 'triangle', bass: 'slow', arp: 'up', drums: 'bells',
    chords: '1 2 6 3',
    lead: "5 - - - 7 - 3' - | 2' - - - #4 - 6 - | 1' - - - 7 - 6 - | 5 - - - - - - -",
  }),
  t({
    id: 'forbidden', name: 'La Caverne Interdite', bpm: 60, root: 'B2', mode: 'phrygian', wave: 'sawtooth', bass: 'slow', arp: 'broken', drums: 'drip',
    chords: '1 2 1 7',
    lead: "1' - - - - - 2' - | 1' - - - 6 - - - | 5 - - - - - 3 - | 2 - - - . . . .",
  }),
  t({
    id: 'interior', name: 'Chez soi', bpm: 100, root: 'F4', mode: 'major', wave: 'triangle', bass: 'walk', arp: 'alt', drums: 'none',
    chords: '1 6 4 5',
    lead: "3 - 5 - 1' - 5 - | 6 - 3 - 1 - 3 - | 4 - 6 - 5 - 4 - | 3 - 2 - 5 - - -",
  }),
  t({
    id: 'lab', name: 'Laboratoire', bpm: 114, root: 'C4', mode: 'lydian', wave: 'square', bass: 'root', arp: 'broken', drums: 'tick',
    chords: '1 2 1 5',
    lead: "1 . 5 . 3 . 5 . | 2 . 6 . #4 . 6 . | 3 . 7 . 5 . 7 . | 2 - 5 - 7 - - -",
  }),
];
