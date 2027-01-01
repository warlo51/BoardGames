// Les six quartiers de Saint-Loup (11 x 12 cases) et leur assemblage en un grand plateau (tâches 26 et 27). Des données et un montage, aucune règle.
// Un plan se lit du nord au sud. « . » libre, « / » escalier, « L » réverbère, « K » réverbère cassé, « C » cachette, « F » cheminée,
// « X » meuble, « o » décor bas, « w » eau, « O » gros décor qui cache la vue.
import { AUTRES, quartier, TOUR, type Biome } from './biomes';
import type { Plateau, Pose } from './plateaux';
type Cote = 'n' | 's' | 'e' | 'o';
export interface Haut { nom: string; en: string; plan: string[]; fenetres: [number, number, Cote][]; decor: Pose[]; caches: [modele: string, tour: number][] }
export interface Maison { nom: string; en: string; r: [x: number, z: number, l: number, h: number]; portes: [number, number, Cote][]; carreau?: boolean; hauts?: Haut[]; /** Murs de rondins au lieu de pierre. */ rondins?: boolean }
export interface Quartier { nom: string; plan: string[]; maisons: Maison[]; caches: [modele: string, tour: number][]; decor: Pose[]; allees: number[][]; trottoirs: number[][]; ronds: { x: number; z: number; r: number }[]; eau?: number[][]; foyer: number[]; depart: [number, number][];
  /** Milieu naturel ; sans lui, la ville. `semis` et `pelouse` : un jardin en ville. `passerelles` : cases d'eau qu'on traverse. */
  biome?: Biome; semis?: [string, number, 'O' | 'o' | '.'][]; pelouse?: number[][]; passerelles?: [number, number][]; hauteurs?: [x: number, z: number, y: number][] }
const boutique = (nom: string, en: string, x: number, portes: [number, number, Cote][], carreau = false, hauts?: Haut[]): Maison => ({ nom, en, r: [x, 0, 3, 3], portes, carreau, hauts });
const petit = (nom: string, en: string, plan: string[], fenetres: [number, number, Cote][], decor: Pose[], cache: string, tour = 0): Haut => ({ nom, en, plan, fenetres, decor, caches: [[cache, tour]] });

