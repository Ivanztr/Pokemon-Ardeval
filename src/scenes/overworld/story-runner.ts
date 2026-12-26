/**
 * Joue les scènes d'histoire (phase 7) sur la carte : répliques, personnages qui marchent,
 * combats, objets reçus, effets d'écran. Les scènes sont des données (src/data/story.json) ;
 * leur format est décrit dans core/world/story.ts.
 *
 * Règles :
 * - une seule scène à la fois ; les déclencheurs sont ignorés pendant qu'une scène se joue ;
 * - un combat perdu interrompt la scène (la défaite ramène au Centre comme d'habitude) :
 *   la scène n'est pas marquée et se rejouera, en sautant les combats déjà gagnés ;
 * - les acteurs créés par la scène disparaissent à la fin (ou au changement de carte).
 */
import { sfx } from '../../systems/audio/player';
import { STORY, getCreature, getItem } from '../../data';
import { addItem } from '../../core/inventory/bag';
import { displayName } from '../../core/creature/instance';
import { badgeName } from '../../core/world/badges';
import { checkCondition } from '../../core/world/conditions';
import type { Dir, Point } from '../../core/world/geometry';
import type { MapObject } from '../../core/world/map-model';
import {
  CALM_FLAG,
  eventById,
  eventCondition,
  eventFlag,
  eventsFor,
  fillText,
  isStarter,
  parsePath,
  rivalStarter,
  rivalTrainerId,
  type StoryEvent,
  type StoryStep,
  type TextContext,
} from '../../core/world/story';
import { healParty } from '../../state/party';
import { addEmote } from '../../systems/world-sprites';
import { NameEntry } from '../../ui/name-entry';
import { TILE_SIZE } from '../../config';
import { Actor } from './actor';
import { Cinematics } from './cinematics';
import type { WorldHost } from './host';
import { portraitForName } from '../../systems/portraits';

/** Gemmes d'Éveil des trois starters (tableur, onglet Objets). */
export const STARTER_GEMS: Record<number, string> = { 1: 'gem_moundbrock', 4: 'gem_pyroram_forge', 7: 'gem_diveropus' };
const WALK_MS = { slow: 320, normal: 230, fast: 140 } as const;
const DEFAULT_NAME = 'Joueur';
/** Personnage qui parle sous un autre nom que son identifiant d'acteur. */
const MASKED: Record<string, string> = { masked: 'kael' };

/** Combat perdu pendant une scène. */
class StoryAbort extends Error {}

export class StoryRunner {
  readonly cinematics: Cinematics;
  private readonly actors = new Map<string, Actor>();
  private playing = false;
  /** Une carte a été chargée pendant la scène : ses scènes « enter » restent à vérifier. */
  enterPending = false;

  constructor(private readonly host: WorldHost) {
    this.cinematics = new Cinematics(host.owner, host.owner.ui);
  }

  get busy(): boolean {
    return this.playing;
  }

  // --- Déclencheurs ------------------------------------------------------------------------------

  private holds(event: StoryEvent): boolean {
    return checkCondition(this.host.conditionState(), eventCondition(event));
  }

  /** Arrivée sur une carte : scène « enter », puis scènes « auto ». */
  async onEnter(map: string): Promise<void> {
    if (this.playing) {
      this.enterPending = true;
      return;
    }
    const event = eventsFor(STORY, 'enter', map).find((e) => this.holds(e));
    if (event && !(await this.play(event))) return;
    await this.onAuto();
  }

  /** Scènes « auto » de la carte en cours dont la condition est devenue vraie. */
  async onAuto(): Promise<void> {
    for (let guard = 0; guard < 8 && !this.playing; guard++) {
      if (this.enterPending) {
        this.enterPending = false;
        const enter = eventsFor(STORY, 'enter', this.host.map.id).find((e) => this.holds(e));
        if (enter) {
          if (!(await this.play(enter))) return;
          continue;
        }
      }
      const event = eventsFor(STORY, 'auto', this.host.map.id).find((e) => this.holds(e));
      if (!event) return;
      if (!(await this.play(event))) return;
    }
  }

