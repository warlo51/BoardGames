// Les milieux autour de Saint-Loup (forêt, lac, campagne, carrière, ruines) et trois quartiers de ville de plus, au même format que `quartiers.ts`.
// Ici aussi : ce qui fait qu'un même quartier ne se ressemble jamais (végétation semée, miroir, boutiques et mobilier changés) et la règle qui accorde les milieux entre voisins.
// Dans un plan, « , » est un coin de nature où le semis peut poser un arbre ou un rocher, « p » une passerelle sur l'eau.
import type { Pose } from './plateaux';
import type { Haut, Maison, Quartier } from './quartiers';
export type Biome = 'ville' | 'foret' | 'lac' | 'campagne' | 'carriere' | 'ruines';
export const BIOMES: Record<Biome, { nom: string; lieux: string[] }> = {
  ville: { nom: 'Ville', lieux: ['place', 'depot', 'quai', 'marche', 'lilas', 'ecole', 'terminus', 'foire', 'jardin'] },
  foret: { nom: 'Forêt', lieux: ['clairiere', 'bucherons', 'menhirs'] },
  lac: { nom: 'Lac', lieux: ['nenuphars', 'phare', 'pecheurs'] },
  campagne: { nom: 'Campagne', lieux: ['ferme', 'moulin', 'vergers'] },
  carriere: { nom: 'Carrière', lieux: ['mine', 'cristaux', 'chantier'] },
  ruines: { nom: 'Ruines', lieux: ['cimetiere', 'abbaye', 'colonnes'] },
};
/** Qui peut toucher qui. La ville ne donne jamais droit dans la carrière, ni la forêt dans la ville : il faut passer par les champs, le lac ou les ruines. */
const VOISINS: Record<Biome, Biome[]> = { ville: ['campagne', 'lac', 'ruines'], campagne: ['ville', 'foret', 'lac', 'carriere', 'ruines'], foret: ['campagne', 'lac', 'carriere', 'ruines'], lac: ['ville', 'campagne', 'foret'], carriere: ['campagne', 'foret'], ruines: ['ville', 'campagne', 'foret'] };
export const accorde = (a: Biome, b: Biome) => a === b || VOISINS[a].includes(b);
export const biomeDe = (lieu: string): Biome => (Object.keys(BIOMES) as Biome[]).find((b) => BIOMES[b].lieux.includes(lieu.split('~')[0])) ?? 'ville';

