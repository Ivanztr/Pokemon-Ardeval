/**
 * Vérifie la cohérence du jeu de données généré.
 * Une erreur bloque la génération ; un avertissement est seulement affiché.
 */
import { STAT_KEYS, TYPE_IDS, type Dataset, type MoveEffect } from '../../src/data/schema';
import { validateItems } from './validate-items';

export interface ValidationResult {
  errors: string[];
  warnings: string[];
}

const EXPECTED = {
  types: 18,
  moves: 165,
  creatures: 151,
  awakenings: 15,
  abilities: 14,
  techniqueMachines: 50,
  fieldMachines: 5,
  natures: 25,
};

/** Effets qui infligent des dégâts sans puissance fixe. */
const POWERLESS_DAMAGE: ReadonlyArray<MoveEffect['kind']> = [
  'ohko',
  'fixedDamage',
  'levelDamage',
  'randomLevelDamage',
  'halveHp',
  'counter',
  'bide',
];

/**
 * Table d'efficacité moderne (18 × 18 = 324 cases) : 51 cases à ×2, 61 à ×0,5, 8 à ×0,
 * et 204 neutres. Un écart signale une case oubliée ou mal recopiée.
 */
const EXPECTED_CHART = { superEffective: 51, notVeryEffective: 61, noEffect: 8 };

