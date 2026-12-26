/**
 * Rapport du monde : docs/generated/monde.md (cartes, rencontres, dresseurs), régénéré à chaque build.
 */
import type { Dataset, EncounterTableMethod, EncounterZoneData, TrainerData } from '../../../src/data/schema';
import type { CompiledMap } from './compile-map';

const METHOD_NAMES: Record<EncounterTableMethod, string> = {
  grass: 'Herbes',
  cave: 'Grotte',
  surf: 'Surf',
  old: 'Canne',
  good: 'Super Canne',
  super: 'Méga Canne',
  safari: 'Safari',
};

const KIND_NAMES = { city: 'Ville', route: 'Route', dungeon: 'Donjon', interior: 'Intérieur' } as const;

export function worldMarkdown(ds: Dataset, maps: CompiledMap[], zones: EncounterZoneData[], trainers: TrainerData[]): string {
  const name = (n: number) => ds.creatures.find((c) => c.id === n)?.name.fr ?? `n° ${n}`;
  const placeOf = new Map<string, string>();
  for (const { model } of maps) for (const o of model.objects) if (o.type === 'trainer') placeOf.set(o.trainer, model.name);
  const out: string[] = [];
  out.push('# Monde d’Ardéval (généré)', '');
  out.push('Fichier généré par `npm run build:data` à partir de data-src/world/. Ne pas modifier à la main.', '');

  out.push(`## Cartes (${maps.length})`, '');
  out.push('| Carte | Nom | Type | Biome | Rencontres | Météo | Effets | Taille |', '| --- | --- | --- | --- | --- | --- | --- | --- |');
  for (const { model } of maps) {
    out.push(
      `| ${model.id} | ${model.name} | ${KIND_NAMES[model.kind]} | ${model.biome} | ${model.encounters ?? '—'} | ${model.weather ?? '—'} | ${model.effects.join(', ') || '—'} | ${model.width} × ${model.height} |`,
    );
  }
  out.push('');

  out.push(`## Rencontres sauvages (${zones.length} zones, onglet Rencontres du tableur)`, '');
  for (const zone of zones) {
    out.push(`### ${zone.name} (${zone.biome})`, '');
    out.push('| Méthode | Pokémon | Niveaux | Taux |', '| --- | --- | --- | --- |');
    for (const [method, slots] of Object.entries(zone.tables) as Array<[EncounterTableMethod, NonNullable<EncounterZoneData['tables'][EncounterTableMethod]>]>) {
      for (const s of slots) out.push(`| ${METHOD_NAMES[method]} | ${name(s.species)} | ${s.min}–${s.max} | ${s.rate} % |`);
    }
    for (const s of zone.statics) out.push(`| Statique | ${name(s.species)} | ${s.level} | — |`);
    out.push('');
  }

  out.push(`## Dresseurs (${trainers.length})`, '');
  out.push('| Dresseur | Lieu | Équipe | Source |', '| --- | --- | --- | --- |');
  for (const t of trainers) {
    const team = t.team.map((m) => `${name(m.species)} ${m.level}${m.heldItem?.startsWith('gem_') ? ' (Éveil)' : ''}`).join(', ');
    out.push(`| ${t.title} ${t.name} | ${placeOf.get(t.id) ?? '—'} | ${team} | ${t.source === 'spreadsheet' ? 'tableur' : 'nouveau'} |`);
  }
  out.push('');
  return out.join('\n');
}
