/**
 * Effets d'écran des scènes d'histoire (phase 7) : rideau noir, éclairs, cartons d'acte, et les
 * grands moments (badges qui s'élèvent, Onde Prisme, Éveil du starter, réveil de Mew, générique).
 *
 * Tout est dessiné sur l'écran fixe (caméra d'interface), sous la boîte de dialogue (profondeur 900)
 * pour que le texte reste lisible pendant les effets.
 */
import { sfx } from '../../systems/audio/player';
import Phaser from 'phaser';
import { PALETTE, VIEW_HEIGHT, VIEW_WIDTH, ZOOM } from '../../config';
import type { FlashColor } from '../../core/world/story';
import type { Controls } from '../../systems/input';
import { ensureCreatureTexture, spriteScale } from '../../systems/creature-sprites';
import { PORTRAIT_FRAME, addPortrait } from '../../systems/portraits';
import { drawBadge } from '../../ui/badges';
import { textWidth } from '../../ui/font/metrics';
import { addText } from '../../ui/text';
import type { UiStack, Widget } from '../../ui/widget';

const CURTAIN_DEPTH = 850;
const EFFECT_DEPTH = 860;
const CARD_DEPTH = 870;

const PRISM = [0xde4c46, 0xec7a30, 0xfce87c, 0x6ab658, 0x4eb2e2, 0x7e52b6] as const;

export const CREDITS: readonly string[] = [
  'POKÉMON ARDÉVAL',
  '',
  'Un fan-jeu non officiel',
  '',
  '— Histoire —',
  'd’après la Bible du jeu',
  '',
  '— Personnages —',
  'Kaël, Hélène, Léo',
  'Sabine, Torin, Nyx',
  'Gérald Fontaine',
  'Pr. Aubépine',
  '',
  '— Champions d’arène —',
  'Gaspard, Mila, Néréa, Ivan Ohm',
  'Samira, Ignace, Hilda, Elio',
  '',
  '— Conseil 4 —',
  'Vipéra, Bastien, Octavia, Azur',
  'Maître Valérian',
  '',
  '— Les Pokémon —',
  '151 Pokémon de 1re génération',
  'Nintendo, Creatures, GAME FREAK',
  '',
  '— Sprites des Méga —',
  'Kidkatt, Larryturbo',
  'Princess-Phoenix',
  '',
  '— Gardiens du Prisme —',
  'anciennement Team Éclipse',
  '',
  '',
  'Merci d’avoir joué !',
];

export class Cinematics {
  private curtain: Phaser.GameObjects.Rectangle | null = null;

  constructor(
    private readonly scene: Phaser.Scene,
    private readonly ui: UiStack,
  ) {}

  private tween(config: Phaser.Types.Tweens.TweenBuilderConfig): Promise<void> {
    return new Promise((resolve) => {
      this.scene.tweens.add({ ...config, onComplete: () => resolve() });
    });
  }

  private wait(ms: number): Promise<void> {
    return new Promise((resolve) => this.scene.time.delayedCall(ms, resolve));
  }

  /** Rectangle plein écran. Remplissage opaque : c'est l'alpha de l'objet qui s'anime, pas celui du remplissage. */
  private rect(color: number, alpha: number, depth: number): Phaser.GameObjects.Rectangle {
    return this.scene.add.rectangle(0, 0, VIEW_WIDTH, VIEW_HEIGHT, color, 1).setOrigin(0, 0).setDepth(depth).setAlpha(alpha);
  }

  get curtainOn(): boolean {
    return this.curtain !== null;
  }

  /** Rideau noir (le texte des dialogues reste visible par-dessus). */
  async setCurtain(on: boolean, ms = 400): Promise<void> {
    if (on) {
      if (this.curtain) return;
      this.curtain = this.rect(0x000000, 0, CURTAIN_DEPTH);
      await this.tween({ targets: this.curtain, alpha: 1, duration: ms });
      return;
    }
    const curtain = this.curtain;
    if (!curtain) return;
    this.curtain = null;
    await this.tween({ targets: curtain, alpha: 0, duration: ms });
    curtain.destroy();
  }

  /** Retire tout effet resté à l'écran (scène interrompue par une défaite). */
  reset(): void {
    this.curtain?.destroy();
    this.curtain = null;
  }

  async flash(color: FlashColor, times = 1): Promise<void> {
    for (let i = 0; i < times; i++) {
      const tint = color === 'white' ? 0xffffff : color === 'red' ? 0xe02020 : PRISM[i % PRISM.length]!;
      const r = this.rect(tint, 0, EFFECT_DEPTH);
      await this.tween({ targets: r, alpha: 0.85, duration: 90, yoyo: true, hold: 40 });
      r.destroy();
    }
  }

