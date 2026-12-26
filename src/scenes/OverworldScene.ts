/**
 * La carte d'Ardéval (phase 6) : déplacement sur la grille, changements de carte, rencontres,
 * dresseurs, PNJ et effets de biome. Les combats, le sac, la Boutique et le PC s'ouvrent
 * par-dessus cet écran.
 *
 * Phase 7 : les scènes d'histoire (overworld/story-runner.ts) se déclenchent à l'arrivée sur une
 * carte, sur un déclencheur au sol, en parlant à certains PNJ, ou dès que leur condition est vraie.
 *
 * Contrôles : flèches (marcher), X maintenu (courir), Z (parler, examiner), Entrée (menu),
 * Maj (vélo).
 */
import { PALETTE, SCENES, TILE_SIZE } from '../config';
import { WORLD, getTrainer, getZone } from '../data';
import { memberSpecs, trainerBattle, trainerInfo, trainerRules, trainerTeam, wildBattle, wildCreature } from '../core/battle/setup';
import type { BattleRequest, BattleResult } from '../core/battle/types';
import { addItem } from '../core/inventory/bag';
import { checkCondition, conditionStateOf, type ConditionState } from '../core/world/conditions';
import { drawTeam } from '../core/world/drawn-team';
import { rollStepEncounter } from '../core/world/encounters';
import { DELTA, DIRS, type Dir, type Point } from '../core/world/geometry';
import { recordLeagueFight } from '../core/world/league';
import { RETURN_WARP, behaviorAt, tileDefAt, warpById, type MapObject, type WorldMapData } from '../core/world/map-model';
import {
  boulderTarget,
  canHurry,
  encounterMethodAt,
  slideNext,
  tryStep,
  windPush,
  type BlockReason,
  type MoveContext,
  type TravelMode,
  isStandable,
} from '../core/world/movement';
import { pensionStep } from '../core/world/pension';
import { recordRematchWin, rematchWins } from '../core/world/rematch';
import { returningStatics } from '../core/world/statics';
import { approachPath, spotDistance } from '../core/world/trainer-sight';
import { getItem } from '../data';
import { applyBattleResult } from '../state/battle-outcome';
import { recordSteps } from '../state/party';
import { currentSession, type GameSession } from '../state/session';
import { worldFlag, type MapPoint, type SafariState } from '../state/world';
import type { GameState } from '../state/game-state';
import { battleMusic, battleTransition } from '../systems/audio/battle-music';
import { playMusic, setVolumes, sfx } from '../systems/audio/player';
import type { Controls } from '../systems/input';
import { addEmote } from '../systems/world-sprites';
import { UiKit } from '../ui/kit';
import type { Widget } from '../ui/widget';
import { BaseScene } from './base-scene';
import type { BattleSceneData } from './BattleScene';
import type { SafariSceneData } from './SafariScene';
import { Actor } from './overworld/actor';
import { playBattleTransition, type TransitionKind } from './overworld/battle-transition';
import { PlaceBanner } from './overworld/banner';
import { BiomeEffects } from './overworld/effects';
import { sayAll, type WorldHost } from './overworld/host';
import { interact } from './overworld/interact';
import type { MapLayers } from './overworld/map-layers';
import { MapObjects, type PlacedObject } from './overworld/map-objects';
import { StoryRunner } from './overworld/story-runner';
import { PuzzleRoom } from './overworld/puzzle-room';
import { offerRematch } from './overworld/rematch';
import { openStartMenu } from './overworld/start-menu';
import { WorldView } from './overworld/world-view';

/** Durée d'un pas (ms). */
const STEP_MS = { walk: 220, run: 130, bike: 95, surf: 200, slide: 90, jump: 320 } as const;
/** Délai avant de marcher après s'être tourné sur place. */
const TURN_HOLD_MS = 90;
/** Glissement de la caméra d'une zone à la voisine (ms). */
const GLIDE_MS = 440;
const SAFARI_MAP_PREFIX = 'reserve-safari';

