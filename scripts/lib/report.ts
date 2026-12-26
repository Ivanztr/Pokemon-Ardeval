/** Génère la documentation lisible (docs/generated/) à partir du jeu de données. */
import type { Dataset } from '../../src/data/schema';
import { evolutionText, moveEffectSummary } from './effects-text';

const GROWTH: Record<string, string> = {
  fast: 'Rapide',
  medium_fast: 'Moyenne',
  medium_slow: 'Parabolique',
  slow: 'Lente',
};

const CATEGORY: Record<string, string> = {
  physical: 'Physique',
  special: 'Spéciale',
  status: 'Statut',
};

const HEADER =
  '<!-- Fichier généré par `npm run build:data` à partir de data-src/. Ne pas modifier à la main. -->\n\n';

export function bestiaryMarkdown(ds: Dataset): string {
  const typeName = new Map(ds.types.map((t) => [t.id, t.name]));
  const moveName = new Map(ds.moves.map((m) => [m.id, m.name]));
  const itemName = (id: string) => ds.items.find((i) => i.id === id)?.name ?? id;
  const byId = new Map(ds.creatures.map((c) => [c.id, c]));
  const types = (list: readonly string[]) => list.map((t) => typeName.get(t as never) ?? t).join(' / ');

  const lines: string[] = [];
  lines.push(`# Codex d'Ardéval : les ${ds.creatures.length} ${ds.terms.creature.plural}`);
  lines.push('');
  lines.push(
    "Chaque numéro reprend le rôle du même numéro dans le tableur d'équilibrage (onglets Pokédex, Rencontres, Dresseurs).",
  );
  lines.push('');
  lines.push('| N° | Nom | Nom anglais | Types | PV | Atq | Déf | AtqSpé | DéfSpé | Vit | Total | Évolution | Capture | Croissance |');
  lines.push('|---:|---|---|---|---:|---:|---:|---:|---:|---:|---:|---|---:|---|');
  for (const c of ds.creatures) {
    const evo =
      c.evolutions
        .map((e) => evolutionText(e, byId.get(e.to)?.name.fr ?? `n° ${e.to}`, itemName))
        .join(', ') || '—';
    const s = c.baseStats;
    lines.push(
      `| ${c.id} | ${c.name.fr} | ${c.name.en} | ${types(c.types)} | ${s.hp} | ${s.atk} | ${s.def} | ${s.spa} | ${s.spd} | ${s.spe} | ${c.bst} | ${evo} | ${c.catchRate} | ${GROWTH[c.growthRate]} |`,
    );
  }

  lines.push('');
  lines.push(`## Formes Éveillées (${ds.terms.awakening.name})`);
  lines.push('');
  lines.push('| Forme | Types | PV | Atq | Déf | AtqSpé | DéfSpé | Vit | Total | Talent | Gemme | Obtention |');
  lines.push('|---|---|---:|---:|---:|---:|---:|---:|---:|---|---|---|');
  const abilityName = new Map(ds.abilities.map((a) => [a.id, a.name]));
  for (const a of ds.awakenings) {
    const s = a.baseStats;
    lines.push(
      `| ${a.name} | ${types(a.types)} | ${s.hp} | ${s.atk} | ${s.def} | ${s.spa} | ${s.spd} | ${s.spe} | ${a.bst} | ${abilityName.get(a.ability) ?? a.ability} | ${a.gem.name} | ${a.obtain} |`,
    );
  }

  lines.push('');
  lines.push('## Talents');
  lines.push('');
  for (const a of ds.abilities) lines.push(`- **${a.name}** : ${a.description}`);

  lines.push('');
  lines.push('## Natures');
  lines.push('');
  lines.push('| Nature | ×1,1 | ×0,9 |');
  lines.push('|---|---|---|');
  const statName: Record<string, string> = { atk: 'Atq', def: 'Déf', spa: 'AtqSpé', spd: 'DéfSpé', spe: 'Vit' };
  for (const n of ds.natures) {
    lines.push(`| ${n.name} | ${n.up ? statName[n.up] : '—'} | ${n.down ? statName[n.down] : '—'} |`);
  }

  lines.push('');
  lines.push('## Fiches détaillées');
  for (const c of ds.creatures) {
    lines.push('');
    lines.push(`### ${c.id}. ${c.name.fr}`);
    lines.push('');
    lines.push(`*${types(c.types)} · ${c.dex.heightM} m · ${c.dex.weightKg} kg* — ${c.dex.text}`);
    lines.push('');
    lines.push(`- Par niveau : ${c.learnset.map((e) => `${e.level} ${moveName.get(e.move)}`).join(', ')}`);
    lines.push(`- Machines : ${c.machines.length > 0 ? c.machines.join(', ') : 'aucune'}`);
    const ev = Object.entries(c.evYield)
      .map(([k, v]) => `${v} ${k.toUpperCase()}`)
      .join(', ');
    lines.push(`- XP de base ${c.baseXp} · EV : ${ev}`);
  }
  lines.push('');
  return HEADER + lines.join('\n');
}