  /** Carton de titre : « Acte 2 » puis le nom de l'acte. */
  async actCard(act: string, title: string): Promise<void> {
    const bg = this.rect(0x000000, 0, CARD_DEPTH);
    const top = addText(this.scene, VIEW_WIDTH / 2, VIEW_HEIGHT / 2 - 20, act.toUpperCase(), { color: 0x9aa0b8 })
      .setOrigin(0.5)
      .setDepth(CARD_DEPTH + 1)
      .setAlpha(0);
    // Écrit en double, sauf si le titre est trop long pour l'écran.
    const scale = textWidth('normal', title) * 2 <= VIEW_WIDTH - 12 ? 2 : 1;
    const main = addText(this.scene, VIEW_WIDTH / 2, VIEW_HEIGHT / 2 + 4, title, { scale, color: PALETTE.textLight })
      .setOrigin(0.5)
      .setDepth(CARD_DEPTH + 1)
      .setAlpha(0);
    const line = this.scene.add
      .rectangle(VIEW_WIDTH / 2, VIEW_HEIGHT / 2 + 20, 120, 1, 0xf8b242)
      .setDepth(CARD_DEPTH + 1)
      .setScale(0, 1);
    await this.tween({ targets: bg, alpha: 1, duration: 350 });
    await this.tween({ targets: [top, main], alpha: 1, duration: 450 });
    await this.tween({ targets: line, scaleX: 1, duration: 400 });
    await this.wait(1600);
    await this.tween({ targets: [top, main, line, bg], alpha: 0, duration: 500 });
    for (const o of [bg, top, main, line]) o.destroy();
  }

  /** Les huit badges s'élèvent, tournent, et se fondent en une clé de lumière. */
  async badgesRise(): Promise<void> {
    sfx('solved');
    const cx = VIEW_WIDTH / 2;
    const cy = VIEW_HEIGHT / 2 - 14;
    const gems = Array.from({ length: 8 }, (_, i) => {
      const gem = this.scene.add.graphics().setPosition(cx - 70 + i * 20, VIEW_HEIGHT + 14).setDepth(EFFECT_DEPTH + 1);
      drawBadge(gem, 0, -11, i + 1, true);
      return gem;
    });
    await Promise.all(gems.map((g, i) => this.tween({ targets: g, y: cy + 30, duration: 700, delay: i * 90, ease: 'Sine.easeOut' })));
    const angle = { t: 0 };
    await this.tween({
      targets: angle,
      t: 1,
      duration: 1600,
      ease: 'Sine.easeInOut',
      onUpdate: () => {
        gems.forEach((g, i) => {
          const a = (i / gems.length) * Math.PI * 2 + angle.t * Math.PI * 2;
          const radius = 34 * (1 - angle.t * 0.75);
          const startX = cx - 70 + i * 20;
          g.x = Phaser.Math.Linear(startX, cx + Math.cos(a) * radius, Math.min(1, angle.t * 2));
          g.y = Phaser.Math.Linear(cy + 30, cy + Math.sin(a) * radius, Math.min(1, angle.t * 2));
          g.setScale(1 - angle.t * 0.6);
        });
      },
    });
    const glow = this.scene.add.circle(cx, cy, 4, 0xffffff, 0.95).setDepth(EFFECT_DEPTH + 2);
    await this.tween({ targets: glow, radius: 22, alpha: 0.6, duration: 450 });
    for (const g of gems) g.destroy();
    // La clé : un anneau et une tige de lumière.
    const key = this.scene.add.graphics().setDepth(EFFECT_DEPTH + 3);
    key.lineStyle(2, 0xf8e8a0, 1);
    key.strokeCircle(cx, cy - 8, 6);
    key.fillStyle(0xf8e8a0, 1);
    key.fillRect(cx - 1, cy - 2, 2, 18);
    key.fillRect(cx, cy + 10, 5, 2);
    key.fillRect(cx, cy + 14, 4, 2);
    key.setAlpha(0);
    await this.tween({ targets: key, alpha: 1, duration: 400 });
    await this.tween({ targets: glow, alpha: 0, duration: 500 });
    glow.destroy();
    await this.wait(900);
    await this.flash('white');
    key.destroy();
  }

