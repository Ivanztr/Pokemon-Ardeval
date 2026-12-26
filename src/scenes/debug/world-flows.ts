/**
 * Mode debug, tout ce qui touche à la partie : passer à un acte, téléporter, donner un Pokémon, un
 * objet ou de l'argent, badges, drapeaux d'histoire, Boutiques.
 */
import { SCENES } from '../../config';
import { CREATURES, ITEMS, MACHINES, SHOPS, STORY, WORLD, getCreature, getMove } from '../../data';
import { PALETTE } from '../../config';
import { LEAGUE_WON_FLAG } from '../../core/world/league';
import { LEGEND_FLAG, ORION_OPEN_FLAG, TOUR_COMPLETE_FLAG } from '../../core/world/rematch';
import type { CheckpointData } from '../../core/debug/checkpoints';
import { applyCheckpoint } from '../../core/debug/checkpoints';
import { createCreature, displayName } from '../../core/creature/instance';
import { ofName } from '../../core/french';
import { addItem } from '../../core/inventory/bag';
import { addMoney, formatMoney } from '../../core/money';
import { LEVEL_MAX } from '../../core/stats/stats';
import { BADGE_COUNT, badgeName } from '../../core/world/badges';
import { canUseFieldMove } from '../../core/world/field-moves';
import { parseTiledMap } from '../../core/world/map-model';
import { CALM_FLAG, STARTERS, eventFlag, isStarter } from '../../core/world/story';
import type { TiledMap } from '../../core/world/tiled';
import { addCreature } from '../../state/party';
import { dexNumber } from '../../ui/labels';
import type { ShopSceneData } from '../ShopScene';
import type { DebugHost } from './host';
import { fillTestBag } from './presets';

const BIG_LIST = { x: 90, y: 14, width: 150, rows: 10 } as const;
const MONEY_GIFT = 50_000;

/** Remplace la progression par celle du début d'un acte. */
export async function jumpToAct(host: DebugHost): Promise<void> {
  const { kit, state, session } = host;
  // Fichier à part : il n'est chargé que si l'on s'en sert.
  const points = (await import('../../data/checkpoints.json')).default as unknown as CheckpointData[];
  const index = await kit.choose(
    points.map((p) => ({ label: p.label, right: `N.${p.level}` })),
    { x: 60, y: 14, width: 180, title: 'PASSER À UN ACTE' },
  );
  const point = index === null ? undefined : points[index];
  if (!point) return;
  let starter = isStarter(Number(state.flags.starter)) ? (Number(state.flags.starter) as (typeof STARTERS)[number]) : STARTERS[0];
  if (point.level > 5) {
    const pick = await kit.choose(STARTERS.map((s) => getCreature(s).name.fr), { x: 140, y: 40, width: 100, title: 'Quel starter ?', initial: STARTERS.indexOf(starter) });
    if (pick === null) return;
    starter = STARTERS[pick]!;
  }
  if (!(await kit.confirm('Équipe, sac, badges et histoire de cette partie seront remplacés. Continuer ?'))) return;
  applyCheckpoint(state, point, starter, session.rng);
  host.moved = true;
  await kit.say(`${point.label} : tout est prêt. L’équipe est au niveau ${point.level}.`);
}

/** Place le joueur sur une carte (sur la case d'Envol d'une ville, sinon sur son premier passage). */
export async function teleport(host: DebugHost): Promise<void> {
  const maps = WORLD.maps;
  const index = await host.kit.choose(
    maps.map((m) => m.name + (m.kind === 'interior' ? ' (int.)' : '')),
    { ...BIG_LIST, title: `TÉLÉPORTER (${maps.length} cartes)` },
  );
  const entry = index === null ? undefined : maps[index];
  const json = entry && (host.tiledMap(entry.id) as { data: TiledMap } | undefined);
  if (!entry || !json) return;
  const model = parseTiledMap(entry.id, json.data);
  const warp = model.objects.find((o) => o.type === 'warp');
  const point = entry.city?.fly ?? (warp ? { x: warp.x, y: warp.y } : { x: Math.floor(model.width / 2), y: Math.floor(model.height / 2) });
  host.state.location = { map: entry.id, x: point.x, y: point.y, facing: 'down' };
  if (model.generic) host.state.world.returnTo = { ...WORLD.start };
  host.moved = true;
  await host.kit.say(`Téléportation vers ${entry.name} au retour sur la carte.`);
}

export async function giveCreature(host: DebugHost): Promise<void> {
  const { kit, state, session } = host;
  const index = await kit.choose(CREATURES.map((c) => `${dexNumber(c.id)}  ${c.name.fr}`), { ...BIG_LIST, title: 'Quel Pokémon ? (◀ ▶)' });
  const species = index === null ? undefined : CREATURES[index];
  if (!species) return;
  const level = await kit.pickNumber({ label: `Niveau ${ofName(species.name.fr)}`, min: 1, max: LEVEL_MAX, initial: state.party[0]?.level ?? 5 });
  if (level === null) return;
  const creature = createCreature({ species: species.id, level, uid: session.uid(), rng: session.rng, ot: { name: state.player.name, id: state.player.trainerId }, place: 'Mode debug' });
  const result = addCreature(state, creature);
  if (result.to === 'none') await kit.say('L’équipe et le PC sont pleins.');
  else await kit.say(result.to === 'party' ? `${species.name.fr} (niv. ${level}) rejoint l’équipe !` : `L’équipe est complète : ${species.name.fr} est envoyé au PC.`);
}

