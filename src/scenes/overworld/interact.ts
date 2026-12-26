/**
 * Bouton A sur la carte : parler, lire, ramasser, combattre, ou utiliser une capacité de terrain
 * devant soi (Déferlante face à l'eau, Fauchage face à un arbuste, Poussée face à un rocher).
 * Les comptoirs se franchissent du regard : on parle à la personne derrière.
 */
import { cryOf, sfx } from '../../systems/audio/player';
import { getCreature, getItem, getType } from '../../data';
import { addItem } from '../../core/inventory/bag';
import { createCreature, displayName } from '../../core/creature/instance';
import { canUseFieldMove } from '../../core/world/field-moves';
import { DELTA } from '../../core/world/geometry';
import { behaviorAt } from '../../core/world/map-model';
import { STATIC_AWAY, staticFlagAfter } from '../../core/world/statics';
import { addCreature, healParty } from '../../state/party';
import { worldFlag } from '../../state/world';
import { SCENES } from '../../config';
import type { PcSceneData } from '../PcScene';
import { facingTowardsPlayer, sayAll, type WorldHost } from './host';
import type { PlacedObject } from './map-objects';
import { runNpcScript, scriptDone } from './npc-scripts';

export async function interact(host: WorldHost): Promise<void> {
  const front = host.ahead();
  const map = host.map;
  let placed = host.objects.at(front.x, front.y);
  if (!placed && behaviorAt(map, front.x, front.y) === 'counter') {
    const d = DELTA[host.player.facing];
    placed = host.objects.at(front.x + d.dx, front.y + d.dy);
  }
  if (placed) {
    await interactWith(host, placed);
    return;
  }
  const hidden = host.objects.hiddenAt(front.x, front.y);
  if (hidden && (host.state.bag['item_finder'] ?? 0) > 0) {
    await pickUp(host, hidden.id, hidden.item, hidden.count, true);
    return;
  }
  const tile = behaviorAt(map, front.x, front.y);
  if (tile === 'water' && host.state.world.mode !== 'surf') await trySurf(host);
  else if (tile === 'cut') await tryCut(host, front);
}

async function interactWith(host: WorldHost, placed: PlacedObject): Promise<void> {
  const obj = placed.obj;
  const toward = facingTowardsPlayer(host.player.facing);
  switch (obj.type) {
    case 'npc': {
      host.objects.faceTowards(placed, toward);
      const script = obj.script;
      // Scène d'histoire : si elle ne peut pas se jouer, le PNJ dit sa réplique habituelle.
      if (script?.kind === 'event') {
        if (!(await host.story.onTalk(script.event))) await sayAll(host, obj.text, obj.name);
        return;
      }
      if (script && scriptDone(host, obj, script)) {
        await runNpcScript(host, placed, script);
        return;
      }
      await sayAll(host, obj.text, obj.name);
      if (script) await runNpcScript(host, placed, script);
      return;
    }
    case 'trainer':
      host.objects.faceTowards(placed, toward);
      await host.trainerFight(placed, false);
      return;
    case 'sign':
      await sayAll(host, obj.text);
      return;
    case 'item':
      await pickUp(host, obj.id, obj.item, obj.count, false);
      return;
    case 'blocker':
      host.objects.faceTowards(placed, toward);
      await sayAll(host, obj.text);
      return;
    case 'static':
      await staticEncounter(host, placed);
      return;
    case 'boulder':
      await tryStrength(host);
      return;
    case 'pc':
      sfx('menu');
      await host.kit.say(`${host.state.player.name} allume le PC.`);
      await host.overlay<PcSceneData>(SCENES.pc, (onDone) => ({ onDone }));
      return;
    case 'bed':
      await host.kit.say('Vous vous reposez un moment…');
      healParty(host.state);
      sfx('heal');
      await host.kit.say('Votre équipe est en pleine forme !');
      return;
    case 'starter':
      await chooseStarter(host, obj.species);
      return;
    case 'switch':
      await host.puzzles.toggle(obj);
      return;
    default:
      return;
  }
}

async function pickUp(host: WorldHost, id: string, itemId: string, count: number, hidden: boolean): Promise<void> {
  const state = host.state;
  state.flags[worldFlag.picked(host.map.id, id)] = true;
  addItem(state.bag, itemId, count);
  const name = getItem(itemId).name;
  sfx(hidden || getItem(itemId).category === 'key' ? 'keyItem' : 'item');
  await host.kit.say(`${hidden ? 'Le Cherche-Objet sonne ! ' : ''}Vous trouvez : ${count > 1 ? `${count} × ` : ''}${name} !`);
  host.refreshWorld();
}