type Cote = 'n' | 's' | 'e' | 'o';
const maison = (nom: string, en: string, r: Maison['r'], portes: [number, number, Cote][], hauts?: Haut[], rondins = true): Maison => ({ nom, en, r, portes, hauts, rondins });
const ROUTE = [[0, 3, 11, 5], [0, 10, 11, 12], [3, 0, 4, 3], [7, 0, 8, 3]], DEPART: [number, number][] = [[5, 10], [4, 10], [6, 10], [5, 11]], RIEN = { trottoirs: [], ronds: [] };
export const AUTRES: Record<string, Quartier> = {
  // ---------- ville ----------
  terminus: {
    nom: 'Terminus du tramway', depart: [[3, 10], [2, 10], [4, 10], [3, 11]],
    plan: ['X.X.o.o.F.X', '...........', 'C...L.....C', '...........', '...........', '.o...OO..o.', '.....OO....', '.o...OO..O.', '.....OO....', 'C..o..K...C', '...........', '...........'],
    maisons: [maison('La poste', 'la poste', [0, 0, 3, 3], [[1, 2, 's'], [2, 1, 'e']], undefined, false), maison('Le buffet', 'le buffet', [8, 0, 3, 3], [[9, 2, 's'], [8, 1, 'o']], undefined, false)],
    caches: [['tas-bagages', 90], ['cageots', -90], ['coffre-lueurs', 90], ['tas-bagages', -90]],
    decor: [['commode', 0.5, 0.5], ['horloge', 2.5, 0.5], ['oranger-pot', 4.5, 0.5], ['oranger-pot', 6.5, 0.5], ['cheminee', 8.5, 0.42], ['alambic', 10.5, 0.5], ['tramway', 6, 7, 3], ['oranger-pot', 1.5, 5.5], ['bassin', 9.5, 5.5], ['cabine-appel', 1.5, 7.5, 90], ['kiosque-journaux', 9.5, 7.5, -15], ['brasero-rue', 3.5, 9.5], ['bouche-egout', 4.5, 7.5], ['tas-livres', 8.3, 9.2]],
    allees: [[0, 3, 11, 5], [0, 10, 11, 12], [3, 0, 4, 3], [7, 0, 8, 3], [3, 5, 5, 10], [7, 5, 8, 10]], ...RIEN, trottoirs: [[0, 5, 3, 10], [8, 5, 11, 10]], foyer: [5.5, 0, 9.3, 1.6] },
  foire: {
    nom: 'Champ de foire', depart: DEPART,
    plan: ['X.X.oo..F.X', '...........', 'C...L.....C', '...........', '...........', 'o...OOO...o', '....OOO....', 'o...OOO...o', '...........', 'C.oo...oo.K', '...........', '...........'],
    maisons: [maison('La salle des fêtes', 'la salle des fêtes', [0, 0, 3, 3], [[1, 2, 's'], [2, 1, 'e']], undefined, false), maison('La loge', 'la loge', [8, 0, 3, 3], [[9, 2, 's'], [8, 1, 'o']], undefined, false)],
    caches: [['cageots', 90], ['commode', -90], ['coffre-lueurs', 90]],
    decor: [['gramophone', 0.5, 0.5, 20], ['horloge', 2.5, 0.5], ['etal-fleurs', 5, 0.55], ['cheminee-eteinte', 8.5, 0.5], ['armoire-bois', 10.5, 0.5], ['manege', 5.5, 6.5, 15], ['colonne-affiches', 0.5, 5.5], ['brasero-rue', 10.5, 5.5], ['parterre', 0.5, 7.5], ['cheval-bois', 10.5, 7.5, 200], ['etal', 3, 9.5, 180], ['etal-pille', 8, 9.5, 176], ['guirlande', 5.5, 8.9], ['guirlande', 5.5, 3.1]],
    allees: [[0, 3, 11, 5], [0, 10, 11, 12], [3, 0, 4, 3], [7, 0, 8, 3]], trottoirs: [], ronds: [{ x: 5.5, z: 6.5, r: 2.5 }], foyer: [2.2, 0, 7, 1.6] },
  jardin: {
    nom: 'Jardin public', depart: DEPART,
    plan: [',,,.o.o.,,,', ',.C.....,.,', ',,,.,,,.,,,', '...........', '...........', 'o,o.,OO.o,o', ',....OO...,', 'o,o.....o,o', '..L.....K..', 'C,o.o.o.o,C', '...........', '...........'],
    maisons: [], semis: [['parterre', 4, 'o'], ['arbre-automne', 2, 'O'], ['cypres', 2, 'O'], ['lilas', 2, 'o'], ['feuilles-mortes', 5, '.']], pelouse: [[0, 0, 3, 3], [4, 0, 7, 3], [8, 0, 11, 3], [0, 5, 3, 8], [8, 5, 11, 8], [0, 9, 3, 10], [8, 9, 11, 10]],
    caches: [['coffre-lueurs', 0], ['tas-bagages', 90], ['cageots', -90]],
    decor: [['oranger-pot', 4.5, 0.5], ['oranger-pot', 6.5, 0.5], ['statue-cheval', 6, 6, 20], ['parterre', 0.5, 5.5], ['parterre', 2.5, 5.5], ['parterre', 8.5, 5.5], ['parterre', 10.5, 5.5], ['bassin', 2.5, 7.5], ['parterre', 0.5, 7.5], ['bassin', 8.5, 7.5], ['parterre', 10.5, 7.5], ['banc', 2.5, 9.5], ['oranger-pot', 4.5, 9.5], ['oranger-pot', 6.5, 9.5], ['banc', 8.5, 9.5]],
    allees: [[0, 3, 11, 5], [0, 10, 11, 12], [3, 0, 4, 3], [7, 0, 8, 3]], trottoirs: [], ronds: [{ x: 6, z: 6, r: 1.9 }], foyer: [9.4, 0, 9.2, 1.4] },
  // ---------- forêt ----------
  clairiere: {
    nom: 'La clairière', biome: 'foret', depart: DEPART,
    plan: [',,,.,,,.,,,', ',,,.,,,.,C,', ',,L.,,,.,,,', '...........', '...........', ',,C.OO..,,,', ',,..OO.....', ',,....o..oo', ',,,.....C,,', ',,,...K.,,,', '...........', ',,,.....,,.'],
    maisons: [], caches: [['coffre-lueurs', 0], ['cour-malle', 0], ['tas-bagages', -90]], decor: [['tente', 5, 6, 12], ['feu-camp', 6.5, 7.5], ['tronc-couche', 10, 7.5, 6], ['champignons', 4.3, 8.6]], allees: [...ROUTE, [3, 5, 8, 10]], ...RIEN, foyer: [9.5, 0, 5.6, 1.5] },
  bucherons: {
    nom: 'Le camp des bûcherons', biome: 'foret', depart: DEPART,
    plan: [',,,.,,,.,,,', ',C,.,,L.,,,', ',,,.,,,.,,,', '...........', '...........', ',,,....F..X', ',oo........', ',,,..o.C...', ',oo....X...', ',,,..K..,,,', '...........', 'C,,.....,,.'],
    maisons: [maison('La cabane du garde', 'la cabane du garde', [7, 5, 4, 4], [[7, 6, 'o'], [9, 8, 's'], [8, 5, 'n']])], caches: [['coffre-lueurs', 0], ['commode', 90], ['cageots', 90]],
    decor: [['cheminee', 7.5, 5.42], ['armoire-bois', 10.5, 5.5], ['table-chaises', 7.5, 8.5], ['tapis', 9.5, 7.2, 90], ['stere', 2, 6.5, 3], ['stere', 2, 8.5, -4], ['chevalet-scie', 5.5, 7.5, 25], ['souche', 4.4, 6.4]], allees: [...ROUTE, [3, 5, 7, 10]], ...RIEN, foyer: [1, 0, 9.6, 1.4] },
  menhirs: {
    nom: 'Le cercle des menhirs', biome: 'foret', depart: DEPART,
    plan: [',,,.,,,.,,,', ',,,.,C,.,,,', ',,,.,,,.,,,', '...........', '...........', ',,,.o.o.,,,', ',C,o...o,,,', ',,,..o..,,,', ',,,o...o,C,', ',,L.o.o.K,,', '...........', ',,,.....,,.'],
    maisons: [], caches: [['coffre-lueurs', 0], ['tas-bagages', 90], ['coffre-lueurs', -90]],
    decor: [['menhir', 4.5, 5.5, 10], ['menhir', 6.5, 5.5, -25], ['menhir', 3.5, 6.5, 70], ['menhir', 7.5, 6.5, 120], ['totem', 5.5, 7.5], ['menhir', 3.5, 8.5, 200], ['menhir', 7.5, 8.5, 40], ['menhir', 4.5, 9.5, -60], ['menhir', 6.5, 9.5, 90], ['lanternes-sol', 5.5, 8.5]], allees: [...ROUTE, [3, 5, 8, 10]], ...RIEN, foyer: [5.5, 0, 0.5, 1.4] },
  // ---------- lac : la bande d'eau (rangées 6 à 8) continue d'un quartier à l'autre ----------
  nenuphars: {
    nom: 'Le lac aux nénuphars', biome: 'lac', depart: DEPART,
    plan: [',,,.,,,.,,,', ',C,.,OO.,,,', ',,,.,OO.,L,', '...........', ',..........', ',,,pwww.,,,', 'wwwpwwwwwww', 'wwwppppCwww', 'wwwpwwwwwww', ',wwpwww,,K,', '...........', 'C,,.....,,.'],
    maisons: [], caches: [['nasses', 0], ['coffre-lueurs', -90], ['cageots', 90]], decor: [['saule', 6, 2, 30], ['ponton-droit', 7.5, 7.5, 0, -0.07], ['filets', 2.4, 5.3, 20]], allees: ROUTE, ...RIEN, foyer: [9.5, 0, 0.6, 1.3] },
  phare: {
    nom: "L'île du phare", biome: 'lac', depart: DEPART,
    plan: [',,,.,,,.,C,', ',,,.,,,.,,,', ',C,.,,,.,K,', '...........', '...........', ',wwpwwwww,,', 'www.OO.,www', 'www.OO.Cwww', 'www..L.,www', ',wwpwwpww,,', '...........', ',,,.....,,.'],
    maisons: [], caches: [['coffre-lueurs', 0], ['cageots', 90], ['cour-malle', -90]], decor: [['phare-lac', 5, 7]], allees: [...ROUTE, [3, 6, 7, 9]], ...RIEN, foyer: [1, 0, 0.8, 1.3] },
  pecheurs: {
    nom: 'Le hameau des pêcheurs', biome: 'lac', depart: DEPART,
    plan: ['F.X.,,,.OO,', '....,,,.OO,', 'X.C.,,,.,,,', '...........', '...........', ',oo.,,,.,,C', 'wwwpwwwpwww', 'wwwpppppwww', 'wwwpwwwpwww', ',,,.,,L.,K,', '...........', ',C,.....,,.'],
    maisons: [maison('La cabane aux nasses', 'la cabane aux nasses', [0, 0, 3, 3], [[1, 2, 's'], [2, 1, 'e']])], caches: [['filets', 0], ['nasses', -90], ['coffre-lueurs', 90]],
    decor: [['cheminee', 0.5, 0.42], ['nasses', 2.5, 0.5], ['commode', 0.5, 2.5, 90], ['cabane-pecheur', 9, 1], ['sechoir', 2, 5.5], ['barque', 9, 6.9, 86, -0.18]], allees: ROUTE, ...RIEN, foyer: [10.4, 0, 9.5, 1.3] },
  // ---------- campagne ----------
  ferme: {
    nom: 'La ferme', biome: 'campagne', depart: [[6, 10], [5, 10], [7, 10], [6, 11]],
    plan: [',,,.,,,.,,,', ',C,.oo,.,,,', ',,,.,,,.,,,', '...........', '...........', 'X.F..,,.OO,', '/....,,.OO,', '....L.,.,,,', 'X..C...oo,,', '.......,K,C', '...........', ',,,.....,,.'],
    maisons: [maison('La ferme', 'la ferme', [0, 5, 4, 4], [[2, 8, 's'], [3, 6, 'e'], [1, 5, 'n']], [{ nom: 'Le fenil', en: 'le fenil', plan: ['X..X', '/...', '....', 'C..X'], fenetres: [[3, 2, 'e'], [2, 3, 's']], decor: [['botte-foin', 0.5, 0.5], ['botte-foin', 3.5, 0.5, 40], ['botte-foin', 3.5, 3.5, 80]], caches: [['cour-malle', 90]] }])],
    caches: [['cageots', 0], ['commode', -90], ['coffre-lueurs', -90]],
    decor: [['commode', 0.5, 5.5], ['cheminee', 2.5, 5.42], ['table-chaises', 0.5, 8.5], ['tapis', 2, 7.3], ['charrette-foin', 5, 1.5, 4], ['meule', 9, 6], ['poulailler', 8, 8.5], ['charrue', 5.3, 9.4, 30]], allees: [...ROUTE, [4, 5, 5, 10], [7, 5, 8, 8]], ...RIEN, foyer: [5.4, 0, 1.2, 1.4] },
  moulin: {
    nom: 'Le moulin à vent', biome: 'campagne', depart: DEPART,
    plan: [',,,.,,,.,,,', ',,,.,C,.,,,', ',,,.,,,.,,,', '...........', '...........', 'ooo.OOO.ooo', ',,,.OOO.,C,', 'ooo.OOO.ooo', ',..........', ',C,L.,,K,,,', '...........', ',,,.....,,.'],
    maisons: [], caches: [['coffre-lueurs', 0], ['cageots', -90], ['tas-bagages', 90]],
    decor: [['moulin-vent', 5.5, 6.5], ...[0, 1, 2, 8, 9, 10].flatMap((x): Pose[] => [['ble', x + 0.5, 5.5, x * 37], ['ble', x + 0.5, 7.5, x * 53]])], allees: [...ROUTE, [3, 5, 4, 10], [7, 5, 8, 10]], ...RIEN, foyer: [10.3, 0, 0.8, 1.4] },
  vergers: {
    nom: 'Les vergers', biome: 'campagne', depart: DEPART,
    plan: [',o,.o,o.,o,', 'C,,.,,,.,,,', ',o,.o,o.,o,', '...........', '...........', ',ooo.ooo.,,', '..........C', ',ooo.ooo.,,', '....L......', ',ooo.ooo.K,', '...........', ',,,.....,C.'],
    maisons: [], caches: [['ruches', 90], ['cageots', -90], ['coffre-lueurs', -90]],
    decor: [...[1, 4, 6, 9].flatMap((x): Pose[] => [['pommier', x + 0.5, 0.5, x * 40], ['pommier', x + 0.5, 2.5, x * 75]]), ...[1, 2, 3, 5, 6, 7].flatMap((x): Pose[] => [[x === 6 ? 'epouvantail' : 'tournesols', x + 0.5, 5.5, x === 6 ? 0 : x * 31], [x < 4 ? 'choux' : 'citrouilles', x + 0.5, 7.5, x * 90], [x < 4 ? 'citrouilles' : 'choux', x + 0.5, 9.5, x * 90]])], allees: [...ROUTE, [4, 5, 5, 10], [8, 5, 9, 10]], ...RIEN, foyer: [0.6, 0, 5.5, 1.2] },
  // ---------- carrière ----------
  mine: {
    nom: "L'entrée de la mine", biome: 'carriere', depart: DEPART,
    plan: ['OOO.OOO.OOO', ',,,.,.,.,C,', ',C,.,.,.,,,', '...........', '...........', ',,,..o..,,,', ',oo.....OO,', ',,,.L...OO,', ',,,......,,', ',,C.,,,.K,,', '...........', ',,,.....,,.'],
    maisons: [], caches: [['coffre-lueurs', 0], ['tas-bagages', 90], ['cageots', 180]],
    decor: [...[0, 1, 2, 8, 9, 10].map((x): Pose => ['falaise', x + 0.5, 0.5]), ['entree-mine', 5.5, 0.6], ['rails', 5.5, 1.5], ['rails', 5.5, 2.5], ['rails', 5.5, 3.5], ['rails', 5.5, 4.5], ['rails', 5.5, 5.5], ['wagonnet', 5.5, 5.5], ['blocs-tailles', 2, 6.5, -4], ['grue-carriere', 9, 7]], allees: [...ROUTE, [3, 5, 8, 9]], ...RIEN, foyer: [5.5, 0.4, 0.3, 1.5] },
  cristaux: {
    nom: 'Les cristaux noirs', biome: 'carriere', depart: DEPART,
    plan: ['O,,.OOO.,,O', 'O,C.,,,.,,O', ',,,.,,,.,K,', '...........', '...........', ',,,.o.o.,,,', ',C,.....,,,', ',o..ooo..o,', ',,,.....,,,', ',L,.o.o.,C,', '...........', ',,,.....,,.'],
    maisons: [], caches: [['coffre-lueurs', 0], ['coffre-fort', 90], ['tas-bagages', -90]],
    decor: [...[[0, 0], [4, 0], [5, 0], [6, 0], [10, 0], [0, 1], [10, 1]].map(([x, z]): Pose => ['falaise', x + 0.5, z + 0.5, z ? 90 : 0]), ['cristaux', 4.5, 5.5], ['stalagmites', 6.5, 5.5], ['cristaux', 1.5, 7.5, 80], ['stalagmites', 4.5, 7.5], ['cristaux', 5.5, 7.5, 140], ['stalagmites', 6.5, 7.5, 60], ['cristaux', 9.5, 7.5, 200], ['stalagmites', 4.5, 9.5, 30], ['cristaux', 6.5, 9.5, 300]], allees: [...ROUTE, [3, 5, 8, 10]], ...RIEN, foyer: [0.4, 0, 4.9, 1.3] },
  chantier: {
    nom: 'Le chantier de taille', biome: 'carriere', depart: DEPART,
    plan: ['F.X.,OO.,,,', '....,OO.,,,', 'X.C.,,,.,L,', '...........', '...........', ',oo.oo,.oo,', ',,,.,,,.,,C', ',oo..K..oo,', ',,,.,,,.,,,', ',C,.oo,.,,,', '...........', ',,,.....,,.'],
    maisons: [maison('La baraque du chef', 'la baraque du chef', [0, 0, 3, 3], [[1, 2, 's'], [2, 1, 'e']])], caches: [['coffre-fort', 0], ['cageots', -90], ['coffre-lueurs', 90]],
    decor: [['cheminee', 0.5, 0.42], ['casiers', 2.5, 0.45], ['table-chaises', 0.5, 2.5], ['grue-carriere', 6, 1, -20], ['blocs-tailles', 2, 5.5], ['blocs-tailles', 5, 5.5, 5], ['blocs-tailles', 9, 5.5, -3], ['blocs-tailles', 2, 7.5, 176], ['blocs-tailles', 9, 7.5, 184], ['blocs-tailles', 5, 9.5], ['brouette', 6.4, 8.4, 30]], allees: [...ROUTE, [3, 5, 4, 10], [7, 5, 8, 10]], ...RIEN, foyer: [8.6, 0, 1, 1.3] },
  // ---------- ruines ----------
  cimetiere: {
    nom: 'Le vieux cimetière', biome: 'ruines', depart: DEPART,
    plan: [',,,.,,,.,,,', ',o,.,o,.,C,', ',,,.,,,.,,,', '...........', '...........', 'o.o.o.o.OO,', '........OO,', 'o.o.o.o....', '...L.......', 'oCo.o.o.oK,', '...........', ',,,.....,,.'],
    maisons: [], caches: [['coffre-lueurs', 0], ['cour-malle', 0]],
    decor: [['ange-pierre', 1.5, 1.5, 15], ['ange-pierre', 5.5, 1.5], ...[0, 2, 4, 6].flatMap((x): Pose[] => [[x % 4 ? 'tombe-penchee' : 'tombe', x + 0.5, 5.5], [x % 4 ? 'tombe' : 'tombe-penchee', x + 0.5, 7.5], [x === 4 ? 'tombe-penchee' : 'tombe', x + 0.5, 9.5]]), ['tombe', 8.5, 9.5], ['mausolee', 9, 6], ['lanternes-sol', 7.6, 8.5]], allees: [...ROUTE, [3, 5, 4, 10], [7, 5, 8, 10]], ...RIEN, foyer: [9, 0, 7.4, 1.3] },
  abbaye: {
    nom: "L'abbaye éventrée", biome: 'ruines', depart: DEPART,
    plan: [',,,.,,,.,,,', ',C,.,,,.,,,', ',,,.,L,.,,,', '...........', '...........', ',,X..o..F,,', ',,..o.o..,,', ',,.......,,', ',,..o.o..,,', ',,C.....X,,', '...........', ',,,.....KC.'],
    maisons: [maison("L'abbaye", "l'abbaye", [2, 5, 7, 5], [[4, 9, 's'], [6, 9, 's'], [2, 7, 'o'], [8, 7, 'e'], [4, 5, 'n'], [6, 5, 'n']], undefined, false)], caches: [['coffre-lueurs', 0], ['cour-malle', 90], ['tas-bagages', -90]],
    decor: [['bibliotheque', 2.6, 5.5], ['autel-lueur', 5.5, 5.6], ['cheminee-eteinte', 8.5, 5.5], ['colonne-ruine', 4.5, 6.5], ['colonne-ruine', 6.5, 6.5, 90], ['colonne-ruine', 4.5, 8.5, 180], ['colonne-ruine', 6.5, 8.5, 270], ['ange-pierre', 8.5, 9.5, 180]], allees: ROUTE, ...RIEN, foyer: [4, 0, 1, 1.5] },
  colonnes: {
    nom: "L'allée des colonnes", biome: 'ruines', depart: DEPART,
    plan: [',,,.,,,.,,,', ',,,.oC,.,,,', ',,,.,,,.,,,', '...........', '...........', ',oo.o.o.oo,', ',,,.....,,,', ',o,..o..,o,', ',C,.....,,,', ',oo.Lo.K.oC', '...........', ',,,.....,,.'],
    maisons: [], caches: [['coffre-lueurs', 0], ['cour-malle', 90], ['tas-bagages', -90]],
    decor: [['colonne-ruine', 4.5, 1.5], ['arche-ruine', 2, 5.5], ['colonne-ruine', 4.5, 5.5, 45], ['colonne-ruine', 6.5, 5.5, 90], ['arche-ruine', 9, 5.5, 180], ['colonne-ruine', 1.5, 7.5, 200], ['ange-pierre', 5.5, 7.5], ['colonne-ruine', 9.5, 7.5, 300], ['arche-ruine', 2, 9.5], ['colonne-ruine', 5.5, 9.5, 20], ['colonne-ruine', 9.5, 9.5, 120]], allees: [...ROUTE, [3, 5, 8, 10]], ...RIEN, foyer: [9.4, 0, 1.2, 1.3] },
};