export class OverworldScene extends BaseScene implements Widget, WorldHost {
  session!: GameSession;
  kit!: UiKit;
  view!: WorldView;
  objects!: MapObjects;
  player!: Actor;
  effects!: BiomeEffects;
  map!: WorldMapData;
  strengthOn = false;
  story!: StoryRunner;
  puzzles!: PuzzleRoom;
  private banner!: PlaceBanner;
  private busy = false;
  private turnHoldUntil = 0;
  /** Referme la porte que l'on vient d'ouvrir. */
  private closeDoor: (() => void) | null = null;
  /** Cartes éclairées par Lueur (jusqu'à la sortie). */
  private lit = false;

  constructor() {
    super(SCENES.overworld);
  }

  get state(): GameState {
    return this.session.state;
  }

  /** La scène elle-même (Phaser réserve déjà `scene` au gestionnaire d'écrans). */
  get owner(): BaseScene {
    return this;
  }

  create(): void {
    this.setupView(PALETTE.dark);
    this.session = currentSession();
    setVolumes(this.state.options);
    this.kit = new UiKit(this, () => this.session.textDelay());
    this.view = new WorldView(this);
    this.busy = false;
    this.strengthOn = false;
    this.lit = false;
    this.closeDoor = null;
    this.objects = new MapObjects({
      scene: this,
      view: this.view,
      rng: this.session.rng,
      conditionState: () => this.conditionState(),
      flags: () => this.state.flags,
      playerPosition: () => this.player.position,
      idle: () => !this.busy && this.ui.top() === this,
    });
    this.effects = new BiomeEffects(this);
    this.banner = new PlaceBanner(this);
    this.story = new StoryRunner(this);
    this.puzzles = new PuzzleRoom(this);

    const start = this.state.location ?? { ...WORLD.start, facing: 'down' as Dir };
    this.player = new Actor(this, this.view, 'player', start.x, start.y, start.facing);
    this.view.follow(this.player.sprite);
    this.enterMap(start.map, start, start.facing, true);
    this.ui.push(this);
    void this.view.fade(false, 300).then(() => this.run(() => this.story.onEnter(this.map.id)));
  }

  // --- Boucle -------------------------------------------------------------------------------

  protected override tick(time: number, delta: number): void {
    this.state.player.playTimeMs += delta;
    this.objects.update(time);
    this.objects.float(time);
    const screen = this.view.toScreen(this.player.sprite.x, this.player.sprite.y);
    this.effects.update(delta, screen, this.view.worldCam.worldView);
    if (this.state.world.mode === 'surf' && !this.player.moving) this.view.ground.float(delta, this.player.position);
    this.view.ground.update(delta);
  }

  handleInput(controls: Controls): void {
    if (this.busy || this.player.moving) return;
    if (controls.justPressed('a')) {
      void this.run(() => interact(this));
      return;
    }
    if (controls.justPressed('start')) {
      void this.run(() => openStartMenu(this));
      return;
    }
    if (controls.justPressed('select')) {
      void this.run(() => this.toggleBike());
      return;
    }
    const dir = this.heldDirection(controls);
    if (!dir) return;
    const now = this.time.now;
    if (dir !== this.player.facing && controls.justPressed(dir)) {
      this.player.face(dir);
      this.turnHoldUntil = now + TURN_HOLD_MS;
      return;
    }
    if (now < this.turnHoldUntil) return;
    const running = controls.isDown('b');
    void this.run(() => this.step(dir, running, controls.justPressed(dir)));
  }

  /** Direction tenue (ou tapée brièvement), en gardant de préférence celle du regard. */
  private heldDirection(controls: Controls): Dir | null {
    const held = (d: Dir) => controls.isDown(d) || controls.justPressed(d);
    if (held(this.player.facing)) return this.player.facing;
    return DIRS.find(held) ?? null;
  }

  /** Exécute une suite d'actions en bloquant les contrôles de la carte. */
  private async run(task: () => Promise<void>): Promise<void> {
    if (this.busy) return;
    this.busy = true;
    try {
      await task();
      // Après chaque action : scènes d'une carte où l'on vient d'arriver, puis scènes automatiques.
      await this.story.onAuto();
    } finally {
      this.kit.close();
      this.busy = false;
      this.controls.consume();
    }
  }

