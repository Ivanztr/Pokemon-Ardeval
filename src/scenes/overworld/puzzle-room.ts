/**
 * Énigmes d'arène sur la carte (phase 7) : leviers, tuiles conditionnelles, dalles gravées et
 * sables mouvants. La logique pure est dans src/core/world/puzzles.ts.
 */
import { sfx } from '../../systems/audio/player';
import { checkCondition } from '../../core/world/conditions';
import { behaviorAt, type WorldMapData } from '../../core/world/map-model';
import {
  applyOverlays,
  plateAt,
  platesOf,
  plateStep,
  puzzleFlag,
  quicksandReturn,
  switchToggle,
  type SwitchObject,
} from '../../core/world/puzzles';
import { TILES } from '../../core/world/tiles';
import { sayAll, type WorldHost } from './host';

export class PuzzleRoom {
  /** Tuiles de la carte avant les calques (pour revenir en arrière). */
  private base: number[] = [];
  /** Avancée dans chaque groupe de dalles (remise à zéro en quittant la salle). */
  private readonly progress = new Map<string, number>();

  constructor(private readonly host: WorldHost) {}

  private holds = (cond: string): boolean => checkCondition(this.host.conditionState(), cond);

  private isOn(map: WorldMapData, group: string): boolean {
    return this.host.state.flags[puzzleFlag(map.id, group)] === true;
  }

  /** Nouvelle carte, avant son dessin : calques appliqués, dalles déjà réussies allumées. */
  enter(map: WorldMapData): void {
    this.base = [...map.tiles];
    this.progress.clear();
    applyOverlays(map, this.base, this.holds);
    const lit = TILES.findIndex((t) => t.kind === 'plateLit');
    for (const o of map.objects) {
      if (o.type === 'plate' && this.isOn(map, o.group)) map.tiles[o.y * map.width + o.x] = lit;
    }
  }

  /** Après un changement de drapeau : les tuiles conditionnelles suivent, à l'écran aussi. */
  refresh(): void {
    const map = this.host.map;
    for (const c of applyOverlays(map, this.base, this.holds)) this.host.view.setTile(map, c.x, c.y, TILES[c.index]!.kind);
  }

  /** A devant un levier, une fleur, un interrupteur. */
  async toggle(sw: SwitchObject): Promise<void> {
    sfx('switch');
    const map = this.host.map;
    const next = switchToggle(sw, this.isOn(map, sw.group));
    if (next === null) {
      await sayAll(this.host, sw.done);
      return;
    }
    if (next) this.host.state.flags[puzzleFlag(map.id, sw.group)] = true;
    else delete this.host.state.flags[puzzleFlag(map.id, sw.group)];
    await sayAll(this.host, sw.text);
    this.host.refreshWorld();
  }

  /**
   * Après un pas (et ses glissades) : sables mouvants, puis dalles.
   * Retourne true si le joueur a été renvoyé à l'entrée.
   */
  async afterStep(): Promise<boolean> {
    const host = this.host;
    const map = host.map;
    const { x, y } = host.player;
    if (behaviorAt(map, x, y) === 'quicksand') {
      sfx('fall');
      await host.kit.say('Le sable se dérobe sous vos pieds ! Vous vous enfoncez…');
      const back = quicksandReturn(map);
      if (back) await host.teleport({ map: map.id, x: back.x, y: back.y }, 'up');
      await host.kit.say('…et vous voilà recraché à l’entrée de la salle.');
      return true;
    }
    const plate = plateAt(map, x, y);
    if (!plate || this.isOn(map, plate.group)) return false;
    const plates = platesOf(map, plate.group);
    const r = plateStep(this.progress.get(plate.group) ?? 0, plate.order, plates.length);
    if (r.result === 'wrong') {
      this.progress.set(plate.group, 0);
      for (const p of plates) host.view.setTile(map, p.x, p.y, TILES[this.base[p.y * map.width + p.x] ?? 0]!.kind);
      sfx('wrong');
      await host.kit.say('La dalle s’assombrit dans un grondement… Toutes les dalles s’éteignent.');
      return false;
    }
    this.progress.set(plate.group, r.progress);
    host.view.setTile(map, x, y, 'plateLit');
    if (r.result === 'done') {
      host.state.flags[puzzleFlag(map.id, plate.group)] = true;
      sfx('solved');
      await host.kit.say('Les dalles brillent toutes ensemble ! Un mécanisme se met en marche…');
      host.refreshWorld();
    }
    return false;
  }
}
