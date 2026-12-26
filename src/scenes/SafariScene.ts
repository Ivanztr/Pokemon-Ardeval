/**
 * Rencontre de la Réserve Safari (phase 6) : la créature sauvage seule face au joueur,
 * qui choisit SPHÈRE, APPÂT, CAILLOU ou FUITE (règles dans core/battle/safari.ts).
 * Lancée par-dessus la carte ; le résultat (capture, fuite) est appliqué ici comme un combat.
 */
import { PALETTE, SCENES } from '../config';
import { getCreature } from '../data';
import type { BattleResult } from '../core/battle/types';
import { escapeMessage } from '../core/battle/capture';
import { createSafariFoe, playSafariTurn, type SafariAction, type SafariFoe } from '../core/battle/safari';
import { wildRules } from '../core/battle/setup';
import { computeStats, displayName, type CreatureInstance } from '../core/creature/instance';
import { ofName } from '../core/french';
import { applyBattleResult } from '../state/battle-outcome';
import { currentSession, type GameSession } from '../state/session';
import type { SafariState } from '../state/world';
import { cryOf, currentMusic, playMusic } from '../systems/audio/player';
import { Backdrop } from '../ui/battle/backdrop';
import { captureWith } from '../ui/battle/ball';
import { CREATURE_SPOTS, FieldCreature } from '../ui/battle/creature';
import { ensureCreatureTexture } from '../systems/creature-sprites';
import { FxPlayer } from '../ui/battle/fx/player';
import { drawThrown } from '../ui/battle/fx/safari';
import { setAnimationRate, wait } from '../ui/battle/timing';
import { SideHud } from '../ui/battle/hud';
import { ACTION_TONES, ActionGrid, type Action } from '../ui/battle/menus';
import { drawFrame } from '../ui/frame';
import { UiKit } from '../ui/kit';
import { addText, type PixelText } from '../ui/text';
import { BaseScene } from './base-scene';
import { openBattleCurtain } from './overworld/battle-transition';

export interface SafariSceneData {
  foe: CreatureInstance;
  safari: SafariState;
  place: string;
  /** `noBalls` : plus de Sphères, la carte ramène le joueur à l'accueil. */
  onDone: (outcome: 'caught' | 'foeFled' | 'run' | 'noBalls') => void;
}

const SAFARI_ACTIONS: readonly Action[] = [
  { label: 'SPHÈRE', icon: 'team', tone: ACTION_TONES.green },
  { label: 'APPÂT', icon: 'bait', tone: ACTION_TONES.red },
  { label: 'CAILLOU', icon: 'stone', tone: ACTION_TONES.orange },
  { label: 'FUITE', icon: 'run', tone: ACTION_TONES.blue },
];
const ACTION_BY_INDEX: readonly SafariAction[] = ['ball', 'bait', 'rock', 'run'];

export class SafariScene extends BaseScene {
  private payload!: SafariSceneData;
  private session!: GameSession;
  private kit!: UiKit;
  private foe!: SafariFoe;
  private creature!: FieldCreature;
  private backdrop!: Backdrop;
  private entered: Promise<void> = Promise.resolve();
  private ballsLabel!: PixelText;
  private previousMusic: string | null = null;

  constructor() {
    super(SCENES.safari);
  }

  create(data: SafariSceneData): void {
    this.payload = data;
    this.setupView(PALETTE.dark);
    this.session = currentSession();
    this.kit = new UiKit(this, () => this.session.textDelay());
    this.previousMusic = currentMusic();
    playMusic('battle-wild');
    setAnimationRate(this, this.session.animationRate());
    this.backdrop = new Backdrop(this, 'jungle', { sides: ['foe'] });
    const species = getCreature(data.foe.species);
    this.foe = createSafariFoe(data.foe, species.catchRate);
    this.creature = new FieldCreature(this, 'foe', ensureCreatureTexture(this, data.foe.species));
    this.creature.sprite.setVisible(true).setTintFill(0x2e2a46);
    this.entered = this.backdrop.enter(() => this.creature.sprite.setX(CREATURE_SPOTS.foe.x + this.backdrop.shift('foe')));
    const hud = new SideHud(this, { x: 4, y: 4, width: 112, detailed: false });
    const stats = computeStats(data.foe);
    hud.setView({
      side: 'foe',
      uid: data.foe.uid,
      species: data.foe.species,
      name: displayName(data.foe),
      level: data.foe.level,
      hp: stats.hp,
      maxHp: stats.hp,
      status: null,
      expFraction: 0,
      awakening: null,
      forced: false,
      types: [...species.types],
    });
    const counter = this.add.graphics().setDepth(449);
    drawFrame(counter, 4, 95, 150, 17);
    this.ballsLabel = addText(this, 11, 98, '').setDepth(450);
    void openBattleCurtain(this, 'slats');
    void this.run();
  }

