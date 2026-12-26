/**
 * Les particules du jeu : feuilles, pétales, flocons, braises, lucioles… et les quatre météos.
 * Couleurs de la palette commune (vérifié par tests/battle-art.test.ts).
 */
import { fresh, rand, type Paint, type Particle, type ParticleKind, type Region } from './particles';

/** Petites feuilles : quatre positions en tournant, deux tons. */
const LEAF_TURNS = [
  [[-1, -1, 0], [0, -1, 0], [-2, 0, 0], [-1, 0, 0], [0, 0, 0], [1, 0, 1], [-1, 1, 1], [0, 1, 1]],
  [[0, -1, 0], [1, -1, 0], [-1, 0, 0], [0, 0, 0], [1, 0, 1], [-2, 1, 0], [-1, 1, 1]],
  [[-2, -1, 0], [-1, -1, 0], [0, -1, 1], [0, 0, 1], [1, 0, 1]],
  [[-2, -1, 0], [-1, -1, 0], [-2, 0, 1], [-1, 0, 0], [0, 0, 0], [0, 1, 1], [1, 1, 0]],
] as const;

function falling(count: number, tones: ReadonlyArray<readonly [number, number]>, speed: number): ParticleKind {
  return {
    count,
    spawn: (r, anywhere) => fresh(r, { x: rand(-10, r.width + 40), y: anywhere ? rand(0, r.height) : -6, vy: rand(0.7, 1.3) * speed, vx: rand(-0.5, -0.15) }),
    move(p, k, time, r) {
      p.x += (p.vx + Math.sin((time + p.phase * 7) / 480) * 0.45) * k;
      p.y += p.vy * (0.75 + Math.cos((time + p.phase * 7) / 480) * 0.35) * k;
      return p.y < r.height + 6 && p.x > -14;
    },
    draw(p, paint, time) {
      const turn = LEAF_TURNS[Math.floor((time + p.phase * 3) / 170) % 4]!;
      const tone = tones[Math.floor(p.phase) % tones.length]!;
      for (const [dx, dy, i] of turn) paint.rect(p.x + dx, p.y + dy, 1, 1, tone[i]);
    },
  };
}

/** Points légers qui flottent : poussière, pollen, spores. */
function motes(count: number, colors: readonly number[], rise: number, alpha: number): ParticleKind {
  return {
    count,
    spawn: (r) => fresh(r, { vy: -rand(0.5, 1) * rise, life: rand(160, 340) }),
    move(p, k, time) {
      p.x += Math.sin((time + p.phase * 9) / 900) * 0.18 * k;
      p.y += p.vy * k;
      return p.age < p.life;
    },
    draw(p, paint) {
      const t = p.age / p.life;
      paint.rect(p.x, p.y, 1, 1, colors[Math.floor(p.phase) % colors.length]!, alpha * Math.sin(Math.PI * Math.min(1, t)));
    },
  };
}

function flakes(count: number, colors: readonly number[], speed: number): ParticleKind {
  return {
    count,
    spawn: (r, anywhere) => fresh(r, { x: rand(-8, r.width + 8), y: anywhere ? rand(0, r.height) : -4, vy: rand(0.35, 0.95) * speed, size: Math.random() > 0.72 ? 2 : 1 }),
    move(p, k, time, r) {
      p.x += Math.sin((time + p.phase * 11) / 620) * 0.35 * k;
      p.y += p.vy * k;
      return p.y < r.height + 4;
    },
    draw(p, paint) {
      paint.rect(p.x, p.y, p.size, p.size, colors[Math.floor(p.phase) % colors.length]!, p.size === 2 ? 1 : 0.85);
    },
  };
}

const embers: ParticleKind = {
  count: 24,
  spawn: (r, anywhere) => fresh(r, { y: anywhere ? rand(r.horizon, r.height) : rand(r.height * 0.6, r.height + 4), vy: -rand(0.25, 0.7), life: rand(80, 190) }),
  move(p, k, time) {
    p.x += Math.sin((time + p.phase * 9) / 260) * 0.35 * k;
    p.y += p.vy * k;
    return p.age < p.life && p.y > -4;
  },
  draw(p, paint, time) {
    const t = p.age / p.life;
    const color = t < 0.3 ? 0xfce87c : t < 0.65 ? 0xf8b242 : t < 0.85 ? 0xec7a30 : 0xaa2c42;
    if (Math.floor((time + p.phase * 5) / 90) % 5 === 0) return;
    // Une braise sur deux est grosse tant qu'elle est jeune, avec un halo.
    const big = t < 0.6 && p.phase > 500;
    if (big) paint.rect(p.x - 1, p.y - 1, 4, 4, 0xec7a30, 0.3);
    paint.rect(p.x, p.y, big ? 2 : 1, big ? 2 : 1, color);
  },
};

