/**
 * Scripts des PNJ : soin, Boutique, cadeaux (objets ou créatures), échanges, vente de créature,
 * quête (montrer une créature), fossiles, pension, téléphérique, Réserve Safari, vélo, et le post-game
 * (rematch.ts, tower.ts).
 *
 * Données nouvelles (signalées dans docs/phase-6-nouveautes.md) : niveau des créatures ranimées (30),
 * prix d'entrée de la Réserve (500 pièces, 30 Sphères Safari, 500 pas), prix de la pension.
 */
import { sfx } from '../../systems/audio/player';
import { SCENES } from '../../config';
import { getCreature, getItem, getMapEntry } from '../../data';
import { addItem, removeItem } from '../../core/inventory/bag';
import { takeHeldItem } from '../../core/inventory/held';
import { createCreature, displayName, type CreatureInstance } from '../../core/creature/instance';
import { formatMoney } from '../../core/money';
import { checkCondition } from '../../core/world/conditions';
import { CONTEST_FEE, CONTEST_FIRST_PRIZE, CONTEST_PRIZE_MONEY, runContest } from '../../core/world/contest';
import type { MapObject, NpcScript } from '../../core/world/map-model';
import {
  PENSION_GEM_STEPS,
  depositInPension,
  pensionFee,
  pensionGemEarned,
  previewPensionLevel,
  withdrawFromPension,
} from '../../core/world/pension';
import { registerCaught } from '../../state/game-state';
import { addCreature, healParty, PARTY_MAX } from '../../state/party';
import { findFreeSlot } from '../../state/pc-storage';
import { worldFlag } from '../../state/world';
import { PartyPanel } from '../../ui/party-panel';
import type { ShopSceneData } from '../ShopScene';
import { sayAll, type WorldHost } from './host';
import type { PlacedObject } from './map-objects';
import { leagueHost, offerRematch, rematchId } from './rematch';
import { towerDesk, towerExchange } from './tower';
import { WorldView } from './world-view';

type Npc = Extract<MapObject, { type: 'npc' }>;

/** Fossiles et créatures ranimées (tableur : Fossile Dôme, Fossile Nautile → Mâchoire, Vieil Ambre). */
export const FOSSILS: Record<string, number> = { dome_fossil: 140, jaw_fossil: 138, old_amber: 142 };
export const FOSSIL_LEVEL = 30;
export const SAFARI_FEE = 500;
export const SAFARI_BALLS = 30;
export const SAFARI_STEPS = 500;
const PENSION_GEM = 'gem_mopossum';
const PENSION_GEM_FLAG = 'pension:gem';

const flagOf = (host: WorldHost, npc: Npc) => worldFlag.gift(host.map.id, npc.id);

/** Le script a-t-il déjà été joué (cadeau reçu, échange fait…) ? Seule la réplique « après » reste. */
export function scriptDone(host: WorldHost, npc: Npc, script: NpcScript): boolean {
  switch (script.kind) {
    case 'gift':
    case 'giftCreature':
    case 'trade':
    case 'questGift':
    case 'sellCreature':
      return Boolean(host.state.flags[flagOf(host, npc)]);
    default:
      return false;
  }
}

