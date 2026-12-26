/**
 * Tour Aurore sur la carte : réception, séries de 7 combats dans l'arène de l'étage, comptoir d'échange.
 * Les règles (niveau 50, adversaires, points, prix) sont dans core/world/tower.ts.
 */
import { SCENES } from '../../config';
import { getTrainer } from '../../data';
import { memberSpecs, trainerInfo, trainerRules, trainerTeam } from '../../core/battle/setup';
import type { BattleRequest, TrainerInfo } from '../../core/battle/types';
import {
  TOWER_LEVEL,
  TOWER_MASTER_FIGHT,
  TOWER_MASTER_ID,
  TOWER_SERIES,
  endTowerStreak,
  isMasterFight,
  recordTowerWin,
  towerBest,
  towerOpponent,
  towerParty,
  towerPoints,
  towerStreak,
} from '../../core/world/tower';
import { sfx } from '../../systems/audio/player';
import type { ShopSceneData } from '../ShopScene';
import { towerCounter } from '../shop-counters';
import { Actor } from './actor';
import { sayAll, type WorldHost } from './host';

const ARENA = { map: 'tour-aurore-arene', x: 5, y: 6 } as const;
const FOE_ENTRY = { x: 5, y: 1 } as const;
const MASTER_LOOK = 'maitre_tour';
/** Répliques des adversaires ordinaires (nouvelles). */
const CHALLENGES = [
  'Sept combats, aucun soin. Voyons ce qu’il te reste !',
  'Niveau 50 pour tout le monde. Ici, seul le talent compte.',
  'J’ai attendu trois jours pour monter ici. Ne me déçois pas !',
  'La Tour ne pardonne rien. Moi non plus.',
  'De là-haut, on voit les aurores. Encore faut-il y rester !',
  'Tu as l’air fatigué. Tant mieux pour moi !',
] as const;

const points = (n: number): string => `${n} ${n > 1 ? 'Points' : 'Point'} Aurore`;

export async function towerDesk(host: WorldHost, name: string): Promise<void> {
  const flags = host.state.flags;
  // Série interrompue (jeu fermé entre deux combats) : elle ne reprend pas avec une équipe soignée.
  if (towerStreak(flags) % TOWER_SERIES !== 0) {
    endTowerStreak(flags);
    await host.kit.sayAs(name, 'Votre dernière série s’est interrompue avant la fin. Vos victoires d’affilée repartent de zéro.');
  }
  for (;;) {
    const streak = towerStreak(flags);
    const status = streak > 0 ? `Vous en êtes à ${streak} ${streak > 1 ? 'victoires' : 'victoire'} d’affilée.` : 'Bienvenue à la Tour Aurore.';
    await host.kit.sayAs(name, `${status} Que souhaitez-vous ?`);
    const choice = await host.kit.choose(['Lancer une série', 'Règles', 'Mes résultats', 'Au revoir'], { x: 140, y: 40, width: 100 });
    if (choice === 1) {
      await rules(host, name);
      continue;
    }
    if (choice === 2) {
      await host.kit.panel({
        x: 40,
        y: 40,
        width: 160,
        title: 'TOUR AURORE',
        lines: [
          { left: 'Victoires d’affilée', right: String(streak) },
          { left: 'Record', right: String(towerBest(flags)) },
          { left: 'Points Aurore', right: String(towerPoints(flags)) },
        ],
      });
      continue;
    }
    if (choice !== 0) {
      await host.kit.sayAs(name, 'La Tour reste allumée toute la nuit. À bientôt !');
      return;
    }
    if (host.state.party.length < 1) return;
    const next = streak + 1;
    const master = next + TOWER_SERIES > TOWER_MASTER_FIGHT && next <= TOWER_MASTER_FIGHT;
    if (master) await host.kit.sayAs(name, 'Au bout de cette série, c’est le Maître de la Tour en personne qui vous attend.');
    if (!(await host.kit.confirm(`${TOWER_SERIES} combats sans soin, au niveau ${TOWER_LEVEL}. On y va ?`, name))) continue;
    await series(host, name);
    return;
  }
}

async function rules(host: WorldHost, name: string): Promise<void> {
  await sayAll(
    host,
    [
      `Une série compte ${TOWER_SERIES} combats. Votre équipe est soignée au départ, puis plus jamais avant la fin.`,
      `Tous les Pokémon se battent au niveau ${TOWER_LEVEL}. Votre sac reste au comptoir : seuls le Bracelet Prisme et les Gemmes montent avec vous.`,
      'On ne gagne là-haut ni expérience ni argent, mais des Points Aurore, à échanger au comptoir d’à côté.',
      'Les victoires s’additionnent d’une série à l’autre. Une défaite ou un abandon, et l’on repart de zéro.',
      `On raconte que le Maître de la Tour ne descend que pour un ${TOWER_MASTER_FIGHT}e combat d’affilée.`,
    ],
    name,
  );
}

