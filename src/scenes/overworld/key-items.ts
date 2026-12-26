/**
 * Objets clés utilisables depuis le Sac sur la carte : Vélo, cannes à pêche, Cherche-Objet,
 * Flûte des Cimes. Les autres objets clés restent « pas le moment ».
 */
import { sfx } from '../../systems/audio/player';
import { getZone } from '../../data';
import { fish, type FishingRod } from '../../core/world/encounters';
import { behaviorAt } from '../../core/world/map-model';
import type { WorldHost } from './host';

export const FIELD_KEY_ITEMS: readonly string[] = ['bicycle', 'old_rod', 'good_rod', 'super_rod', 'item_finder', 'summit_flute'];

/** Portée du Cherche-Objet (cases). Donnée nouvelle. */
const FINDER_RANGE = 8;

export async function useKeyItem(host: WorldHost, itemId: string): Promise<void> {
  switch (itemId) {
    case 'bicycle':
      await toggleBike(host);
      return;
    case 'old_rod':
    case 'good_rod':
    case 'super_rod':
      await fishWith(host, itemId);
      return;
    case 'item_finder':
      await findItems(host);
      return;
    case 'summit_flute':
      await host.kit.say('Une mélodie claire résonne dans l’air…');
      await host.kit.say('Rien ne se passe. Il faudrait en jouer devant une créature endormie.');
      return;
    default:
      return;
  }
}

async function toggleBike(host: WorldHost): Promise<void> {
  const mode = host.state.world.mode;
  if (mode === 'bike') {
    host.setMode('walk');
    await host.kit.say('Vous descendez du vélo.');
    return;
  }
  if (mode === 'surf' || host.map.kind === 'interior' || behaviorAt(host.map, host.player.x, host.player.y) === 'swamp') {
    await host.kit.say('Ce n’est pas le moment de sortir le vélo !');
    return;
  }
  host.setMode('bike');
  await host.kit.say('Vous enfourchez le vélo !');
}

async function fishWith(host: WorldHost, rod: FishingRod): Promise<void> {
  const front = host.ahead();
  if (behaviorAt(host.map, front.x, front.y) !== 'water') {
    await host.kit.say('Il faut se tenir face à l’eau pour pêcher.');
    return;
  }
  if (host.state.party.length === 0) return;
  sfx('splash');
  await host.kit.say('Vous lancez la ligne…');
  host.kit.close();
  await host.wait(600);
  const zone = host.map.encounters ? getZone(host.map.encounters) : undefined;
  const result = fish(zone, rod, host.session.rng);
  if (result.kind === 'noTable') {
    await host.kit.say('Rien ne mord… Il n’y a peut-être rien à pêcher ici avec cette canne.');
    return;
  }
  if (result.kind === 'nothing') {
    await host.kit.say('Pas même une touche…');
    return;
  }
  sfx('exclaim');
  await host.kit.say('Oh ! Ça mord !');
  await host.wildBattle(result.pick.species, result.pick.level);
}

async function findItems(host: WorldHost): Promise<void> {
  const { x, y } = host.player;
  let best: { dx: number; dy: number; d: number } | null = null;
  for (const p of host.objects.all) {
    if (p.obj.type !== 'hidden' || !host.objects.isVisible(p.obj)) continue;
    const dx = p.obj.x - x;
    const dy = p.obj.y - y;
    const d = Math.abs(dx) + Math.abs(dy);
    if (d <= FINDER_RANGE && (!best || d < best.d)) best = { dx, dy, d };
  }
  if (!best) {
    await host.kit.say('Le Cherche-Objet reste silencieux.');
    return;
  }
  if (best.d === 0) {
    await host.kit.say('Le Cherche-Objet s’affole ! Quelque chose est caché juste ici… Regardez autour de vous.');
    return;
  }
  const ns = best.dy < 0 ? 'nord' : best.dy > 0 ? 'sud' : '';
  const ew = best.dx < 0 ? 'ouest' : best.dx > 0 ? 'est' : '';
  const where = ns && ew ? `${ns}-${ew}` : ns || ew;
  await host.kit.say(`Le Cherche-Objet sonne ! Un objet est caché vers le ${where}, à ${best.d} pas.`);
  await host.kit.say('Placez-vous face à la case et appuyez sur Z pour le ramasser.');
}