  // --- WorldHost -------------------------------------------------------------------------------

  conditionState(): ConditionState {
    return conditionStateOf(this.state);
  }

  refreshWorld(): void {
    this.puzzles.refresh();
    this.objects.refresh();
    this.updatePlayerLook();
    this.calmDown();
  }

  /** Sommet du Mont Zénith : la grêle cesse dès que la condition de la carte est remplie. */
  private calmDown(): void {
    if (!this.map.calmIf || (!this.map.weather && this.map.effects.length === 0) || !this.holds(this.map.calmIf)) return;
    this.map.weather = null;
    this.map.effects = [];
    this.effects.setup([], this.lit);
  }

  setMode(mode: TravelMode): void {
    this.state.world.mode = mode;
    this.updatePlayerLook();
  }

  private updatePlayerLook(): void {
    const mode = this.state.world.mode;
    this.player.setLook(mode === 'bike' ? 'player_bike' : mode === 'surf' ? 'player_surf' : 'player');
    this.player.face(this.player.facing);
  }

  saveLocation(): void {
    this.state.location = { map: this.map.id, x: this.player.x, y: this.player.y, facing: this.player.facing };
  }

  overlay<T>(key: string, payload: (onDone: () => void) => T): Promise<void> {
    this.kit.close();
    return new Promise((resolve) => {
      this.scene.launch(key, payload(() => resolve()) as object);
    });
  }

  // --- Changements de carte -------------------------------------------------------------------

  /**
   * Installe une carte et place le joueur (sans fondu). `edge` : on arrive par un bord, l'ancienne carte
   * reste affichée le temps que la caméra glisse ; elle est renvoyée avec ses habitants.
   */
  private enterMap(id: string, at: Point, facing: Dir, initial = false, edge = false): { layers: MapLayers | null; actors: Actor[] } {
    const previous = initial ? null : this.map;
    this.map = WorldView.loadModel(this, id);
    for (const flag of returningStatics(this.map, this.state.flags, worldFlag.statique)) delete this.state.flags[flag];
    this.puzzles.enter(this.map);
    const layers = this.view.render(this.map, edge);
    const actors = edge ? this.objects.detach() : [];
    this.objects.build(this.map);
    this.player.place(at.x, at.y);
    this.player.setGone(false);
    this.player.face(facing);
    // Une scène d'histoire a pu déplacer la caméra : elle suit de nouveau le joueur.
    this.view.follow(this.player.sprite);
    this.strengthOn = false;
    if (!previous || previous.id !== id) this.lit = false;
    const world = this.state.world;
    const tile = behaviorAt(this.map, at.x, at.y);
    if (tile === 'water') world.mode = 'surf';
    else if (world.mode === 'surf') world.mode = 'walk';
    if (world.mode === 'bike' && this.map.kind === 'interior') world.mode = 'walk';
    if (this.map.kind === 'city' && !world.visited.includes(id)) world.visited.push(id);
    if (world.safari && !id.startsWith(SAFARI_MAP_PREFIX)) world.safari = null;
    this.updatePlayerLook();
    this.effects.setup(this.map.effects, this.lit, { biome: this.map.biome, indoor: this.map.kind === 'interior', width: this.map.width * TILE_SIZE, height: this.map.height * TILE_SIZE }, !edge);
    this.calmDown();
    playMusic(this.map.biome);
    this.saveLocation();
    if (!initial) this.story.enterPending = true;
    if ((initial || previous?.name !== this.map.name) && this.map.kind !== 'interior') this.banner.show(this.map.name, this.map.biome);
    else this.banner.hide();
    return { layers, actors };
  }

  async teleport(target: MapPoint, facing: Dir): Promise<void> {
    await this.view.iris(true, this.playerOnScreen(), 260);
    this.closeDoor?.();
    this.closeDoor = null;
    this.enterMap(target.map, target, facing);
    // La caméra se cale sur le joueur à la prochaine image : le rond s'ouvre alors au bon endroit.
    await this.wait(20);
    await this.view.iris(false, this.playerOnScreen(), 300);
  }

