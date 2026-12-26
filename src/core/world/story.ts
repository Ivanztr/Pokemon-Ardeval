/**
 * Histoire (phase 7) : format des scènes écrites dans data-src/dialogues/*.json, et la logique pure
 * qui les sert (choix de la scène à jouer, textes à trous, chemins de marche, équipe de Léo).
 * Le moteur qui joue les scènes sur la carte est dans scenes/overworld/story-runner.ts.
 *
 * Une scène :
 *   { "id": "a1-rival", "on": "auto", "map": "labo-aubepine", "if": "flag:starter", "steps": [ … ] }
 * - `on` : quand elle se déclenche.
 *     enter : à l'arrivée sur la carte `map` ;
 *     auto  : dès que sa condition est vraie sur la carte `map` (après un combat, un dialogue…) ;
 *     zone  : quand le joueur marche sur un déclencheur (objet « trigger » d'une carte) ;
 *     talk  : quand on parle à un PNJ dont le script est { kind: 'event' } ;
 *     call  : seulement appelée par une autre scène (étape « run »).
 * - `if` : condition (core/world/conditions.ts) ; une scène non répétable ajoute « !flag:ev:<id> ».
 * - `repeat` : rejouable (dialogue d'un PNJ). Sinon le drapeau « ev:<id> » est posé à la fin.
 * Une scène interrompue (combat perdu) n'est pas marquée : elle se rejouera, en sautant les
 * combats déjà gagnés.
 */
import type { Dir } from './geometry';

export type StoryTriggerKind = 'enter' | 'auto' | 'zone' | 'talk' | 'call';

/** Couleurs des éclairs d'écran. */
export type FlashColor = 'white' | 'red' | 'prism';

/** Effets mis en scène (scenes/overworld/cinematics.ts). */
export type CinematicId =
  /** Choix du nom du joueur. */
  | 'nameEntry'
  /** Les huit badges s'élèvent et forment une clé de lumière (Panthéon). */
  | 'badgesRise'
  /** L'Onde Prisme : pulsations rouges sur tout l'écran. */
  | 'prismWave'
  /** Le starter s'éveille de lui-même (Sanctuaire). */
  | 'starterAwaken'
  /** Mew se réveille : grande lumière douce. */
  | 'dawn'
  /** Générique de fin. */
  | 'credits'
  /** Post-game : la grêle cesse et le soleil se lève sur le Mont Zénith. */
  | 'sunrise'
  /** Post-game : le voile tombe du portrait d'Orion, au Panthéon. */
  | 'portraitUnveiled';

/** Drapeau posé par la cinématique « sunrise » : la météo du sommet se calme pour de bon. */
export const CALM_FLAG = 'pg:calm';

export type StoryStep =
  /** Réplique : `say` est l'identifiant d'un personnage (characters.json), "" pour la narration. */
  | { say: string; text: string | string[] }
  /** Fait apparaître un acteur de scène. */
  | { spawn: string; look: string; at: [number, number]; facing?: Dir }
  /**
   * Fait marcher un acteur (« player », acteur de scène ou objet de la carte) :
   * lettres u/d/l/r, éventuellement suivies d'un nombre (« u3 l2 »).
   */
  | { walk: string; path: string; speed?: 'slow' | 'normal' | 'fast' }
  | { face: string; dir: Dir }
  | { face: string; toward: string }
  | { despawn: string }
  /** Change l'apparence d'un acteur (Kaël retire son masque). */
  | { setLook: string; look: string }
  | { emote: string; kind?: '!' | '?' | '…' }
  | { wait: number }
  /** Écran noir, le texte reste lisible (introduction, épilogue). */
  | { curtain: 'on' | 'off' }
  | { flash: FlashColor; times?: number }
  | { shake: number }
  /** Caméra : sur une case, puis "player" pour revenir au joueur. */
  | { camera: [number, number] | 'player' }
  /**
   * Combat contre un dresseur (trainers.json). `rival` : variante de Léo selon le starter.
   * `lines` : dire l'intro et la défaite du dresseur. Un combat déjà gagné est sauté ;
   * un combat perdu interrompt la scène. `friendly` : duel amical, la scène continue même perdue
   * (étapes `lost` jouées dans ce cas).
   */
  | { battle: string; rival?: boolean; lines?: boolean; friendly?: boolean; lost?: StoryStep[] }
  | { flag: string; value?: boolean | number | string }
  | { unflag: string }
  | { give: string; count?: number }
  /** Remet un badge hors combat (Badge Zénith). */
  | { badge: number }
  /** Gemmes d'Éveil des starters : celle du starter choisi, ou celles des deux autres. */
  | { starterGems: 'own' | 'others' }
  | { heal: true }
  | { teleport: string; at: [number, number]; facing?: Dir }
  | { if: string; then: StoryStep[]; else?: StoryStep[] }
  | { choose: string; yes: StoryStep[]; no?: StoryStep[] }
  /** Carton de titre d'acte. */
  | { act: string; title: string }
  | { cinematic: CinematicId }
  /** Joue les étapes d'une autre scène (`on: "call"`). */
  | { run: string };