export async function runNpcScript(host: WorldHost, placed: PlacedObject, script: NpcScript): Promise<void> {
  const npc = placed.obj as Npc;
  const state = host.state;
  const flag = flagOf(host, npc);
  const done = Boolean(state.flags[flag]);
  const cond = host.conditionState();
  switch (script.kind) {
    case 'heal':
      await heal(host);
      return;
    case 'shop': {
      const from = state.world.returnTo?.map;
      const shopId = from ? getMapEntry(from).city?.shop : null;
      if (!shopId) {
        await host.kit.say('Désolé, la Boutique est fermée.');
        return;
      }
      await host.overlay<ShopSceneData>(SCENES.shop, (onDone) => ({ shopId, onDone }));
      return;
    }
    case 'gift': {
      if (done) return sayAll(host, script.after, npc.name);
      if (!checkCondition(cond, script.requires)) return sayAll(host, script.notYet, npc.name);
      await sayAll(host, script.given, npc.name);
      state.flags[flag] = true;
      for (const { item, count } of [{ item: script.item, count: script.count }, ...script.more]) {
        addItem(state.bag, item, count);
        sfx('item');
        await host.kit.say(`${state.player.name} obtient : ${count > 1 ? `${count} × ` : ''}${getItem(item).name} !`);
      }
      host.refreshWorld();
      return;
    }
    case 'giftCreature': {
      if (done) return sayAll(host, script.after, npc.name);
      if (!checkCondition(cond, script.requires)) return sayAll(host, script.notYet, npc.name);
      if (!(await hasRoom(host))) return;
      let species = script.species[0]!;
      if (script.species.length > 1) {
        const index = await host.kit.choose(
          script.species.map((s) => getCreature(s).name.fr),
          { x: 140, y: 40, width: 100, cancelable: true, title: 'Lequel ?' },
        );
        if (index === null) return;
        species = script.species[index]!;
      }
      await sayAll(host, script.given, npc.name);
      await giveCreature(host, species, script.level);
      state.flags[flag] = true;
      return;
    }
    case 'trade': {
      if (done) return sayAll(host, script.after, npc.name);
      await sayAll(host, script.ask, npc.name);
      const wanted = getCreature(script.wants).name.fr;
      const candidates = state.party.filter((c) => c.species === script.wants);
      if (candidates.length === 0) {
        await host.kit.sayAs(npc.name, `Tu n’as pas de ${wanted} dans ton équipe…`);
        return;
      }
      if (!(await host.kit.confirm(`Échanger ${wanted} contre ${getCreature(script.gives).name.fr} ?`))) {
        return sayAll(host, script.refused, npc.name);
      }
      const given = candidates[0]!;
      // La Gemme qu'il tenait reste au joueur.
      takeHeldItem(state.bag, given);
      const index = state.party.indexOf(given);
      const received = createCreature({
        species: script.gives,
        level: given.level,
        uid: host.session.uid(),
        rng: host.session.rng,
        ot: { name: npc.name || 'PNJ', id: 0 },
        place: host.map.name,
      });
      state.party[index] = received;
      registerCaught(state, received.species);
      state.flags[flag] = true;
      await host.kit.say(`${displayName(given)} part chez ${npc.name}… ${getCreature(script.gives).name.fr} arrive !`);
      await sayAll(host, script.done, npc.name);
      return;
    }
    case 'sellCreature': {
      if (done) return host.kit.sayAs(npc.name, `Je n’en ai plus, désolé !`);
      await sayAll(host, script.ask, npc.name);
      const name = getCreature(script.species).name.fr;
      if (!(await host.kit.confirm(`Acheter ${name} pour ${formatMoney(script.price)} ?`))) return sayAll(host, script.refused, npc.name);
      if (state.player.money < script.price) {
        await host.kit.say('Vous n’avez pas assez d’argent.');
        return;
      }
      if (!(await hasRoom(host))) return;
      state.player.money -= script.price;
      await giveCreature(host, script.species, script.level);
      state.flags[flag] = true;
      await sayAll(host, script.done, npc.name);
      return;
    }
    case 'questGift': {
      if (done) return sayAll(host, script.after, npc.name);
      if (!state.party.some((c) => c.species === script.needsSpecies)) return sayAll(host, script.ask, npc.name);
      await sayAll(host, script.given, npc.name);
      state.flags[flag] = true;
      addItem(state.bag, script.item, 1);
      sfx('item');
      await host.kit.say(`${state.player.name} obtient : ${getItem(script.item).name} !`);
      return;
    }
    case 'fossil':
      await reviveFossil(host, npc);
      return;
    case 'pension':
      await pension(host, npc);
      return;
    case 'cableCar': {
      if (script.pass && (state.bag[script.pass] ?? 0) <= 0) {
        await host.kit.sayAs(npc.name, `Il faut un ${getItem(script.pass).name} pour monter à bord.`);
        return;
      }
      await sayAll(host, script.ask, npc.name);
      if (!(await host.kit.confirm('Partir ?'))) return;
      const target = WorldView.loadModel(host.owner, script.to);
      const arrival = target.objects.find((o) => o.type === 'warp' && o.id === script.toWarp);
      await host.kit.say(script.travel);
      await host.teleport({ map: script.to, x: arrival?.x ?? 1, y: (arrival?.y ?? 2) - 1 }, 'down');
      return;
    }
    case 'safari':
      await safariGate(host, npc);
      return;
    case 'contest':
      await contest(host, npc);
      return;
    case 'bikeShop': {
      if ((state.bag['bicycle'] ?? 0) > 0) {
        await host.kit.sayAs(npc.name, `Alors, ce vélo ? Appuie sur Maj pour monter dessus !`);
        return;
      }
      if ((state.bag['bike_voucher'] ?? 0) <= 0) {
        await host.kit.sayAs(npc.name, `Nos vélos pliants coûtent ${formatMoney(1_000_000)}. Hors de prix ? Hé, c’est de la qualité !`);
        return;
      }
      await host.kit.sayAs(npc.name, `Un Bon de Vélo signé Ivan Ohm ! Voici ton vélo, cadeau de la maison.`);
      removeItem(state.bag, 'bike_voucher', 1);
      addItem(state.bag, 'bicycle', 1);
      sfx('item');
      await host.kit.say(`${state.player.name} obtient : Vélo ! (Maj pour monter et descendre)`);
      return;
    }
    case 'event':
      await host.story.onTalk(script.event);
      return;
    case 'rematch':
      await offerRematch(host, rematchId(host, script.trainer, script.rival));
      return;
    case 'league':
      await leagueHost(host, npc.name);
      return;
    case 'tower':
      await towerDesk(host, npc.name);
      return;
    case 'towerShop':
      await towerExchange(host);
      return;
  }
}