/** Une série : jusqu'à 7 combats, puis retour à la réception. */
async function series(host: WorldHost, name: string): Promise<void> {
  const { state } = host;
  const back = { map: host.map.id, x: host.player.x, y: host.player.y };
  const facing = host.player.facing;
  const party = towerParty(state.party);
  const bracelet = (state.bag['prism_bracelet'] ?? 0) > 0;
  await host.teleport(ARENA, 'up');
  let earned = 0;
  let lost = false;
  const met = new Set<string>();
  for (let fight = 1; fight <= TOWER_SERIES && !lost; fight++) {
    const n = towerStreak(state.flags) + 1;
    const foe = opponent(host, n, met);
    met.add(foe.info.name);
    const actor = new Actor(host.owner, host.view, foe.look, FOE_ENTRY.x, FOE_ENTRY.y, 'down');
    try {
      sfx('door');
      await actor.stepTowards('down', 230);
      await actor.stepTowards('down', 230);
      await host.kit.say(`Combat ${fight} sur ${TOWER_SERIES} — ${n === 1 ? '1er' : `${n}e`} d’affilée.`);
      await sayAll(host, foe.intro, foe.speaker, foe.info.portrait);
      const request: BattleRequest = {
        rules: { ...trainerRules(), exhibition: true },
        party,
        foes: foe.team,
        trainer: foe.info,
        playerHasBracelet: bracelet,
        bag: {},
      };
      const result = await host.battle(request, host.map.name);
      if (result.outcome !== 'win') {
        lost = true;
        await sayAll(host, foe.won, foe.speaker, foe.info.portrait);
        break;
      }
      await sayAll(host, foe.defeat, foe.speaker, foe.info.portrait);
    } finally {
      actor.destroy();
    }
    const reward = recordTowerWin(state.flags);
    earned += reward.points;
    sfx('item');
    await host.kit.say(`${points(reward.points)} de plus${reward.bonus > 0 ? `, dont ${reward.bonus} de prime de série` : ''} !`);
    if (fight === TOWER_SERIES) break;
    if (!(await host.kit.confirm('Passer au combat suivant ?'))) {
      if (await host.kit.confirm('Abandonner la série ? Vos victoires d’affilée seront perdues.')) lost = true;
    }
  }
  const streak = towerStreak(state.flags);
  if (lost) endTowerStreak(state.flags);
  await host.teleport(back, facing);
  if (lost) {
    await host.kit.sayAs(name, `La série s’arrête là, après ${streak} ${streak > 1 ? 'victoires' : 'victoire'} d’affilée. Vos points, eux, vous restent.`);
  } else {
    await host.kit.sayAs(name, `Série bouclée ! ${streak} victoires d’affilée, et ${points(earned)} gagnés aujourd’hui.`);
  }
}

interface ArenaFoe {
  look: string;
  /** Nom affiché devant ses répliques. */
  speaker: string;
  info: TrainerInfo;
  team: ReturnType<typeof trainerTeam>;
  intro: readonly string[];
  defeat: readonly string[];
  /** Quand il gagne. */
  won: readonly string[];
}

function opponent(host: WorldHost, n: number, met: ReadonlySet<string>): ArenaFoe {
  const rng = host.session.rng;
  if (isMasterFight(n)) {
    const data = getTrainer(TOWER_MASTER_ID);
    return {
      look: MASTER_LOOK,
      speaker: data.title,
      info: trainerInfo(data),
      team: trainerTeam(memberSpecs(data.team), rng),
      intro: data.intro,
      defeat: data.defeat,
      won: data.after,
    };
  }
  const foe = towerOpponent(n, rng, met);
  return {
    look: foe.look,
    speaker: foe.name,
    info: { title: foe.title, name: foe.name, payout: 0, ai: foe.ai, items: [], hasBracelet: false, hasAmplifier: false },
    team: trainerTeam(memberSpecs(foe.team), rng),
    intro: [rng.pick(CHALLENGES)],
    defeat: ['Bien joué. La suite sera plus rude !'],
    won: ['La Tour a gagné. Reviens quand tu veux !'],
  };
}

/** Comptoir d'échange des Points Aurore. */
export async function towerExchange(host: WorldHost): Promise<void> {
  await host.overlay<ShopSceneData>(SCENES.shop, (onDone) => ({ counter: towerCounter(host.state), onDone }));
}
