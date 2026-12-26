/** Mode debug, « Combat rapide » : créature sauvage, l'un des dresseurs du jeu, ou un adversaire d'essai. */
import { SCENES } from '../../config';
import { CREATURES, TRAINERS, getAwakening } from '../../data';
import type { TrainerData, Weather } from '../../data/schema';
import { memberSpecs, trainerBattle, trainerInfo, trainerRules, trainerTeam, wildBattle, wildCreature, type TrainerMemberSpec } from '../../core/battle/setup';
import type { BattleRequest, TrainerInfo } from '../../core/battle/types';
import { WEATHER_NAMES } from '../../core/battle/weather';
import { ofName } from '../../core/french';
import { LEVEL_MAX } from '../../core/stats/stats';
import { ableCreatures } from '../../state/party';
import { dexNumber } from '../../ui/labels';
import type { BattleSceneData } from '../BattleScene';
import type { DebugHost } from './host';

const WEATHERS: Array<Weather | null> = [null, 'sun', 'rain', 'sand', 'hail'];
const MENU = { x: 100, y: 14, width: 140 } as const;

const aceOf = (t: TrainerData): number => Math.max(...t.team.map((m) => m.level));

export async function quickBattle(host: DebugHost): Promise<void> {
  const { kit } = host;
  if (ableCreatures(host.state).length === 0) {
    await kit.say('Il faut au moins un Pokémon capable de se battre.');
    return;
  }
  for (;;) {
    const weather = host.weather ? WEATHER_NAMES[host.weather] : 'aucune';
    const choice = await kit.choose(['Pokémon sauvage…', 'Dresseur du jeu…', 'Dresseur d’essai…', `Météo : ${weather}`], { ...MENU, title: 'COMBAT RAPIDE' });
    if (choice === 0) return wild(host);
    if (choice === 1) return gameTrainer(host);
    if (choice === 2) return testTrainer(host);
    if (choice === null) return;
    host.weather = WEATHERS[(WEATHERS.indexOf(host.weather) + 1) % WEATHERS.length] ?? null;
  }
}

async function wild(host: DebugHost): Promise<void> {
  const index = await host.kit.choose(
    CREATURES.map((c) => `${dexNumber(c.id)}  ${c.name.fr}`),
    { ...MENU, rows: 10, title: 'Quel Pokémon sauvage ?' },
  );
  const species = index === null ? undefined : CREATURES[index];
  if (!species) return;
  const level = await host.kit.pickNumber({ label: `Niveau ${ofName(species.name.fr)}`, min: 1, max: LEVEL_MAX, initial: host.leader().level });
  if (level === null) return;
  const { state, session } = host;
  await start(host, wildBattle({ party: state.party, bag: state.bag }, wildCreature(species.id, level, session.rng, 'Mode debug'), host.weather));
}

/** Un vrai dresseur du jeu, avec son équipe, son IA et ses objets ; ni badge ni drapeau à la clé. */
async function gameTrainer(host: DebugHost): Promise<void> {
  const list = [...TRAINERS].sort((a, b) => aceOf(a) - aceOf(b));
  const index = await host.kit.choose(
    list.map((t) => ({ label: `${t.name} (${t.title})`, right: `N.${aceOf(t)}` })),
    { x: 50, y: 14, width: 190, rows: 10, title: 'Contre qui ? (◀ ▶ : 10 lignes)' },
  );
  const data = index === null ? undefined : list[index];
  if (!data) return;
  const { state, session } = host;
  await start(host, trainerBattle({ party: state.party, bag: state.bag }, trainerInfo(data), trainerTeam(memberSpecs(data.team), session.rng), trainerRules(host.weather)));
}

/** Adversaires d'essai au niveau du premier Pokémon : simple, champion qui se soigne, Éveil Forcé. */
async function testTrainer(host: DebugHost): Promise<void> {
  const choice = await host.kit.choose(['Dresseur (2 Pokémon)', 'Champion (soins, Éveil)', 'Garde (Éveil Forcé)'], { ...MENU, title: 'Quel adversaire ?' });
  if (choice === null) return;
  const { state, session } = host;
  const base = host.leader().level;
  const level = (delta: number) => Math.max(2, Math.min(LEVEL_MAX, base + delta));
  const random = () => session.rng.pick(CREATURES.filter((c) => c.rarity === 'standard' && c.awakenings.length === 0)).id;
  const info: TrainerInfo = { title: 'Dresseur', name: 'd’essai', payout: 20, ai: 'trainer', items: [], hasBracelet: false, hasAmplifier: false };
  let team: TrainerMemberSpec[] = [
    { species: random(), level: level(-2) },
    { species: random(), level: level(0) },
  ];
  if (choice === 1) {
    Object.assign(info, { title: 'Champion', payout: 100, ai: 'champion', items: [{ itemId: 'hyper_potion', count: 2 }], hasBracelet: true });
    team = [
      { species: random(), level: level(-1) },
      { species: 130, level: level(2), heldItem: getAwakening('abysspike_awakened').gem.itemId },
    ];
  } else if (choice === 2) {
    Object.assign(info, { title: 'Garde', name: 'Prismatech', payout: 40, hasAmplifier: true });
    team = [{ species: 94, level: level(1) }];
  }
  await start(host, trainerBattle({ party: state.party, bag: state.bag }, info, trainerTeam(team, session.rng), trainerRules(host.weather)));
}

async function start(host: DebugHost, request: BattleRequest): Promise<void> {
  await host.overlay<BattleSceneData>(SCENES.battle, (onDone) => ({ request, place: 'Mode debug', onDone: () => onDone() }));
}
