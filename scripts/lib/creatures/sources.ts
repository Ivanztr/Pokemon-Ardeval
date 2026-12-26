/**
 * Images d'origine des sprites, fournies en PNG dans data-src/sprites :
 * - pokemon/face et pokemon/dos : « 001 Bulbizarre.png »…, 64 × 64 (le numéro en tête de nom suffit) ;
 * - mega/face et mega/dos : « 003 Mega Florizarre.png »…, 32 × 32, agrandies deux fois.
 * Pour changer un sprite : remplacer son fichier, puis lancer `npm run build:data`.
 */
import { readdirSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { readPng, type PngPixels } from '../world/png';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../../../data-src/sprites');

export type View = 'face' | 'dos';

/** Fichier de chaque forme Méga (data-src/awakenings.ts). */
export const MEGA_FILES: Record<string, string> = {
  moundbrock_awakened: '003 Mega Florizarre',
  pyroram_forge: '006 Mega Dracaufeu X',
  pyroram_solar: '006 Mega Dracaufeu Y',
  diveropus_awakened: '009 Mega Tortank',
  pincerwig_awakened: '015 Mega Dardargnan',
  highsoar_awakened: '018 Mega Roucarnage',
  hareacle_awakened: '065 Mega Alakazam',
  pearlmit_awakened: '080 Mega Flagadoss',
  miasmire_awakened: '094 Mega Ectoplasma',
  mopossum_awakened: '115 Mega Kangourex',
  acridor_awakened: '127 Mega Scarabrute',
  abysspike_awakened: '130 Mega Leviator',
  fossifly_awakened: '142 Mega Ptera',
  syntherion_blade: '150 Mega Mewtwo X',
  syntherion_mind: '150 Mega Mewtwo Y',
};

/** Fichiers d'un dossier, par numéro de Pokémon. */
function byNumber(dir: string): Map<number, string[]> {
  const out = new Map<number, string[]>();
  for (const file of readdirSync(dir).filter((f) => f.endsWith('.png')).sort()) {
    const id = Number.parseInt(file, 10);
    out.set(id, [...(out.get(id) ?? []), join(dir, file)]);
  }
  return out;
}

export interface SpriteSources {
  /** Image d'un Pokémon ; null si le fichier manque. */
  pokemon(id: number, view: View): PngPixels | null;
  mega(awakeningId: string, view: View): PngPixels | null;
  errors: string[];
}

export function loadSources(): SpriteSources {
  const errors: string[] = [];
  const files = { face: byNumber(join(ROOT, 'pokemon/face')), dos: byNumber(join(ROOT, 'pokemon/dos')) };
  for (const view of ['face', 'dos'] as const) {
    for (const [id, list] of files[view]) if (list.length > 1) errors.push(`Sprites : deux images de ${view} pour le n° ${id}`);
  }
  const megas = {
    face: new Set(readdirSync(join(ROOT, 'mega/face'))),
    dos: new Set(readdirSync(join(ROOT, 'mega/dos'))),
  };
  return {
    errors,
    pokemon: (id, view) => {
      const file = files[view].get(id)?.[0];
      return file ? readPng(file) : null;
    },
    mega: (awakeningId, view) => {
      const file = `${MEGA_FILES[awakeningId]}.png`;
      return megas[view].has(file) ? readPng(join(ROOT, 'mega', view, file)) : null;
    },
  };
}