/** Concours de beauté de Fleurville (règles dans core/world/contest.ts). */
const CONTEST_FLAG = 'contest:won';

async function contest(host: WorldHost, npc: Npc): Promise<void> {
  const state = host.state;
  const rng = host.session.rng;
  await host.kit.sayAs(npc.name, `Bienvenue au concours de beauté de Fleurville ! Le jury aime les Pokémon choyés.`);
  if (state.party.length === 0) return;
  if (!(await host.kit.confirm(`S'inscrire pour ${formatMoney(CONTEST_FEE)} ?`))) return;
  if (state.player.money < CONTEST_FEE) {
    await host.kit.say('Vous n’avez pas assez d’argent.');
    return;
  }
  host.kit.close();
  const panel = new PartyPanel(host.owner, host.owner.ui, state.party, 'Présenter qui ?', true);
  const index = await panel.choose();
  panel.destroy();
  if (index === null) return;
  const creature = state.party[index]!;
  state.player.money -= CONTEST_FEE;
  const result = runContest(creature.friendship, creature.level, rng);
  await host.kit.say(`${displayName(creature)} défile sous les applaudissements… Charme : ${result.score} points !`);
  for (const r of result.rivals) await host.kit.say(`Le Pokémon de ${r.name} obtient ${r.score} points.`);
  if (!result.won) {
    await host.kit.sayAs(npc.name, `Pas cette fois ! Un Pokémon heureux brille davantage, tu sais.`);
    return;
  }
  await host.kit.sayAs(npc.name, `Et la gagnante est… ${displayName(creature)} ! Félicitations !`);
  if (!state.flags[CONTEST_FLAG]) {
    state.flags[CONTEST_FLAG] = true;
    addItem(state.bag, CONTEST_FIRST_PRIZE, 1);
    sfx('item');
    await host.kit.say(`${state.player.name} obtient : ${getItem(CONTEST_FIRST_PRIZE).name} !`);
  } else {
    state.player.money += CONTEST_PRIZE_MONEY;
    await host.kit.say(`${state.player.name} reçoit ${formatMoney(CONTEST_PRIZE_MONEY)}.`);
  }
}

async function heal(host: WorldHost): Promise<void> {
  const state = host.state;
  if (state.party.length === 0) {
    await host.kit.say('Revenez quand vous aurez des Pokémon à soigner !');
    return;
  }
  if (!(await host.kit.confirm('Voulez-vous que nous soignions vos Pokémon ?'))) {
    await host.kit.say('À bientôt !');
    return;
  }
  await host.kit.say('Nous allons soigner vos Pokémon. Un instant…');
  host.kit.close();
  await host.wait(700);
  healParty(state);
  sfx('heal');
  if (host.map.generic && state.world.returnTo) state.world.lastHeal = { ...state.world.returnTo };
  await host.kit.say('Votre équipe est en pleine forme. À bientôt !');
}

async function hasRoom(host: WorldHost): Promise<boolean> {
  if (host.state.party.length < PARTY_MAX) return true;
  if (!findFreeSlot(host.state.pc)) {
    await host.kit.say('Votre équipe et le PC sont pleins : revenez avec une place libre.');
    return false;
  }
  return host.kit.confirm('Votre équipe est complète : la créature ira au PC. Continuer ?');
}

async function giveCreature(host: WorldHost, species: number, level: number): Promise<CreatureInstance> {
  const state = host.state;
  const creature = createCreature({
    species,
    level,
    uid: host.session.uid(),
    rng: host.session.rng,
    ot: { name: state.player.name, id: state.player.trainerId },
    place: host.map.name,
  });
  const result = addCreature(state, creature);
  const name = getCreature(species).name.fr;
  await host.kit.say(`${state.player.name} reçoit ${name} !`);
  if (result.to === 'pc') await host.kit.say(`${name} est envoyé au PC.`);
  return creature;
}