export interface StoryEvent {
  id: string;
  on: StoryTriggerKind;
  /** Carte (enter, auto). */
  map?: string;
  if?: string;
  repeat?: boolean;
  steps: StoryStep[];
  /** Fichier source (dialogues/act1.json…), pour les messages d'erreur. */
  file?: string;
}

/** Données d'histoire compilées (src/data/story.json). */
export interface StoryData {
  /** Personnage → nom affiché (« aubepine » → « Pr. Aubépine »). */
  characters: Record<string, string>;
  events: StoryEvent[];
}

/** Drapeau posé à la fin d'une scène non répétable. */
export const eventFlag = (id: string): string => `ev:${id}`;

/** Condition complète d'une scène : la sienne, plus « pas encore jouée ». */
export function eventCondition(event: StoryEvent): string {
  const parts: string[] = [];
  if (event.if?.trim()) parts.push(event.if.trim());
  if (!event.repeat) parts.push(`!flag:${eventFlag(event.id)}`);
  return parts.join(' & ');
}

// --- Chemins de marche --------------------------------------------------------------------

const LETTER_DIR: Record<string, Dir> = { u: 'up', d: 'down', l: 'left', r: 'right' };

/** « u3 l2 » → [up, up, up, left, left]. Lève une erreur si le chemin est mal écrit. */
export function parsePath(path: string): Dir[] {
  const out: Dir[] = [];
  const compact = path.replace(/\s+/g, '');
  const re = /([udlr])(\d*)/gy;
  let consumed = 0;
  for (let m = re.exec(compact); m; m = re.exec(compact)) {
    const dir = LETTER_DIR[m[1]!]!;
    const count = m[2] ? Number(m[2]) : 1;
    if (count < 1 || count > 40) throw new Error(`Chemin « ${path} » : répétition ${count} invalide`);
    for (let i = 0; i < count; i++) out.push(dir);
    consumed = re.lastIndex;
  }
  if (consumed !== compact.length || out.length === 0) throw new Error(`Chemin invalide : « ${path} »`);
  return out;
}

// --- Starters et Léo ------------------------------------------------------------------------

/** Starters proposés par Aubépine (n° des Pokémon). */
export const STARTERS = [1, 4, 7] as const;
export type StarterId = (typeof STARTERS)[number];

/** Léo prend le starter qui a l'avantage de type sur celui du joueur (bible). */
export function rivalStarter(playerStarter: number): StarterId {
  if (playerStarter === 1) return 4;
  if (playerStarter === 4) return 7;
  return 1;
}

/** Identifiant de la variante d'un combat contre Léo : « leo-3 » → « leo-3-s4 ». */
export function rivalTrainerId(base: string, playerStarter: number): string {
  return `${base}-s${rivalStarter(playerStarter)}`;
}

export function isStarter(n: number): n is StarterId {
  return (STARTERS as readonly number[]).includes(n);
}

// --- Textes à trous ------------------------------------------------------------------------

export interface TextContext {
  player: string;
  /** Nom de l'espèce du starter choisi (« Bulbizarre »). */
  starter: string;
  /** Nom actuel du starter dans l'équipe (surnom ou espèce, forme évoluée comprise). */
  partner: string;
  rivalStarter: string;
  badges: number;
}

/** Remplace {player}, {starter}, {partner}, {rivalStarter} et {badges}. */
export function fillText(text: string, ctx: TextContext): string {
  return text.replace(/\{(player|starter|partner|rivalStarter|badges)\}/g, (_, key: keyof TextContext) => String(ctx[key]));
}

/** Les trous autorisés (vérifiés à la génération). */
export const TEXT_SLOTS = ['player', 'starter', 'partner', 'rivalStarter', 'badges'] as const;

// --- Choix des scènes ------------------------------------------------------------------------

/** Les scènes d'un type pour une carte, dans l'ordre des fichiers. */
export function eventsFor(data: StoryData, on: StoryTriggerKind, map: string): StoryEvent[] {
  return data.events.filter((e) => e.on === on && e.map === map);
}

export function eventById(data: StoryData, id: string): StoryEvent | undefined {
  return data.events.find((e) => e.id === id);
}

/** Parcourt toutes les étapes, sous-blocs compris. */
export function walkSteps(steps: readonly StoryStep[], visit: (step: StoryStep) => void): void {
  for (const step of steps) {
    visit(step);
    if ('if' in step) {
      walkSteps(step.then, visit);
      if (step.else) walkSteps(step.else, visit);
    } else if ('choose' in step) {
      walkSteps(step.yes, visit);
      if (step.no) walkSteps(step.no, visit);
    } else if ('battle' in step && step.lost) {
      walkSteps(step.lost, visit);
    }
  }
}