  /** L'Onde Prisme : anneaux rouges qui balaient l'écran. */
  async prismWave(): Promise<void> {
    sfx('awaken');
    const cx = VIEW_WIDTH / 2;
    const cy = VIEW_HEIGHT / 2;
    const tint = this.rect(0x600010, 0, EFFECT_DEPTH);
    void this.tween({ targets: tint, alpha: 0.35, duration: 300 });
    for (let i = 0; i < 3; i++) {
      const ring = this.scene.add.circle(cx, cy, 6).setStrokeStyle(3, 0xff3040, 1).setDepth(EFFECT_DEPTH + 1);
      this.scene.cameras.main.shake(260, 0.006);
      await this.tween({ targets: ring, radius: 170, alpha: 0, duration: 700, ease: 'Quad.easeOut' });
      ring.destroy();
    }
    await this.tween({ targets: tint, alpha: 0, duration: 400 });
    tint.destroy();
  }

  /** Le starter s'éveille de lui-même : halo arc-en-ciel autour de son sprite. */
  async starterAwaken(species: number): Promise<void> {
    sfx('awaken');
    const cx = VIEW_WIDTH / 2;
    const cy = VIEW_HEIGHT / 2 - 12;
    const shade = this.rect(0x000000, 0, EFFECT_DEPTH);
    await this.tween({ targets: shade, alpha: 0.7, duration: 300 });
    const sprite = this.scene.add
      .image(cx, cy, ensureCreatureTexture(this.scene, species))
      .setScale(spriteScale(1.5))
      .setDepth(EFFECT_DEPTH + 2)
      .setAlpha(0);
    await this.tween({ targets: sprite, alpha: 1, duration: 300 });
    const rings = PRISM.map((color, i) =>
      this.scene.add.circle(cx, cy, 10 + i * 3).setStrokeStyle(2, color, 1).setDepth(EFFECT_DEPTH + 1).setAlpha(0),
    );
    await Promise.all(rings.map((r, i) => this.tween({ targets: r, alpha: 1, radius: 40 + i * 6, duration: 500, delay: i * 80 })));
    await this.tween({ targets: sprite, scale: spriteScale(2), duration: 220, yoyo: true, repeat: 2 });
    await this.flash('prism', 3);
    await Promise.all(rings.map((r) => this.tween({ targets: r, alpha: 0, radius: 120, duration: 600 })));
    for (const r of rings) r.destroy();
    await this.tween({ targets: [sprite, shade], alpha: 0, duration: 500 });
    sprite.destroy();
    shade.destroy();
  }

  /** Réveil de Mew : une lumière dorée envahit l'écran puis se retire. */
  async dawn(): Promise<void> {
    const light = this.rect(0xfff0c0, 0, EFFECT_DEPTH);
    await this.tween({ targets: light, alpha: 0.9, duration: 900, ease: 'Sine.easeIn' });
    await this.wait(500);
    await this.tween({ targets: light, alpha: 0, duration: 1200 });
    light.destroy();
  }

  /**
   * Lever de soleil sur le Mont Zénith : le ciel vire au bleu nuit, puis à l'orange, un disque monte derrière
   * la crête et inonde l'écran ; `atPeak` change la météo de la carte pendant que tout est blanc.
   */
  async sunrise(atPeak: () => void): Promise<void> {
    const night = this.rect(0x101838, 0, EFFECT_DEPTH);
    await this.tween({ targets: night, alpha: 0.75, duration: 900 });
    const glow = this.rect(0xf08040, 0, EFFECT_DEPTH);
    const sun = this.scene.add.circle(VIEW_WIDTH / 2, VIEW_HEIGHT + 26, 24, 0xfff0b0, 1).setDepth(EFFECT_DEPTH + 2);
    const rays = Array.from({ length: 12 }, (_, i) =>
      this.scene.add
        .rectangle(sun.x, sun.y, 220, i % 2 === 0 ? 3 : 1.5, 0xfff0b0, 1)
        .setOrigin(0, 0.5)
        .setAngle(-180 + (i * 180) / 11)
        .setAlpha(0)
        .setDepth(EFFECT_DEPTH + 1),
    );
    sfx('solved');
    await Promise.all([
      this.tween({ targets: glow, alpha: 0.55, duration: 1800 }),
      this.tween({ targets: [sun, ...rays], y: VIEW_HEIGHT / 2 + 24, duration: 2200, ease: 'Sine.easeOut' }),
      this.tween({ targets: rays, alpha: 0.5, duration: 1600, delay: 600 }),
    ]);
    const light = this.rect(0xfff8e0, 0, EFFECT_DEPTH + 3);
    await this.tween({ targets: light, alpha: 1, duration: 800, ease: 'Sine.easeIn' });
    atPeak();
    for (const o of [night, glow, sun, ...rays]) o.destroy();
    await this.wait(500);
    await this.tween({ targets: light, alpha: 0, duration: 1600 });
    light.destroy();
  }

