/**
 * Objets clés et fossiles (tableur, onglet Objets ; cahier des charges, phase 5).
 * Renommages : Poké Flûte → Flûte des Cimes (proposé en phase 1) ; Fossile Nautile → Fossile Mâchoire.
 * Le Badge Zénith n'est pas un objet du sac : c'est le 9e badge (GameState.player.badges).
 * L'Amplificateur Prisme n'appartient qu'aux adversaires (Prismatech, Aubépine).
 * L'usage des objets clés sur la carte arrive en phase 6 (Vélo, Cannes, Cherche-Objet…).
 */
import { NOT_FOR_SALE, type ItemSrc } from './define';

const key = (id: string, name: string, description: string): ItemSrc => ({
  id,
  name,
  category: 'key',
  price: NOT_FOR_SALE,
  description,
  effect: null,
});

const fossil = (id: string, name: string, description: string): ItemSrc => ({
  id,
  name,
  category: 'fossil',
  price: NOT_FOR_SALE,
  description,
  effect: null,
});

export const KEY_ITEMS_SRC: ItemSrc[] = [
  key(
    'prism_bracelet',
    'Bracelet Prisme',
    "Un bracelet serti d'un éclat de Prismite. Il permet l'Éveil Prisme d'une créature qui tient sa Gemme et vous fait pleinement confiance.",
  ),
  key('prism_amplifier', 'Amplificateur Prisme', "Un appareil de Prismatech qui force l'Éveil sans lien. La créature en souffre."),
  key('bike_voucher', 'Bon de Vélo', 'Un bon à échanger contre un vélo au magasin de vélos de Voltaria.'),
  key('bicycle', 'Vélo', 'Un vélo pliant. On se déplace bien plus vite qu’à pied.'),
  key('old_rod', 'Canne', 'Une vieille canne à pêche. Elle attire les créatures des eaux calmes.'),
  key('good_rod', 'Super Canne', 'Une bonne canne à pêche. Elle attire des créatures plus variées.'),
  key('super_rod', 'Méga Canne', 'La meilleure canne à pêche. Elle attire les créatures des eaux profondes.'),
  key('item_finder', 'Cherche-Objet', 'Un détecteur qui signale les objets cachés à proximité.'),
  key('sand_goggles', 'Lunettes Sable', 'Elles protègent les yeux du sable. Indispensables pour traverser la tempête de la Route 9.'),
  key('fireproof_boots', 'Bottes Ignifugées', 'Des bottes à semelle épaisse pour marcher sur les dalles de roche brûlante du volcan.'),
  key('cable_car_pass', 'Forfait Téléphérique', 'Un forfait pour le téléphérique qui monte jusqu’à Givrecime.'),
  key('spectral_lens', 'Lentille Spectrale', 'Une lentille au reflet trouble. Elle révèle les spectres de la Tour des Âmes.'),
  key('summit_flute', 'Flûte des Cimes', 'Son air clair réveille les créatures plongées dans un sommeil profond.'),
  key('prismatech_pass', "Badge d'accès Prismatech", 'Une passe magnétique qui ouvre les portes du siège de Prismatech.'),
  key(
    'burnt_journal',
    'Journal de Recherche brûlé',
    'Un carnet à moitié calciné. On y lit « Projet M2 » ; le nom du directeur est illisible.',
  ),
  key('league_pass', 'Laissez-passer de la Ligue', 'Il ouvre la route de la Ligue aux dresseurs qui ont les huit badges.'),
];

export const FOSSILS_SRC: ItemSrc[] = [
  fossil('dome_fossil', 'Fossile Dôme', 'Un fossile en forme de dôme. Le laboratoire de Voltaria pourrait le ranimer.'),
  fossil('jaw_fossil', 'Fossile Mâchoire', 'Un fossile de mâchoire massive. Le laboratoire de Voltaria pourrait le ranimer.'),
  fossil('old_amber', 'Vieil Ambre', 'Un morceau d’ambre ancien qui renferme un brin de vie. Le laboratoire de Voltaria pourrait le ranimer.'),
];