const fireflies: ParticleKind = {
  count: 11,
  spawn: (r) => fresh(r, { y: rand(r.horizon * 0.7, r.height), life: rand(260, 520) }),
  move(p, k, time) {
    p.x += Math.sin((time + p.phase * 17) / 1100) * 0.3 * k;
    p.y += Math.cos((time + p.phase * 13) / 800) * 0.22 * k;
    return p.age < p.life;
  },
  draw(p, paint, time) {
    const glow = Math.sin((time + p.phase * 6) / 420) * Math.min(1, p.age / 30, (p.life - p.age) / 30);
    if (glow <= 0.1) return;
    paint.rect(p.x - 1, p.y - 1, 3, 3, 0x9ad068, glow * 0.35);
    paint.rect(p.x - 2, p.y, 5, 1, 0x9ad068, glow * 0.2);
    paint.rect(p.x, p.y - 2, 1, 5, 0x9ad068, glow * 0.2);
    paint.rect(p.x, p.y, 1, 1, 0xfce87c, Math.min(1, 0.4 + glow));
  },
};

/** Éclats qui s'allument sur place, en croix. */
function sparkles(count: number, colors: readonly number[]): ParticleKind {
  return {
    count,
    spawn: (r, anywhere) => fresh(r, { life: rand(40, 75), age: anywhere ? rand(0, 40) : 0 }),
    move: (p) => p.age < p.life,
    draw(p, paint) {
      const t = Math.sin((Math.PI * p.age) / p.life);
      const color = colors[Math.floor(p.phase) % colors.length]!;
      paint.rect(p.x, p.y, 1, 1, 0xfcfcf4, t);
      if (t > 0.45) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]] as const) paint.rect(p.x + dx, p.y + dy, 1, 1, color, t);
      if (t > 0.85) for (const [dx, dy] of [[2, 0], [-2, 0], [0, 2], [0, -2]] as const) paint.rect(p.x + dx, p.y + dy, 1, 1, color, 0.6);
    },
  };
}

/** Feux follets de la Tour des Âmes. */
const wisps: ParticleKind = {
  count: 6,
  spawn: (r) => fresh(r, { y: rand(r.horizon * 0.6, r.height), vy: -rand(0.08, 0.2), life: rand(220, 420) }),
  move(p, k, time) {
    p.x += Math.sin((time + p.phase * 11) / 700) * 0.25 * k;
    p.y += p.vy * k;
    return p.age < p.life;
  },
  draw(p, paint, time) {
    const a = 0.75 * Math.min(1, p.age / 40, (p.life - p.age) / 40);
    const sway = Math.round(Math.sin((time + p.phase * 11) / 160));
    paint.rect(p.x - 1, p.y - 1, 3, 3, 0x7e52b6, a * 0.7);
    paint.rect(p.x, p.y - 3, 1, 2, 0x7e52b6, a * 0.7);
    paint.rect(p.x + sway, p.y - 4, 1, 1, 0x523484, a * 0.7);
    paint.rect(p.x, p.y - 1, 1, 2, 0x8cdaec, a);
    paint.rect(p.x, p.y, 1, 1, 0xfcfcf4, a);
  },
};

/** Traits d'air qui filent, une boucle au bout. */
function breeze(count: number, color: number, speed: number, alpha: number): ParticleKind {
  return {
    count,
    spawn: (r, anywhere) => fresh(r, { x: anywhere ? rand(0, r.width) : rand(-90, -20), vx: rand(0.8, 1.4) * speed, size: Math.round(rand(10, 24)) }),
    move(p, k, _time, r) {
      p.x += p.vx * k;
      return p.x < r.width + 30;
    },
    draw(p, paint) {
      for (let i = 0; i < p.size; i += 2) {
        const y = p.y + Math.sin((p.x - i) / 22 + p.phase) * 2.5;
        paint.rect(p.x - i, y, 2, 1, color, alpha * (1 - i / p.size));
      }
    },
  };
}

// --- Météo ----------------------------------------------------------------------------------------

/** Point d'impact au sol : n'importe où sur la carte, sous l'horizon en combat. */
const landing = (r: Region) => rand(r.horizon + 4, r.height);