// ---------- le semis ----------
type Semis = [id: string, poids: number, pose: 'O' | 'o' | '.'][];
/** « O » gros sujet qui cache la vue, « o » obstacle bas, « . » détail au sol qu'on traverse. */
const SEMIS: Record<Biome, { part: number; l: Semis; eau?: Semis }> = {
  ville: { part: 0.5, l: [] },
  foret: { part: 0.72, l: [['sapin', 6, 'O'], ['sapin-fin', 5, 'O'], ['sapin-jeune', 3, 'o'], ['bouleau', 3, 'o'], ['sapin-mort', 1, 'o'], ['souche-geante', 1, 'o'], ['rocher-mousse', 2, 'o'], ['buisson-baies', 2, 'o'], ['champignons-geants', 1, 'o'], ['fougeres', 6, '.'], ['champignons', 2, '.']] },
  lac: { part: 0.5, l: [['bouleau', 3, 'o'], ['roseaux', 5, 'o'], ['galets', 2, '.'], ['fougeres', 4, '.'], ['rocher-mousse', 2, 'o'], ['arbre', 2, 'O'], ['buisson-baies', 1, 'o']], eau: [['nenuphars', 6, '.'], ['roseaux', 3, '.'], ['rocher-eau', 2, '.'], ['bouee', 1, '.'], ['barque-coulee', 1, '.']] },
  campagne: { part: 0.45, l: [['botte-foin', 3, 'o'], ['pommier', 3, 'O'], ['arbre', 2, 'O'], ['buisson-baies', 2, 'o'], ['ruches', 1, 'o'], ['epouvantail', 1, 'o'], ['charrue', 1, 'o'], ['tournesols', 2, 'o'], ['souche', 1, '.'], ['fougeres', 2, '.']] },
  carriere: { part: 0.5, l: [['eboulis', 4, 'O'], ['pin-tordu', 3, 'o'], ['stalagmites', 1, 'o'], ['cristaux', 1, 'o'], ['brouette', 1, 'o'], ['etai', 1, 'o'], ['tas-gravats', 3, '.'], ['galets', 1, '.'], ['fougeres', 1, '.'], ['rocher-mousse', 2, 'o']] },
  ruines: { part: 0.5, l: [['cypres', 4, 'O'], ['arbre-mort', 2, 'o'], ['tombe-penchee', 1, 'o'], ['colonne-ruine', 2, 'o'], ['haie-ronces', 2, 'o'], ['feuilles-mortes', 6, '.'], ['fougeres', 2, '.'], ['rocher-mousse', 1, 'o']] },
};
/** Gros sujets, un ou deux par lieu quand la place s'y prête : longueur et profondeur en cases, tournés vers le joueur. */
const GROS: Partial<Record<Biome, [id: string, l: number, h: number, pose: 'O' | 'o'][]>> = {
  foret: [['chene', 2, 2, 'O'], ['grand-rocher', 2, 2, 'O'], ['mirador', 2, 2, 'o'], ['stere', 2, 1, 'o'], ['tronc-couche', 2, 1, 'o']], lac: [['saule', 2, 2, 'O'], ['sechoir', 2, 1, 'o'], ['grand-rocher', 2, 2, 'O']], campagne: [['abreuvoir', 2, 1, 'o'], ['meule', 2, 2, 'O'], ['charrette-foin', 2, 1, 'o'], ['chene', 2, 2, 'O']],
  carriere: [['blocs-tailles', 2, 1, 'o'], ['grand-rocher', 2, 2, 'O']], ruines: [['arche-ruine', 2, 1, 'o'], ['mausolee', 2, 2, 'O'], ['grand-rocher', 2, 2, 'O']],
};
/** Le tour du plateau selon le milieu : au fond, sur les côtés, devant (bas, pour ne rien cacher). */
export const TOUR: Partial<Record<Biome, [fond: string[], cote: string[], devant: string[]]>> = {
  foret: [['sapin', 'sapin-fin', 'sapin', 'bouleau'], ['sapin-fin', 'sapin', 'sapin-jeune'], ['fougeres', 'buisson-baies', 'sapin-jeune']], lac: [['sapin-fin', 'bouleau', 'arbre'], ['roseaux', 'bouleau', 'roseaux'], ['roseaux', 'galets', 'fougeres']],
  campagne: [['cloture', 'cloture', 'cloture', 'cloture-rompue'], ['cloture', 'cloture-rompue', 'cloture'], ['cloture', 'cloture', 'cloture-rompue']], carriere: [['falaise'], ['falaise', 'falaise', 'eboulis'], ['tas-gravats', 'eboulis', 'rocher-mousse']], ruines: [['mur-abime', 'cypres', 'mur-plein', 'mur-abime'], ['cypres', 'colonne-ruine', 'haie-ronces'], ['haie-ronces', 'feuilles-mortes', 'tombe-penchee']],
};
const des = (graine: number) => { let s = (graine * 7919 + 13) >>> 0; return (n: number) => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return (s >>> 8) % n; }; };
const pioche = <T extends [string, number, ...unknown[]]>(l: T[], t: (n: number) => number) => { let k = t(l.reduce((a, q) => a + q[1], 0)); return l.find((q) => (k -= q[1]) < 0)!; };