  /** Déclencheur au sol (« zone ») : vrai si une scène s'est jouée. */
  async onZone(trigger: Extract<MapObject, { type: 'trigger' }>): Promise<boolean> {
    const event = eventById(STORY, trigger.event);
    if (!event || this.playing || !this.holds(event)) return false;
    await this.play(event);
    return true;
  }

  /** PNJ dont le dialogue est une scène : faux si la scène ne peut pas se jouer. */
  async onTalk(id: string): Promise<boolean> {
    const event = eventById(STORY, id);
    if (!event || this.playing || !this.holds(event)) return false;
    await this.play(event);
    return true;
  }

  /** Une scène de déclencheur au sol est-elle prête à se jouer ici ? */
  zoneReady(trigger: Extract<MapObject, { type: 'trigger' }>): boolean {
    const event = eventById(STORY, trigger.event);
    return Boolean(event && !this.playing && this.holds(event));
  }

  // --- Lecture ------------------------------------------------------------------------------------

  /** Joue une scène ; renvoie faux si elle a été interrompue (combat perdu). */
  async play(event: StoryEvent): Promise<boolean> {
    this.playing = true;
    let completed = false;
    try {
      await this.steps(event.steps);
      completed = true;
      if (!event.repeat) this.host.state.flags[eventFlag(event.id)] = true;
    } catch (err) {
      if (!(err instanceof StoryAbort)) throw err;
    } finally {
      this.cleanup();
      this.playing = false;
      this.host.refreshWorld();
    }
    return completed;
  }

  private cleanup(): void {
    for (const a of this.actors.values()) a.destroy();
    this.actors.clear();
    this.cinematics.reset();
    this.host.kit.close();
    const cam = this.host.view.worldCam;
    cam.stopFollow();
    this.host.view.follow(this.host.player.sprite);
  }

  private async steps(list: readonly StoryStep[]): Promise<void> {
    for (const step of list) await this.step(step);
  }

