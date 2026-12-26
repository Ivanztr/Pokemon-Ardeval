/**
 * Lecteur audio : musiques en boucle et effets sonores, synthétisés avec l'API Web Audio.
 *
 * Le navigateur n'autorise le son qu'après une première touche ou un premier clic : la musique
 * demandée avant est retenue et démarre à ce moment-là. Le son s'arrête quand l'onglet est caché.
 * Hors du navigateur (tests), toutes les fonctions sont sans effet.
 */
import { MUSIC, getCreature } from '../../data';
import type { GameOptions } from '../../state/game-state';
import { arrange, midiToFrequency, type Arrangement, type NoteEvent } from './arrange';
import { SOUNDS, cryTones, type SoundId, type Tone } from './sounds';

const VOLUME_STEPS = 10;
const MUSIC_LEVEL = 0.34;
const SFX_LEVEL = 0.8;
/** Notes programmées à l'avance (s) et fréquence du programmateur (ms). */
const LOOKAHEAD = 0.5;
const TICK_MS = 120;
const FADE = 0.25;

interface Track {
  id: string;
  gain: GainNode;
  arrangement: Arrangement;
  secondsPerBeat: number;
  /** Début de la boucle en cours. */
  loopStart: number;
  index: number;
}

let ctx: AudioContext | null = null;
let musicBus: GainNode | null = null;
let sfxBus: GainNode | null = null;
let noise: AudioBuffer | null = null;
let pulse: PeriodicWave | null = null;
let track: Track | null = null;
/** Musique voulue, jouée ou en attente du premier geste. */
let wanted: string | null = null;
let volumes = { music: 6, sfx: 8 };
const arrangements = new Map<string, Arrangement>();

/** Courbe douce : 5/10 semble deux fois moins fort que 10/10. */
const level = (value: number) => (Math.max(0, Math.min(VOLUME_STEPS, value)) / VOLUME_STEPS) ** 1.6;

function start(): void {
  if (ctx || typeof AudioContext === 'undefined') return;
  ctx = new AudioContext();
  const limiter = ctx.createDynamicsCompressor();
  limiter.connect(ctx.destination);
  musicBus = ctx.createGain();
  sfxBus = ctx.createGain();
  musicBus.connect(limiter);
  sfxBus.connect(limiter);
  noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
  const data = noise.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  // Onde « pulse » à 25 % : le timbre des vieilles consoles portables.
  const n = 24;
  const real = new Float32Array(n);
  const imag = new Float32Array(n);
  for (let k = 1; k < n; k++) imag[k] = (2 / (k * Math.PI)) * Math.sin(k * Math.PI * 0.25);
  pulse = ctx.createPeriodicWave(real, imag);
  applyVolumes();
  setInterval(schedule, TICK_MS);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) void ctx?.suspend();
    else void ctx?.resume();
  });
}

/** Premier geste du joueur : le son peut démarrer. */
function unlock(): void {
  start();
  if (ctx?.state === 'suspended' && !document.hidden) void ctx.resume();
  if (wanted && !track) begin(wanted);
}

/** À appeler une fois au démarrage du jeu. */
export function initAudio(): void {
  for (const type of ['keydown', 'pointerdown']) window.addEventListener(type, unlock);
  window.addEventListener('gamepadconnected', unlock);
}

function applyVolumes(): void {
  if (!ctx || !musicBus || !sfxBus) return;
  musicBus.gain.setTargetAtTime(level(volumes.music) * MUSIC_LEVEL, ctx.currentTime, 0.02);
  sfxBus.gain.setTargetAtTime(level(volumes.sfx) * SFX_LEVEL, ctx.currentTime, 0.02);
}

export function setVolumes(options: Pick<GameOptions, 'music' | 'sfx'>): void {
  volumes = { music: options.music, sfx: options.sfx };
  applyVolumes();
}

// --- Effets sonores ----------------------------------------------------------------------------------

function voice(tone: Tone, when: number, output: AudioNode): void {
  if (!ctx) return;
  const gain = ctx.createGain();
  const end = when + tone.dur;
  gain.gain.setValueAtTime(0, when);
  gain.gain.linearRampToValueAtTime(tone.vol, when + Math.min(0.006, tone.dur / 4));
  gain.gain.setValueAtTime(tone.vol, when + tone.dur * 0.55);
  gain.gain.linearRampToValueAtTime(0, end);
  gain.connect(output);
  if (tone.wave === 'noise') {
    const src = ctx.createBufferSource();
    src.buffer = noise;
    src.loop = true;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.Q.value = 0.8;
    filter.frequency.setValueAtTime(tone.from, when);
    if (tone.to) filter.frequency.exponentialRampToValueAtTime(tone.to, end);
    src.connect(filter).connect(gain);
    src.start(when, Math.random() * 0.5);
    src.stop(end + 0.02);
    return;
  }
  const osc = ctx.createOscillator();
  if (tone.wave === 'pulse') osc.setPeriodicWave(pulse!);
  else osc.type = tone.wave;
  osc.frequency.setValueAtTime(tone.from, when);
  if (tone.to) osc.frequency.exponentialRampToValueAtTime(tone.to, end);
  osc.connect(gain);
  osc.start(when);
  osc.stop(end + 0.02);
}