export const rain: ParticleKind = {
  count: 74,
  spawn(r, anywhere) {
    const land = landing(r);
    return fresh(r, { x: rand(0, r.width + 50), y: anywhere ? rand(-20, land) : rand(-40, -8), vx: -1.5, vy: rand(4.6, 6.2), land, size: rand(0, 1) > 0.5 ? 6 : 4 });
  },
  move(p, k) {
    if (p.state === 1) return p.age < 12;
    p.x += p.vx * k;
    p.y += p.vy * k;
    if (p.y >= p.land) {
      p.y = p.land;
      p.state = 1;
      p.age = 0;
    }
    return true;
  },
  draw(p, paint) {
    if (p.state === 1) {
      const open = Math.min(3, 1 + Math.floor(p.age / 4));
      paint.rect(p.x - open, p.y - (p.age < 6 ? 1 : 0), 1, 1, 0xd0f4f4, 0.85);
      paint.rect(p.x + open, p.y - (p.age < 6 ? 1 : 0), 1, 1, 0xd0f4f4, 0.85);
      paint.rect(p.x - open + 1, p.y, open * 2 - 1, 1, 0x8cdaec, 0.55);
      return;
    }
    for (let i = 0; i < p.size; i += 2) paint.rect(p.x + i * 0.3, p.y - i, 1, 2, i === 0 ? 0xd0f4f4 : 0x8cdaec, i === 0 ? 0.9 : 0.65);
  },
};

export const sand: ParticleKind = {
  count: 84,
  spawn(r, anywhere) {
    const puff = Math.random() > 0.9;
    return fresh(r, { x: anywhere ? rand(0, r.width) : -30, vx: puff ? rand(1.2, 2) : rand(3, 6), size: puff ? Math.round(rand(14, 26)) : Math.round(rand(2, 6)), state: puff ? 1 : 0 });
  },
  move(p, k, time, r) {
    p.x += p.vx * k;
    p.y += Math.sin((time + p.phase * 9) / 260) * 0.35 * k;
    return p.x < r.width + 30;
  },
  draw(p, paint) {
    if (p.state === 1) {
      // Nuage de sable : trois bandes décalées.
      paint.rect(p.x, p.y, p.size, 5, 0xe0bc78, 0.3);
      paint.rect(p.x + 3, p.y - 3, p.size - 8, 3, 0xf4dca2, 0.3);
      paint.rect(p.x + 4, p.y + 5, p.size - 5, 2, 0xc0925a, 0.25);
      return;
    }
    paint.rect(p.x, p.y, p.size, 1, p.phase > 500 ? 0xfcf2d0 : 0xc0925a, 0.9);
  },
};

export const hail: ParticleKind = {
  count: 48,
  spawn(r, anywhere) {
    const land = landing(r);
    return fresh(r, { x: rand(0, r.width + 40), y: anywhere ? rand(-20, land) : rand(-30, -6), vx: rand(-1.1, -0.5), vy: rand(3, 4.4), land, size: Math.random() > 0.6 ? 3 : 2 });
  },
  move(p, k) {
    p.x += p.vx * k;
    p.y += p.vy * k;
    if (p.state === 1) {
      p.vy += 0.22 * k;
      return p.age < 26 && !(p.vy > 0 && p.y >= p.land);
    }
    if (p.y >= p.land) {
      // Un seul rebond.
      p.y = p.land;
      p.state = 1;
      p.age = 0;
      p.vy = -rand(1.1, 1.8);
      p.vx *= 0.7;
    }
    return true;
  },
  draw(p, paint) {
    const s = p.state === 1 ? p.size - 1 : p.size;
    paint.rect(p.x, p.y - s, s, s, 0xd0f4f4);
    paint.rect(p.x, p.y - s, 1, 1, 0xfcfcf4);
    if (p.state === 0) paint.rect(p.x + 1, p.y - s - 4, 1, 3, 0xd0f4f4, 0.4);
  },
};

/** Soleil : particules dorées ; les rais sont dessinés à part (weather.ts). */
export const sunMotes: ParticleKind = {
  ...motes(20, [0xfce87c, 0xfcf2d0], 0.16, 0.95),
};

/** Blizzard : flocons couchés par le vent. */
export const blizzard: ParticleKind = {
  count: 80,
  spawn: (r, anywhere) => fresh(r, { x: anywhere ? rand(0, r.width) : r.width + rand(4, 60), y: rand(-20, r.height), vx: -rand(2.6, 4.6), vy: rand(0.5, 1.2), size: Math.round(rand(1, 2.6)) }),
  move(p, k, _time, r) {
    p.x += p.vx * k;
    p.y += p.vy * k;
    return p.x > -10 && p.y < r.height + 6;
  },
  draw(p, paint) {
    paint.rect(p.x, p.y, p.size + 1, p.size, 0xfcfcf4, 0.95);
    paint.rect(p.x + p.size + 1, p.y, 2, 1, 0xccd8e0, 0.5);
  },
};

