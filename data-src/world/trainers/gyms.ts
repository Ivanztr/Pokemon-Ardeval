/**
 * Arènes et Ligue.
 *
 * Champions, Conseil 4 et Maître : équipes et niveaux de l'onglet Dresseurs du tableur
 * (noms remplacés par le n° de rôle du Pokémon), Éveil pour les équipes marquées « Méga : Oui ».
 * Nouveau (signalé) : les objets de soin de l'IA, les répliques provisoires (les dialogues
 * définitifs arrivent en phase 7) et les deux dresseurs de chaque arène.
 *
 * Récompenses (bible et tableur) : chaque badge ; DE01 Fauchage par Mila, DE03 Déferlante par Néréa,
 * DE05 Envol par Ignace ; Bon de Vélo par Ivan Ohm ; Gemme Alakazam (ex-Alakazamite) par Elio.
 */
import type { TrainerData } from '../../../src/data/schema';
import { boss, trainer } from './define';

const reward = (badge: number, text: string, items: Array<{ item: string; count: number }> = []): TrainerData['reward'] => ({
  badge,
  items,
  text: [text],
});

export const GYM_TRAINERS: TrainerData[] = [
  // 1. Roccabrune — Roche — Gaspard (as 14).
  trainer('arene-roccabrune-mineur-gus', 'mineur', 'Gus', [[74, 10], [27, 11]], 'Halte ! Les galeries du patron se méritent !', 'Ouille, ma pioche…', 'Le patron cogne plus fort que moi.'),
  trainer('arene-roccabrune-mineur-ada', 'mineur', 'Ada', [[50, 10], [74, 11]], 'Tu sens la poussière ? C’est l’odeur du travail !', 'Bon, tu creuses bien.', 'Gaspard t’attend au fond de la mine.'),
  boss(
    'gaspard',
    'champion',
    'Gaspard',
    [[74, 12], [95, 14]],
    { items: [{ itemId: 'potion', count: 1 }], reward: reward(1, 'Tu reçois le Badge Granit des mains de Gaspard !') },
    'Hmpf. Encore un gamin qui veut un badge. La roche, ça ne plie pas. Montre-moi ce que tu vaux !',
    'Ha ! Tu tapes dur. Tiens, tu l’as bien gagné.',
    'La roche ne plie pas, mais elle sait reconnaître la ténacité.',
  ),
  // 2. Sylvebois — Plante — Mila (as 20).
  trainer('arene-sylvebois-botaniste-rose', 'botaniste', 'Rose', [[69, 15], [43, 16]], 'Chut… tu vas réveiller les fleurs !', 'Elles ont fané…', 'Mila parle aux arbres, tu sais.'),
  trainer('arene-sylvebois-botaniste-sylvain', 'botaniste', 'Sylvain', [[46, 16], [102, 17]], 'Cet arbre a mille ans. Respecte-le !', 'Tu as de bonnes racines.', 'Le cœur de l’arbre est tout là-haut.'),
  boss(
    'mila',
    'championne',
    'Mila',
    [[43, 17], [69, 17], [70, 19], [114, 20]],
    {
      items: [{ itemId: 'super_potion', count: 1 }],
      reward: reward(2, 'Tu reçois le Badge Sève ! Mila te donne aussi la DE01 Fauchage.', [{ item: 'DE01', count: 1 }]),
    },
    'Oh… bonjour. Tu entends l’arbre respirer ? Il veut voir comment tu combats.',
    'C’est joli, la façon dont vous vous comprenez.',
    'Avec Fauchage, tu pourras dégager les arbustes qui barrent les chemins.',
  ),
  // 3. Port-Azur — Eau — Néréa (as 26).
  trainer('arene-port-azur-nageuse-lina', 'nageuse', 'Lina', [[120, 21], [72, 22]], 'Plouf ! Le bassin est à moi !', 'Je bois la tasse…', 'Néréa surfe mieux que tout le monde.'),
  trainer('arene-port-azur-nageur-malo', 'nageur', 'Malo', [[54, 22], [116, 23]], 'Tu sais nager au moins ?', 'Tu as le pied marin.', 'Les courants, c’est son truc à elle.'),
  boss(
    'nerea',
    'championne',
    'Néréa',
    [[120, 23], [54, 23], [72, 24], [121, 26]],
    {
      items: [{ itemId: 'super_potion', count: 2 }],
      reward: reward(3, 'Tu reçois le Badge Marée ! Néréa te donne aussi la DE03 Déferlante.', [{ item: 'DE03', count: 1 }]),
    },
    'Yo ! Prêt à prendre la vague ? Ici, on ne nage pas à contre-courant !',
    'Waouh, quelle vague ! Tu m’as eue !',
    'Déferlante te portera sur l’eau dès que tu auras le Badge Volt.',
  ),
  // 4. Voltaria — Électrik — Ivan Ohm (as 31), arène dans la centrale.
  trainer('arene-voltaria-ouvrier-max', 'ouvrier', 'Max', [[100, 26], [81, 27]], 'Attention, haute tension !', 'Court-circuit !', 'Le chef bricole encore un transformateur.'),
  trainer('arene-voltaria-scientifique-ines', 'scientifique', 'Inès', [[25, 27], [118, 28]], 'Mesurons ta résistance… électrique !', 'Résultat inattendu.', 'Ivan Ohm a breveté douze inventions cette année.'),
  boss(
    'ivan-ohm',
    'champion',
    'Ivan Ohm',
    [[100, 28], [82, 29], [26, 30], [125, 31]],
    {
      items: [{ itemId: 'hyper_potion', count: 1 }],
      reward: reward(4, 'Tu reçois le Badge Volt ! Ivan Ohm te glisse aussi un Bon de Vélo.', [{ item: 'bike_voucher', count: 1 }]),
    },
    'Ah ! Un visiteur ! Parfait, j’avais besoin d’un cobaye pour mon nouveau circuit !',
    'Fascinant ! Ta courbe d’intensité dépasse mes prévisions !',
    'Échange ce bon au magasin de vélos. Pédaler, c’est de l’énergie propre !',
  ),
  // 5. Dunesol — Sol — Samira (as 37), arène dans une ancienne pyramide.
  trainer('arene-dunesol-archeologue-omar', 'archeologue', 'Omar', [[27, 32], [104, 33]], 'Ne touche pas aux hiéroglyphes !', 'Tu as dérangé la poussière des siècles.', 'Samira lit les pierres comme un livre.'),
  trainer('arene-dunesol-archeologue-lila', 'archeologue', 'Lila', [[50, 33], [111, 34]], 'Le sable garde ses secrets.', 'Tu en as percé un.', 'Marche avec respect dans la pyramide.'),
  boss(
    'samira',
    'championne',
    'Samira',
    [[27, 34], [104, 34], [51, 36], [111, 37]],
    { items: [{ itemId: 'hyper_potion', count: 2 }], reward: reward(5, 'Tu reçois le Badge Dune des mains de Samira !') },
    'Le désert efface tout, sauf ce qui a un cœur solide. Voyons le tien.',
    'Les dunes t’ont laissé passer. C’est rare.',
    'Le sable se souvient de chaque pas. Le tien restera.',
  ),
  // 6. Cendrecime — Feu — Ignace (as 43).
  trainer('arene-cendrecime-forgeron-bran', 'ouvrier', 'Bran', [[37, 38], [58, 39]], 'Ça chauffe, ici !', 'Je refroidis…', 'Le patron forge ses propres armures.'),
  trainer('arene-cendrecime-karateka-ugo', 'karateka', 'Ugo', [[77, 39], [126, 39]], 'Mes poings sont brûlants !', 'Tu as éteint ma flamme.', 'Ignace explose pour un rien. Bonne chance.'),
  boss(
    'ignace',
    'champion',
    'Ignace',
    [[77, 39], [38, 40], [126, 40], [59, 43]],
    {
      items: [{ itemId: 'hyper_potion', count: 2 }],
      reward: reward(6, 'Tu reçois le Badge Brasier ! Ignace te donne aussi la DE05 Envol.', [{ item: 'DE05', count: 1 }]),
    },
    'HA ! Tu as tenu la chaleur jusqu’ici ? Alors je vais attiser le feu !',
    'BOUM ! Quel combat ! Tu m’as fait fondre !',
    'Avec Envol, tu voleras jusqu’à toutes les villes où tu as déjà mis les pieds.',
  ),
  // 7. Givrecime — Glace — Hilda (as 48).
  trainer('arene-givrecime-skieuse-nina', 'skieuse', 'Nina', [[86, 43], [91, 44]], 'Tu glisses déjà ?', 'J’ai pris une gamelle.', 'Hilda a gravi tous les sommets d’Ardéval.'),
  trainer('arene-givrecime-skieur-erik', 'skieur', 'Erik', [[124, 44], [87, 45]], 'Le froid forge le caractère !', 'Tu as du sang chaud.', 'Respire lentement, l’air est rare là-haut.'),
  boss(
    'hilda',
    'championne',
    'Hilda',
    [[87, 45], [91, 45], [124, 46], [131, 48]],
    { items: [{ itemId: 'hyper_potion', count: 2 }], reward: reward(7, 'Tu reçois le Badge Glacier des mains de Hilda !') },
    'Bienvenue au sommet. Ici, on avance pas à pas, sans se presser. Montre-moi ton pas.',
    'Tu as le pied sûr. Le sommet te va bien.',
    'La montagne apprend la patience. Ne l’oublie pas.',
  ),
  // 8. Célestia — Psy — Elio (as 53, Éveil).
  trainer('arene-celestia-medium-luce', 'medium', 'Luce', [[64, 48], [96, 49]], 'J’ai vu ta venue en rêve.', 'Je n’avais pas vu ça…', 'Elio voit plus loin que nous tous.'),
  trainer('arene-celestia-medium-oriane', 'medium', 'Oriane', [[49, 49], [97, 50]], 'Ton esprit est-il clair ?', 'Le mien s’embrouille.', 'Il t’attend depuis ce matin.'),
  boss(
    'elio',
    'champion',
    'Elio',
    [[122, 50], [97, 50], [49, 51], [65, 53, 'gem_hareacle']],
    {
      items: [{ itemId: 'full_restore', count: 1 }, { itemId: 'hyper_potion', count: 1 }],
      bracelet: true,
      reward: reward(8, 'Tu reçois le Badge Céleste ! Elio te confie aussi une Gemme Alakazam.', [{ item: 'gem_hareacle', count: 1 }]),
    },
    'Je savais que tu viendrais aujourd’hui. Je ne sais pas encore comment ça finit.',
    'Tiens… ça, je ne l’avais pas vu.',
    'Garde cette Gemme. Un jour, quelqu’un saura s’en servir avec toi.',
  ),
];