export function movesMarkdown(ds: Dataset): string {
  const typeName = new Map(ds.types.map((t) => [t.id, t.name]));
  const learners = new Map<string, number>();
  for (const c of ds.creatures) {
    const set = new Set<string>(c.learnset.map((e) => e.move));
    for (const id of c.machines) {
      const move = ds.machines.find((m) => m.id === id)?.move;
      if (move) set.add(move);
    }
    for (const m of set) learners.set(m, (learners.get(m) ?? 0) + 1);
  }

  const lines: string[] = [];
  lines.push(`# Les ${ds.moves.length} attaques d'Ardéval`);
  lines.push('');
  lines.push('| Nom | Type | Catégorie | Puiss. | Préc. | PP | Effet | Machine | Créatures |');
  lines.push('|---|---|---|---:|---:|---:|---|---|---:|');
  for (const m of ds.moves) {
    lines.push(
      `| ${m.name} | ${typeName.get(m.type)} | ${CATEGORY[m.category]} | ${m.power ?? '—'} | ${m.accuracy ?? '—'} | ${m.pp} | ${moveEffectSummary(m)} | ${m.machine ?? ''} | ${learners.get(m.id) ?? 0} |`,
    );
  }

  lines.push('');
  lines.push(`## ${ds.terms.machines.technique}s et ${ds.terms.machines.field}s`);
  lines.push('');
  lines.push('| Machine | Attaque | Règle de compatibilité | Usage sur la carte |');
  lines.push('|---|---|---|---|');
  const ruleText: Record<string, string> = {
    universal: 'Toutes les créatures',
    finals: 'Formes finales',
    type: "Type de l'attaque ou couverture de la famille",
    physical: 'Atq ≥ AtqSpé',
    special: 'AtqSpé ≥ Atq',
    explicit: 'Liste explicite',
    field: 'Règle de DE',
  };
  const useText: Record<string, string> = {
    cut: 'Couper les arbustes',
    flash: 'Éclairer les grottes',
    surf: "Traverser l'eau",
    strength: 'Pousser les rochers',
    fly: 'Voyager vers une ville visitée',
  };
  const moveName = new Map(ds.moves.map((m) => [m.id, m.name]));
  for (const m of ds.machines) {
    const use = m.field ? `${useText[m.field.use]} (badge ${m.field.badge})` : '';
    lines.push(`| ${m.id} | ${moveName.get(m.move)} | ${ruleText[m.rule]} | ${use} |`);
  }
  lines.push('');
  return HEADER + lines.join('\n');
}

/** Table des types : grille 18 × 18 et résumé attaque / défense de chaque type. */
export function typesMarkdown(ds: Dataset): string {
  const name = new Map(ds.types.map((t) => [t.id, t.name]));
  const names = (list: readonly string[]) => (list.length > 0 ? list.map((id) => name.get(id as never) ?? id).join(', ') : '—');
  const factor = (attacker: Dataset['types'][number], defender: string): string => {
    if (attacker.superEffective.includes(defender as never)) return '2';
    if (attacker.notVeryEffective.includes(defender as never)) return '½';
    if (attacker.noEffect.includes(defender as never)) return '0';
    return '·';
  };

  const lines: string[] = [];
  lines.push('# Table des types');
  lines.push('');
  lines.push('Lignes : type de l’attaque. Colonnes : type du défenseur.');
  lines.push('`2` super efficace (×2) · `½` pas très efficace (×0,5) · `0` aucun effet (×0) · `·` neutre (×1).');
  lines.push('Contre un double type, les deux multiplicateurs se multiplient : ×4, ×2, ×1, ×0,5, ×0,25 ou ×0.');
  lines.push('');
  lines.push(`| Attaque ↓ / Défense → | ${ds.types.map((t) => t.short).join(' | ')} |`);
  lines.push(`| --- | ${ds.types.map(() => ':-:').join(' | ')} |`);
  for (const attacker of ds.types) {
    lines.push(`| **${attacker.name}** | ${ds.types.map((d) => factor(attacker, d.id)).join(' | ')} |`);
  }
  lines.push('');
  lines.push('## Résumé par type');
  lines.push('');
  lines.push('| Type | Attaque ×2 contre | Attaque ×0,5 contre | Sans effet contre | Faible à (×2) | Résiste à (×0,5) | Immunisé contre |');
  lines.push('| --- | --- | --- | --- | --- | --- | --- |');
  for (const t of ds.types) {
    const weakTo = ds.types.filter((a) => a.superEffective.includes(t.id)).map((a) => a.id);
    const resists = ds.types.filter((a) => a.notVeryEffective.includes(t.id)).map((a) => a.id);
    const immune = ds.types.filter((a) => a.noEffect.includes(t.id)).map((a) => a.id);
    lines.push(
      `| **${t.name}** | ${names(t.superEffective)} | ${names(t.notVeryEffective)} | ${names(t.noEffect)} | ` +
        `${names(weakTo)} | ${names(resists)} | ${names(immune)} |`,
    );
  }
  lines.push('');
  return HEADER + lines.join('\n');
}

