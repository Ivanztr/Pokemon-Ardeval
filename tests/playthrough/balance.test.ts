/**
 * Équilibrage : un joueur moyen, simulé avec le vrai moteur, passe tous les combats de l'histoire
 * sans entraînement excessif. Les seuils sont larges : ils repèrent un mur, pas un réglage fin.
 */
import { describe, expect, it } from 'vitest';
import { BalancePlayer, type FightReport } from '../../scripts/lib/playthrough/balance';
import { LEAGUE_REMATCH_IDS } from '../../src/core/world/league';
import { TOUR_IDS } from '../../src/core/world/rematch';
import type { StarterId } from '../../src/core/world/story';
import { maps, simulate } from './helpers';

const STARTERS: StarterId[] = [1, 4, 7];
const SEEDS = [1, 2, 3, 4];

describe('Courbe de difficulté', () => {
  const byFight = new Map<string, FightReport[]>();
  for (const starter of STARTERS) {
    // Orion demande une équipe préparée : il a son propre test (tests/battle/perfect-ai.test.ts).
    const journey = simulate({ starter }).journey.filter((s) => s.kind !== 'trainer' || !s.id.startsWith('orion'));
    for (const seed of SEEDS) {
      const report = new BalancePlayer(maps, { starter, teamSize: 5, seed, trials: 3 }).run(journey);
      for (const f of report.fights) {
        const id = f.trainer.replace(/-s\d$/, '');
        byFight.set(id, [...(byFight.get(id) ?? []), f]);
      }
    }
  }
  const mean = (id: string, key: 'winRate' | 'retries') => {
    const list = byFight.get(id)!;
    return list.reduce((s, f) => s + f[key], 0) / list.length;
  };

  it('le premier duel contre Léo se gagne souvent, et se perd parfois', () => {
    expect(mean('leo-1', 'winRate')).toBeGreaterThan(0.4);
  });

  it('aucun combat de l’histoire n’est un mur', () => {
    for (const id of byFight.keys()) {
      // Le duel bonus de Kaël est facultatif : il peut demander un vrai entraînement.
      if (id === 'kael-bonus') continue;
      expect(mean(id, 'retries'), `${id} : séances d’entraînement`).toBeLessThan(10);
    }
  });

  it('les Champions d’Arène et la Ligue restent des combats, pas des formalités ni des loteries', () => {
    for (const id of ['samira', 'ignace', 'vipera', 'azur', 'valerian', 'aubepine']) expect(mean(id, 'winRate'), id).toBeGreaterThan(0.3);
    expect(mean('valerian', 'winRate')).toBeLessThan(1);
  });

  it('la Tournée et la Ligue revanche se gagnent sans tout reprendre à zéro', () => {
    for (const id of [...TOUR_IDS, ...LEAGUE_REMATCH_IDS]) expect(mean(id, 'winRate'), id).toBeGreaterThan(0.25);
  });

  it('Mewtwo contrôlé se bat au niveau 70 sans mettre fin à l’aventure', () => {
    expect(mean('syntherion-controle', 'winRate')).toBeGreaterThan(0.6);
  });
});
