/**
 * Menu Start de la carte : Codex, Pokémon, Sac, Carte, Capacités (Lueur, Envol), Profil,
 * Sauvegarder, Options, Debug (en développement ou avec ?debug), Retour au titre.
 * Il se rouvre après chaque écran, sur la même ligne, jusqu'à B ou Entrée.
 */
import { DEBUG_ENABLED, SCENES } from '../../config';
import { REGION, WORLD, getMove } from '../../data';
import { displayName } from '../../core/creature/instance';
import { FIELD_MACHINES, canUseFieldMove } from '../../core/world/field-moves';
import { badgeName } from '../../core/world/badges';
import { spotOfMap } from '../../core/world/region';
import { sfx } from '../../systems/audio/player';
import { formatPlayTime } from '../../ui/labels';
import type { SpriteName } from '../../ui/sprites';
import { openPartyMenu } from '../../ui/party-menu';
import { CodexView } from '../../ui/screens/codex-view';
import { OptionsView } from '../../ui/screens/options-view';
import { ProfileView } from '../../ui/screens/profile-view';
import { RegionMapView } from '../../ui/screens/region-map-view';
import type { BagSceneData } from '../BagScene';
import type { DebugSceneData } from '../DebugScene';
import type { WorldHost } from './host';
import { FIELD_KEY_ITEMS, useKeyItem } from './key-items';

/** « stay » : le menu se rouvre ; « leave » : retour à la carte. */
type Outcome = 'stay' | 'leave';

interface Entry {
  label: string;
  icon: SpriteName;
  disabled?: boolean;
  open: () => Promise<Outcome>;
}

const stay = async (screen: Promise<unknown>): Promise<Outcome> => {
  await screen;
  return 'stay';
};

export async function openStartMenu(host: WorldHost): Promise<void> {
  const { owner, state } = host;
  let cursor = 0;
  sfx('menu');
  for (;;) {
    const noParty = state.party.length === 0;
    const entries: Entry[] = [
      { label: 'Codex', icon: 'codex', open: () => stay(new CodexView(owner, owner.ui, state.codex).open()) },
      { label: 'Pokémon', icon: 'team', disabled: noParty, open: () => stay(openPartyMenu(owner, host.kit, state)) },
      { label: 'Sac', icon: 'bag', open: () => openBag(host) },
      { label: 'Carte', icon: 'map', open: () => stay(openMap(host)) },
      { label: 'Capacités', icon: 'gem', disabled: noParty, open: () => fieldMoves(host) },
      { label: 'Profil', icon: 'profile', open: () => stay(new ProfileView(owner, owner.ui, state).open()) },
      { label: 'Sauvegarder', icon: 'save', disabled: !host.session.canSave, open: () => save(host) },
      { label: 'Options', icon: 'options', open: () => stay(new OptionsView(owner, owner.ui, state.options).open()) },
      ...(DEBUG_ENABLED ? [{ label: 'Debug', icon: 'debug' as const, open: () => openDebug(host) }] : []),
      { label: 'Retour au titre', icon: 'exit', open: () => backToTitle(host) },
    ];
    const choice = await host.kit.choose(entries, {
      x: 137,
      y: 3,
      width: 101,
      title: state.player.name,
      initial: cursor,
      closeOnStart: true,
    });
    if (choice === null) return;
    cursor = choice;
    if ((await entries[choice]!.open()) === 'leave') return;
    host.kit.close();
  }
}

async function save(host: WorldHost): Promise<Outcome> {
  const { state } = host;
  host.saveLocation();
  if (!(await host.kit.confirm(`Sauvegarder la partie ? (${host.map.name}, ${formatPlayTime(state.player.playTimeMs)} de jeu)`))) return 'stay';
  const ok = host.session.save();
  sfx(ok ? 'save' : 'denied');
  await host.kit.say(ok ? `${state.player.name} sauvegarde la partie.` : 'Impossible de sauvegarder : stockage indisponible.');
  return ok ? 'leave' : 'stay';
}

async function backToTitle(host: WorldHost): Promise<Outcome> {
  if (!(await host.kit.confirm('Retourner au titre ? Ce qui n’est pas sauvegardé sera perdu.'))) return 'stay';
  host.owner.scene.start(SCENES.title);
  return 'leave';
}

/** Lieu où se trouve le joueur sur la carte de la région. */
function hereSpot(host: WorldHost): string | null {
  return spotOfMap(REGION, host.map.id, host.state.world.returnTo?.map ?? null);
}