const POCKET_TITLES: Record<string, string> = {
  items: 'Objets',
  balls: 'Sphères',
  machines: 'DT/DE',
  gems: "Gemmes d'Éveil",
  key: 'Objets rares',
};

const STATUS_FR: Record<string, string> = {
  brn: 'brûlure',
  frz: 'gel',
  par: 'paralysie',
  psn: 'poison',
  tox: 'poison grave',
  slp: 'sommeil',
};

const STAT_FR: Record<string, string> = {
  hp: 'PV',
  atk: 'Attaque',
  def: 'Défense',
  spa: 'Attaque Spéciale',
  spd: 'Défense Spéciale',
  spe: 'Vitesse',
  acc: 'Précision',
  eva: 'Esquive',
};

/** Effet d'un objet en quelques mots. */
function itemEffectText(item: Dataset['items'][number]): string {
  const e = item.effect;
  if (!e) {
    if (item.category === 'evolution') return 'évolution';
    if (item.category === 'awakening_gem') return 'à tenir (Éveil Prisme)';
    if (item.category === 'machine') return 'apprend une attaque';
    return '—';
  }
  switch (e.kind) {
    case 'ball':
      return e.guaranteed ? 'capture assurée' : `capture ×${String(e.catchMultiplier).replace('.', ',')}`;
    case 'heal':
      return `${e.hp === 'full' ? 'tous les PV' : `+${e.hp} PV`}${e.cureStatus ? ' + statut' : ''}`;
    case 'cure':
      return e.statuses === 'all' ? 'tous les statuts' : e.statuses.map((s) => STATUS_FR[s] ?? s).join(', ');
    case 'revive':
      return e.fraction >= 1 ? 'ranime, tous les PV' : 'ranime, moitié des PV';
    case 'pp':
      return `${e.amount === 'full' ? 'tous les PP' : `+${e.amount} PP`} ${e.allMoves ? 'à chaque attaque' : 'à une attaque'}`;
    case 'battleStat':
      return `combat : ${STAT_FR[e.stat] ?? e.stat} +${e.stages}`;
    case 'critBoost':
      return 'combat : critiques plus probables';
    case 'guard':
      return `combat : stats protégées ${e.turns} tours`;
    case 'ev':
      return `+${e.amount} EV ${STAT_FR[e.stat] ?? e.stat}`;
    case 'ppUp':
      return 'PP max +20 % (3 fois)';
    case 'levelUp':
      return '+1 niveau';
  }
}

const money = (n: number) => (n > 0 ? n.toLocaleString('fr-FR').replace(/ | /g, ' ') : '—');

export function itemsMarkdown(ds: Dataset): string {
  const lines: string[] = [];
  lines.push('# Objets et boutiques');
  lines.push('');
  lines.push('Prix en pièces. Revente : la moitié du prix. « — » : ni vendu en boutique, ni revendable.');
  for (const pocket of Object.keys(POCKET_TITLES)) {
    const items = ds.items.filter((i) => i.pocket === pocket);
    lines.push('');
    lines.push(`## ${POCKET_TITLES[pocket]} (${items.length})`);
    lines.push('');
    lines.push('| Objet | Effet | Prix | Revente | Description |');
    lines.push('| --- | --- | --: | --: | --- |');
    for (const i of items) {
      lines.push(`| ${i.name} | ${itemEffectText(i)} | ${money(i.price)} | ${money(Math.floor(i.price / 2))} | ${i.description} |`);
    }
  }
  const itemName = new Map(ds.items.map((i) => [i.id, i.name]));
  lines.push('');
  lines.push('## Boutiques');
  lines.push('');
  lines.push('| # | Ville | Stock |');
  lines.push('| --: | --- | --- |');
  for (const shop of [...ds.shops].sort((a, b) => a.order - b.order)) {
    lines.push(`| ${shop.order} | ${shop.city} | ${shop.stock.map((id) => itemName.get(id) ?? id).join(', ')} |`);
  }
  lines.push('');
  return HEADER + lines.join('\n');
}