  /** Milieu du joueur sur l'écran virtuel. */
  private playerOnScreen(): Point {
    return this.view.toScreen(this.player.sprite.x, this.player.sprite.y + 2);
  }

  /** Lueur sur la carte en cours. */
  lightUp(): void {
    this.lit = true;
    this.effects.setLit(true);
  }

  private async useWarp(warp: Extract<MapObject, { type: 'warp' }>, dir: Dir): Promise<void> {
    // Porte de façade : elle s'est déjà ouverte, le joueur vient de la passer.
    if (this.closeDoor) this.player.setGone(true);
    else sfx('door');
    const world = this.state.world;
    let target: MapPoint;
    let facing: Dir = dir;
    if (warp.to === RETURN_WARP) {
      target = world.returnTo ?? { ...WORLD.start };
      facing = 'down';
    } else {
      const model = WorldView.loadModel(this, warp.to);
      const arrival = warpById(model, warp.toWarp);
      if (!arrival) throw new Error(`Passage ${warp.toWarp} absent de ${warp.to}`);
      target = { map: warp.to, x: arrival.x, y: arrival.y };
      if (model.generic) world.returnTo = { map: this.map.id, x: warp.x, y: warp.y };
      const kind = tileDefAt(model, arrival.x, arrival.y)?.kind;
      if (kind === 'mat') facing = 'up';
      else if (kind === 'door') facing = 'down';
    }
    await this.teleport(target, facing);
  }

  /** Sortie par un bord relié : on entre d'un pas sur le bord opposé de la carte voisine. */
  private async crossEdge(dir: Dir, ms: number): Promise<void> {
    const conn = this.map.connections[dir];
    if (!conn) return;
    const target = WorldView.loadModel(this, conn.map);
    const { x, y } = this.player;
    const arrival =
      dir === 'left'
        ? { x: target.width - 1, y: y + conn.offset }
        : dir === 'right'
          ? { x: 0, y: y + conn.offset }
          : dir === 'up'
            ? { x: x + conn.offset, y: target.height - 1 }
            : { x: x + conn.offset, y: 0 };
    // Place de l'ancienne carte dans le repère de la nouvelle.
    const old = this.map;
    const origin = {
      x: (dir === 'left' ? target.width : dir === 'right' ? -old.width : conn.offset) * TILE_SIZE,
      y: (dir === 'up' ? target.height : dir === 'down' ? -old.height : conn.offset) * TILE_SIZE,
    };
    const leaving = this.enterMap(conn.map, arrival, dir, false, true);
    const end = { x: this.player.sprite.x, y: this.player.sprite.y };
    this.player.place(arrival.x - DELTA[dir].dx, arrival.y - DELTA[dir].dy);
    const glide = Math.max(ms, GLIDE_MS);
    await Promise.all([this.view.glide(leaving, origin, end, glide), this.player.walk(arrival, glide)]);
    this.view.follow(this.player.sprite);
  }

  // --- Déplacement -------------------------------------------------------------------------------

  moveContext(mode: TravelMode = this.state.world.mode): MoveContext {
    return {
      map: this.map,
      mode,
      hasBoots: (this.state.bag['fireproof_boots'] ?? 0) > 0,
      occupied: (x, y) => this.objects.occupied(x, y),
    };
  }

  private async step(dir: Dir, running: boolean, fresh: boolean): Promise<void> {
    this.player.face(dir);
    const mode = this.state.world.mode;
    const outcome = tryStep(this.moveContext(), this.player.position, dir);
    switch (outcome.kind) {
      case 'blocked':
        await this.bump(dir, outcome.reason, fresh);
        return;
      case 'exit':
        await this.crossEdge(dir, this.stepMs(mode, running, true));
        await this.afterStep(dir);
        return;
      case 'jump':
        sfx('jump');
        await this.player.walk(outcome.to, STEP_MS.jump, true);
        await this.afterStep(dir);
        return;
      case 'move': {
        await this.openDoorAt(outcome.to, dir);
        await this.player.walk(outcome.to, this.stepMs(mode, running, canHurry(this.map, outcome.to)));
        if (outcome.mode !== mode) this.setMode(outcome.mode);
        await this.afterStep(dir);
        return;
      }
    }
  }