function validateTypeChart(ds: Dataset, err: (msg: string) => void): void {
  const known = new Set<string>(TYPE_IDS);
  const order = ds.types.map((t) => t.id).join(',');
  if (order !== TYPE_IDS.join(',')) err("Les types doivent suivre l'ordre de TYPE_IDS.");
  const shorts = ds.types.map((t) => t.short);
  if (new Set(shorts).size !== shorts.length) err('Abréviations de type en double.');
  const totals = { superEffective: 0, notVeryEffective: 0, noEffect: 0 };
  for (const t of ds.types) {
    if (t.short.length < 2 || t.short.length > 3) err(`Type ${t.id} : abréviation de 2 ou 3 lettres attendue.`);
    if (!/^#[0-9A-F]{6}$/i.test(t.color)) err(`Type ${t.id} : couleur ${t.color} invalide.`);
    const seen = new Set<string>();
    for (const list of ['superEffective', 'notVeryEffective', 'noEffect'] as const) {
      totals[list] += t[list].length;
      for (const target of t[list]) {
        if (!known.has(target)) err(`Type ${t.id} : type défenseur inconnu ${target}.`);
        if (seen.has(target)) err(`Type ${t.id} : ${target} figure deux fois dans la table.`);
        seen.add(target);
      }
    }
  }
  for (const list of ['superEffective', 'notVeryEffective', 'noEffect'] as const) {
    if (totals[list] !== EXPECTED_CHART[list])
      err(`Table des types : ${totals[list]} cases ${list} au lieu de ${EXPECTED_CHART[list]}.`);
  }
}

function duplicates(values: readonly (string | number)[]): (string | number)[] {
  const seen = new Set<string | number>();
  const dups = new Set<string | number>();
  for (const v of values) {
    if (seen.has(v)) dups.add(v);
    seen.add(v);
  }
  return [...dups];
}

export function validateDataset(ds: Dataset): ValidationResult {
  const errors: string[] = [];
  const warnings: string[] = [];
  const err = (msg: string) => errors.push(msg);

  // --- Nombres attendus -----------------------------------------------------
  if (ds.types.length !== EXPECTED.types) err(`Types : ${ds.types.length} au lieu de ${EXPECTED.types}.`);
  if (ds.moves.length !== EXPECTED.moves) err(`Attaques : ${ds.moves.length} au lieu de ${EXPECTED.moves}.`);
  if (ds.creatures.length !== EXPECTED.creatures)
    err(`Créatures : ${ds.creatures.length} au lieu de ${EXPECTED.creatures}.`);
  if (ds.awakenings.length !== EXPECTED.awakenings)
    err(`Formes Éveillées : ${ds.awakenings.length} au lieu de ${EXPECTED.awakenings}.`);
  if (ds.abilities.length !== EXPECTED.abilities)
    err(`Talents : ${ds.abilities.length} au lieu de ${EXPECTED.abilities}.`);
  const techniques = ds.machines.filter((m) => m.kind === 'technique');
  const fields = ds.machines.filter((m) => m.kind === 'field');
  if (techniques.length !== EXPECTED.techniqueMachines)
    err(`DT : ${techniques.length} au lieu de ${EXPECTED.techniqueMachines}.`);
  if (fields.length !== EXPECTED.fieldMachines) err(`DE : ${fields.length} au lieu de ${EXPECTED.fieldMachines}.`);

  // --- Unicité ----------------------------------------------------------------
  const uniq = (label: string, values: readonly (string | number)[]) => {
    const d = duplicates(values);
    if (d.length > 0) err(`${label} en double : ${d.join(', ')}.`);
  };
  uniq('Identifiants de type', ds.types.map((t) => t.id));
  uniq("Identifiants d'attaque", ds.moves.map((m) => m.id));
  uniq("Noms d'attaque", ds.moves.map((m) => m.name));
  uniq('Numéros de créature', ds.creatures.map((c) => c.id));
  uniq('Clés de créature', ds.creatures.map((c) => c.key));
  uniq('Noms français de créature', ds.creatures.map((c) => c.name.fr));
  uniq('Noms anglais de créature', ds.creatures.map((c) => c.name.en));
  uniq('Identifiants de forme Éveillée', ds.awakenings.map((a) => a.id));
  uniq('Identifiants de talent', ds.abilities.map((a) => a.id));
  uniq('Identifiants de machine', ds.machines.map((m) => m.id));
  uniq("Identifiants d'objet", ds.items.map((i) => i.id));
  uniq("Noms d'objet", ds.items.map((i) => i.name));

  const typeIds = new Set<string>(TYPE_IDS);
  for (const t of ds.types) if (!typeIds.has(t.id)) err(`Type inconnu : ${t.id}.`);
  validateTypeChart(ds, err);

  const moveById = new Map(ds.moves.map((m) => [m.id, m]));
  const creatureById = new Map(ds.creatures.map((c) => [c.id, c]));
  const itemById = new Map(ds.items.map((i) => [i.id, i]));
  const machineById = new Map(ds.machines.map((m) => [m.id, m]));
  const abilityIds = new Set(ds.abilities.map((a) => a.id));

  // Numérotation continue de 1 à 151.
  for (let n = 1; n <= EXPECTED.creatures; n++) {
    if (!creatureById.has(n)) err(`Le numéro ${n} n'est attribué à aucune créature.`);
  }

  // --- Attaques ---------------------------------------------------------------
  for (const m of ds.moves) {
    const where = `Attaque ${m.id}`;
    if (!typeIds.has(m.type)) err(`${where} : type inconnu ${m.type}.`);
    if (m.category === 'status') {
      if (m.power !== null) err(`${where} : une attaque de statut n'a pas de puissance.`);
      if (m.effect === null) err(`${where} : une attaque de statut doit avoir un effet.`);
    } else if (m.power === null) {
      if (!m.effect || !POWERLESS_DAMAGE.includes(m.effect.kind))
        err(`${where} : attaque offensive sans puissance ni effet de dégâts fixes.`);
    } else if (m.power < 1 || m.power > 250) {
      err(`${where} : puissance ${m.power} hors limites.`);
    }
    if (m.accuracy !== null && (m.accuracy < 1 || m.accuracy > 100))
      err(`${where} : précision ${m.accuracy} hors limites.`);
    if (m.pp < 1 || m.pp > 40) err(`${where} : PP ${m.pp} hors limites.`);
    if (m.pp !== 1 && m.pp % 5 !== 0) err(`${where} : les PP doivent être un multiple de 5.`);
    if (m.priority < -7 || m.priority > 5) err(`${where} : priorité ${m.priority} hors limites.`);
    if (m.critStage < 0 || m.critStage > 2) err(`${where} : taux de critique ${m.critStage} hors limites.`);
    if (m.effectChance !== null) {
      if (m.effect === null) err(`${where} : chance d'effet sans effet.`);
      if (m.effectChance < 1 || m.effectChance > 100) err(`${where} : chance d'effet hors limites.`);
    }
    if (m.description.trim().length === 0) err(`${where} : description vide.`);
    if (m.machine !== null && machineById.get(m.machine)?.move !== m.id)
      err(`${where} : machine ${m.machine} incohérente.`);
  }

  // --- Machines ---------------------------------------------------------------
  const taught = ds.machines.map((m) => m.move);
  uniq('Attaques enseignées par plusieurs machines', taught);
  techniques.forEach((m, i) => {
    const expectedId = `DT${String(i + 1).padStart(2, '0')}`;
    if (m.id !== expectedId) err(`Machine ${m.id} : attendu ${expectedId} (numérotation continue).`);
    if (m.field !== null) err(`Machine ${m.id} : une DT n'a pas d'usage sur la carte.`);
  });
  fields.forEach((m, i) => {
    const expectedId = `DE${String(i + 1).padStart(2, '0')}`;
    if (m.id !== expectedId) err(`Machine ${m.id} : attendu ${expectedId} (numérotation continue).`);
    if (!m.field) err(`Machine ${m.id} : une DE doit avoir un usage sur la carte.`);
    else if (m.field.badge < 1 || m.field.badge > 8) err(`Machine ${m.id} : badge ${m.field.badge} hors limites.`);
  });
  for (const m of ds.machines) {
    if (!moveById.has(m.move)) err(`Machine ${m.id} : attaque inconnue ${m.move}.`);
    if (!ds.creatures.some((c) => c.machines.includes(m.id)))
      err(`Machine ${m.id} : aucune créature ne peut l'apprendre.`);
  }

  // --- Créatures --------------------------------------------------------------
  for (const c of ds.creatures) {
    const where = `Créature n° ${c.id} (${c.name.fr})`;
    if (c.types.length < 1 || c.types.length > 2) err(`${where} : 1 ou 2 types attendus.`);
    if (new Set(c.types).size !== c.types.length) err(`${where} : type en double.`);
    for (const t of c.types) if (!typeIds.has(t)) err(`${where} : type inconnu ${t}.`);
    for (const k of STAT_KEYS) {
      const v = c.baseStats[k];
      if (!Number.isInteger(v) || v < 1 || v > 255) err(`${where} : stat ${k} = ${v} hors limites.`);
    }
    const total = STAT_KEYS.reduce((s, k) => s + c.baseStats[k], 0);
    if (total !== c.bst) err(`${where} : total ${c.bst} différent de la somme ${total}.`);
    if (c.catchRate < 1 || c.catchRate > 255) err(`${where} : taux de capture hors limites.`);
    if (c.baseXp < 1) err(`${where} : XP de base invalide.`);
    if (c.dex.text.trim().length === 0) err(`${where} : texte du Codex vide.`);
    if (/ardelins?/i.test(c.dex.text)) err(`${where} : le texte du Codex ne doit pas nommer l'espèce générique.`);
    if (c.dex.heightM <= 0 || c.dex.weightKg <= 0) err(`${where} : taille ou poids invalide.`);

    // Évolutions
    for (const e of c.evolutions) {
      const target = creatureById.get(e.to);
      if (!target) {
        err(`${where} : évolution vers un numéro inconnu (${e.to}).`);
        continue;
      }
      if (target.family !== c.family) err(`${where} : évolue vers une autre famille (${target.name.fr}).`);
      if (target.stage !== c.stage + 1) err(`${where} : stade de ${target.name.fr} incohérent.`);
      if (target.evolvesFrom !== c.id) err(`${where} : ${target.name.fr} ne pointe pas vers sa pré-évolution.`);
      if (e.method === 'level' || e.method === 'bond') {
        if (e.level < 2 || e.level > 100) err(`${where} : niveau d'évolution ${e.level} hors limites.`);
        const parent = c.evolvesFrom !== null ? creatureById.get(c.evolvesFrom) : undefined;
        const parentEvo = parent?.evolutions.find((pe) => pe.to === c.id);
        if (parentEvo && (parentEvo.method === 'level' || parentEvo.method === 'bond') && parentEvo.level >= e.level)
          err(`${where} : évolue au niveau ${e.level}, pas après sa propre évolution (${parentEvo.level}).`);
      }
      if (e.method === 'bond') {
        if (e.level !== 37) err(`${where} : l'évolution par lien se fait au niveau 37.`);
        if (itemById.get(e.item)?.category !== 'evolution') err(`${where} : objet de lien inconnu ${e.item}.`);
      }
      if (e.method === 'item' && itemById.get(e.item)?.category !== 'evolution')
        err(`${where} : objet d'évolution inconnu ${e.item}.`);
    }
    if (c.evolvesFrom !== null) {
      const parent = creatureById.get(c.evolvesFrom);
      if (!parent?.evolutions.some((e) => e.to === c.id))
        err(`${where} : sa pré-évolution ne mène pas à elle.`);
    } else if (c.stage !== 1) {
      err(`${where} : stade ${c.stage} sans pré-évolution.`);
    }

    // Learnset
    if (c.learnset.length === 0) err(`${where} : aucune attaque apprise.`);
    let previous = 0;
    for (const entry of c.learnset) {
      const move = moveById.get(entry.move);
      if (!move) err(`${where} : attaque inconnue ${entry.move}.`);
      else if (move.effect?.kind === 'struggle') err(`${where} : ${move.name} ne s'apprend pas.`);
      if (entry.level < 1 || entry.level > 100) err(`${where} : niveau ${entry.level} hors limites.`);
      if (entry.level < previous) err(`${where} : learnset non trié.`);
      previous = entry.level;
    }
    uniq(`${where} : attaques apprises`, c.learnset.map((e) => e.move));
    const startMoves = c.learnset.filter((e) => e.level === 1).map((e) => moveById.get(e.move));
    if (startMoves.length === 0) err(`${where} : aucune attaque au niveau 1.`);
    const canTransform = startMoves.some((m) => m?.effect?.kind === 'transform');
    if (!canTransform && !startMoves.some((m) => m && m.category !== 'status'))
      err(`${where} : aucune attaque offensive au niveau 1.`);

    // Machines
    for (const id of c.machines) if (!machineById.has(id)) err(`${where} : machine inconnue ${id}.`);

    // Éveils
    for (const id of c.awakenings) {
      if (!ds.awakenings.some((a) => a.id === id)) err(`${where} : forme Éveillée inconnue ${id}.`);
    }
  }

  // --- Toutes les attaques sont accessibles -----------------------------------
  const learnable = new Set<string>();
  for (const c of ds.creatures) {
    for (const e of c.learnset) learnable.add(e.move);
    for (const id of c.machines) {
      const m = machineById.get(id);
      if (m) learnable.add(m.move);
    }
  }
  for (const m of ds.moves) {
    if (m.effect?.kind === 'struggle') continue;
    if (!learnable.has(m.id)) err(`Attaque ${m.name} (${m.id}) : aucune créature ne peut l'apprendre.`);
  }

  // --- Formes Éveillées -------------------------------------------------------
  const usedAbilities = new Set<string>();
  for (const a of ds.awakenings) {
    const where = `Forme ${a.name}`;
    const species = creatureById.get(a.species);
    if (!species) {
      err(`${where} : créature n° ${a.species} inconnue.`);
      continue;
    }
    if (species.evolutions.length > 0) err(`${where} : ${species.name.fr} n'est pas une forme finale.`);
    if (a.baseStats.hp !== species.baseStats.hp)
      err(`${where} : les PV de base doivent rester ${species.baseStats.hp}.`);
    if (a.bst !== species.bst + 100) err(`${where} : total ${a.bst}, attendu ${species.bst + 100} (+100).`);
    if (!species.awakenings.includes(a.id)) err(`${where} : non référencée par ${species.name.fr}.`);
    if (!abilityIds.has(a.ability)) err(`${where} : talent inconnu ${a.ability}.`);
    usedAbilities.add(a.ability);
    if (itemById.get(a.gem.itemId)?.category !== 'awakening_gem') err(`${where} : Gemme ${a.gem.itemId} absente.`);
    for (const k of STAT_KEYS) {
      const v = a.baseStats[k];
      if (v < 1 || v > 255) err(`${where} : stat ${k} = ${v} hors limites.`);
    }
    if (a.types.length < 1 || a.types.length > 2) err(`${where} : 1 ou 2 types attendus.`);
    if (a.obtain.trim().length === 0) err(`${where} : lieu d'obtention de la Gemme manquant.`);
  }
  uniq('Gemmes', ds.awakenings.map((a) => a.gem.itemId));
  for (const id of abilityIds) if (!usedAbilities.has(id)) err(`Talent ${id} : aucune forme Éveillée ne l'utilise.`);

  // --- Objets et boutiques (phase 5) ---------------------------------------------
  validateItems(ds, err);

  // --- Natures ----------------------------------------------------------------
  if (ds.natures.length !== EXPECTED.natures) err(`Natures : ${ds.natures.length} au lieu de ${EXPECTED.natures}.`);
  uniq('Identifiants de nature', ds.natures.map((n) => n.id));
  uniq('Noms de nature', ds.natures.map((n) => n.name));
  const neutral = ds.natures.filter((n) => n.up === null && n.down === null);
  if (neutral.length !== 5) err(`Natures neutres : ${neutral.length} au lieu de 5.`);
  for (const n of ds.natures) {
    if ((n.up === null) !== (n.down === null)) err(`Nature ${n.id} : une stat augmentée exige une stat baissée.`);
    if (n.up !== null && n.up === n.down) err(`Nature ${n.id} : la même stat ne peut pas monter et baisser.`);
  }
  for (const stat of ['atk', 'def', 'spa', 'spd', 'spe'] as const) {
    const ups = ds.natures.filter((n) => n.up === stat).length;
    const downs = ds.natures.filter((n) => n.down === stat).length;
    if (ups !== 4 || downs !== 4) err(`Natures : la stat ${stat} monte ${ups} fois et baisse ${downs} fois (4 attendus).`);
  }

  // --- Avertissements ---------------------------------------------------------
  for (const t of ds.types) {
    const count = ds.creatures.filter((c) => c.types.includes(t.id)).length;
    if (count < 2) warnings.push(`Type ${t.name} : seulement ${count} créature(s).`);
  }

  return { errors, warnings };
}