export const LEAGUE_TRAINERS: TrainerData[] = [
  boss(
    'vipera',
    'conseil',
    'Vipéra',
    [[24, 56], [89, 56], [110, 57], [31, 57], [34, 59]],
    { items: [{ itemId: 'full_restore', count: 2 }] },
    'Bienvenue à la Ligue. Le poison agit lentement… mais toujours.',
    'Tu as résisté au venin. Passe.',
    'Les autres membres du Conseil t’attendent.',
  ),
  boss(
    'bastien',
    'conseil',
    'Bastien',
    [[106, 57], [107, 57], [57, 58], [105, 58], [68, 60]],
    { items: [{ itemId: 'full_restore', count: 2 }], requires: ['vipera'] },
    'Pas de discours. Des poings. En garde !',
    'Respect. Tu frappes juste.',
    'Va. La suite est plus sombre.',
  ),
  boss(
    'octavia',
    'conseil',
    'Octavia',
    [[93, 58], [94, 58], [44, 59], [42, 59], [94, 61, 'gem_miasmire']],
    { items: [{ itemId: 'full_restore', count: 2 }], bracelet: true, requires: ['bastien'] },
    'Les ombres murmurent ton nom… Écoutons-les ensemble.',
    'Les ombres se taisent. Rare.',
    'Le dragon t’attend. Il ne murmure pas, lui.',
  ),
  boss(
    'azur',
    'conseil',
    'Azur',
    [[148, 59], [148, 59], [142, 60], [149, 61], [130, 62, 'gem_abysspike']],
    { items: [{ itemId: 'full_restore', count: 2 }], bracelet: true, requires: ['octavia'] },
    'Les dragons ne s’inclinent devant personne. Prouve-moi le contraire.',
    'Tu as dompté la tempête.',
    'Le Maître t’attend. Va.',
  ),
  boss(
    'valerian',
    'maitre',
    'Valérian',
    [[128, 62], [134, 62], [112, 63], [131, 63], [149, 64], [115, 65, 'gem_mopossum']],
    { items: [{ itemId: 'full_restore', count: 3 }], bracelet: true, requires: ['azur'] },
    'Te voilà enfin. Toute la région a suivi ton voyage. Offrons-lui un dernier combat.',
    'Magnifique. Tu es le nouveau Maître de la Ligue.',
    'Le Panthéon t’attend derrière moi.',
  ),
];