function playTones(tones: readonly Tone[]): void {
  if (!ctx || !sfxBus || ctx.state !== 'running' || volumes.sfx === 0) return;
  const now = ctx.currentTime + 0.005;
  for (const tone of tones) voice(tone, now + tone.at, sfxBus);
}

export function sfx(id: SoundId): void {
  playTones(SOUNDS[id]);
}

/** Cri d'un Pokémon. */
export function cryOf(species: number): void {
  playTones(cryTones(species, getCreature(species).dex.weightKg));
}

// --- Musique -------------------------------------------------------------------------------------------

/** Lance un thème en boucle ; sans effet s'il joue déjà. */
export function playMusic(id: string): void {
  if (wanted === id) return;
  wanted = id;
  begin(id);
}

export function stopMusic(): void {
  wanted = null;
  fadeOut();
}

/** Thème demandé en ce moment (pour le reprendre plus tard). */
export function currentMusic(): string | null {
  return wanted;
}

function fadeOut(): void {
  if (!ctx || !track) return;
  const { gain } = track;
  gain.gain.cancelScheduledValues(ctx.currentTime);
  gain.gain.setTargetAtTime(0, ctx.currentTime, FADE / 3);
  setTimeout(() => gain.disconnect(), (FADE + LOOKAHEAD) * 1000 + 200);
  track = null;
}

function begin(id: string): void {
  if (!ctx || !musicBus) return;
  fadeOut();
  const theme = MUSIC.find((m) => m.id === id);
  if (!theme) return;
  let arrangement = arrangements.get(id);
  if (!arrangement) {
    arrangement = arrange(theme);
    arrangements.set(id, arrangement);
  }
  const gain = ctx.createGain();
  gain.connect(musicBus);
  track = { id, gain, arrangement, secondsPerBeat: 60 / theme.bpm, loopStart: ctx.currentTime + FADE, index: 0 };
  schedule();
}

const CHANNEL_VOLUME = { lead: 0.34, bass: 0.42, arp: 0.2, drum: 0.5 } as const;

function playNote(t: Track, n: NoteEvent, when: number): void {
  const dur = Math.max(0.05, n.length * t.secondsPerBeat * 0.95);
  const vol = n.volume * CHANNEL_VOLUME[n.channel];
  if (n.channel === 'drum') {
    const tones: Record<NonNullable<NoteEvent['drum']>, Tone> = {
      kick: { wave: 'sine', from: 150, to: 45, at: 0, dur: 0.14, vol: vol * 1.6 },
      snare: { wave: 'noise', from: 1800, at: 0, dur: 0.11, vol },
      hat: { wave: 'noise', from: 7000, at: 0, dur: 0.04, vol: vol * 0.8 },
      bell: { wave: 'sine', from: 2093, at: 0, dur: 0.7, vol: vol * 0.6 },
      drip: { wave: 'sine', from: 1500, to: 700, at: 0, dur: 0.12, vol },
    };
    voice(tones[n.drum ?? 'hat'], when, t.gain);
    return;
  }
  const theme = MUSIC.find((m) => m.id === t.id);
  const wave = n.channel === 'bass' ? 'triangle' : n.channel === 'arp' ? 'pulse' : (theme?.wave ?? 'square');
  voice({ wave, from: midiToFrequency(n.midi), at: 0, dur, vol: wave === 'triangle' ? vol * 1.5 : vol }, when, t.gain);
}

/** Programme les notes des prochaines fractions de seconde. */
function schedule(): void {
  if (!ctx || !track || ctx.state !== 'running') return;
  const t = track;
  const { notes, beats } = t.arrangement;
  const horizon = ctx.currentTime + LOOKAHEAD;
  // Après une longue pause (onglet endormi), on repart du début de la boucle.
  if (ctx.currentTime - t.loopStart > beats * t.secondsPerBeat + 1) {
    t.loopStart = ctx.currentTime + 0.05;
    t.index = 0;
  }
  for (;;) {
    const note = notes[t.index];
    if (!note) {
      t.loopStart += beats * t.secondsPerBeat;
      t.index = 0;
      if (t.loopStart > horizon) return;
      continue;
    }
    const when = t.loopStart + note.at * t.secondsPerBeat;
    if (when > horizon) return;
    if (when >= ctx.currentTime - 0.02) playNote(t, note, Math.max(when, ctx.currentTime));
    t.index += 1;
  }
}
