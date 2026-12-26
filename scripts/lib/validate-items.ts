/**
 * Règles d'intégrité des objets et des boutiques (phase 5).
 * - Chaque catégorie a sa poche et le bon type d'effet.
 * - Tous les objets du cahier des charges et de l'onglet Objets du tableur existent (sous leur nom renommé).
 * - Une boutique par ville sauf Clairpré, avec un stock vendable.
 */
import {
  STAT_KEYS,
  type BoostableStat,
  type Dataset,
  type ItemCategory,
  type ItemEffect,
  type MajorStatus,
} from '../../src/data/schema';
import { POCKET_OF } from './derive';

/** Objets nommés par le cahier des charges (phase 5), avec les renommages de la phase 1. */
const REQUIRED_NAMES = [
  // Soins
  'Potion',
  'Super Potion',
  'Hyper Potion',
  'Potion Max',
  'Guérison',
  'Total Soin',
  'Antidote',
  'Anti-Para',
  'Anti-Brûle',
  'Antigel',
  'Réveil',
  'Rappel',
  'Rappel Max',
  'Élixir',
  'Huile',
  // Sphères (Poké Ball, Super Ball, Hyper Ball, Master Ball, Safari Ball)
  'Sphère',
  'Super Sphère',
  'Hyper Sphère',
  'Sphère Maîtresse',
  'Sphère Safari',
  // Pierres
  'Pierre Feu',
  'Pierre Eau',
  'Pierre Plante',
  'Pierre Foudre',
  'Pierre Lune',
  // Boosts
  'PV Plus',
  'Protéine',
  'Fer',
  'Carbone',
  'Calcium',
  'Zinc',
  'PP Plus',
  'Super Bonbon',
  'Attaque +',
  'Défense +',
  'Vitesse +',
  'Spécial +',
  'Muscle +',
  'Défense Spé',
  // Objets clés (cahier des charges et tableur, onglet Objets)
  'Bracelet Prisme',
  'Vélo',
  'Canne',
  'Super Canne',
  'Méga Canne',
  'Cherche-Objet',
  'Lunettes Sable',
  'Bottes Ignifugées',
  'Forfait Téléphérique',
  'Lentille Spectrale',
  'Flûte des Cimes',
  "Badge d'accès Prismatech",
  'Journal de Recherche brûlé',
  'Laissez-passer de la Ligue',
  'Câble de Lien',
  // Fossiles (tableur)
  'Fossile Dôme',
  'Fossile Mâchoire',
  'Vieil Ambre',
];

/** Villes de la bible ; toutes ont une Boutique sauf Clairpré. */
const SHOP_CITIES = [
  'Roccabrune',
  'Sylvebois',
  'Port-Azur',
  'Voltaria',
  'Brumemarais',
  'Dunesol',
  'Cendrecime',
  'Givrecime',
  'Fleurville',
  'Célestia',
  'Plateau Aurore',
];

/** Effets permis pour chaque catégorie (null : aucun effet direct). */
const EFFECTS_OF: Record<ItemCategory, ReadonlyArray<ItemEffect['kind']> | null> = {
  medicine: ['heal', 'cure', 'revive', 'pp'],
  ball: ['ball'],
  battle: ['battleStat', 'critBoost', 'guard'],
  vitamin: ['ev', 'ppUp', 'levelUp'],
  evolution: null,
  awakening_gem: null,
  machine: null,
  fossil: null,
  key: null,
};

const MAJOR_STATUSES: readonly MajorStatus[] = ['brn', 'frz', 'par', 'psn', 'tox', 'slp'];
const BOOSTABLE: readonly BoostableStat[] = ['atk', 'def', 'spa', 'spd', 'spe', 'acc', 'eva'];

/** Catégories jamais vendues en boutique. */
const UNSOLD: readonly ItemCategory[] = ['awakening_gem', 'fossil', 'key'];

