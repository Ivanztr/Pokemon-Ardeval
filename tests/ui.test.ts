/**
 * Interface : couleurs prises dans la palette commune, dessins bien formés, police complète,
 * et surtout chaque texte du jeu qui tient dans sa boîte.
 */
import { readFileSync, readdirSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { describe, expect, it, vi } from 'vitest';

// Les écrans importent Phaser, qui a besoin d'un navigateur : ici, seules leurs mesures comptent.
vi.mock('phaser', () => {
  const stub: unknown = new Proxy(class {}, {
    get: (target, key) => (key === 'prototype' ? target.prototype : stub),
  });
  return { default: stub };
});

import { PALETTE_COLORS } from '../data-src/palette';
import { VIEW_WIDTH, PALETTE } from '../src/config';
import { STATUS_COLORS, STATUS_SHORT } from '../src/core/battle/status';
import { memberSpecs, trainerBattle, trainerInfo, trainerRules, trainerTeam } from '../src/core/battle/setup';
import { BattleEngine } from '../src/core/battle/engine';
import { formatAmount, formatMoney } from '../src/core/money';
import { NAME_MAX } from '../src/core/player-name';
import { Rng } from '../src/core/rng';
import { createNewGame } from '../src/state/game-state';
import { fillText } from '../src/core/world/story';
import { sellPrice, shopStock } from '../src/core/inventory/shop';
import { AWAKENINGS, CREATURES, ITEMS, MOVES, REGION, SHOPS, STORY, TERMS, TRAINERS, TYPES, getBiome } from '../src/data';
import { BADGE_TONES } from '../src/ui/badges';
import { BAG_TEXT_WIDTH } from '../src/ui/bag/bag-view';
import { filledPixels } from '../src/ui/bars';
import { ACTION_TONES, AWAKEN_HINTS, BATTLE_ACTIONS, DETAIL_WIDTH, MOVE_LABEL_WIDTH, QUESTION_WIDTH } from '../src/ui/battle/menus';
import { FONTS, type FontName } from '../src/ui/font/glyphs';
import { isDrawable, textWidth, wrapText } from '../src/ui/font/metrics';
import { menuWidth } from '../src/ui/menu';
import { MESSAGE_TEXT_WIDTH } from '../src/ui/message-box';
import { CODEX_TEXT_WIDTH } from '../src/ui/screens/codex-view';
import { REGION_NOTE_WIDTH } from '../src/ui/screens/region-map-view';
import { SUMMARY_TEXT_WIDTH } from '../src/ui/screens/summary-view';
import { SPRITES, SPRITE_COLORS } from '../src/ui/sprites';
import { frenchSpacing } from '../src/ui/text';
import { deleteQuestion, titleEntries } from '../src/ui/title-menu';
import { STATUS_TAG_WIDTH, TYPE_CHIP_WIDTH, TYPE_TAG_WIDTH } from '../src/ui/type-tag';
import { LIST_W } from '../src/scenes/ShopScene';

const ROOT = resolve(import.meta.dirname, '..');
const palette = new Set(PALETTE_COLORS.map((c) => c.toLowerCase()));
const css = (color: number): string => `#${color.toString(16).padStart(6, '0')}`;
const lines = (font: FontName, text: string, width: number): number => wrapText(font, frenchSpacing(text), width).length;
/** Le nom le plus large que le joueur puisse choisir, et l'espèce au nom le plus large. */
const WIDEST_PLAYER = 'M'.repeat(NAME_MAX);
const WIDEST_SPECIES = CREATURES.map((c) => c.name.fr).sort((a, b) => textWidth('normal', b) - textWidth('normal', a))[0]!;
const fill = (text: string): string =>
  fillText(text, { player: WIDEST_PLAYER, starter: WIDEST_SPECIES, partner: WIDEST_SPECIES, rivalStarter: WIDEST_SPECIES, badges: 8 });

/** Toutes les phrases d'un fichier de données, dialogues rangés en JSON dans les cartes compris. */
function sentences(value: unknown): string[] {
  if (typeof value === 'string') {
    if (/^[[{]/.test(value)) {
      try {
        return sentences(JSON.parse(value));
      } catch {
        return [value];
      }
    }
    return value.includes(' ') ? [value] : [];
  }
  if (Array.isArray(value)) return value.flatMap(sentences);
  if (value && typeof value === 'object') return Object.values(value).flatMap(sentences);
  return [];
}

const mapDir = join(ROOT, 'public/maps');
const mapTexts = readdirSync(mapDir).flatMap((f) => sentences(JSON.parse(readFileSync(join(mapDir, f), 'utf8'))));
const spoken = [...sentences(STORY), ...sentences(TRAINERS), ...mapTexts].map(fill);

describe('couleurs de l’interface', () => {
  it('viennent toutes de la palette commune', () => {
    const used: Record<string, string[]> = {
      PALETTE: Object.values(PALETTE).map(css),
      dessins: Object.values(SPRITE_COLORS),
      badges: BADGE_TONES.flat().map(css),
      actions: Object.values(ACTION_TONES).flat().map(css),
      statuts: Object.values(STATUS_COLORS).map(css),
    };
    for (const [name, colors] of Object.entries(used)) {
      expect(colors.filter((c) => !palette.has(c)), name).toEqual([]);
    }
  });

  it('dessine les icônes avec des lignes égales et des lettres connues', () => {
    for (const [name, rows] of Object.entries(SPRITES) as Array<[string, readonly string[]]>) {
      expect(new Set(rows.map((r) => r.length)).size, name).toBe(1);
      expect([...rows.join('')].filter((c) => c !== '.' && !SPRITE_COLORS[c]), name).toEqual([]);
      expect(Math.max(rows.length, rows[0]!.length), name).toBeLessThanOrEqual(12);
    }
  });
});

describe('police', () => {
  it('sait écrire chaque caractère des textes du jeu', () => {
    const texts = [
      ...spoken,
      ...sentences([CREATURES, ITEMS, MOVES, REGION, TERMS, AWAKENINGS]),
      ...CREATURES.map((c) => c.name.fr),
      ...[...ITEMS, ...MOVES, ...TRAINERS, ...TYPES].map((x) => x.name),
    ];
    expect([...new Set(texts.join(''))].filter((c) => c !== '\n' && !isDrawable(c))).toEqual([]);
  });

  it('garde les accents français, en minuscules comme en capitales', () => {
    for (const font of ['normal', 'small'] as const) {
      const missing = [...'àâäçéèêëîïôöùûüœÀÂÇÉÈÊËÎÏÔÙÛÜŒ’«»…'].filter((c) => !FONTS[font].glyphs.has(c));
      expect(missing, font).toEqual([]);
    }
  });

  it('ne laisse jamais un « ? » ou un « ! » seul en début de ligne', () => {
    for (const text of spoken) {
      for (const line of wrapText('normal', frenchSpacing(text), MESSAGE_TEXT_WIDTH)) expect(line).not.toMatch(/^[?!:;»]/);
    }
  });
});

describe('textes dans leurs boîtes', () => {
  it('dialogues : trois lignes au plus', () => {
    expect(spoken.length).toBeGreaterThan(500);
    expect(spoken.filter((t) => lines('normal', t, MESSAGE_TEXT_WIDTH) > 3)).toEqual([]);
  });

  it('messages de combat : trois lignes au plus, contre chaque dresseur', () => {
    const rng = new Rng(2026);
    const said = new Set<string>();
    for (const data of TRAINERS) {
      const team = memberSpecs(data.team);
      const party = trainerTeam([...team].reverse(), rng);
      const engine = new BattleEngine(
        trainerBattle({ party, bag: {} }, trainerInfo(data), trainerTeam(team, rng), trainerRules(null)),
        rng,
      );
      const events = engine.start();
      for (let i = 0; i < 60 && engine.pending.kind !== 'over'; i++) {
        if (engine.pending.kind === 'replace') {
          events.push(...engine.submitReplacement(party.findIndex((c) => c.hp > 0)));
        } else events.push(...engine.submitAction({ kind: 'move', index: rng.int(0, 3), awaken: false }));
      }
      for (const e of events) if (e.kind === 'message') said.add(e.text);
    }
    expect(said.size).toBeGreaterThan(1000);
    expect([...said].filter((t) => lines('normal', t, MESSAGE_TEXT_WIDTH) > 3)).toEqual([]);
  });

  it('Codex : cinq lignes au plus ; objets et attaques : trois', () => {
    expect(CREATURES.filter((c) => lines('small', c.dex.text, CODEX_TEXT_WIDTH) > 5).map((c) => c.name.fr)).toEqual([]);
    expect(ITEMS.filter((i) => lines('normal', i.description, BAG_TEXT_WIDTH) > 3).map((i) => i.name)).toEqual([]);
    expect(MOVES.filter((m) => lines('small', m.description, SUMMARY_TEXT_WIDTH) > 3).map((m) => m.name)).toEqual([]);
  });

  it('menu de combat : noms d’attaques, question et panneau de l’Éveil', () => {
    expect(MOVES.filter((m) => textWidth('small', m.name) > MOVE_LABEL_WIDTH).map((m) => m.name)).toEqual([]);
    expect(lines('normal', `Que doit faire ${WIDEST_SPECIES} ?`, QUESTION_WIDTH)).toBeLessThanOrEqual(3);
    const detail = [...TERMS.awakening.name.split(' '), ...Object.values(AWAKEN_HINTS), 'PP 40/40', 'BLOQUÉE', 'Physique', 'Spécial', 'Statut'];
    // Le texte commence un pixel après le bord du panneau.
    expect(detail.filter((t) => textWidth('small', t) > DETAIL_WIDTH - 1)).toEqual([]);
    expect(BATTLE_ACTIONS.filter((a) => textWidth('small', a.label) > 34).map((a) => a.label)).toEqual([]);
  });

  it('écran titre : menu et question avant de supprimer la partie', () => {
    const state = createNewGame(WIDEST_PLAYER, new Rng(1));
    state.player.playTimeMs = 999 * 3_600_000 + 59 * 60_000;
    const save = { ok: true as const, migratedFrom: null, save: { version: 1, savedAt: '', state } };
    expect(menuWidth(titleEntries(save))).toBeLessThanOrEqual(VIEW_WIDTH);
    for (const s of [save, { ok: false as const, error: '' }]) expect(lines('normal', deleteQuestion(s), MESSAGE_TEXT_WIDTH)).toBeLessThanOrEqual(3);
  });

  it('étiquettes de type et de statut', () => {
    expect(TYPES.filter((t) => textWidth('small', t.name) > TYPE_TAG_WIDTH - 2).map((t) => t.name)).toEqual([]);
    expect(TYPES.filter((t) => textWidth('small', t.short) > TYPE_CHIP_WIDTH - 2).map((t) => t.short)).toEqual([]);
    expect([...Object.values(STATUS_SHORT), 'K.O.'].filter((t) => textWidth('small', t) > STATUS_TAG_WIDTH - 2)).toEqual([]);
  });

  it('fenêtres d’état : le nom, le losange de l’Éveil et le niveau 100 tiennent sur une ligne', () => {
    // En combat, une créature Éveillée garde son nom : seul le losange s'ajoute.
    const names = CREATURES.map((c) => c.name.fr);
    // Fenêtre de 112 pixels : 7 de marge, 9 pour le losange, 6 de marge à droite.
    const room = 112 - 7 - 9 - 6 - textWidth('small', 'N.100');
    expect(names.filter((n) => textWidth('normal', n) > room)).toEqual([]);
  });

  it('listes de la boutique, du sac et du choix d’une attaque', () => {
    const goods = SHOPS.flatMap((s) => shopStock(s.id)).map((i) => ({ label: i.name, right: formatAmount(i.price) }));
    expect(goods.filter((g) => menuWidth([g]) > LIST_W)).toEqual([]);
    const moves = MOVES.map((m) => ({ label: m.name, right: `PP ${m.pp}/${m.pp}` }));
    expect(moves.filter((m) => menuWidth([m]) > VIEW_WIDTH)).toEqual([]);
    const sold = ITEMS.map((i) => `${i.name}  ×99 ${formatMoney(sellPrice(i))}`);
    expect(sold.filter((t) => textWidth('normal', t) > BAG_TEXT_WIDTH - 24)).toEqual([]);
  });

  it('carte de la région : deux lignes par lieu, avec le biome au bout de la seconde', () => {
    const crowded = REGION.spots.filter((s) => {
      const [, second = '', ...more] = wrapText('small', frenchSpacing(s.note), REGION_NOTE_WIDTH);
      const used = second === '' ? 0 : textWidth('small', second) + 8;
      return more.length > 0 || used + textWidth('small', getBiome(s.biome).name) > REGION_NOTE_WIDTH;
    });
    expect(crowded.map((s) => s.name)).toEqual([]);
  });
});

describe('barres', () => {
  it('se remplit au pixel, sans jamais paraître vide tant qu’il reste un PV', () => {
    expect(filledPixels(62, 1)).toBe(60);
    expect(filledPixels(62, 0.5)).toBe(30);
    expect(filledPixels(62, 0.001)).toBe(1);
    expect(filledPixels(62, 0)).toBe(0);
    expect(filledPixels(62, 3)).toBe(60);
  });
});