  protected override tick(_time: number, delta: number): void {
    this.backdrop.update(delta);
    this.creature.update();
  }

  private refreshBalls(): void {
    this.ballsLabel.setText(`Sphères Safari : ${this.payload.safari.balls}   Pas : ${this.payload.safari.steps}`);
  }

  private async run(): Promise<void> {
    const state = this.session.state;
    const name = displayName(this.foe.creature);
    const speciesName = getCreature(this.foe.creature.species).name.fr;
    this.refreshBalls();
    await this.entered;
    this.creature.reset();
    cryOf(this.foe.creature.species);
    await this.creature.hop();
    await this.kit.say(`Un ${speciesName} sauvage apparaît !`);
    const grid = new ActionGrid(this, this.ui, SAFARI_ACTIONS);
    for (;;) {
      this.kit.close();
      const index = await grid.choose(`Que faire face à ${name} ?`);
      const action = ACTION_BY_INDEX[index] ?? 'run';
      if (action === 'ball') {
        if (this.payload.safari.balls <= 0) return this.finish('noBalls', null);
        this.payload.safari.balls -= 1;
        this.refreshBalls();
        await this.kit.say(`${state.player.name} lance une Sphère Safari !`);
      } else if (action === 'bait') {
        await this.kit.say(`${state.player.name} lance de l’Appât.`);
        await this.throwItem('bait');
      } else if (action === 'rock') {
        await this.kit.say(`${state.player.name} lance un Caillou.`);
        await this.throwItem('rock');
      }
      const turn = playSafariTurn(this.foe, action, this.payload.safari.balls + (action === 'ball' ? 1 : 0), this.session.rng);
      if (turn.outcome === 'run') {
        await this.kit.say('Vous prenez la fuite !');
        return this.finish('run', null);
      }
      if (turn.capture) {
        this.kit.close();
        await captureWith(this, this.creature, turn.capture.shakes, turn.capture.caught);
        if (turn.capture.caught) {
          await this.kit.say(`Et hop ! ${speciesName} est attrapé !`);
          return this.finish('caught', this.foe.creature);
        }
        await this.kit.say(escapeMessage(turn.capture.shakes, speciesName));
      } else if (turn.mood === 'eating') {
        await this.kit.say(`${name} mange !`);
      } else if (turn.mood === 'angry') {
        await this.kit.say(`${name} est en colère !`);
      }
      if (turn.outcome === 'noBalls') {
        await this.kit.say('Vous n’avez plus de Sphères Safari !');
        return this.finish('noBalls', null);
      }
      if (turn.outcome === 'foeFled') {
        await this.creature.flee();
        await this.kit.say(`${name} s’enfuit !`);
        return this.finish('foeFled', null);
      }
    }
  }

  /** Appât ou Caillou : il décrit une cloche jusqu'à la créature, qui réagit. */
  private async throwItem(kind: 'bait' | 'rock'): Promise<void> {
    this.kit.close();
    const to = this.creature.feet;
    await new FxPlayer(this).draw(620, (p, t) => drawThrown(p, t, kind, { x: 20, y: 104 }, { x: to.x, y: kind === 'bait' ? to.y - 3 : this.creature.center.y }));
    if (kind === 'rock') await this.creature.struck();
    else await this.creature.hop();
  }

  private async finish(outcome: 'caught' | 'foeFled' | 'run' | 'noBalls', caught: CreatureInstance | null): Promise<void> {
    const state = this.session.state;
    const species = this.foe.creature.species;
    const newEntry = caught !== null && !state.codex.caught.includes(species);
    const result: BattleResult = {
      outcome: outcome === 'caught' ? 'caught' : outcome === 'foeFled' ? 'foeFled' : 'flee',
      prizeMoney: 0,
      payDay: 0,
      caught,
      levelledUp: [],
      seen: [species],
    };
    const summary = applyBattleResult(state, result, wildRules(), this.payload.place);
    if (caught) {
      const name = displayName(caught);
      if (newEntry) await this.kit.say(`Les données ${ofName(getCreature(species).name.fr)} sont ajoutées au Codex !`);
      if (summary.caughtTo?.to === 'pc') await this.kit.say(`L'équipe est complète : ${name} est envoyé au PC.`);
      if (summary.caughtTo?.to === 'none') await this.kit.say(`L'équipe et le PC sont pleins : ${name} retourne à la nature.`);
    }
    this.kit.close();
    this.cameras.main.fadeOut(300, 0, 0, 0);
    await wait(this, 320);
    if (this.previousMusic) playMusic(this.previousMusic);
    const done = this.payload.onDone;
    this.scene.stop();
    done(outcome);
  }
}
