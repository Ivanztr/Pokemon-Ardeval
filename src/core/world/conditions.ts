/**
 * Conditions des cartes : un PNJ qui ne donne son objet qu'après un badge, une grille fermée
 * jusqu'à l'Acte 3, une Sphère posée qui disparaît une fois ramassée…
 *
 * Écriture (lisible dans Tiled) : des termes reliés par « & », chacun éventuellement nié par « ! ».
 *   badge:3          le Badge Marée est obtenu
 *   badges:8         au moins 8 badges
 *   item:sand_goggles l'objet est dans le sac
 *   flag:act3        le drapeau d'histoire est posé (phase 7 pour la plupart)
 *   caught:150       au moins 150 espèces capturées (Codex)
 *   party:142        une créature de cette espèce est dans l'équipe
 *   starter:1        le starter du joueur est l'espèce n° 1
 * Exemple : « badge:5 & !flag:boots_given ».
 */
export interface ConditionState {
  badges: readonly number[];
  bag: Readonly<Record<string, number>>;
  flags: Readonly<Record<string, boolean | number | string>>;
  caught: number;
  partySpecies: readonly number[];
}

export type ConditionKey = 'badge' | 'badges' | 'item' | 'flag' | 'caught' | 'party' | 'starter';

export interface ConditionTerm {
  key: ConditionKey;
  value: string;
  negate: boolean;
}

const KEYS = new Set<ConditionKey>(['badge', 'badges', 'item', 'flag', 'caught', 'party', 'starter']);

/** Analyse une condition. Lève une erreur si elle est mal écrite (vérifié à la génération). */
export function parseCondition(text: string): ConditionTerm[] {
  const trimmed = text.trim();
  if (trimmed === '') return [];
  return trimmed.split('&').map((raw) => {
    let part = raw.trim();
    const negate = part.startsWith('!');
    if (negate) part = part.slice(1).trim();
    // Seul le premier « : » sépare la clé : « flag:beat:valerian » vise le drapeau « beat:valerian ».
    const colon = part.indexOf(':');
    const key = colon < 0 ? part : part.slice(0, colon).trim();
    const value = colon < 0 ? '' : part.slice(colon + 1).trim();
    if (!key || !value || !KEYS.has(key as ConditionKey)) throw new Error(`Condition invalide : « ${raw.trim()} »`);
    const numeric = key === 'badge' || key === 'badges' || key === 'caught' || key === 'party' || key === 'starter';
    if (numeric && !/^\d+$/.test(value)) throw new Error(`Condition invalide (nombre attendu) : « ${raw.trim()} »`);
    return { key: key as ConditionKey, value, negate };
  });
}

function termHolds(state: ConditionState, term: ConditionTerm): boolean {
  const n = Number(term.value);
  switch (term.key) {
    case 'badge':
      return state.badges.includes(n);
    case 'badges':
      return state.badges.filter((b) => b >= 1 && b <= 8).length >= n;
    case 'item':
      return (state.bag[term.value] ?? 0) > 0;
    case 'flag': {
      const flag = state.flags[term.value];
      return flag !== undefined && flag !== false && flag !== 0 && flag !== '';
    }
    case 'caught':
      return state.caught >= n;
    case 'party':
      return state.partySpecies.includes(n);
    case 'starter':
      return state.flags.starter === n;
  }
}

/** Vrai si tous les termes sont vrais (une condition vide est toujours vraie). */
export function checkCondition(state: ConditionState, condition: string | ConditionTerm[] | null | undefined): boolean {
  if (!condition) return true;
  const terms = typeof condition === 'string' ? parseCondition(condition) : condition;
  return terms.every((t) => termHolds(state, t) !== t.negate);
}

/** Les éléments d'état utiles aux conditions, extraits d'une partie. */
export function conditionStateOf(state: {
  player: { badges: number[] };
  bag: Record<string, number>;
  flags: Record<string, boolean | number | string>;
  codex: { caught: number[] };
  party: ReadonlyArray<{ species: number }>;
}): ConditionState {
  return {
    badges: state.player.badges,
    bag: state.bag,
    flags: state.flags,
    caught: state.codex.caught.length,
    partySpecies: state.party.map((c) => c.species),
  };
}