  private async step(s: StoryStep): Promise<void> {
    const host = this.host;
    const state = host.state;
    if ('say' in s) {
      const name = s.say === '' ? '' : s.say === 'player' ? state.player.name : (STORY.characters[s.say] ?? s.say);
      const ctx = this.textContext();
      await this.showSpeaker(s.say, portraitForName(name) !== null);
      const portrait = s.say === 'player' ? 'player' : portraitForName(name);
      for (const line of Array.isArray(s.text) ? s.text : [s.text]) await host.kit.sayAs(name, fillText(line, ctx), portrait);
      return;
    }
    host.kit.close();
    // Le joueur se remet en marche : la caméra le suit de nouveau.
    if ('walk' in s && s.walk === 'player') host.view.follow(host.player.sprite);
    if ('spawn' in s) {
      this.actors.get(s.spawn)?.destroy();
      this.actors.set(s.spawn, new Actor(host.owner, host.view, s.look, s.at[0], s.at[1], s.facing ?? 'down'));
    } else if ('walk' in s) {
      const actor = this.actor(s.walk);
      const ms = WALK_MS[s.speed ?? 'normal'];
      for (const dir of parsePath(s.path)) await actor.stepTowards(dir, ms);
      if (actor === host.player) host.saveLocation();
    } else if ('face' in s) {
      const actor = this.actor(s.face);
      actor.face('dir' in s ? s.dir : towards(actor.position, this.actor(s.toward).position));
    } else if ('despawn' in s) {
      this.actors.get(s.despawn)?.destroy();
      this.actors.delete(s.despawn);
    } else if ('setLook' in s) {
      this.actor(s.setLook).setLook(s.look);
    } else if ('emote' in s) {
      sfx('exclaim');
      await this.emote(this.actor(s.emote), s.kind ?? '!');
    } else if ('wait' in s) {
      await host.wait(s.wait);
    } else if ('curtain' in s) {
      await this.cinematics.setCurtain(s.curtain === 'on');
    } else if ('flash' in s) {
      sfx('flash');
      await this.cinematics.flash(s.flash, s.times ?? 1);
    } else if ('shake' in s) {
      sfx('rumble');
      host.view.worldCam.shake(s.shake, 0.008);
      await host.wait(s.shake);
    } else if ('camera' in s) {
      await this.camera(s.camera);
    } else if ('battle' in s) {
      await this.battle(s);
    } else if ('flag' in s) {
      state.flags[s.flag] = s.value ?? true;
      host.refreshWorld();
    } else if ('unflag' in s) {
      delete state.flags[s.unflag];
      host.refreshWorld();
    } else if ('give' in s) {
      await this.give(s.give, s.count ?? 1);
    } else if ('badge' in s) {
      await this.badge(s.badge);
    } else if ('starterGems' in s) {
      const own = Number(state.flags.starter);
      const ids = s.starterGems === 'own' ? [own] : [1, 4, 7].filter((n) => n !== own);
      for (const n of ids) if (STARTER_GEMS[n]) await this.give(STARTER_GEMS[n]!, 1);
    } else if ('heal' in s) {
      sfx('heal');
      healParty(state);
      await host.kit.say('Votre équipe est en pleine forme !');
    } else if ('teleport' in s) {
      for (const a of this.actors.values()) a.destroy();
      this.actors.clear();
      await host.teleport({ map: s.teleport, x: s.at[0], y: s.at[1] }, s.facing ?? 'down');
    } else if ('if' in s) {
      const ok = checkCondition(host.conditionState(), s.if);
      await this.steps(ok ? s.then : (s.else ?? []));
    } else if ('choose' in s) {
      const yes = await host.kit.confirm(fillText(s.choose, this.textContext()));
      host.kit.close();
      await this.steps(yes ? s.yes : (s.no ?? []));
    } else if ('act' in s) {
      await this.cinematics.actCard(s.act, s.title);
    } else if ('cinematic' in s) {
      await this.cinematic(s.cinematic);
    } else if ('run' in s) {
      const target = eventById(STORY, s.run);
      if (target) await this.steps(target.steps);
    }
  }

  // --- Étapes ---------------------------------------------------------------------------------------

  /** Acteur d'une étape : le joueur, un acteur de la scène, ou un objet de la carte. */
  private actor(name: string): Actor {
    const found = this.find(name);
    if (found) return found;
    throw new Error(`Scène : acteur « ${name} » absent de ${this.host.map.id}`);
  }

  private find(name: string): Actor | undefined {
    if (name === 'player') return this.host.player;
    return this.actors.get(name) ?? this.host.objects.all.find((p) => p.obj.id === name)?.actor ?? undefined;
  }

  private async emote(actor: Actor, kind: '!' | '?' | '…'): Promise<void> {
    const host = this.host;
    const scene = host.owner;
    const bubble = host.view.add(addEmote(scene, actor.sprite, kind));
    await host.wait(700);
    bubble.destroy();
  }

  /** Cadre le personnage qui parle s'il est hors de l'écran ou caché par la boîte de dialogue. */
  private async showSpeaker(name: string, hasPortrait: boolean): Promise<void> {
    if (name === '' || this.cinematics.curtainOn) return;
    const actor = this.find(name) ?? this.find(MASKED[name] ?? '');
    if (actor) await this.host.view.reveal(actor.sprite.x, actor.sprite.y, hasPortrait);
  }

  private camera(target: [number, number] | 'player'): Promise<void> {
    const cam = this.host.view.worldCam;
    cam.stopFollow();
    cam.useBounds = true;
    const px = target === 'player' ? this.host.player.sprite.x : target[0] * TILE_SIZE + TILE_SIZE / 2;
    const py = target === 'player' ? this.host.player.sprite.y : target[1] * TILE_SIZE + TILE_SIZE / 2;
    return new Promise((resolve) => {
      cam.pan(px, py, 700, 'Sine.easeInOut', true, (_cam: unknown, progress: number) => {
        if (progress < 1) return;
        if (target === 'player') this.host.view.follow(this.host.player.sprite);
        resolve();
      });
    });
  }