function openMap(host: WorldHost): Promise<void> {
  return new RegionMapView(host.owner, host.owner.ui, { mode: 'view', here: hereSpot(host), visited: host.state.world.visited }).open();
}

/** Le sac se referme sur la carte quand un objet clé (Vélo, canne…) doit s'y utiliser. */
async function openBag(host: WorldHost): Promise<Outcome> {
  let requested: string | null = null;
  await host.overlay<BagSceneData>(SCENES.bag, (onDone) => ({
    fieldKeys: FIELD_KEY_ITEMS,
    onDone: (item?: string) => {
      requested = item ?? null;
      onDone();
    },
  }));
  host.refreshWorld();
  if (!requested) return 'stay';
  await useKeyItem(host, requested);
  return 'leave';
}

/** Capacités de terrain : Lueur et Envol s'utilisent d'ici ; les autres devant l'obstacle. */
async function fieldMoves(host: WorldHost): Promise<Outcome> {
  const state = host.state;
  const ctx = { badges: state.player.badges, party: state.party };
  const lines = FIELD_MACHINES.map((m) => {
    const check = canUseFieldMove(ctx, m.field!.use);
    const name = getMove(m.move).name;
    return {
      label: `${name}`,
      right: check.ok ? displayName(check.user) : check.reason === 'badge' ? badgeName(m.field!.badge) : '—',
      disabled: !check.ok,
    };
  });
  const choice = await host.kit.choose(lines, { x: 80, y: 4, width: 158, title: 'Capacités de terrain' });
  if (choice === null) return 'stay';
  const machine = FIELD_MACHINES[choice];
  const use = machine?.field?.use;
  if (!machine || !use) return 'stay';
  const check = canUseFieldMove(ctx, use);
  if (!check.ok) return 'stay';
  if (use === 'flash') {
    if (!host.map.effects.includes('dark')) {
      await host.kit.say('Il fait déjà bien assez clair ici.');
      return 'stay';
    }
    await host.kit.say(`${displayName(check.user)} utilise ${check.moveName} ! Les ténèbres reculent.`);
    sfx('flash');
    host.lightUp();
    return 'leave';
  }
  if (use === 'fly') return fly(host, check.moveName, displayName(check.user));
  const hints: Record<string, string> = {
    cut: 'Placez-vous face à un arbuste et appuyez sur Z.',
    surf: 'Placez-vous face à l’eau et appuyez sur Z.',
    strength: 'Placez-vous face à un rocher et appuyez sur Z.',
  };
  await host.kit.say(hints[use] ?? '');
  return 'stay';
}

/** Envol : la destination se choisit sur la carte de la région. */
async function fly(host: WorldHost, moveName: string, user: string): Promise<Outcome> {
  if (host.map.kind === 'interior' || host.map.kind === 'dungeon') {
    await host.kit.say('Impossible de s’envoler d’ici !');
    return 'stay';
  }
  const cities = WORLD.maps.filter((m) => m.kind === 'city' && m.city?.fly && host.state.world.visited.includes(m.id));
  if (cities.length === 0) {
    await host.kit.say('Aucune ville connue où se poser.');
    return 'stay';
  }
  host.kit.close();
  const target = await new RegionMapView(host.owner, host.owner.ui, {
    mode: 'fly',
    here: hereSpot(host),
    visited: cities.map((c) => c.id),
    title: 'ENVOL : où aller ?',
  }).pick();
  const city = cities.find((c) => c.id === target);
  if (!city) return 'stay';
  await host.kit.say(`${user} utilise ${moveName} !`);
  host.kit.close();
  sfx('fly');
  host.setMode('walk');
  await host.teleport({ map: city.id, x: city.city!.fly!.x, y: city.city!.fly!.y }, 'down');
  return 'leave';
}

/** Mode debug, ouvert par-dessus la carte ; il peut téléporter le joueur ou changer d'acte. */
async function openDebug(host: WorldHost): Promise<Outcome> {
  host.saveLocation();
  let moved = false;
  await host.overlay<DebugSceneData>(SCENES.debug, (onDone) => ({
    fromWorld: true,
    onDone: (changed) => {
      moved = changed;
      onDone();
    },
  }));
  const loc = host.state.location;
  if (moved && loc) await host.teleport(loc, loc.facing);
  host.refreshWorld();
  return moved ? 'leave' : 'stay';
}
