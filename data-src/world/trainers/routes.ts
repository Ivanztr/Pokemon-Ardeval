/**
 * Dresseurs des routes et des donjons : tous nouveaux (signalés).
 * Leurs créatures viennent des tables de rencontres de la zone (ou des zones voisines),
 * à des niveaux proches du maximum sauvage et sous l'as de l'arène suivante.
 */
import type { TrainerData } from '../../../src/data/schema';
import { trainer } from './define';

export const ROUTE_TRAINERS: TrainerData[] = [
  // Route 1 (niv. 2–5 ; arène suivante : 14)
  trainer('r1-gamin-theo', 'gamin', 'Théo', [[19, 4], [16, 4]], 'Hé ! Tu viens de Clairpré ? Combat !', 'Déjà ?!', 'Je vais m’entraîner dans les herbes.'),
  trainer('r1-fillette-lou', 'fillette', 'Lou', [[29, 5]], 'Ma Nidoran♀ est trop mignonne, tu vas voir !', 'Elle est quand même mignonne…', 'Les hautes herbes sont pleines de surprises.'),
  // Route 2 (5–7)
  trainer('r2-randonneur-marc', 'randonneur', 'Marc', [[74, 6], [74, 7]], 'Les cailloux, c’est la vie !', 'Je me suis pris un rocher.', 'Les Mines sont juste au nord.'),
  trainer('r2-gamin-hugo', 'gamin', 'Hugo', [[21, 6], [27, 7]], 'Mon Piafabec vole plus haut que toi !', 'Il a atterri…', 'Gaspard est trop fort pour moi.'),
  // Mines de Roccabrune (6–10)
  trainer('mines-mineur-joel', 'mineur', 'Joël', [[74, 8], [66, 9]], 'Pas de visite sans casque !', 'Bon, garde le tien.', 'On a entendu des voleurs dans les galeries…'),
  trainer('mines-mineur-rene', 'mineur', 'René', [[41, 8], [50, 9], [74, 9]], 'Ces galeries sont à nous !', 'Effondrement !', 'Les chariots t’emmènent plus loin, monte dedans.'),
  trainer('mines-randonneur-paul', 'randonneur', 'Paul', [[35, 9], [95, 10]], 'Tu cherches les fossiles, toi aussi ?', 'Pas d’éboulement, j’espère.', 'Un rocher bloque une galerie au fond. Il faudrait le pousser.'),
  // Route 3 (6–9 ; arène suivante : 20)
  trainer('r3-scout-leon', 'scout', 'Léon', [[10, 8], [13, 8], [11, 9]], 'Regarde ma collection d’insectes !', 'Ils se sont envolés…', 'La forêt en est pleine.'),
  trainer('r3-fillette-zoe', 'fillette', 'Zoé', [[39, 9], [43, 9]], 'Mes fleurs vont te piquer !', 'Elles ont perdu leurs pétales.', 'Sylvebois sent bon la sève.'),
  // Forêt de Sylvebois (9–12)
  trainer('foret-scout-tim', 'scout', 'Tim', [[11, 10], [14, 10], [46, 11]], 'Chut ! Tu fais fuir les insectes !', 'Ils sont partis…', 'On se perd vite, dans cette forêt.'),
  trainer('foret-botaniste-flore', 'botaniste', 'Flore', [[43, 11], [69, 11], [48, 12]], 'Ne marche pas sur les jeunes pousses !', 'Tu as la main verte.', 'Un arbuste cache un passage, mais il faut savoir le couper.'),
  trainer('foret-scout-axel', 'scout', 'Axel', [[12, 12], [15, 12]], 'Mes insectes ont mué, ils sont prêts !', 'Encore une mue à faire.', 'Le forage de Prismatech fait un bruit terrible.'),
  // Route 4 (12–16 ; arène suivante : 26)
  trainer('r4-pecheur-gaston', 'pecheur', 'Gaston', [[60, 15], [118, 15]], 'Ça mord ! Ah non, c’est toi.', 'J’ai perdu l’hameçon.', 'Avec une bonne canne, la rivière est généreuse.'),
  trainer('r4-fillette-ines', 'fillette', 'Inès', [[16, 14], [114, 15]], 'Tu vas à la plage ? Moi aussi !', 'Bon voyage, alors.', 'Port-Azur est au bout de la plage.'),
  trainer('r4-gamin-noe', 'gamin', 'Noé', [[48, 14], [102, 15]], 'Mon Mimitoss lit dans tes pensées !', 'Il n’avait pas prévu ça.', 'Les arbres de la rive sont très anciens.'),
  // Route 5 (15–18)
  trainer('r5-nageuse-marine', 'nageuse', 'Marine', [[54, 17], [98, 17]], 'L’eau est bonne ! Le combat aussi ?', 'Je retourne bronzer.', 'Plus loin en mer, on trouve des créatures rares.'),
  trainer('r5-gamin-enzo', 'gamin', 'Enzo', [[21, 17], [52, 17]], 'Mon Miaouss a volé ton goûter !', 'Il le rend…', 'La Championne de Port-Azur adore le surf.'),
  trainer('r5-pecheur-loic', 'pecheur', 'Loïc', [[118, 18], [72, 19]], 'Rien ne mord aujourd’hui. Toi, peut-être ?', 'Toujours rien…', 'Le phare de Port-Azur a un gardien très gentil.'),
  // Route 6 — pont maritime (20–22 ; arène suivante : 31)
  trainer('r6-marin-yves', 'marin', 'Yves', [[17, 22], [84, 22]], 'Ahoy ! Le pont tangue, tiens-toi bien !', 'Mal de mer…', 'Voltaria brille même la nuit.'),
  trainer('r6-fillette-anna', 'fillette', 'Anna', [[54, 21], [79, 22]], 'Le vent du large me rend invincible !', 'Le vent a tourné.', 'On dit que Voltaria ne dort jamais.'),
  trainer('r6-gamin-sacha', 'gamin', 'Sacha', [[52, 22], [84, 23]], 'Tu ne passeras pas le pont !', 'Bon, passe…', 'La centrale fait vibrer tout le pont.'),
  // Route 7 — zone industrielle (26–29)
  trainer('r7-ouvrier-hector', 'ouvrier', 'Hector', [[109, 28], [88, 28]], 'Zone de travaux ! Interdit aux enfants !', 'Bon, tu as le droit.', 'Les Pics Orageux grondent tout le temps.'),
  trainer('r7-scientifique-celia', 'scientifique', 'Célia', [[81, 28], [20, 29]], 'Je mesure les orages. Toi, je te mesure aussi.', 'Données insuffisantes.', 'La foudre frappe souvent les mêmes falaises.'),
  // Route 8 — marécages (27–30 ; arène suivante : 37)
  trainer('r8-ranger-maud', 'ranger', 'Maud', [[23, 29], [44, 30]], 'Le marais est malade. Tu le sens ?', 'Tu as du cœur.', 'L’eau était claire, avant.'),
  trainer('r8-medium-ezra', 'medium', 'Ezra', [[47, 30], [48, 29]], 'Les brumes parlent… elles disent : combat.', 'Les brumes se dissipent.', 'La Tour des Âmes est pleine de murmures.'),
  trainer('r8-pecheur-basile', 'pecheur', 'Basile', [[61, 29], [61, 30]], 'Les Têtarte aiment l’eau trouble.', 'Ils préfèrent l’eau claire, en fait.', 'Quelqu’un pollue le marais, j’en suis sûr.'),
  // Tour des Âmes (28–34)
  trainer('tour-medium-agathe', 'medium', 'Agathe', [[92, 31], [92, 31], [93, 33]], 'Les esprits t’observent…', 'Ils t’ont accepté.', 'Plus haut, on ne voit plus rien sans lentille.'),
  trainer('tour-medium-silas', 'medium', 'Silas', [[92, 32], [42, 32]], 'Tu entends les pleurs ?', 'Silence…', 'Les spectres du sommet ne se laissent pas voir.'),
  // Route 9 — dunes (30–33)
  trainer('r9-randonneur-karim', 'randonneur', 'Karim', [[27, 33], [50, 33]], 'Sans lunettes, tu serais aveugle ici !', 'Le sable m’est entré dans les yeux.', 'L’oasis de Dunesol n’est plus très loin.'),
  trainer('r9-archeologue-nadia', 'archeologue', 'Nadia', [[104, 32], [84, 33]], 'Je cherche les ruines. Et toi, un combat ?', 'Je reprends mes fouilles.', 'Les ruines de Dunesol cachent des fresques magnifiques.'),
  // Ruines de Dunesol (30–35)
  trainer('ruines-archeologue-felix', 'archeologue', 'Félix', [[104, 34], [28, 35]], 'Ne touche à rien !', 'Bon, touche un peu.', 'Les fossiles d’ici sont d’une rareté !'),
  trainer('ruines-medium-selma', 'medium', 'Selma', [[63, 33], [42, 35]], 'Les anciens dorment ici.', 'Ils se sont réveillés…', 'Les fresques parlent d’un cristal brisé.'),
  // Route 10 — Canyon Écarlate (33–37 ; arène suivante : 43)
  trainer('r10-randonneur-gilles', 'randonneur', 'Gilles', [[75, 36], [111, 36]], 'Le canyon est rouge comme ma colère !', 'Je suis calmé.', 'Les rochers du fond se poussent avec de la force.'),
  trainer('r10-karateka-ryo', 'karateka', 'Ryo', [[56, 36], [56, 37]], 'Hiya ! Mes Férosinge sont prêts !', 'Ils sont épuisés.', 'Le volcan est juste après les pentes.'),
  // Route 11 — pentes volcaniques (35–37)
  trainer('r11-ranger-sol', 'ranger', 'Sol', [[37, 37], [58, 37]], 'Sans bottes, tu brûlerais ici.', 'Joli jeu de jambes.', 'Cendrecime est dans la caldeira.'),
  trainer('r11-randonneur-ike', 'randonneur', 'Ike', [[77, 37], [75, 38]], 'La lave, c’est chaud. Moi aussi !', 'Je refroidis.', 'Les sources chaudes soignent tout.'),
  // Cœur du Volcan (38–40)
  trainer('coeur-scientifique-vera', 'scientifique', 'Véra', [[126, 40], [78, 40]], 'J’étudie la Prismite du volcan.', 'Mes mesures s’envolent.', 'Une créature de feu veille tout au fond.'),
  // Route 12 — côte de lave refroidie (38–40)
  trainer('r12-nageur-titouan', 'nageur', 'Titouan', [[73, 40], [86, 40]], 'L’eau est tiède, ici ! Grâce au volcan !', 'Je retourne barboter.', 'Au large, il y a une île toute noire.'),
  trainer('r12-pecheur-armand', 'pecheur', 'Armand', [[99, 40], [55, 40]], 'Je pêche du poisson grillé !', 'Ça ne mord plus.', 'La forêt de conifères commence au nord.'),
  // Route 13 — forêt de conifères (38–41 ; arène suivante : 48)
  trainer('r13-ranger-elsa', 'ranger', 'Elsa', [[102, 40], [96, 40], [17, 41]], 'Une énorme créature dort sur le chemin.', 'Tu as du souffle.', 'Il faudrait une flûte pour la réveiller.'),
  trainer('r13-fillette-mia', 'fillette', 'Mia', [[44, 40], [114, 41]], 'Ça sent le sapin ! Combat !', 'Ça sent la défaite…', 'Le téléphérique monte jusqu’à Givrecime.'),
  // Route 14 — col enneigé (40–43)
  trainer('r14-skieuse-ana', 'skieuse', 'Ana', [[124, 42], [53, 42]], 'Tu montes à pied ? Courageux !', 'Brrr…', 'Avec un forfait, le téléphérique t’y monte en deux minutes.'),
  trainer('r14-randonneur-hugues', 'randonneur', 'Hugues', [[67, 42], [75, 43]], 'Le col se mérite !', 'Tu l’as mérité.', 'Givrecime est tout en haut.'),
  // Pic Glacé (44–46)
  trainer('pic-skieur-sven', 'skieur', 'Sven', [[87, 46], [91, 46]], 'Plus haut, il fait encore plus froid !', 'J’ai les doigts gelés.', 'Un oiseau de glace vit au sommet, dit-on.'),
  // Pics Orageux (44–46)
  trainer('pics-scientifique-nikola', 'scientifique', 'Nikola', [[82, 46], [101, 46]], 'La foudre tombe ici cent fois par jour !', 'Survolté…', 'Une créature de foudre plane au-dessus des pics.'),
  // Route 15 — toundra (42–44)
  trainer('r15-ranger-yann', 'ranger', 'Yann', [[53, 44], [85, 44]], 'La toundra est vaste. Tu t’es perdu ?', 'Je te montre le chemin, alors.', 'Le Lac Miroir est au sud-est.'),
  trainer('r15-skieuse-ingrid', 'skieuse', 'Ingrid', [[111, 44], [124, 44]], 'Tu glisses bien ?', 'Toi, oui.', 'Le lac reflète le ciel comme un miroir.'),
  // Lac Miroir (40–45)
  trainer('lac-pecheur-remi', 'pecheur', 'Rémi', [[118, 44], [119, 45]], 'Ce lac est le plus beau d’Ardéval !', 'Et le plus calme…', 'Une île se cache au milieu du lac.'),
  trainer('lac-nageuse-alice', 'nageuse', 'Alice', [[54, 44], [86, 45]], 'L’eau est glacée, mais je m’en fiche !', 'Brrr, je sors.', 'On voit le fond du lac, tellement l’eau est pure.'),
  // Route 16 — champs de fleurs (42–44)
  trainer('r16-fillette-capucine', 'fillette', 'Capucine', [[35, 44], [70, 44]], 'Tu sens le parfum des fleurs ?', 'Elles sentent encore bon.', 'Fleurville a une pension pour les créatures.'),
  trainer('r16-gentleman-octave', 'gentleman', 'Octave', [[40, 44], [12, 44]], 'Un duel courtois, jeune dresseur ?', 'Fort bien joué.', 'La pension de Fleurville offre un cadeau aux plus patients.'),
  // Route 17 — Falaises de Ventcourt (46–48 ; arène suivante : 53)
  trainer('r17-ranger-aria', 'ranger', 'Aria', [[18, 48], [22, 48]], 'Le vent t’emporte ? Accroche-toi !', 'Tu tiens bien debout.', 'Le vent souffle toujours dans le même sens.'),
  trainer('r17-medium-cyrus', 'medium', 'Cyrus', [[42, 48], [83, 48]], 'Le vent m’a soufflé ton nom.', 'Il s’est trompé de nom…', 'Célestia flotte au-dessus des nuages.'),
  // Route 18 — sentier des nuages (46–48)
  trainer('r18-medium-astrid', 'medium', 'Astrid', [[64, 48], [97, 48]], 'Marcher sur les nuages… quel rêve !', 'Je me réveille.', 'Le grand temple domine la ville.'),
  trainer('r18-fillette-celeste', 'fillette', 'Céleste', [[49, 48], [36, 48]], 'Je touche le ciel !', 'Je redescends sur terre.', 'Elio voit l’avenir, tu sais.'),
  // Route 19 — mer tropicale (30–40)
  trainer('r19-nageuse-perle', 'nageuse', 'Perle', [[72, 36], [116, 36]], 'Tu nages jusqu’à Corallia ?', 'Bonne nage !', 'La Réserve Safari est sur l’île.'),
  trainer('r19-nageur-kai', 'nageur', 'Kai', [[120, 37], [86, 38]], 'Personne ne nage plus vite que moi !', 'Toi, peut-être.', 'Une grotte marine s’ouvre dans la falaise.'),
  // Grotte Marine (30–35)
  trainer('grotte-pecheur-yvon', 'pecheur', 'Yvon', [[79, 35], [99, 35]], 'L’écho de la grotte fait fuir les poissons !', 'Chut…', 'Les créatures d’ici sont rares.'),
  // Île Corallia (jungle)
  trainer('corallia-ranger-jade', 'ranger', 'Jade', [[46, 35], [102, 35]], 'La jungle est un labyrinthe.', 'Tu t’y retrouves bien.', 'On dit qu’une Gemme brille quelque part dans la jungle.'),
  // Route 20 — plateau d'altitude (48–50)
  trainer('r20-aguerri-victor', 'aguerri', 'Victor', [[33, 50], [30, 50], [112, 50]], 'Huit badges ? Montre-les par un combat !', 'Tu les mérites.', 'La Route Victoire est la dernière épreuve.'),
  trainer('r20-aguerrie-diane', 'aguerrie', 'Diane', [[85, 50], [53, 50], [18, 50]], 'Seuls les meilleurs passent ici.', 'Tu en fais partie.', 'Bonne chance à la Ligue.'),
  // Route Victoire (54–55) : équipes renforcées en phase 9, pour combler l'écart avec la Ligue (59–65).
  trainer('victoire-aguerri-roland', 'aguerri', 'Roland', [[68, 55], [76, 55], [59, 55]], 'La Ligue se mérite !', 'Tu la mérites.', 'La sortie brille au bout du tunnel.'),
  trainer('victoire-aguerrie-tess', 'aguerrie', 'Tess', [[95, 54], [105, 55], [112, 55], [36, 55]], 'Les cristaux reflètent ta peur.', 'Ou ton courage…', 'Encore un effort.'),
  trainer('victoire-karateka-ken', 'karateka', 'Ken', [[106, 54], [107, 54], [68, 55]], 'Mes poings sont de cristal !', 'Fêlés…', 'Le Plateau Aurore est juste derrière.'),
  // Route 21 — toundra aux aurores (56), renforcée en phase 9
  trainer('r21-aguerri-lucas', 'aguerri', 'Lucas', [[85, 56], [87, 56], [22, 56], [101, 56]], 'Les aurores te souhaitent bonne chance… pas moi !', 'Elles avaient raison.', 'La Ligue est droit devant.'),
  trainer('r21-skieuse-freya', 'skieuse', 'Freya', [[124, 56], [53, 56], [87, 56]], 'Regarde le ciel ! Puis regarde-moi gagner !', 'Le ciel est plus beau que ma défaite.', 'Le Plateau Aurore brille de mille couleurs.'),
  // Route 22 — mer volcanique (40–45)
  trainer('r22-nageur-oscar', 'nageur', 'Oscar', [[73, 44], [87, 45]], 'Nager près d’un volcan, ça réchauffe !', 'Je refroidis vite.', 'L’île noire est sinistre…'),
  // Route 23 — raccourci de campagne (après le badge 8)
  trainer('r23-gamin-jules', 'gamin', 'Jules', [[85, 48], [53, 48]], 'Ce raccourci est à moi !', 'Bon, partageons-le.', 'Fleurville est au bout du chemin.'),
  trainer('r23-fillette-margot', 'fillette', 'Margot', [[40, 48], [36, 48]], 'Je cueille des fleurs. Et toi ?', 'Tu cueilles des victoires.', 'Voltaria est de l’autre côté.'),
  // Route 24 — sentier gelé (post-game)
  trainer('r24-randonneur-boris', 'randonneur', 'Boris', [[124, 62], [91, 62], [131, 64]], 'Personne ne revient du Mont Zénith…', 'Toi, tu reviendras peut-être.', 'Le refuge est à mi-chemin du sommet.'),
];