export const QUARTIERS: Record<string, Quartier> = {
  place: {
    nom: 'Place de la Fontaine', depart: [[5, 10], [4, 10], [6, 10], [5, 11]],
    plan: ['X.F./.X.X.X', '...........', 'C...C.....C', '..L........', '......o....', 'o.o..o...OO', 'oo..ooo..OO', 'o....o...OO', 'o........OO', '..o.....KOO', '..o....oo..', '..o........'],
    maisons: [boutique('La boulangerie', 'la boulangerie', 0, [[1, 2, 's'], [2, 1, 'e']], true), boutique('Le café', 'le café', 4, [[5, 2, 's'], [6, 1, 'e']], false, [petit('La salle de billard', 'la salle de billard', ['/.X', '..X', 'C..'], [[1, 2, 's'], [2, 2, 's']], [['billard', 2.5, 1, 90]], 'commode', 90)]), boutique('La pharmacie', 'la pharmacie', 8, [[9, 2, 's']], true)],
    caches: [['cageots', 90], ['caisses', 0], ['coffre-lueurs', -90]],
    decor: [['four-pain', 0.72, 0.55, 20], ['cheminee', 2.5, 0.42], ['enseigne-pain', 2.6, 3.25], ['comptoir', 6.5, 0.6, -90], ['enseigne-chope', 6.6, 3.25], ['etagere-fioles', 8.5, 0.45], ['commode', 10.5, 0.5], ['enseigne-fiole', 10.4, 3.25], ['arbre', 0.5, 5.5], ['arbre-automne', 2.5, 5.5], ['arbre-2', 0.5, 6.5], ['banc', 1.5, 6.5], ['statue-allumeur', 0.5, 7.5], ['lilas', 0.5, 8.5], ['fontaine', 5.5, 6.5], ['kiosque', 6.5, 4.5, -20], ['bus-phare', 10, 7.4], ['sacs-sable', 2.5, 9.5, 90], ['barricade-meubles', 2.5, 11, 90], ['barricade-tonneaux', 8, 10.5], ['bouche-egout', 7.5, 8.5], ['lanternes-sol', 3.5, 8.6]],
    allees: [[0, 3, 11, 5], [0, 10, 11, 12], [3, 0, 4, 3], [7, 0, 8, 3]], trottoirs: [], ronds: [{ x: 5.5, z: 6.5, r: 2.6 }], foyer: [8.6, 0, 9.6, 1.7] },
  depot: {
    nom: 'Dépôt des bus', depart: [[6, 10], [5, 10], [7, 10], [6, 11]],
    plan: ['X.X.OO..F.X', '...........', 'C...L.....C', '...........', '...........', '/.F..C..OO.', '........OO.', '..oo....OO.', '......K.OO.', 'C.......OO.', '...........', '........o..'],
    maisons: [boutique('Les vestiaires', 'les vestiaires', 0, [[1, 2, 's'], [2, 1, 'e']]), boutique('La station', 'la station', 8, [[9, 2, 's'], [8, 1, 'o']], true), { nom: "L'atelier", en: "l'atelier", r: [0, 5, 6, 5], portes: [[5, 7, 'e'], [2, 9, 's'], [3, 5, 'n']], hauts: [{ nom: 'La mezzanine', en: 'la mezzanine', plan: ['/..XX.', '......', '..C...', '......', 'X....X'], fenetres: [[5, 1, 'e'], [5, 3, 'e'], [3, 4, 's']], decor: [['bidons', 3.5, 0.5], ['pile-pneus', 4.5, 0.5], ['armoire-ouverte', 0.5, 4.5, 90], ['cour-caisses', 5.5, 4.5]], caches: [['coffre-fort', 0]] }] }],
    caches: [['tas-bagages', 90], ['cageots', -90], ['cour-malle', 180], ['coffre-lueurs', 90]],
    decor: [['casiers', 0.5, 0.45], ['portemanteaux', 2.5, 0.4], ['voiture', 5, 0.5, 4], ['cheminee-eteinte', 8.5, 0.5], ['etagere-pillee', 10.5, 0.45], ['enseigne-cle', 10.4, 3.25], ['cheminee-eteinte', 2.5, 5.55], ['moteur-palan', 3, 7.5], ['chariot-outils', 4.5, 8.6, 30], ['bus', 9, 7.5], ['pompe-huile', 8.5, 11.5, 20], ['pile-pneus', 5.6, 10.4], ['suie-flaque', 7.2, 5.2], ['bouche-egout', 4.5, 11.3]],
    allees: [[0, 3, 11, 5], [0, 10, 11, 12], [6, 5, 8, 10], [3, 0, 4, 3], [6, 0, 8, 3]], trottoirs: [[10, 5, 11, 10]], ronds: [], foyer: [7.4, 0, 6.4, 1.9] },
  quai: {
    nom: 'Quai du Canal', depart: [[4, 10], [5, 10], [3, 10], [4, 11]],
    plan: ['oo..X./.F.X', '...........', 'C...C.....C', '...........', '.L.........', 'o...o......', 'ww..OOOOO.w', 'ww..OOOOO.w', '...........', 'C....o..K..', '...........', '..o...o....'],
    maisons: [boutique('La guinguette', 'la guinguette', 4, [[5, 2, 's'], [4, 1, 'o']], false, [petit('La salle de bal', 'la salle de bal', ['C./', '...', 'X..'], [[1, 2, 's'], [2, 2, 's']], [['horloge', 0.5, 2.5, 90]], 'commode', 0)]), boutique("L'entrepôt", "l'entrepôt", 8, [[9, 2, 's'], [8, 1, 'o']])],
    caches: [['filets', 0], ['cageots', 90], ['coffre-lueurs', -90], ['tas-bagages', 90]],
    decor: [['arbre', 0.5, 0.5], ['lilas', 1.5, 0.5], ['comptoir', 4.5, 0.5, 90], ['cheminee-eteinte', 8.5, 0.5], ['tonneaux', 10.5, 0.5], ['enseigne-chope', 6.6, 3.25], ['banc', 0.5, 5.4], ['filets', 4.5, 5.5, 30], ['sol-eau', 1, 7, 0, 0.1], ['sol-eau', 3, 7, 0, 0.1], ['sol-eau', 5, 7, 90, 0.1], ['sol-eau', 7, 7, 0, 0.1], ['sol-eau', 9, 7, 180, 0.1], ['sol-eau', 10, 7, 0, 0.095], ['pont-pierre', 3, 7], ['peniche', 6.5, 7, 90, -0.22], ['ponton', 9.5, 7], ['arbre-automne', 5.5, 9.5], ['vivres', 2.5, 11.5, 20], ['barque', 1, 7.1, 86, -0.16], ['cour-caisses', 6.5, 11.5], ['velo', 7.3, 5.4, 60]],
    allees: [[0, 3, 11, 5], [0, 9, 11, 11], [2, 5, 4, 9], [3, 0, 4, 3], [7, 0, 8, 3]], trottoirs: [[0, 8, 11, 9], [4, 5, 11, 6]], ronds: [], eau: [[0, 6, 11, 8]], foyer: [8.5, 0, 10.4, 1.5], hauteurs: [...[2, 3].flatMap((x): [number, number, number][] => [[x, 5, 0.22], [x, 6, 0.4], [x, 7, 0.4], [x, 8, 0.22]]), [6, 6, 0.68], [6, 7, 0.68]] },
  marche: {
    nom: 'Marché couvert', depart: [[5, 10], [4, 10], [6, 10], [5, 11]],
    plan: ['/.X.OO..F.X', '...........', 'C....o....C', '...........', '.L.......K.', '..X.....C..', '...o.o.o...', 'o.........o', '...o.o.o...', '..C.....X..', '...........', '...........'],
    maisons: [boutique('La poissonnerie', 'la poissonnerie', 0, [[1, 2, 's'], [2, 1, 'e']], true, [petit('Le logement', 'le logement', ['/.C', '...', 'X..'], [[1, 2, 's'], [2, 2, 's']], [['lit', 0.5, 2.2]], 'armoire-bois', -90)]), boutique('La brocante', 'la brocante', 8, [[9, 2, 's'], [8, 1, 'o']]), { nom: 'La halle', en: 'la halle', r: [2, 5, 7, 5], portes: [[4, 9, 's'], [6, 9, 's'], [4, 5, 'n'], [6, 5, 'n'], [2, 7, 'o'], [8, 7, 'e']] }],
    caches: [['cageots', 90], ['commode', -90], ['caisses', 0], ['cageots', 0]],
    decor: [['etal-poisson', 2.5, 0.6], ['charrette', 5, 0.5], ['cheminee', 8.5, 0.42], ['horloge', 10.5, 0.5], ['tonneaux', 5.5, 2.5], ['balance-publique', 2.5, 5.5], ['etal', 3.5, 6.5], ['etal-fromage', 5.5, 6.5, 3], ['etal-tissus', 7.5, 6.5], ['etal-pille', 3.5, 8.5, 4], ['etal-poisson', 5.5, 8.5], ['etal', 7.5, 8.5, -3], ['pilier-halle', 8.5, 9.5], ['arbre', 0.5, 7.5], ['arbre-2', 10.5, 7.5], ['guirlande', 5.5, 10.05], ['enseigne-cle', 10.4, 3.25], ['charrette-renversee', -9, -9], ['bouche-egout', 5.5, 3.6]],
    allees: [[0, 3, 11, 5], [0, 10, 11, 12], [3, 0, 4, 3], [6, 0, 8, 3]], trottoirs: [[0, 5, 2, 10], [9, 5, 11, 10]], ronds: [], foyer: [5.2, 0, 8, 2] },
  lilas: {
    nom: 'Rue des Lilas', depart: [[5, 10], [4, 10], [6, 10], [5, 11]],
    plan: ['X.X.o.o.F.X', '...........', 'C...L.....C', '...........', '...........', '/.F....X..X', '...........', '...........', '.....oo....', 'C.........C', '...........', '..K........'],
    maisons: [boutique('La laverie', 'la laverie', 0, [[1, 2, 's'], [2, 1, 'e']], true), boutique('La quincaillerie', 'la quincaillerie', 8, [[9, 2, 's'], [8, 1, 'o']]), { nom: "L'immeuble 12", en: "l'immeuble 12", r: [0, 5, 4, 5], portes: [[1, 9, 's'], [3, 7, 'e'], [1, 5, 'n']], hauts: [{ nom: 'Le premier étage', en: 'le premier étage', plan: ['/..X', '....', 'X...', '....', 'C..X'], fenetres: [[3, 1, 'e'], [3, 3, 'e'], [2, 4, 's']], decor: [['bibliotheque', 3.5, 0.6, -90], ['fauteuil', 0.5, 2.5, 90], ['cuisine', 3.5, 4.5, -90]], caches: [['commode', 90]] }, { nom: 'Le grenier', en: 'le grenier', plan: ['/...', '...X', '....', 'X...', '..C.'], fenetres: [[3, 2, 'e'], [3, 3, 'e']], decor: [['cheval-bois', 3.5, 1.5, 200], ['tas-bagages', 0.5, 3.5, 90]], caches: [['cour-malle', 0]] }] }, { nom: "L'immeuble 14", en: "l'immeuble 14", r: [7, 5, 4, 5], portes: [[9, 9, 's'], [7, 7, 'o'], [9, 5, 'n']] }],
    caches: [['cageots', 90], ['caisses', -90], ['commode', 90], ['coffre-lueurs', -90]],
    decor: [['lavoir', 0.6, 0.5], ['etagere-pillee', 2.5, 0.45], ['lilas', 4.5, 0.5], ['lilas', 6.5, 0.5, 80], ['cheminee', 8.5, 0.42], ['etabli-atelier', 10.5, 0.7, -90], ['enseigne-cle', 10.4, 3.25], ['cheminee-eteinte', 2.5, 5.5], ['armoire-bois', 7.5, 5.5], ['baignoire', 10.5, 5.9], ['voiture', 6, 8.5, 2], ['table-chaises', 8.6, 7.6], ['tapis', 2, 7.5], ['landau', 4.5, 9.6, 30], ['jardiniere', 4.4, 5.4, 90], ['etendoir', 5.5, 5.7]],
    allees: [[0, 3, 11, 5], [0, 10, 11, 12], [4, 5, 7, 10], [3, 0, 4, 3], [7, 0, 8, 3]], trottoirs: [], ronds: [], foyer: [5.5, 0, 6.5, 1.6] },
  ecole: {
    nom: 'École', depart: [[4, 10], [3, 10], [5, 10], [4, 11]],
    plan: ['...........', '....L......', '../C...X...', '...........', '....X.X....', '...........', '..F.....C..', 'o.....K..XC', 'o..........', 'o..........', '...........', '...........'],
    maisons: [{ nom: "L'école", en: "l'école", r: [2, 2, 7, 5], portes: [[5, 6, 's'], [2, 4, 'o'], [8, 4, 'e'], [5, 2, 'n']], hauts: [{ nom: 'Les salles de classe', en: 'les salles de classe', plan: ['/..X..C', '.......', '..X.X..', '.......', 'X.....C'], fenetres: [[2, 4, 's'], [4, 4, 's'], [6, 2, 'e']], decor: [['tableau-noir', 3.5, 0.45], ['pupitres', 2.5, 2.5], ['pupitres', 4.5, 2.5, 5], ['globe', 0.5, 4.5]], caches: [['armoire-bois', 0], ['casiers', 180]] }] }, { nom: 'Le gymnase', en: 'le gymnase', r: [7, 7, 4, 3], portes: [[7, 8, 'o'], [9, 9, 's']] }],
    caches: [['casiers', 0], ['caisses', -90], ['tas-bagages', -90]],
    decor: [['bibliotheque', 7.5, 2.5], ['pupitres', 4.5, 4.5], ['pupitres', 6.5, 4.5, 4], ['cheminee', 2.5, 6.5, 90], ['cheval-bois', 9.5, 7.5, 120], ['arbre', 0.5, 7.5], ['banc', 0.5, 8.5, 90], ['arbre-automne', 0.5, 9.5], ['marelle', 4.5, 8.7, 90], ['cloche-ecole', 1.4, 2.4], ['portemanteaux', 3.4, 2.45]],
    allees: [[0, 10, 11, 12], [0, 0, 11, 2], [5, 7, 6, 10]], trottoirs: [[0, 2, 2, 7], [9, 2, 11, 7]], ronds: [], foyer: [9.6, 0, 4.6, 1.5] },
  ...AUTRES,
};

