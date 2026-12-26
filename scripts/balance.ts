/**
 * Rapport d'équilibrage (`npm run balance`) : 36 parties simulées avec le vrai moteur de combat
 * (3 starters × 3 tailles d'équipe × 4 tirages). Écrit docs/generated/equilibrage.md.
 */
import { writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { getTrainer } from '../src/data';
import { STARTERS } from '../src/core/world/story';
import { BalancePlayer, type FightReport } from './lib/playthrough/balance';
import { loadMaps } from './lib/playthrough/load-maps';
import { Simulator } from './lib/playthrough/simulator';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const maps = loadMaps(root);
const fights = new Map<string, FightReport[]>();
let wild = 0;
let money = 0;
let games = 0;
for (const starter of STARTERS) {
  const { journey } = new Simulator(maps, { starter }).run();
  for (const teamSize of [4, 5, 6]) {
    for (const seed of [1, 2, 3, 4]) {
      const report = new BalancePlayer(maps, { starter, teamSize, seed, trials: 4 }).run(journey);
      games += 1;
      wild += report.wildBattles;
      money += report.money;
      for (const f of report.fights) {
        const id = f.trainer.replace(/-s\d$/, '');
        fights.set(id, [...(fights.get(id) ?? []), f]);
      }
    }
  }
}

/** Précise de quel combat il s'agit quand un adversaire revient. */
const stageOf = (id: string): string =>
  id.startsWith('leo-') ? ` (${id.slice(4)})` : id.startsWith('tour-') ? ' (Tournée)' : id.startsWith('ligue2-') ? ' (Ligue revanche)' : id === 'orion' ? ' (Mont Zénith)' : id === 'orion-revanche' ? ' (revanche)' : '';

const mean = (list: readonly number[]) => list.reduce((a, b) => a + b, 0) / list.length;
const rows = [...fights].map(([id, list]) => {
  const t = getTrainer(list[0]!.trainer);
  const top = mean(list.map((f) => mean(f.levels.slice(0, 3))));
  return `| ${t.name || t.title}${stageOf(id)} | ${t.title} | ${list[0]!.badges} | ${list[0]!.ace} | ${top.toFixed(0)} | ${(100 * mean(list.map((f) => f.winRate))).toFixed(0)} % | ${mean(list.map((f) => f.retries)).toFixed(1)} |`;
});
const text = `# Équilibrage (généré)

Fichier produit par \`npm run balance\` : ne pas le modifier à la main.

${games} parties simulées avec le vrai moteur de combat. Le joueur simulé est moyen : il joue l'attaque la plus forte, envoie le Pokémon le mieux placé, emporte quelques potions dans les combats importants et n'achète aucune DT. Il fait tous les combats de dresseurs et ${Math.round(wild / games)} combats sauvages par partie, et gagne ${Math.round(money / games).toLocaleString('fr-FR')} pièces.

- **Équipe** : niveau moyen de ses trois meilleurs Pokémon avant le combat.
- **Victoire** : part de combats gagnés à ce niveau, sans entraînement.
- **Entraînement** : nombre moyen de séances de 5 combats sauvages avant de passer.

| Adversaire | Titre | Badges | As | Équipe | Victoire | Entraînement |
| --- | --- | --- | --- | --- | --- | --- |
${rows.join('\n')}

Orion demande une équipe préparée (attaques choisies, EV, Éveil, objets de soin) : ce joueur moyen n'en a pas. Avec une
telle équipe, le même joueur simulé le bat : voir tests/battle/perfect-ai.test.ts.
`;
writeFileSync(resolve(root, 'docs/generated/equilibrage.md'), text);
console.log(`✔ docs/generated/equilibrage.md : ${games} parties, ${rows.length} combats importants.`);