async function reviveFossil(host: WorldHost, npc: Npc): Promise<void> {
  const state = host.state;
  const owned = Object.keys(FOSSILS).filter((id) => (state.bag[id] ?? 0) > 0);
  if (owned.length === 0) {
    await host.kit.sayAs(npc.name, `Rapporte-moi un fossile : notre machine sait leur rendre la vie !`);
    return;
  }
  const index = await host.kit.choose(
    owned.map((id) => getItem(id).name),
    { x: 120, y: 40, width: 120, cancelable: true, title: 'Quel fossile ?' },
  );
  if (index === null) return;
  const fossil = owned[index]!;
  const species = FOSSILS[fossil]!;
  if (!(await host.kit.confirm(`Ranimer ${getItem(fossil).name} ?`))) return;
  if (!(await hasRoom(host))) return;
  removeItem(state.bag, fossil, 1);
  await host.kit.sayAs(npc.name, `La machine se met en marche… Bzzzt !`);
  await giveCreature(host, species, FOSSIL_LEVEL);
}

async function pension(host: WorldHost, npc: Npc): Promise<void> {
  const state = host.state;
  const p = state.world.pension;
  if (p.creature) {
    const name = displayName(p.creature);
    const level = previewPensionLevel(p);
    if (pensionGemEarned(p) && !state.flags[PENSION_GEM_FLAG]) {
      await host.kit.sayAs(npc.name, `${name} s’est tellement plu ici… En fouillant le jardin, il a déterré ceci !`);
      state.flags[PENSION_GEM_FLAG] = true;
      addItem(state.bag, PENSION_GEM, 1);
      sfx('item');
      await host.kit.say(`${state.player.name} obtient : ${getItem(PENSION_GEM).name} !`);
    }
    await host.kit.sayAs(npc.name, `${name} va bien. Il est niveau ${level} maintenant.`);
    const fee = pensionFee(p);
    if (!(await host.kit.confirm(`Le reprendre pour ${formatMoney(fee)} ?`))) return;
    if (state.party.length >= PARTY_MAX) {
      await host.kit.say('Votre équipe est complète.');
      return;
    }
    if (state.player.money < fee) {
      await host.kit.say('Vous n’avez pas assez d’argent.');
      return;
    }
    state.player.money -= fee;
    const back = withdrawFromPension(p);
    if (!back) return;
    state.party.push(back.creature);
    await host.kit.say(`${npc.name} rend ${name} à ${state.player.name}.`);
    return;
  }
  if (state.party.length < 2) {
    await host.kit.sayAs(npc.name, `Je garde un Pokémon pour toi, mais il t’en faut au moins deux.`);
    return;
  }
  if (!(await host.kit.confirm(`Veux-tu me confier un Pokémon ? Il gagnera de l’expérience à chaque pas que tu feras.`, npc.name))) return;
  host.kit.close();
  const panel = new PartyPanel(host.owner, host.owner.ui, state.party, 'Confier lequel ?', true);
  const index = await panel.choose();
  panel.destroy();
  if (index === null) return;
  const creature = state.party[index]!;
  state.party.splice(index, 1);
  depositInPension(p, creature);
  await host.kit.sayAs(npc.name, `Je m’occupe de ${displayName(creature)}. Reviens quand tu veux !`);
  if (!state.flags[PENSION_GEM_FLAG]) await host.kit.sayAs(npc.name, `Les Pokémon gardés ${PENSION_GEM_STEPS} pas trouvent parfois des trésors…`);
}

async function safariGate(host: WorldHost, npc: Npc): Promise<void> {
  const state = host.state;
  await host.kit.sayAs(npc.name, `Bienvenue à la Réserve Safari de l’Île Corallia !`);
  if (state.party.length >= PARTY_MAX && !findFreeSlot(state.pc)) {
    await host.kit.say('Votre équipe et le PC sont pleins : impossible de capturer quoi que ce soit.');
    return;
  }
  if (!(await host.kit.confirm(`L’entrée coûte ${formatMoney(SAFARI_FEE)} : ${SAFARI_BALLS} Sphères Safari et ${SAFARI_STEPS} pas. Entrer ?`))) return;
  if (state.player.money < SAFARI_FEE) {
    await host.kit.say('Vous n’avez pas assez d’argent.');
    return;
  }
  state.player.money -= SAFARI_FEE;
  state.world.safari = { balls: SAFARI_BALLS, steps: SAFARI_STEPS };
  if (state.world.mode === 'bike') host.setMode('walk');
  await host.kit.sayAs(npc.name, `Voici vos ${SAFARI_BALLS} Sphères Safari. Bonne chasse !`);
  const target = WorldView.loadModel(host.owner, 'reserve-safari');
  const entry = target.objects.find((o) => o.type === 'warp' && o.id === 'entree');
  await host.teleport({ map: 'reserve-safari', x: entry?.x ?? 1, y: (entry?.y ?? 2) - 1 }, 'up');
}