/** Un étage posé dans la grille, à l'est du plateau : mêmes règles que le reste, mais ses cases sont en réalité au-dessus de sa maison. */
export interface Etage { nom: string; en: string; g: [x: number, z: number]; r: [x: number, z: number, l: number, h: number]; niveau: number; marche: [haut: number, bas: number]; fenetres: [x: number, z: number, cote: Cote][]; decor: Pose[]; caches: number[]; maison: number }
export const SENS: Record<Cote, [number, number]> = { n: [0, -1], s: [0, 1], e: [1, 0], o: [-1, 0] };
export const HAUTEUR = 1.74;
export type Options = Partial<Pick<Plateau, 'nom' | 'intro' | 'but' | 'tenir' | 'reglage' | 'boss' | 'bouches' | 'max' | 'reprend'>> & { nids?: (x: number, z: number) => boolean; depart?: [quartier: number, cases?: [number, number][]] };
/** Monte une grille de quartiers, rangée par rangée : les murs, les étages, les entrées et le tour du plateau sont déduits des plans. */
export function assemble(grille: string[][], o: Options = {}): Plateau {
  const lg = grille[0].length * 11, h = grille.length * 12, C = '.'.repeat(lg), T: string[] = Array.from({ length: h }, () => C), maisons: (Maison & { q: number })[] = [], decor: Pose[] = [], caches: Plateau['caches'] = [], lampes: Plateau['lampes'] = [], cheminees: [number, number][] = [], blocs: [number, number][] = [], opaques: [number, number][] = [], etages: Etage[] = [];
  const sol: Plateau['sol'] = { allees: [], trottoirs: [], ronds: [], parquets: [], carreaux: [], eau: [], lac: [], milieux: [] }, foyers: number[][] = [], Q = grille.flat().map((k) => quartier(k, QUARTIERS)), ou = (q: number): [number, number] => [(q % grille[0].length) * 11, Math.floor(q / grille[0].length) * 12];
  Q.forEach((z, q) => {
    const [dx, dz] = ou(q); z.plan.forEach((r, j) => { T[j + dz] = T[j + dz].slice(0, dx) + r + T[j + dz].slice(dx + 11); }); let c = 0;
    z.plan.forEach((r, j) => [...r].forEach((k, i) => { const p: [number, number] = [i + dx, j + dz]; if (k === 'C') { const [modele, tour] = z.caches[c++]; caches.push({ ou: p, modele, tour }); } if (k === 'L' || k === 'K') lampes.push({ ou: p, modele: z.biome ? 'socle' : 'crosse', tour: i > 5 ? 180 : 0, cassee: k === 'K' }); if (k === 'F') cheminees.push(p); if ('Xow'.includes(k)) blocs.push(p); if (k === 'O') opaques.push(p); if (z.biome === 'lac' && k === 'w') sol.lac!.push(p); }));
    for (const [x, y] of z.passerelles ?? []) sol.lac!.push([x + dx, y + dz]); if (z.biome) sol.milieux!.push({ biome: z.biome, r: [dx, dz, dx + 11, dz + 12] }); for (const [a, b, c, d] of z.pelouse ?? []) sol.milieux!.push({ biome: 'campagne', r: [a + dx, b + dz, c + dx, d + dz] });
    for (const m of z.maisons) { const r: Maison['r'] = [m.r[0] + dx, m.r[1] + dz, m.r[2], m.r[3]]; maisons.push({ ...m, q, r, portes: m.portes.map(([x, y, s]) => [x + dx, y + dz, s]) }); (m.carreau ? sol.carreaux! : sol.parquets!).push([r[0], r[1], r[0] + r[2], r[1] + r[3]]); }
    for (const [id, x, y, ...s] of z.decor) if (x > -2) decor.push([id, x + dx, y + dz, ...s]); const d = (l: number[][]) => l.map(([a, b, e, f]) => [a + dx, b + dz, e + dx, f + dz]); sol.allees.push(...d(z.allees)); sol.trottoirs.push(...d(z.trottoirs)); sol.eau!.push(...d(z.eau ?? [])); sol.ronds.push(...z.ronds.map((r) => ({ ...r, x: r.x + dx, z: r.z + dz }))); foyers.push([z.foyer[0] + dx, z.foyer[1], z.foyer[2] + dz, z.foyer[3]]);
  });
  const logis = (x: number, z: number) => maisons.findIndex(({ r }) => x >= r[0] && z >= r[1] && x < r[0] + r[2] && z < r[1] + r[3]);
  // les entrées : une rue par côté du plateau
  const nq = grille[0].length, bas = Q.length - 1, sortie = (q: number, x: number, z: number, nom: string) => { const [a, b] = ou(q); return { ou: [a + x, b + z] as [number, number], nom }; };
  const bouches = [sortie(0, 3, 0, 'le nord'), sortie(nq - 1, 10, 10, "l'est"), sortie(bas, 7, 11, 'le sud'), sortie(Q.length - nq, 0, 3, "l'ouest")]; if (grille.length === 1) bouches[0] = sortie(nq - 1, 7, 0, 'le nord');
  // au-delà de quatre quartiers, une rue par quartier du bord : les vagues n'ont pas toute la ville à traverser
  const nr = grille.length; if (Q.length > 4) { const rang = (i: number, n: number, l: string[]) => l[n < 2 ? 1 : Math.round(2 * i / (n - 1))]; bouches.length = 0; for (let i = 0; i < nq; i++) bouches.push(sortie(i, 3, 0, `le nord${rang(i, nq, ['-ouest', '', '-est'])}`), sortie((nr - 1) * nq + i, 7, 11, `le sud${rang(i, nq, ['-ouest', '', '-est'])}`)); for (let j = 0; j < nr; j++) bouches.push(sortie(j * nq, 0, 3, "l'ouest"), sortie(j * nq + nq - 1, 10, 10, "l'est")); }
  if (o.bouches) bouches.splice(0, 9, ...o.bouches);
  // les murs : chaque bord de maison, sauf ses portes ; ceux du tour du plateau ne comptent pas comme murs, on ne peut pas sortir
  const murs: Plateau['murs'] = [], portes: Plateau['portes'] = []; const bord = (x: number, z: number, d: 's' | 'e') => {
    const u = d === 'e' ? x + 1 : x, v = d === 's' ? z + 1 : z, a = logis(x, z), b = logis(u, v); if (a === b) return; const inv = { n: 's', s: 'n', e: 'o', o: 'e' } as const, ouverte = [[a, x, z, d], [b, u, v, inv[d]]].some(([m, i, j, s]) => (m as number) >= 0 && maisons[m as number].portes.some((p) => p[0] === i && p[1] === j && p[2] === s));
    (ouverte ? portes : murs).push([x, z, d]); const fenetre = (x * 5 + z * 3) % 4 === 0, bois = maisons[Math.max(a, b)].rondins; decor.push([bois ? (ouverte ? 'mur-rondins-porte' : fenetre ? 'mur-rondins-fenetre' : (x + z) % 5 === 1 ? 'mur-rondins-abime' : 'mur-rondins') : ouverte ? 'mur-porte-defoncee' : fenetre ? 'mur-fenetre-brisee' : 'mur-abime', d === 's' ? x + 0.5 : x + 1, d === 's' ? z + 1 : z + 0.5, d === 's' ? 0 : 90]);
  };
  for (let z = 0; z < h; z++) for (let x = 0; x < lg; x++) { if (z < h - 1) bord(x, z, 's'); if (x < lg - 1) bord(x, z, 'e'); }
  for (const { r, rondins } of maisons) if (!rondins) for (const [x, z] of [[r[0], r[1]], [r[0] + r[2], r[1]], [r[0], r[1] + r[3]], [r[0] + r[2], r[1] + r[3]]]) if (x > 0 && z > 0 && x < lg && z < h && !decor.some((p) => p[0] === 'pile-angle' && p[1] === x && p[2] === z)) decor.push(['pile-angle', x, z]);
  // le tour : murs derrière les maisons, palissade et grilles ailleurs, rien devant les entrées
  const milieu = (x: number, z: number): Biome => Q[Math.floor(z / 12) * nq + Math.floor(x / 11)].biome ?? 'ville', libre = (x: number, z: number) => !bouches.some((b) => b.ou[0] === x && b.ou[1] === z), tour = (x: number, z: number, X: number, Z: number, t: number, nord: boolean) => { if (!libre(x, z)) return; const m = logis(x, z) >= 0, T3 = TOUR[milieu(x, z)], k = (x * 7 + z * 5) % 12; if (T3 && !m) { const l = T3[nord ? 0 : 1], id = l[k % l.length], droit = /^(cloture|falaise|mur)/.test(id), d = droit ? 0 : 0.25; decor.push([id, t ? X + (x ? d : -d) : X, Z - (t ? 0 : d), droit ? t : k * 30]); return; } decor.push([m && maisons[logis(x, z)].rondins ? 'mur-rondins' : m ? (nord ? ((x + z) % 3 === 1 ? 'mur-fenetre' : 'mur-plein') : 'mur-abime') : nord ? ((x + z) % 4 === 1 ? 'mur-abime' : 'mur-plein') : t ? (x ? 'grille' : 'palissade') : 'sacs-sable', X, Z, t]); };
  for (let x = 0; x < lg; x++) { tour(x, 0, x + 0.5, -0.22, 0, true); const l = TOUR[milieu(x, h - 1)]?.[2]; if ((x % 2 === 0 || l?.[0] === 'cloture') && logis(x, h - 1) < 0 && (!l || libre(x, h - 1))) decor.push([l ? l[(x * 5) % 7 % l.length] : 'haie-ronces', x + 0.5, h + 0.3, l && l[0] !== 'cloture' ? x * 77 : 0]); } for (let z = 0; z < h; z++) { tour(0, z, -0.2, z + 0.5, 90, false); tour(lg - 1, z, lg + 0.2, z + 0.5, 90, false); }
  // les étages, rangés à droite de la grille par étagères
  const noires: Plateau['noires'] = maisons.map(({ r }) => [r[0], r[1], r[0] + r[2] - 1, r[1] + r[3] - 1]), interieurs = maisons.map(({ nom, en }) => ({ nom, en })); let gx = lg + 1, gz = 0, fin = gx;
  const hauts = maisons.flatMap((m, i) => (m.hauts ?? []).map((e, k) => ({ m, i, e, k }))), pos: [number, number][] = [];
  for (const { m } of hauts) { if (gz + m.r[3] > h) { gz = 0; gx = fin + 1; } pos.push([gx, gz]); fin = Math.max(fin, gx + m.r[2]); gz += m.r[3] + 1; }
  const l = hauts.length ? fin : lg, cl = (x: number, z: number) => z * l + x; for (let z = 0; z < h; z++) T[z] = T[z].padEnd(l, '#');
  hauts.forEach(({ m, i, e, k }, n) => {
    const [x0, z0] = pos[n], E: Etage = { nom: e.nom, en: e.en, g: [x0, z0], r: m.r, niveau: k + 1, marche: [0, 0], fenetres: e.fenetres.map(([x, z, s]) => [x + x0, z + z0, s]), decor: e.decor, caches: [], maison: i }; let c = 0;
    e.plan.forEach((r, j) => { T[j + z0] = T[j + z0].slice(0, x0) + r + T[j + z0].slice(x0 + r.length); [...r].forEach((q, x) => { const p: [number, number] = [x + x0, j + z0]; if (q === '/') E.marche = [cl(...p), k ? cl(x + pos[n - 1][0], j + pos[n - 1][1]) : cl(m.r[0] + x, m.r[1] + j)]; if (q === 'X') blocs.push(p); if (q === 'C') { E.caches.push(caches.length); const [modele, tour] = e.caches[c++]; caches.push({ ou: p, modele, tour }); } }); });
    etages.push(E); noires.push([x0, z0, x0 + m.r[2] - 1, z0 + m.r[3] - 1]); interieurs.push({ nom: e.nom, en: e.en });
  });
  for (let z = 0; z < h; z++) for (let x = lg; x < l; x++) if (T[z][x] === '#') opaques.push([x, z]);
  // l'équipe part du quartier choisi, sa lampe la plus proche brûle déjà ; les premiers Éteints sont répartis loin d'elle
  const [qd, cd] = o.depart ?? [0], [ax, az] = ou(qd), places = (cd ?? Q[qd].depart).map(([x, z]): [number, number] => [x + ax, z + az]), d = (a: [number, number], b: [number, number]) => Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]);
  const proche = [...lampes].sort((a, b) => d(a.ou, places[0]) - d(b.ou, places[0]))[0]; proche.allumee = true; proche.cassee = false;
  const nids: [number, number][] = [], dehors: [number, number][] = []; for (let z = 0; z < h; z++) for (let x = 0; x < lg; x++) if (T[z][x] === '.' && logis(x, z) < 0 && d([x, z], places[0]) > 5 && (o.nids?.(x, z) ?? true)) dehors.push([x, z]);
  while (nids.length < Math.max(14, 6 + (o.reglage?.debut ?? 0)) && dehors.length) { const s = dehors.map((p) => Math.min(d(p, places[0]) * 1.2, ...nids.map((n) => d(p, n)))), i = nids.length ? s.indexOf(Math.max(...s)) : dehors.findIndex((p) => d(p, places[0]) > 6); nids.push(dehors[i < 0 ? 0 : i]); }
  const hauteurs: [number, number, number][] = Q.flatMap((z, q) => (z.hauteurs ?? []).map(([x, y, e]): [number, number, number] => [x + ou(q)[0], y + ou(q)[1], e]));
  return { nom: o.nom ?? 'Saint-Loup', intro: o.intro ?? 'Quatre quartiers assemblés au hasard, partie longue.', l, h, lg, but: o.but ?? 5, tenir: o.tenir ?? 3, reglage: o.reglage ?? { depart: 6, debut: 6, vague: 2 }, lampes, cheminees, caches, bouches, blocs, opaques, murs, portes, noires, interieurs, places, nids, foyers: [...foyers, ...Array.from({ length: 6 }, () => [0, -99, 0, 1])].slice(0, 6), sol, etages, hauteurs, boss: o.boss, max: o.max, reprend: o.reprend, quartiers: Q.map((z, q) => ({ nom: z.nom, biome: z.biome ?? 'ville', ou: ou(q), lampes: lampes.flatMap((l, i) => (l.ou[0] >= ou(q)[0] && l.ou[0] < ou(q)[0] + 11 && l.ou[1] >= ou(q)[1] && l.ou[1] < ou(q)[1] + 12 ? [i] : [])) })), decor: () => decor };
}