export function validateItems(ds: Dataset, err: (msg: string) => void): void {
  const itemById = new Map(ds.items.map((i) => [i.id, i]));
  const names = new Set(ds.items.map((i) => i.name));

  for (const item of ds.items) {
    const where = `Objet ${item.id}`;
    if (item.pocket !== POCKET_OF[item.category]) err(`${where} : poche ${item.pocket} au lieu de ${POCKET_OF[item.category]}.`);
    if (!Number.isInteger(item.price) || item.price < 0) err(`${where} : prix invalide (${item.price}).`);
    if (item.description.trim().length === 0) err(`${where} : description manquante.`);
    const allowed = EFFECTS_OF[item.category];
    const e = item.effect;
    if (allowed === null) {
      if (e !== null) err(`${where} : cet objet n'a pas d'effet direct.`);
      continue;
    }
    if (e === null || !allowed.includes(e.kind)) {
      err(`${where} : effet ${e?.kind ?? 'absent'} impossible pour la catégorie ${item.category}.`);
      continue;
    }
    validateEffect(where, e, err);
  }

  // Une DT ou DE par machine, et rien d'autre dans la poche DT/DE.
  const machineItems = ds.items.filter((i) => i.category === 'machine');
  if (machineItems.length !== ds.machines.length) err(`Poche DT/DE : ${machineItems.length} objets pour ${ds.machines.length} machines.`);
  for (const m of ds.machines) {
    const item = itemById.get(m.id);
    if (!item || item.category !== 'machine') err(`Machine ${m.id} : objet manquant.`);
    else if (m.kind === 'field' && item.price !== 0) err(`Machine ${m.id} : une DE ne se vend pas.`);
  }
  // Une Gemme par forme Éveillée.
  for (const a of ds.awakenings) {
    if (itemById.get(a.gem.itemId)?.category !== 'awakening_gem') err(`Gemme ${a.gem.itemId} manquante.`);
  }
  for (const name of REQUIRED_NAMES) if (!names.has(name)) err(`Objet attendu absent : ${name}.`);
  for (const key of ['prism_bracelet', 'prism_amplifier']) {
    if (itemById.get(key)?.category !== 'key') err(`Objet clé ${key} manquant.`);
  }

  // --- Boutiques ----------------------------------------------------------------
  if (ds.shops.length !== SHOP_CITIES.length) err(`Boutiques : ${ds.shops.length} au lieu de ${SHOP_CITIES.length}.`);
  const cities = ds.shops.map((s) => s.city);
  for (const city of SHOP_CITIES) if (!cities.includes(city)) err(`Boutique manquante : ${city}.`);
  for (const city of cities) if (!SHOP_CITIES.includes(city)) err(`Ville inconnue pour une boutique : ${city}.`);
  const ids = ds.shops.map((s) => s.id);
  if (new Set(ids).size !== ids.length) err('Identifiants de boutique en double.');
  const orders = ds.shops.map((s) => s.order).sort((a, b) => a - b);
  orders.forEach((o, i) => {
    if (o !== i + 1) err(`Boutiques : ordre ${o} au lieu de ${i + 1}.`);
  });
  for (const shop of ds.shops) {
    const where = `Boutique ${shop.id}`;
    if (shop.stock.length === 0) err(`${where} : stock vide.`);
    if (new Set(shop.stock).size !== shop.stock.length) err(`${where} : objet en double dans le stock.`);
    for (const id of shop.stock) {
      const item = itemById.get(id);
      if (!item) {
        err(`${where} : objet inconnu ${id}.`);
        continue;
      }
      if (item.price <= 0) err(`${where} : ${id} n'a pas de prix.`);
      if (UNSOLD.includes(item.category)) err(`${where} : ${id} ne se vend pas en boutique.`);
      if (item.category === 'machine' && !id.startsWith('DT')) err(`${where} : seules les DT se vendent.`);
    }
  }
}

function validateEffect(where: string, e: ItemEffect, err: (msg: string) => void): void {
  switch (e.kind) {
    case 'ball':
      if (!(e.catchMultiplier > 0)) err(`${where} : multiplicateur de capture invalide.`);
      return;
    case 'heal':
      if (e.hp !== 'full' && !(Number.isInteger(e.hp) && e.hp > 0)) err(`${where} : soin de PV invalide.`);
      return;
    case 'cure':
      if (e.statuses !== 'all' && (e.statuses.length === 0 || e.statuses.some((s) => !MAJOR_STATUSES.includes(s))))
        err(`${where} : statuts soignés invalides.`);
      return;
    case 'revive':
      if (!(e.fraction > 0 && e.fraction <= 1)) err(`${where} : fraction de PV invalide.`);
      return;
    case 'pp':
      if (e.amount !== 'full' && !(Number.isInteger(e.amount) && e.amount > 0)) err(`${where} : PP rendus invalides.`);
      return;
    case 'battleStat':
      if (!BOOSTABLE.includes(e.stat) || !(Number.isInteger(e.stages) && e.stages >= 1 && e.stages <= 6))
        err(`${where} : boost de combat invalide.`);
      return;
    case 'guard':
      if (!(Number.isInteger(e.turns) && e.turns > 0)) err(`${where} : durée de protection invalide.`);
      return;
    case 'ev':
      if (!STAT_KEYS.includes(e.stat) || !(Number.isInteger(e.amount) && e.amount > 0)) err(`${where} : gain d'EV invalide.`);
      return;
    case 'critBoost':
    case 'ppUp':
    case 'levelUp':
      return;
  }
}