  /** Porte d'une façade : elle s'ouvre avant que le joueur n'entre. */
  private async openDoorAt(at: Point, dir: Dir): Promise<void> {
    if (dir !== 'up' || tileDefAt(this.map, at.x, at.y)?.kind !== 'door' || !this.objects.warpAt(at.x, at.y)) return;
    sfx('door');
    const door = this.view.ground.openDoor(this, (object) => this.view.add(object), at, 150);
    this.closeDoor = door.close;
    await door.done;
  }

  /** Durée d'un pas selon le mode (courir et pédaler n'accélèrent que là où c'est permis). */
  private stepMs(mode: TravelMode, running: boolean, hurry: boolean): number {
    if (mode === 'surf') return STEP_MS.surf;
    if (mode === 'bike') return hurry ? STEP_MS.bike : STEP_MS.walk;
    return running && hurry ? STEP_MS.run : STEP_MS.walk;
  }

  private async bump(dir: Dir, reason: BlockReason, fresh: boolean): Promise<void> {
    const here = this.objects.warpAt(this.player.x, this.player.y);
    // Sur un pas de porte, on ne repasse la porte que dans son axe (dos à la salle) : pousser de côté
    // contre le mur ne fait pas sortir.
    const behind = { x: this.player.x - DELTA[dir].dx, y: this.player.y - DELTA[dir].dy };
    if (here && (reason === 'edge' || reason === 'solid') && isStandable(behaviorAt(this.map, behind.x, behind.y))) {
      await this.useWarp(here, dir);
      return;
    }
    const ahead = { x: this.player.x + DELTA[dir].dx, y: this.player.y + DELTA[dir].dy };
    if (reason === 'occupied') {
      const placed = this.objects.at(ahead.x, ahead.y);
      if (placed?.obj.type === 'boulder' && this.strengthOn) {
        await this.pushBoulder(placed, dir);
        return;
      }
      if (placed?.obj.type === 'blocker' && fresh) {
        await sayAll(this, placed.obj.text);
        return;
      }
      if (fresh) sfx('bump');
      return;
    }
    if (!fresh) return;
    if (reason !== 'hot' && reason !== 'bikeSwamp') sfx('bump');
    if (reason === 'hot') await this.kit.say('La roche est brûlante ! Impossible d’avancer sans protection.');
    if (reason === 'bikeSwamp') await this.kit.say('Les roues s’enlisent dans le marais. Il faut descendre du vélo.');
  }

  private async pushBoulder(placed: PlacedObject, dir: Dir): Promise<void> {
    const actor = placed.actor;
    if (!actor) return;
    const target = boulderTarget(this.moveContext('walk'), actor.position, dir);
    if (!target) return;
    sfx('rumble');
    await actor.walk(target, STEP_MS.walk);
  }

  /** Après chaque pas : compteurs, passages, glace et vent, dresseurs, rencontres. */
  private async afterStep(dir: Dir): Promise<void> {
    this.countStep();
    this.saveLocation();
    if (await this.safariTick()) return;
    const warp = this.objects.warpAt(this.player.x, this.player.y);
    if (warp) {
      await this.useWarp(warp, dir);
      return;
    }
    // Glace : on glisse ; vent : on est poussé.
    for (let guard = 0; guard < 64; guard++) {
      const ctx = this.moveContext();
      const slide = slideNext(ctx, this.player.position, dir);
      const push = slide ? null : windPush(ctx, this.player.position);
      const next = slide ?? push?.to;
      if (!next) break;
      await this.player.walk(next, STEP_MS.slide);
      this.saveLocation();
      const w = this.objects.warpAt(this.player.x, this.player.y);
      if (w) {
        await this.useWarp(w, dir);
        return;
      }
    }
    // Énigmes d'arène : sables mouvants, dalles gravées.
    if (await this.puzzles.afterStep()) return;
    const trigger = this.objects.triggerAt(this.player.x, this.player.y);
    if (trigger && this.story.zoneReady(trigger)) {
      await this.story.onZone(trigger);
      return;
    }
    if (await this.checkTrainers()) return;
    await this.checkWildEncounter();
  }