  private async battle(s: Extract<StoryStep, { battle: string }>): Promise<void> {
    const starter = Number(this.host.state.flags.starter ?? 1);
    const id = s.rival ? rivalTrainerId(s.battle, starter) : s.battle;
    const outcome = await this.host.fightTrainer(id, { lines: s.lines ?? true, friendly: s.friendly });
    if (outcome !== 'lose') return;
    if (!s.friendly) throw new StoryAbort();
    await this.steps(s.lost ?? []);
  }

  private async give(itemId: string, count: number): Promise<void> {
    const state = this.host.state;
    const item = getItem(itemId);
    // Un objet clé ou une Gemme ne se reçoit qu'une fois.
    if ((item.category === 'key' || item.category === 'awakening_gem') && (state.bag[itemId] ?? 0) > 0) return;
    addItem(state.bag, itemId, count);
    sfx(item.category === 'key' || item.category === 'awakening_gem' ? 'keyItem' : 'item');
    await this.host.kit.say(`${state.player.name} obtient : ${count > 1 ? `${count} × ` : ''}${item.name} !`);
    this.host.refreshWorld();
  }

  private async badge(badge: number): Promise<void> {
    const { player } = this.host.state;
    if (player.badges.includes(badge)) return;
    player.badges.push(badge);
    player.badges.sort((a, b) => a - b);
    sfx('badge');
    await this.host.kit.say(`${player.name} reçoit le ${badgeName(badge)} !`);
    this.host.refreshWorld();
  }

  private async cinematic(id: string): Promise<void> {
    const host = this.host;
    switch (id) {
      case 'nameEntry': {
        host.kit.close();
        const current = host.state.player.name;
        const name = await new NameEntry(host.owner, host.owner.ui, 'Quel est ton nom ?', current || DEFAULT_NAME).ask();
        host.state.player.name = name;
        return;
      }
      case 'badgesRise':
        return this.cinematics.badgesRise();
      case 'prismWave':
        return this.cinematics.prismWave();
      case 'starterAwaken':
        return this.cinematics.starterAwaken(this.partner()?.species ?? Number(host.state.flags.starter ?? 1));
      case 'dawn':
        return this.cinematics.dawn();
      case 'credits':
        return this.cinematics.credits();
      case 'sunrise':
        // La grêle s'arrête au plus fort de la lumière : la météo de la carte change derrière le voile.
        return this.cinematics.sunrise(() => {
          host.state.flags[CALM_FLAG] = true;
          host.refreshWorld();
        });
      case 'portraitUnveiled':
        return this.cinematics.portraitUnveiled();
      default:
        return;
    }
  }

  // --- Textes ---------------------------------------------------------------------------------------

  /** Le starter du joueur dans l'équipe (ou au PC), quelle que soit sa forme. */
  private partner() {
    const state = this.host.state;
    const s = Number(state.flags.starter);
    if (!isStarter(s)) return undefined;
    const line = [s, s + 1, s + 2];
    return state.party.find((c) => line.includes(c.species));
  }

  textContext(): TextContext {
    const state = this.host.state;
    const s = Number(state.flags.starter);
    const starter = isStarter(s) ? getCreature(s).name.fr : 'ton Pokémon';
    const partner = this.partner();
    return {
      player: state.player.name,
      starter,
      partner: partner ? displayName(partner) : starter,
      rivalStarter: isStarter(s) ? getCreature(rivalStarter(s)).name.fr : 'son Pokémon',
      badges: state.player.badges.filter((b) => b >= 1 && b <= 8).length,
    };
  }
}

/** Direction pour regarder de `from` vers `to`. */
export function towards(from: Point, to: Point): Dir {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  if (Math.abs(dx) >= Math.abs(dy) && dx !== 0) return dx > 0 ? 'right' : 'left';
  return dy > 0 ? 'down' : dy < 0 ? 'up' : 'down';
}