// ---------- des villes qui ne se ressemblent pas ----------
/** Boutiques de coin : le nom, l'enseigne éventuelle et les meubles posés à la place des anciens. */
const BOUTIQUES: [string, string, string, string, string?][] = [['La mercerie', 'la mercerie', 'machine-coudre', 'commode'], ['La librairie', 'la librairie', 'tas-livres', 'armoire-bois'], ["L'horlogerie", "l'horlogerie", 'horloge', 'commode', 'enseigne-cle'], ['Le disquaire', 'le disquaire', 'gramophone', 'casiers'], ['La distillerie', 'la distillerie', 'alambic', 'tonneaux', 'enseigne-chope'], ['La pouponnière', 'la pouponnière', 'berceau', 'armoire-bois'], ['La chapelle des lueurs', 'la chapelle des lueurs', 'autel-lueur', 'bocaux-lueur'], ["L'herboristerie", "l'herboristerie", 'etagere-fioles', 'oranger-pot', 'enseigne-fiole'], ['Le barbier', 'le barbier', 'fauteuil', 'armoire-ouverte'], ['La serrurerie', 'la serrurerie', 'coffre-fort', 'poele', 'enseigne-cle']];
/** Objets de même encombrement, qui peuvent se remplacer l'un l'autre. */
const PAREILS = [['arbre', 'arbre-2', 'arbre-automne', 'cypres'], ['lilas', 'oranger-pot', 'parterre', 'jardiniere'], ['statue-allumeur', 'ange-pierre', 'bassin', 'puits'], ['kiosque', 'kiosque-journaux', 'colonne-affiches', 'cabine-appel'], ['etal', 'etal-tissus', 'etal-fromage', 'etal-poisson', 'etal-fleurs', 'etal-pille'], ['billard', 'metier-tisser', 'piano'], ['velo', 'velo-cargo', 'landau'], ['fauteuil', 'berceau', 'gramophone', 'machine-coudre', 'globe'], ['charrette', 'charrette-foin', 'charrette-renversee']];
function habille(z: Quartier, t: (n: number) => number): Quartier {
  let decor = z.decor.map((p): Pose => { const l = PAREILS.find((q) => q.includes(p[0])); return l ? [l[t(l.length)], ...p.slice(1)] as unknown as Pose : p; }); const pris = new Set<number>();
  const maisons = z.maisons.map((m) => {
    const [x, y, l, h] = m.r; if (l !== 3 || h !== 3 || m.hauts || t(3) === 0) return m; const meubles: [number, number][] = []; for (let j = y; j < y + h; j++) for (let i = x; i < x + l; i++) if (z.plan[j][i] === 'X') meubles.push([i, j]); if (!meubles.length || meubles.length > 2) return m;
    let k = t(BOUTIQUES.length); while (pris.has(k)) k = (k + 1) % BOUTIQUES.length; pris.add(k); const [nom, en, a, b, signe] = BOUTIQUES[k];
    decor = decor.filter(([id, u, v]) => id.startsWith('cheminee') || !(u > x - 0.1 && u < x + l + 0.1 && v > y && v < y + h + 0.6)); meubles.forEach(([i, j], n) => decor.push([n ? b : a, i + 0.5, j + 0.5])); if (signe) decor.push([signe, x + 2.5, y + 3.25]); return { ...m, nom, en };
  });
  return { ...z, maisons, decor };
}
const TROU: Record<Cote, Cote> = { n: 'n', s: 's', e: 'o', o: 'e' };
/** Le même quartier vu dans un miroir : l'est devient l'ouest. */
function miroir(z: Quartier): Quartier {
  const inv = (r: string) => [...r].reverse().join(''), range = (plan: string[], caches: [string, number][]) => { let n = 0; return plan.flatMap((r) => { const k = r.split('C').length - 1, l = caches.slice(n, n + k).reverse(); n += k; return l.map(([m, a]): [string, number] => [m, -a]); }); }, pose = (w: number) => ([id, x, y, a = 0, ...s]: Pose): Pose => [id, w - x, y, -a, ...s], rect = (l: number[][]) => l.map(([a, b, c, d]) => [11 - c, b, 11 - a, d]);
  return { ...z, plan: z.plan.map(inv), depart: z.depart.map(([x, y]) => [10 - x, y]), caches: range(z.plan, z.caches), decor: z.decor.filter((p) => p[1] > -2).map(pose(11)), allees: rect(z.allees), trottoirs: rect(z.trottoirs), eau: z.eau && rect(z.eau), pelouse: z.pelouse && rect(z.pelouse), ronds: z.ronds.map((r) => ({ ...r, x: 11 - r.x })), foyer: [11 - z.foyer[0], ...z.foyer.slice(1)], hauteurs: z.hauteurs?.map(([x, y, h]) => [10 - x, y, h]),
    maisons: z.maisons.map((m) => ({ ...m, r: [11 - m.r[0] - m.r[2], m.r[1], m.r[2], m.r[3]], portes: m.portes.map(([x, y, s]) => [10 - x, y, TROU[s]]), hauts: m.hauts?.map((e) => ({ ...e, plan: e.plan.map(inv), fenetres: e.fenetres.map(([x, y, s]) => [m.r[2] - 1 - x, y, TROU[s]]), decor: e.decor.map(pose(m.r[2])), caches: range(e.plan, e.caches) })) })) };
}
/** Les quatre rues qui débouchent sur les quartiers voisins doivent rester ouvertes. */
const OUVERTES: [number, number][] = [[3, 0], [10, 10], [7, 11], [0, 3]];
/** Sème la végétation : jamais sur une route, devant une porte, ni de façon à enfermer un coin. */
function seme(z: Quartier, t: (n: number) => number): Quartier {
  const S = SEMIS[z.biome ?? 'ville'], l = z.semis ?? S.l, g = z.plan.map((r) => [...r]), decor = [...z.decor], logis = (x: number, y: number) => z.maisons.some(({ r }) => x >= r[0] && y >= r[1] && x < r[0] + r[2] && y < r[1] + r[3]), passe = (x: number, y: number) => x >= 0 && y >= 0 && x < 11 && y < 12 && '.,p'.includes(g[y][x]) && !logis(x, y);
  const morceaux = () => { const vu = new Set<number>(); let n = 0; for (let y = 0; y < 12; y++) for (let x = 0; x < 11; x++) if (passe(x, y) && !vu.has(y * 11 + x)) { n++; const f = [[x, y]]; vu.add(y * 11 + x); for (const [a, b] of f) for (const [u, v] of [[a + 1, b], [a - 1, b], [a, b + 1], [a, b - 1]]) if (passe(u, v) && !vu.has(v * 11 + u)) { vu.add(v * 11 + u); f.push([u, v]); } } return n; }, avant = morceaux();
  const porte = (x: number, y: number) => z.maisons.some((m) => m.portes.some(([a, b]) => Math.abs(a - x) + Math.abs(b - y) < 2)), seul = (x: number, y: number) => [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => 'CLK'.includes(g[y + b]?.[x + a] ?? '.')), cases: [number, number][] = []; z.plan.forEach((r, y) => [...r].forEach((k, x) => { if (k === ',') cases.push([x, y]); if (k === 'p') decor.push(['ponton-droit', x + 0.5, y + 0.5, 0, -0.07]); if (k === 'w' && S.eau && t(100) < 24 && g[y][x - 1] !== 'p' && g[y][x + 1] !== 'p') { const [id] = pioche(S.eau, t); decor.push([id, x + 0.5, y + 0.5, t(360), id === 'barque-coulee' ? -0.1 : 0]); } }));
  for (let i = cases.length - 1; i > 0; i--) { const j = t(i + 1); [cases[i], cases[j]] = [cases[j], cases[i]]; }
  const gros = GROS[z.biome ?? 'ville'] ?? [], ici = (x: number, y: number) => g[y]?.[x] === ','; let reste = gros.length ? 1 + t(2) : 0, rate = 0;
  for (const [x, y] of cases) {
    if (!reste || rate > 12) break; const [id, a, b, k] = gros[t(gros.length)], bloc = Array.from({ length: a * b }, (_, i): [number, number] => [x + (i % a), y + Math.floor(i / a)]);
    if (decor.some((p) => p[0] === id) || !bloc.every(([u, v]) => ici(u, v) && !porte(u, v) && !seul(u, v))) { rate++; continue; } for (const [u, v] of bloc) g[v][u] = k; if (morceaux() > avant) { for (const [u, v] of bloc) g[v][u] = ','; rate++; continue; } decor.push([id, x + a / 2, y + b / 2, t(13) - 6]); reste--;
  }
  if (z.biome === 'lac' && t(3) === 0) { const l = z.plan.flatMap((r, y) => [...r].flatMap((_, x): [number, number][] => ([[0, 0], [1, 0], [0, 1], [1, 1]].every(([a, b]) => z.plan[y + b]?.[x + a] === 'w') ? [[x + 1, y + 1]] : []))), [x, y] = l[t(l.length)]; for (let i = decor.length - 1; i >= 0; i--) if (Math.abs(decor[i][1] - x) < 1.3 && Math.abs(decor[i][2] - y) < 1.3 && decor[i][0] !== 'ponton-droit') decor.splice(i, 1); decor.push(['radeau', x, y, t(360), -0.05]); }
  for (const [x, y] of cases) {
    if (g[y][x] !== ',') continue;
    if (t(100) >= S.part * 100 || !l.length) { g[y][x] = '.'; continue; } let [id, , k] = pioche(l, t); if (k !== '.') { g[y][x] = k; if (porte(x, y) || seul(x, y) || morceaux() > avant) { g[y][x] = '.'; const bas = l.filter((q) => q[2] === '.'); if (!bas.length) continue; [id, , k] = pioche(bas, t); } } else g[y][x] = '.';
    decor.push([id, x + 0.5 + (t(21) - 10) / 90, y + 0.5 + (t(21) - 10) / 90, t(360)]);
  }
  return { ...z, plan: g.map((r) => r.join('').replaceAll('p', '.')), passerelles: z.plan.flatMap((r, y) => [...r].flatMap((k, x): [number, number][] => (k === 'p' ? [[x, y]] : []))), decor };
}
const FAITS = new Map<string, Quartier>();
/** « lilas » : le quartier d'origine, celui des missions. « lilas~12 » : le même lieu, habillé par la graine 12. */
export function quartier(cle: string, tous: Record<string, Quartier>): Quartier {
  const deja = FAITS.get(cle); if (deja) return deja; const [nom, graine] = cle.split('~'), t = des(+(graine ?? 1)); let z = tous[nom];
  if (graine) { if (!z.biome) z = habille(z, t); if (t(2) && OUVERTES.every(([x, y]) => '.,'.includes(z.plan[y][10 - x]))) z = miroir(z); }
  if (z.biome || z.semis) z = seme(z, t); FAITS.set(cle, z); return z;
}