  private countStep(): void {
    const state = this.state;
    state.counters.steps += 1;
    recordSteps(state, 1);
    if (state.world.pension.creature) pensionStep(state.world.pension);
  }

  /** Réserve Safari : un pas de moins ; à zéro, retour à l'accueil. */
  private async safariTick(): Promise<boolean> {
    const safari = this.state.world.safari;
    if (!safari || !this.map.id.startsWith(SAFARI_MAP_PREFIX)) return false;
    safari.steps = Math.max(0, safari.steps - 1);
    if (safari.steps > 0) return false;
    await this.endSafari('Ding-dong ! Le temps est écoulé !');
    return true;
  }

  async endSafari(message: string): Promise<void> {
    await this.kit.say(message);
    this.state.world.safari = null;
    // Retour à l'accueil, juste devant la sortie (le passage vers la Réserve est réservé au garde).
    const gate = WorldView.loadModel(this, 'accueil-safari');
    const arrival = warpById(gate, 'sortie');
    await this.teleport({ map: gate.id, x: arrival?.x ?? 1, y: (arrival?.y ?? 2) - 1 }, 'down');
  }

  private async toggleBike(): Promise<void> {
    if ((this.state.bag['bicycle'] ?? 0) <= 0) return;
    const mode = this.state.world.mode;
    if (mode === 'surf') return;
    if (mode === 'bike') {
      this.setMode('walk');
      return;
    }
    if (this.map.kind === 'interior' || behaviorAt(this.map, this.player.x, this.player.y) === 'swamp') {
      await this.kit.say('Ce n’est pas le moment de sortir le vélo !');
      return;
    }
    this.setMode('bike');
  }

  // --- Dresseurs --------------------------------------------------------------------------------

  /** Un dresseur pas encore battu voit-il le joueur ? */
  private async checkTrainers(): Promise<boolean> {
    const flags = this.state.flags;
    for (const placed of this.objects.all) {
      const obj = placed.obj;
      if (obj.type !== 'trainer' || !placed.actor || obj.sight <= 0) continue;
      if (flags[worldFlag.beaten(obj.trainer)]) continue;
      if (!this.objects.isVisible(obj)) continue;
      const watcher = { x: placed.actor.x, y: placed.actor.y, facing: placed.actor.facing, sight: obj.sight };
      const distance = spotDistance(watcher, this.player.position, (x, y) => {
        const b = behaviorAt(this.map, x, y);
        return b === null || b === 'solid' || b === 'counter' || b === 'cut' || this.objects.occupied(x, y);
      });
      if (distance === null) continue;
      sfx('exclaim');
      const bubble = this.view.add(addEmote(this, placed.actor.sprite, '!'));
      await this.wait(650);
      bubble.destroy();
      for (const p of approachPath(watcher, distance)) await placed.actor.walk(p, STEP_MS.walk);
      const back: Record<Dir, Dir> = { up: 'down', down: 'up', left: 'right', right: 'left' };
      this.player.face(back[placed.actor.facing]);
      await this.trainerFight(placed, true);
      return true;
    }
    return false;
  }

  async trainerFight(placed: PlacedObject, spotted: boolean): Promise<void> {
    const obj = placed.obj;
    if (obj.type !== 'trainer') return;
    const data = getTrainer(obj.trainer);
    const state = this.state;
    if (state.flags[worldFlag.beaten(data.id)]) {
      // Tournée des Champions : après le générique, un Champion déjà battu reprend le combat.
      if (data.rematch && state.flags.postgame) await offerRematch(this, data.rematch);
      else await sayAll(this, data.after, data.name);
      return;
    }
    const missing = data.requires.find((id) => !state.flags[worldFlag.beaten(id)]);
    if (missing) {
      await this.kit.sayAs(data.name, `Reviens après avoir battu ${getTrainer(missing).name}.`);
      return;
    }
    // Parler à un dresseur pas encore battu lance le combat, comme s'il nous avait repéré.
    if (!spotted) placed.actor?.face(this.facingBack());
    await this.fightTrainer(data.id, { lines: true });
  }

