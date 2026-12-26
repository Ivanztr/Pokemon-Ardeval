/**
 * Génère src/data/*.json, public/maps, public/tilesets, public/sprites et docs/generated/*.md à partir de
 * data-src/ (dont les sprites PNG de data-src/sprites).
 *
 *   npm run build:data   génère et écrit les fichiers
 *   npm run check:data   vérifie seulement que les fichiers sur disque sont à jour (CI)
 *   --partial            (développement) un dresseur ou une zone pas encore placé n'est qu'un avertissement
 *
 * S'arrête avec le code 1 si une donnée est incohérente.
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDataset } from './lib/derive';
import { bestiaryMarkdown, itemsMarkdown, movesMarkdown, typesMarkdown } from './lib/report';
import { validateDataset } from './lib/validate';
import { buildCreatureSprites } from './lib/creatures/render';
import { buildMusic } from './lib/audio/build-music';
import { buildPortraits } from './lib/portraits/render';
import { BIOME_IDS } from '../data-src/world/biomes';
import { buildWorld } from './lib/world/build-world';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const checkOnly = process.argv.includes('--check');
const partial = process.argv.includes('--partial');
/** Erreurs tolérées avec --partial : la région se construit carte par carte. */
const PARTIAL_TOLERATED = [
  /placé sur aucune carte$/,
  /utilisée par aucune carte$/,
  /carte voisine inconnue$/,
];

const json = (value: unknown) => `${JSON.stringify(value, null, 2)}\n`;

function isUpToDate(path: string, content: string | Buffer): boolean {
  const file = resolve(ROOT, path);
  if (!existsSync(file)) return false;
  return typeof content === 'string' ? readFileSync(file, 'utf8') === content : readFileSync(file).equals(content);
}

function main(): number {
  const ds = buildDataset();
  const { errors, warnings } = validateDataset(ds);
  const world = buildWorld(ds);
  const sprites = buildCreatureSprites(
    ds.creatures.map((c) => c.id),
    ds.awakenings.map((a) => ({ id: a.id, species: a.species })),
  );
  errors.push(...sprites.errors);
  const portraits = buildPortraits(errors);
  const music = buildMusic(BIOME_IDS, errors);
  for (const e of world.errors) {
    if (partial && PARTIAL_TOLERATED.some((re) => re.test(e))) warnings.push(`(partiel) ${e}`);
    else errors.push(e);
  }
  warnings.push(...world.warnings);

  for (const w of warnings) console.warn(`⚠ ${w}`);
  if (errors.length > 0) {
    for (const e of errors) console.error(`✖ ${e}`);
    console.error(`\n${errors.length} erreur(s) : aucun fichier écrit.`);
    return 1;
  }

  const outputs: Record<string, string | Buffer> = {
    'src/data/meta.json': json(ds.meta),
    'src/data/types.json': json(ds.types),
    'src/data/moves.json': json(ds.moves),
    'src/data/creatures.json': json(ds.creatures),
    'src/data/awakenings.json': json(ds.awakenings),
    'src/data/abilities.json': json(ds.abilities),
    'src/data/machines.json': json(ds.machines),
    'src/data/items.json': json(ds.items),
    'src/data/shops.json': json(ds.shops),
    'src/data/natures.json': json(ds.natures),
    'src/data/terms.json': json(ds.terms),
    'docs/generated/bestiaire.md': bestiaryMarkdown(ds),
    'docs/generated/attaques.md': movesMarkdown(ds),
    'docs/generated/types.md': typesMarkdown(ds),
    'docs/generated/objets.md': itemsMarkdown(ds),
    ...world.outputs,
    ...sprites.outputs,
    'src/data/music.json': json(music),
    'src/data/portraits.json': json(portraits.data),
    'public/sprites/portraits.png': portraits.png,
  };

  if (checkOnly) {
    const stale = Object.entries(outputs)
      .filter(([path, content]) => !isUpToDate(path, content))
      .map(([path]) => path);
    if (stale.length > 0) {
      console.error('✖ Fichiers générés absents ou périmés (lancez npm run build:data) :');
      for (const p of stale) console.error(`  - ${p}`);
      return 1;
    }
    console.log(`✔ Données valides et à jour (${Object.keys(outputs).length} fichiers).`);
    return 0;
  }

  let written = 0;
  for (const [path, content] of Object.entries(outputs)) {
    if (isUpToDate(path, content)) continue;
    const file = resolve(ROOT, path);
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, content);
    written++;
    if (!path.startsWith('public/')) console.log(`  écrit ${relative(ROOT, file)}`);
  }
  const c = ds.meta.counts;
  const w = world.counts;
  console.log(
    `✔ ${c.creatures} créatures, ${c.moves} attaques, ${c.awakenings} formes Éveillées, ` +
      `${c.machines} machines, ${c.abilities} talents, ${c.items} objets, ${c.shops} boutiques.`,
  );
  console.log(`✔ Monde : ${w.maps} cartes, ${w.biomes} jeux de tuiles, ${w.zones} zones de rencontres, ${w.trainers} dresseurs, ${w.events} scènes d’histoire.`);
  console.log(`  ${written} fichier(s) mis à jour sur ${Object.keys(outputs).length}.`);
  return 0;
}

process.exit(main());