export async function giveItem(host: DebugHost): Promise<void> {
  const { kit, state } = host;
  const choice = await kit.choose(['Choisir un objet…', 'Sac de test complet', `Argent : +${formatMoney(MONEY_GIFT)}`], { x: 90, y: 14, width: 150, title: 'DONNER' });
  if (choice === 1) {
    fillTestBag(state.bag);
    await kit.say('Le sac reçoit des soins, des boosts, des pierres, des Sphères, les 5 DE, les 15 Gemmes et des objets rares.');
  } else if (choice === 2) {
    addMoney(state.player, MONEY_GIFT);
    await kit.say(`Argent : ${formatMoney(state.player.money)}.`);
  }
  if (choice !== 0) return;
  const items = [...ITEMS, ...MACHINES.map((m) => ({ id: m.id, name: `${m.id} ${getMove(m.move).name}` }))].filter((item, i, all) => all.findIndex((o) => o.id === item.id) === i);
  const index = await kit.choose(items.map((i) => ({ label: i.name, right: state.bag[i.id] ? `×${state.bag[i.id]}` : '' })), { ...BIG_LIST, title: 'Quel objet ? (◀ ▶)' });
  const item = index === null ? undefined : items[index];
  if (!item) return;
  const count = await kit.pickNumber({ label: item.name, min: 1, max: 99, initial: 1 });
  if (count === null) return;
  addItem(state.bag, item.id, count);
  await kit.say(`${count} × ${item.name} dans le sac.`);
}

/** Coche ou décoche les badges (1 à 8, puis 9 : Badge Zénith). */
export async function editBadges(host: DebugHost): Promise<void> {
  const badges = host.state.player.badges;
  let cursor = 0;
  for (;;) {
    const items = Array.from({ length: BADGE_COUNT }, (_, i) => ({ label: badgeName(i + 1), right: badges.includes(i + 1) ? '✔' : '—' }));
    const choice = await host.kit.choose(items, { x: 120, y: 14, width: 120, initial: cursor, title: 'BADGES (A : changer)' });
    if (choice === null) return;
    cursor = choice;
    const at = badges.indexOf(choice + 1);
    if (at >= 0) badges.splice(at, 1);
    else badges.push(choice + 1);
    badges.sort((a, b) => a - b);
  }
}

/** Drapeaux d'histoire : scènes déjà jouées et grandes étapes. */
export async function editFlags(host: DebugHost): Promise<void> {
  const flags = host.state.flags;
  const list = [
    { key: 'act3', label: 'Acte 3 commencé' },
    { key: 'postgame', label: 'Après le générique' },
    { key: TOUR_COMPLETE_FLAG, label: 'Tournée des Champions terminée' },
    { key: LEAGUE_WON_FLAG, label: 'Ligue revanche gagnée' },
    { key: ORION_OPEN_FLAG, label: 'Route 24 ouverte' },
    { key: CALM_FLAG, label: 'Soleil sur le Mont Zénith' },
    { key: LEGEND_FLAG, label: 'Orion vaincu (Légende)' },
    ...STORY.events.filter((e) => !e.repeat && e.on !== 'call').map((e) => ({ key: eventFlag(e.id), label: `Scène ${e.id}` })),
  ];
  let cursor = 0;
  for (;;) {
    const choice = await host.kit.choose(
      list.map((f) => ({ label: f.label, right: flags[f.key] ? '✔' : '—' })),
      { x: 60, y: 14, width: 180, rows: 10, initial: cursor, title: 'DRAPEAUX (A : changer)' },
    );
    if (choice === null) return;
    cursor = choice;
    const key = list[choice]!.key;
    if (flags[key]) delete flags[key];
    else flags[key] = true;
  }
}

/** Capacités de terrain : badge requis et Pokémon de l'équipe qui connaît l'attaque. */
export async function fieldMovesReport(host: DebugHost): Promise<void> {
  const { state } = host;
  await host.kit.panel({
    x: 4,
    y: 14,
    width: 232,
    title: 'CAPACITÉS DE TERRAIN',
    lines: MACHINES.filter((m) => m.field).map((m) => {
      const check = canUseFieldMove({ badges: state.player.badges, party: state.party }, m.field!.use);
      return {
        left: `${m.id} ${getMove(m.move).name}`,
        right: check.ok ? `OK : ${displayName(check.user)}` : check.reason === 'badge' ? `${badgeName(m.field!.badge)} requis` : 'personne ne la connaît',
        color: check.ok ? PALETTE.text : PALETTE.textMuted,
      };
    }),
  });
}

export async function openShop(host: DebugHost): Promise<void> {
  const shops = [...SHOPS].sort((a, b) => a.order - b.order);
  const choice = await host.kit.choose(shops.map((s) => `${s.order}. ${s.city}`), { x: 120, y: 14, width: 120, rows: 10, title: 'Quelle Boutique ?' });
  const shop = choice === null ? undefined : shops[choice];
  if (shop) await host.overlay<ShopSceneData>(SCENES.shop, (onDone) => ({ shopId: shop.id, onDone }));
}