  async fightTrainer(id: string, options: { lines: boolean; friendly?: boolean; rematch?: boolean }): Promise<'win' | 'lose' | 'skip'> {
    const data = getTrainer(id);
    const state = this.state;
    if (!options.rematch && state.flags[worldFlag.beaten(data.id)]) return 'skip';
    if (options.lines) await sayAll(this, data.intro, data.name, data.portrait);
    // Orion change d'équipe à chaque revanche.
    const members = data.pool ? drawTeam(data.pool, rematchWins(state.flags, data.id), state.player.trainerId) : data.team;
    const team = trainerTeam(memberSpecs(members), this.session.rng);
    const rules = trainerRules(this.map.weather, this.map.refuge ? 'refuge' : 'center');
    if (options.friendly) rules.friendly = true;
    const placed = this.map.objects.find((o) => o.type === 'trainer' && o.trainer === data.id);
    const look = placed?.type === 'trainer' ? placed.look : undefined;
    const result = await this.battle(trainerBattle({ party: state.party, bag: state.bag }, trainerInfo(data), team, rules), this.map.name, look);
    if (result.outcome !== 'win' && !options.friendly) {
      if (recordLeagueFight(state.flags, data.id, false) === 'over') {
        this.refreshWorld();
        await this.kit.say('Votre défi de la Ligue revanche s’arrête ici. Il faudra tout reprendre depuis la première salle.');
      }
      return 'lose';
    }
    state.flags[worldFlag.beaten(data.id)] = true;
    if (result.outcome !== 'win') return 'lose';
    if (data.period) recordRematchWin(state.flags, data.id, data.period, new Date(Date.now()));
    if (options.lines) await sayAll(this, data.defeat, data.name, data.portrait);
    if (recordLeagueFight(state.flags, data.id, true) === 'won') {
      sfx('badge');
      await this.kit.say('Ligue revanche remportée ! Le Conseil 4 et le Maître s’inclinent de nouveau.');
    }
    const reward = data.reward;
    if (reward) {
      if (reward.badge !== null && !state.player.badges.includes(reward.badge)) {
        state.player.badges.push(reward.badge);
        state.player.badges.sort((a, b) => a - b);
        sfx('badge');
      }
      for (const line of reward.text) await this.kit.say(line);
      for (const r of reward.items) {
        addItem(state.bag, r.item, r.count);
        sfx('item');
        await this.kit.say(`Vous obtenez : ${getItem(r.item).name} !`);
      }
    }
    this.refreshWorld();
    return 'win';
  }

  private facingBack(): Dir {
    const back: Record<Dir, Dir> = { up: 'down', down: 'up', left: 'right', right: 'left' };
    return back[this.player.facing];
  }

  // --- Combats -----------------------------------------------------------------------------------

  /** `foeLook` : allure du dresseur, montrée en combat s'il n'a pas de portrait. */
  async battle(request: BattleRequest, place = this.map.name, foeLook?: string): Promise<BattleResult> {
    if (this.session.debug.autoWin) return this.autoWin(request, place);
    const music = battleMusic(request);
    const before = this.map.biome;
    playMusic(music);
    const transition = battleTransition(music);
    await this.enterBattle(transition);
    return new Promise((resolve) => {
      const payload: BattleSceneData = {
        request,
        place,
        biome: this.map.biome,
        water: this.state.world.mode === 'surf',
        transition,
        foeLook,
        resumeMusic: before,
        onDone: (result) => {
          void (async () => {
            this.scene.setVisible(true);
            if (result.outcome === 'lose' && !request.rules.friendly && !request.rules.exhibition) await this.respawn(request.rules.defeatReturn === 'refuge');
            else await this.view.iris(false, this.playerOnScreen(), 320);
            this.refreshWorld();
            resolve(result);
          })();
        },
      };
      this.scene.launch(SCENES.battle, payload);
    });
  }