  /** Panthéon : le voile glisse du portrait. On y voit Orion, et le joueur à côté de lui. */
  async portraitUnveiled(): Promise<void> {
    const bg = this.rect(0x181420, 0, CARD_DEPTH);
    await this.tween({ targets: bg, alpha: 1, duration: 500 });
    const width = PORTRAIT_FRAME * 2 + 6;
    const left = (VIEW_WIDTH - width) / 2;
    const top = 26;
    const frame = this.scene.add.graphics().setDepth(CARD_DEPTH + 1);
    frame.fillStyle(0x5e363a, 1).fillRect(left - 7, top - 7, width + 14, PORTRAIT_FRAME + 14);
    frame.fillStyle(0xf8b242, 1).fillRect(left - 5, top - 5, width + 10, PORTRAIT_FRAME + 10);
    frame.fillStyle(0x2e1e52, 1).fillRect(left - 2, top - 2, width + 4, PORTRAIT_FRAME + 4);
    const orion = addPortrait(this.scene, 'orion', left, top).setDepth(CARD_DEPTH + 2);
    const player = addPortrait(this.scene, 'player', left + PORTRAIT_FRAME + 6, top).setDepth(CARD_DEPTH + 2);
    // Le voile : une étoffe sombre à plis, un peu plus grande que le cadre.
    const veil = this.scene.add.graphics().setDepth(CARD_DEPTH + 3);
    veil.fillStyle(0x4a4460, 1).fillRect(left - 10, top - 10, width + 20, PORTRAIT_FRAME + 22);
    veil.fillStyle(0x3a3450, 1);
    for (let x = left - 6; x < left + width + 8; x += 11) veil.fillRect(x, top - 10, 4, PORTRAIT_FRAME + 22);
    veil.fillStyle(0x5e5678, 1).fillRect(left - 10, top - 10, width + 20, 2);
    const plate = addText(this.scene, VIEW_WIDTH / 2, top + PORTRAIT_FRAME + 18, '« Orion — Maître de la Ligue »', { color: 0xf8b242 })
      .setOrigin(0.5, 0)
      .setDepth(CARD_DEPTH + 1)
      .setAlpha(0);
    await this.wait(1100);
    await this.tween({ targets: veil, y: VIEW_HEIGHT, alpha: 0.4, duration: 1100, ease: 'Quad.easeIn' });
    veil.destroy();
    sfx('solved');
    await this.flash('white');
    await this.tween({ targets: plate, alpha: 1, duration: 600 });
    await this.wait(2400);
    await this.tween({ targets: [frame, orion, player, plate, bg], alpha: 0, duration: 700 });
    for (const o of [frame, orion, player, plate, bg]) o.destroy();
  }

  /** Générique : le texte défile sur fond noir ; A accélère. */
  credits(): Promise<void> {
    const bg = this.rect(0x000000, 1, CARD_DEPTH);
    const lines = CREDITS.map((text, i) =>
      addText(this.scene, VIEW_WIDTH / 2, VIEW_HEIGHT + 10 + i * 14, text, {
        scale: i === 0 ? 2 : 1,
        color: text.startsWith('—') ? 0xf8b242 : PALETTE.textLight,
      })
        .setOrigin(0.5, 0)
        .setDepth(CARD_DEPTH + 1),
    );
    const total = VIEW_HEIGHT + 20 + CREDITS.length * 14;
    const scene = this.scene;
    const ui = this.ui;
    return new Promise((resolve) => {
      let offset = 0;
      let speed = 0.022;
      const skipper: Widget = {
        handleInput(controls: Controls) {
          speed = controls.isDown('a') || controls.isDown('b') ? 0.12 : 0.022;
        },
      };
      ui.push(skipper);
      const onUpdate = (_time: number, delta: number) => {
        offset += delta * speed;
        // La dernière ligne s'arrête au centre de l'écran.
        const stop = total - VIEW_HEIGHT / 2 - 10;
        if (offset >= stop) offset = stop;
        lines.forEach((t, i) => t.setY(Math.round((VIEW_HEIGHT + 10 + i * 14 - offset) * ZOOM) / ZOOM));
        if (offset >= stop) {
          scene.events.off(Phaser.Scenes.Events.UPDATE, onUpdate);
          scene.time.delayedCall(2200, () => {
            ui.remove(skipper);
            for (const t of lines) t.destroy();
            bg.destroy();
            resolve();
          });
        }
      };
      scene.events.on(Phaser.Scenes.Events.UPDATE, onUpdate);
    });
  }
}