// ---------- la carte ----------
export type Decor = 'melange' | Biome;
/** Combien de milieux différents pour une carte de n quartiers. */
const MILIEUX = (n: number) => (n < 4 ? 2 : n < 6 ? 2 : n < 8 ? 3 : n < 12 ? 4 : 5);
/** Tire une carte : de grandes régions d'un seul tenant, chacune ne touchant que des milieux qui vont avec elle, puis un lieu par case, jamais deux fois le même côte à côte. */
export function carte(cols: number, rangs: number, decor: Decor, t: (n: number) => number): string[] {
  const n = cols * rangs, voisins = (i: number) => [i % cols ? i - 1 : -1, i % cols < cols - 1 ? i + 1 : -1, i - cols, i + cols].filter((j) => j >= 0 && j < n); let B: Biome[] = Array(n).fill(decor === 'melange' ? 'ville' : decor);
  if (decor === 'melange') for (let essai = 0; essai < 400; essai++) {
    const b: (Biome | undefined)[] = Array(n).fill(undefined), k = MILIEUX(n), l: Biome[] = [t(3) ? 'ville' : 'campagne'];
    while (l.length < k) { const suite = (Object.keys(BIOMES) as Biome[]).filter((q) => !l.includes(q) && l.some((p) => accorde(p, q))); l.push(suite[t(suite.length)]); }
    // l'équipe part du premier quartier : son milieu l'entoure, les autres grandissent à partir de points tirés au loin
    b[0] = l[0]; for (const q of l.slice(1)) { const vides = b.flatMap((v, i) => (v ? [] : [i])); b[vides[t(vides.length)]] = q; }
    for (let garde = 0; b.includes(undefined) && garde < 400; garde++) { const part = (q: Biome) => b.filter((v) => v === q).length * (q === 'ville' ? 0.7 : 1), bords = (q: Biome) => b.flatMap((v, i) => (!v && voisins(i).some((j) => b[j] === q) ? [i] : [])), q = l.filter((k) => bords(k).length).sort((u, v) => part(u) - part(v))[0], bord = bords(q); b[bord[t(bord.length)]] = q; } // la plus petite région avance, pour que toutes comptent
    if (b.every((v, i) => v && voisins(i).every((j) => b[j] && accorde(v, b[j]!)))) { B = b as Biome[]; break; }
  }
  const pris: string[] = [], sacs = new Map<Biome, string[]>();
  for (let i = 0; i < n; i++) {
    const b = B[i], autour = [pris[i - cols], i % cols ? pris[i - 1] : undefined], cote = [i % cols ? B[i - 1] : undefined, i % cols < cols - 1 ? B[i + 1] : undefined], sac = sacs.get(b)?.length ? sacs.get(b)! : [...BIOMES[b].lieux], ok = sac.filter((q) => !autour.includes(q)), choix = ok.length ? ok : BIOMES[b].lieux.filter((q) => !autour.includes(q));
    // à côté du lac, la ville montre son quai : le canal rejoint l'eau
    const q = b === 'ville' && cote.includes('lac') && !autour.includes('quai') ? 'quai' : choix[t(choix.length)]; pris.push(q); sacs.set(b, sac.filter((p) => p !== q));
  }
  return pris.map((q) => `${q}~${1 + t(9999)}`);
}