/** Nappes de brouillard : de larges bancs plats qui glissent lentement. */
export const fogBanks: ParticleKind = {
  count: 9,
  spawn: (r, anywhere) => fresh(r, { x: anywhere ? rand(-60, r.width) : -110, vx: rand(0.12, 0.34), size: Math.round(rand(60, 110)), y: rand(0, r.height) }),
  move(p, k, _time, r) {
    p.x += p.vx * k;
    return p.x < r.width + 10;
  },
  draw(p, paint, time) {
    const breathe = 0.16 + Math.sin(time / 1700 + p.phase) * 0.05;
    for (let j = -3; j <= 3; j++) {
      const w = p.size * (1 - Math.abs(j) * 0.22);
      paint.rect(p.x + (p.size - w) / 2 + ((j * 7 + p.phase) % 9), p.y + j * 3, w, 3, 0xfcfcf4, breathe);
    }
  },
};

// --- Ambiances ------------------------------------------------------------------------------------

export const AMBIENCES = {
  leaves: falling(10, [[0xd2ea90, 0x439150], [0x9ad068, 0x2a6a46], [0xf8b242, 0xb0441e]], 0.38),
  forestLeaves: falling(13, [[0x9ad068, 0x2a6a46], [0xd2ea90, 0x6ab658], [0xf8b242, 0xb07e52]], 0.36),
  petals: falling(16, [[0xfcc6ce, 0xee86a6], [0xfcfcf4, 0xfcc6ce]], 0.32),
  needles: falling(9, [[0x9ad068, 0x2a6c5a], [0x80b892, 0x1c4c4a]], 0.42),
  pollen: motes(12, [0xfcf2d0, 0xfcfcf4, 0xfce87c], 0.1, 0.85),
  dust: motes(12, [0xeed2a2, 0xd4a874], 0.06, 0.55),
  spores: motes(14, [0xd2ea90, 0x9ad068], 0.16, 0.8),
  deepSpores: motes(16, [0xae84de, 0xdec0f4], 0.16, 0.85),
  snow: flakes(36, [0xfcfcf4, 0xe4eaee], 1),
  lightSnow: flakes(18, [0xfcfcf4, 0xe4eaee], 0.75),
  ash: flakes(20, [0x9aa0b8, 0x6e7292, 0xc2cad8], 0.5),
  embers,
  fireflies,
  sparkles: sparkles(7, [0x8cdaec, 0xae84de]),
  prisms: sparkles(9, [0xf8b242, 0xee86a6, 0x4eb2e2, 0x9ad068, 0xae84de]),
  wisps,
  breeze: breeze(4, 0xfcfcf4, 1.6, 0.55),
  gusts: breeze(8, 0xfcfcf4, 3, 0.6),
  drift: breeze(8, 0xfcf2d0, 2.2, 0.75),
} as const satisfies Record<string, ParticleKind>;

export type AmbienceId = keyof typeof AMBIENCES;

/** Ambiance de chaque biome, sur la carte comme en combat. */
export const BIOME_AMBIENCE: Readonly<Record<string, AmbienceId>> = {
  prairie: 'pollen',
  hills: 'leaves',
  forest: 'forestLeaves',
  jungle: 'spores',
  conifer: 'needles',
  flowers: 'petals',
  marsh: 'fireflies',
  plateau: 'breeze',
  cliffs: 'gusts',
  clouds: 'breeze',
  beach: 'breeze',
  sea: 'breeze',
  lake: 'pollen',
  desert: 'drift',
  canyon: 'drift',
  ruins: 'dust',
  volcano: 'embers',
  ashcoast: 'ash',
  snow: 'snow',
  tundra: 'lightSnow',
  aurora: 'sparkles',
  storm: 'gusts',
  cave: 'dust',
  crystal: 'sparkles',
  forbidden: 'deepSpores',
  tower: 'wisps',
  sanctuary: 'prisms',
};

/** Ambiances qui ont leur place entre quatre murs (arènes, salles de la Ligue). */
const INDOOR: ReadonlySet<AmbienceId> = new Set<AmbienceId>(['dust', 'embers', 'sparkles', 'prisms', 'wisps', 'deepSpores', 'spores']);

export function ambienceOf(biome: string, indoor = false): AmbienceId | null {
  const id = BIOME_AMBIENCE[biome];
  return id && (!indoor || INDOOR.has(id)) ? id : null;
}

export type { Paint, Particle, ParticleKind, Region };