async function trySurf(host: WorldHost): Promise<void> {
  const state = host.state;
  if (state.world.mode === 'bike') return;
  const check = canUseFieldMove({ badges: state.player.badges, party: state.party }, 'surf');
  if (!check.ok) {
    await host.kit.say('L’eau est d’un bleu profond…');
    return;
  }
  if (!(await host.kit.confirm(`L’eau est d’un bleu profond. Utiliser ${check.moveName} ?`))) return;
  await host.kit.say(`${displayName(check.user)} utilise ${check.moveName} !`);
  host.kit.close();
  sfx('splash');
  host.setMode('surf');
  const front = host.ahead();
  await host.player.walk(front, 220);
  host.saveLocation();
}

async function tryCut(host: WorldHost, at: { x: number; y: number }): Promise<void> {
  const state = host.state;
  const check = canUseFieldMove({ badges: state.player.badges, party: state.party }, 'cut');
  if (!check.ok) {
    await host.kit.say('Cet arbuste semble pouvoir être coupé.');
    return;
  }
  if (!(await host.kit.confirm(`Cet arbuste semble pouvoir être coupé. Utiliser ${check.moveName} ?`))) return;
  await host.kit.say(`${displayName(check.user)} utilise ${check.moveName} !`);
  sfx('cut');
  host.view.setTile(host.map, at.x, at.y, 'ground');
}

async function tryStrength(host: WorldHost): Promise<void> {
  if (host.strengthOn) {
    await host.kit.say('Poussée est active : avancez contre le rocher pour le déplacer.');
    return;
  }
  const state = host.state;
  const check = canUseFieldMove({ badges: state.player.badges, party: state.party }, 'strength');
  if (!check.ok) {
    await host.kit.say('Un gros rocher. Il faudrait beaucoup de force pour le déplacer.');
    return;
  }
  if (!(await host.kit.confirm(`Un gros rocher. Utiliser ${check.moveName} ?`))) return;
  host.strengthOn = true;
  await host.kit.say(`${displayName(check.user)} utilise ${check.moveName} ! Les rochers peuvent être poussés.`);
}

/** Créature fixe : Ronflex endormi (Flûte des Cimes), légendaires… */
async function staticEncounter(host: WorldHost, placed: PlacedObject): Promise<void> {
  const obj = placed.obj;
  if (obj.type !== 'static') return;
  const state = host.state;
  await sayAll(host, obj.text);
  if (obj.asleep) {
    if ((state.bag['summit_flute'] ?? 0) <= 0) return;
    if (!(await host.kit.confirm('Jouer de la Flûte des Cimes ?'))) return;
    await host.kit.say('Une mélodie claire résonne dans l’air…');
    await host.kit.say(`${getCreature(obj.species).name.fr} se réveille ! Il a l’air furieux !`);
  } else if (!(await host.kit.confirm(`Affronter ${getCreature(obj.species).name.fr} ?`))) {
    return;
  }
  cryOf(obj.species);
  const result = await host.wildBattle(obj.species, obj.level);
  const flag = staticFlagAfter(result.outcome);
  if (flag === null) return;
  state.flags[worldFlag.statique(host.map.id, obj.id)] = flag;
  host.refreshWorld();
  if (flag === STATIC_AWAY) await host.kit.say(`${getCreature(obj.species).name.fr} s’éloigne… Il reviendra peut-être un jour.`);
}

/** Sphère du labo de Clairpré : le starter du joueur (n° 1, 4 ou 7). */
async function chooseStarter(host: WorldHost, species: number): Promise<void> {
  const state = host.state;
  const data = getCreature(species);
  const types = data.types.map((t) => getType(t).name).join('/');
  cryOf(species);
  await host.kit.say(`Dans cette Sphère : ${data.name.fr}, un Pokémon de type ${types}.`);
  if (!(await host.kit.confirm(`Choisir ${data.name.fr} ?`))) return;
  const creature = createCreature({
    species,
    level: 5,
    uid: host.session.uid(),
    rng: host.session.rng,
    ot: { name: state.player.name, id: state.player.trainerId },
    place: host.map.name,
  });
  addCreature(state, creature);
  state.flags.starter = species;
  host.refreshWorld();
  sfx('keyItem');
  await host.kit.say(`${state.player.name} reçoit ${data.name.fr} !`);
  // La suite (Léo choisit le sien, premier combat) est la scène « a1-rival » (dialogues/act1.json).
}