  /** Mode debug : le combat est gagné sans être joué, avec sa prime. */
  private autoWin(request: BattleRequest, place: string): BattleResult {
    const last = request.foes[request.foes.length - 1];
    const prizeMoney = request.trainer && last ? request.trainer.payout * last.level : 0;
    const result: BattleResult = { outcome: 'win', prizeMoney, payDay: 0, caught: null, levelledUp: [], seen: request.foes.map((f) => f.species) };
    applyBattleResult(this.state, result, request.rules, place);
    this.refreshWorld();
    return result;
  }

  /** Éclairs et fermeture de l'écran avant un combat ; le rideau tombe une fois le combat affiché. */
  private async enterBattle(kind: TransitionKind): Promise<void> {
    this.kit.close();
    sfx('encounter');
    const lift = await playBattleTransition(this, kind, this.session.animationRate());
    // Sous l'écran de combat, la carte n'a plus besoin d'être dessinée.
    this.time.delayedCall(400, () => {
      lift();
      this.scene.setVisible(false);
    });
  }

  wildBattle(species: number, level: number): Promise<BattleResult> {
    const foe = wildCreature(species, level, this.session.rng, this.map.name);
    const request = wildBattle({ party: this.state.party, bag: this.state.bag }, foe, this.map.weather);
    request.rules.defeatReturn = this.map.refuge ? 'refuge' : 'center';
    return this.battle(request);
  }

  private async checkWildEncounter(): Promise<void> {
    if (this.state.party.length === 0 || !this.map.encounters || !this.session.debug.wildEncounters) return;
    const zone = getZone(this.map.encounters);
    const method = encounterMethodAt(this.map, this.player.position, this.state.world.mode);
    if (!zone || !method) return;
    const safari = this.state.world.safari;
    const table = method === 'grass' && zone.tables.safari ? 'safari' : method;
    const pick = rollStepEncounter(zone, table, this.session.rng);
    if (!pick) return;
    if (table === 'safari' && safari) {
      await this.safariEncounter(pick.species, pick.level, safari);
      return;
    }
    await this.wildBattle(pick.species, pick.level);
  }

  /** Réserve Safari : rencontre sans combat ; sans Sphère, retour à l'accueil. */
  private async safariEncounter(species: number, level: number, safari: SafariState): Promise<void> {
    const foe = wildCreature(species, level, this.session.rng, this.map.name);
    await this.enterBattle('slats');
    const outcome = await new Promise<string>((resolve) => {
      const payload: SafariSceneData = { foe, safari, place: this.map.name, onDone: resolve };
      this.scene.launch(SCENES.safari, payload);
    });
    this.scene.setVisible(true);
    await this.view.iris(false, this.playerOnScreen(), 320);
    if (outcome === 'noBalls') await this.endSafari('Ding-dong ! Vous n’avez plus de Sphères Safari !');
  }

  /** Défaite : retour au dernier Centre de Soins (ou à la maison, ou au refuge du Mont Zénith). */
  private async respawn(refuge: boolean): Promise<void> {
    const world = this.state.world;
    world.mode = 'walk';
    world.safari = null;
    if (refuge) {
      await this.teleport(WORLD.refuge, 'up');
      return;
    }
    if (world.lastHeal) {
      world.returnTo = { ...world.lastHeal };
      await this.teleport(WORLD.healCentre, 'up');
      await this.kit.sayAs('Infirmière', 'Votre équipe est de nouveau en pleine forme. Ne vous découragez pas !');
      return;
    }
    await this.teleport(WORLD.start, 'down');
    await this.kit.sayAs('Hélène', 'Te voilà ! Repose-toi un peu, ton équipe est soignée.');
  }

  wait(ms: number): Promise<void> {
    return new Promise((resolve) => this.time.delayedCall(ms, resolve));
  }

  /** Case devant le joueur. */
  ahead(): Point {
    return { x: this.player.x + DELTA[this.player.facing].dx, y: this.player.y + DELTA[this.player.facing].dy };
  }

  /** Condition d'une carte ou d'un PNJ. */
  holds(condition: string | null): boolean {
    return checkCondition(this.conditionState(), condition);
  }
}
