// Une zone = 11 x 12 cases, lignes du nord au sud. Raccords identiques pour toutes : est et ouest en y 0, 1, 7, 8 ; nord et sud en x 3 et 7.
// L réverbère, A arbre, B banc, M colonne, K caisses, T tonneaux, C caisse à fouiller, E armoire électrique, F fontaine, U bus, V voiture, W eau, S étal, X meuble, / escalier, D départ, O montée du bus, Z entrée des zombies
export interface Batiment { n: string[]; r: [number, number, number, number]; p: string[]; c: [number, number] }
export interface Zone { nom: string; plan: string[]; bati: Batiment[] }
export const ZONES: Zone[] = [
  { nom: 'Place de la Fontaine', plan: ['/.X./.X.X./', '...........', 'C...C.....C', '..L.....L..', '......C....', 'A.A..F...UU', 'BE..FFF..UU', 'M....F..OUU', 'A.......OUU', 'C.L.....LUU', 'Z.K....TT.Z', 'ZZKDDDDD.ZZ'], bati: [
    { n: ['Boulangerie', 'Logement'], r: [0, 9, 3, 3], p: ['1,9s', '2,10e'], c: [0xcbbfa5, 0x7a1f2b] }, { n: ['Café', 'Salle de billard'], r: [4, 9, 3, 3], p: ['5,9s', '6,10e'], c: [0xb98a4e, 0x24443a] }, { n: ['Pharmacie', 'Réserve'], r: [8, 9, 3, 3], p: ['9,9s'], c: [0x9a7f78, 0x1f4a4a] }] },
  { nom: 'Dépôt des bus', plan: ['/.X.VV..X./', '...........', 'C...L.....C', 'Z..........', 'Z....L.....', '/.X..C..UU.', '........UU.', '..VV....UU.', '......L.UU.', 'C.......UU.', '...........', 'ZZ..L...T..'], bati: [
    { n: ['Vestiaires', 'Bureaux'], r: [0, 9, 3, 3], p: ['1,9s', '2,10e'], c: [0x9a7f78, 0x1f4a4a] }, { n: ['Station-service', 'Logement'], r: [8, 9, 3, 3], p: ['9,9s', '8,10o'], c: [0xcbbfa5, 0xa5402c] }, { n: ['Atelier', 'Mezzanine'], r: [0, 2, 6, 5], p: ['5,4e', '2,2s', '3,6n'], c: [0x6d7a86, 0x4a5661] }] },
  { nom: 'Quai du Canal', plan: ['AA..X./.X./', '...........', 'C.T.C.....C', '..........Z', '.L.......LZ', 'B...A....A.', 'WW..C..X.WW', 'WW.......WW', '...........', 'CL...K...L.', '..........Z', '..T...A..ZZ'], bati: [
    { n: ['Guinguette', 'Salle de bal'], r: [4, 9, 3, 3], p: ['5,9s', '6,10e'], c: [0xb98a4e, 0x7a1f2b] }, { n: ['Entrepôt', 'Grenier'], r: [8, 9, 3, 3], p: ['9,9s', '8,10o'], c: [0x9a7f78, 0x5b4636] }, { n: ['Péniche'], r: [4, 4, 4, 2], p: ['5,4s'], c: [0x24443a, 0x1f4a4a] }] },
  { nom: 'Marché couvert', plan: ['/.X.KK..X./', '...........', 'C....T....C', 'Z..........', 'ZL.......L.', '../.....C..', '...S.S.S...', 'A.........A', '...S.S.S...', '..C.....X..', '...........', '..L.....L..'], bati: [
    { n: ['Poissonnerie', 'Logement'], r: [0, 9, 3, 3], p: ['1,9s', '2,10e'], c: [0xcbbfa5, 0x1f4a4a] }, { n: ['Brocante', 'Grenier'], r: [8, 9, 3, 3], p: ['9,9s', '8,10o'], c: [0xb98a4e, 0x5b4636] }, { n: ['Halle', 'Galerie'], r: [2, 2, 7, 5], p: ['4,2s', '6,2s', '4,6n', '6,6n', '2,4o', '8,4e'], c: [0x5f7468, 0x24443a] }] },
  { nom: 'Rue des Lilas', plan: ['/.X.AZA.X./', '.....Z.....', 'C...L.....C', '...........', '..L.....L..', '/.X....X../', '.....L.....', '...........', '.....VV....', 'C.........C', '...........', '..L.....L..'], bati: [
    { n: ['Laverie', 'Logement'], r: [0, 9, 3, 3], p: ['1,9s', '2,10e'], c: [0xcbbfa5, 0x24443a] }, { n: ['Quincaillerie', 'Réserve'], r: [8, 9, 3, 3], p: ['9,9s', '8,10o'], c: [0xb98a4e, 0x7a1f2b] }, { n: ['Immeuble 12', '1er étage', '2e étage'], r: [0, 2, 4, 5], p: ['1,2s', '3,4e', '1,6n'], c: [0x9a7f78, 0x7a1f2b] }, { n: ['Immeuble 14', '1er étage', '2e étage'], r: [7, 2, 4, 5], p: ['9,2s', '7,4o', '9,6n'], c: [0xcbbfa5, 0x1f4a4a] }] },
  { nom: 'École', plan: ['ZZ.......ZZ', 'Z...L.....Z', '../C...X...', '...........', '....X.X....', '.L.......L.', '..X.....C..', 'A.....L..XC', 'B..........', 'A..........', '...........', '..L......L.'], bati: [
    { n: ['École', 'Salles de classe'], r: [2, 5, 7, 5], p: ['5,5s', '2,7o', '8,7e', '5,9n'], c: [0xcbbfa5, 0xa5402c] }, { n: ['Gymnase'], r: [7, 2, 4, 3], p: ['7,3o', '9,2s'], c: [0x6d7a86, 0x4a5661] }] },
];
export const LZ = 11, HZ = 12, SENS = { n: [0, 1], s: [0, -1], e: [1, 0], o: [-1, 0] } as const;
export const lettre = (z: Zone, x: number, y: number) => z.plan[HZ - 1 - y][x];
export const dedans = (z: Zone, x: number, y: number) => z.bati.find(({ r }) => x >= r[0] && y >= r[1] && x < r[0] + r[2] && y < r[1] + r[3]);
