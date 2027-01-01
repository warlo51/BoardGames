import { assemble, type Etage, type Options } from './quartiers';
// Les plateaux jouables : cases bloquées, murs, lampes, entrées, et le décor 3D qui leur correspond. Des données, aucune règle.
export type Pose = [id: string, x: number, z: number, tour?: number, y?: number];
type Case = [x: number, z: number];
export interface Plateau {
  nom: string; intro: string; l: number; h: number;
  /** `but` lampes allumées à la fois, pendant `tenir` rondes. */
  but: number; tenir: number; reglage: { depart: number; debut: number; vague: number; dedans?: number; souffle?: number };
  /** Éteints présents en même temps, au plus. 24 si rien n'est dit. */
  max?: number;
  /** Les quartiers assemblés et le numéro de leurs lampes. `reprend` : le but est d'en rallumer autant en entier, au lieu de `but` lampes. */
  quartiers?: { nom: string; ou: Case; lampes: number[] }[]; reprend?: number;
  lampes: { ou: Case; allumee?: boolean; cassee?: boolean; modele: 'socle' | 'crosse'; tour: number }[];
  cheminees: Case[]; caches: { ou: Case; modele: string; tour: number; dx?: number }[]; bouches: { ou: Case; nom: string }[];
  /** Autres cases bloquées ; celles de `opaques` cachent aussi la vue. */
  blocs: Case[]; opaques: Case[];
  /** Murs entre deux cases : [x, z, 's'] sépare (x, z) de la case au sud, 'e' de la case à l'est. */
  murs: [number, number, 's' | 'e'][];
  /** Passages entre deux cases qu'une barricade peut fermer, notés comme les murs. */
  portes: [number, number, 's' | 'e'][];
  /** Intérieurs sans fenêtre éclairée, et leur nom dans le même ordre. Chacun se découvre une seule fois ; un étage sera un intérieur de plus (tâche 26). */
  noires: [x0: number, z0: number, x1: number, z1: number][]; interieurs: { nom: string; en: string }[]; places: Case[]; nids: Case[]; foyers: number[][];
  /** Plan du sol, en cases [x0, z0, x1, z1] : allées vers les entrées, trottoirs devant les maisons, cercles de pavés. */
  sol: { allees: number[][]; trottoirs: number[][]; ronds: { x: number; z: number; r: number }[]; parquets?: number[][]; carreaux?: number[][]; eau?: number[][] };
  /** Largeur au sol, quand des étages prolongent la grille à l'est. */
  lg?: number; etages?: Etage[];
  /** Cases surélevées, pour le dessin seulement : un pont. */
  hauteurs?: [x: number, z: number, y: number][];
  /** Les chefs à charger pour ce plateau. */
  boss?: string[];
  decor: () => Pose[];
}
const rang = (n: number, f: (i: number) => Case) => Array.from({ length: n }, (_, i) => f(i));
const pave = (x0: number, z0: number, w: number, h: number) => rang(w * h, (i) => [x0 + (i % w), z0 + Math.floor(i / w)]);

const cour: Plateau = {
  nom: 'La cour du fournil', intro: 'Petit plateau, partie courte.', l: 14, h: 10, but: 4, tenir: 4, reglage: { depart: 6, debut: 2, vague: 2 },
  lampes: [{ ou: [7, 5], allumee: true, modele: 'socle', tour: 0 }, { ou: [4, 0], modele: 'socle', tour: 0 }, { ou: [12, 1], modele: 'crosse', tour: 180 }, { ou: [2, 8], modele: 'crosse', tour: 0 }, { ou: [9, 3], cassee: true, modele: 'crosse', tour: 0 }],
  cheminees: [[1, 0], [10, 9]], caches: [{ ou: [0, 2], modele: 'cageots', tour: 90 }, { ou: [8, 0], modele: 'cour-caisses', tour: 0, dx: 0.25 }, { ou: [13, 8], modele: 'tas-bagages', tour: -90 }, { ou: [5, 9], modele: 'coffre-lueurs', tour: 180 }],
  bouches: [{ ou: [0, 5], nom: "l'ouest" }, { ou: [13, 5], nom: "l'est" }, { ou: [6, 0], nom: 'le nord' }],
  blocs: [[10, 5], [3, 5], [5, 7], [11, 7], [12, 7]], opaques: [[2, 0], [9, 2], [10, 2]],
  murs: [[0, 2, 's'], [1, 2, 's'], [2, 2, 's'], [4, 2, 's'], [4, 0, 'e'], [4, 2, 'e']], portes: [[3, 2, 's'], [4, 1, 'e']], noires: [[0, 0, 4, 2]], interieurs: [{ nom: 'Le fournil', en: 'le fournil' }],
  places: [[7, 6], [6, 6], [8, 6], [7, 7]], nids: [[11, 3], [2, 5], [10, 7], [12, 3], [1, 7], [6, 1], [9, 8], [4, 3]],
  foyers: [[1.5, 0.6, 0.6, 1.2], [9.6, 0, 2.6, 1.6], [10.5, 0.4, 9.4, 1.1], [13.6, 0, 4.4, 1.3], [0.2, 0.6, 7.2, 1.0], [6.2, 0.9, 0, 0.9]],
  sol: { allees: [[0, 5, 14, 6], [6, 0, 7, 5]], trottoirs: [[0, 3, 6, 4], [5, 0, 6, 3]], ronds: [{ x: 7.5, z: 5.5, r: 2.1 }] },
  decor() {
    const P: Pose[] = [], L = 14, H = 10; P.push(['sol-plancher', 1, 1], ['sol-plancher', 3, 1]);
    for (let x = 0; x < L; x++) if (x !== 6) P.push([x < 5 ? (x === 3 ? 'mur-abime' : 'mur-plein') : x % 3 === 0 ? 'mur-perce' : x % 3 === 1 ? 'mur-plein' : 'mur-abime', x + 0.5, -0.22]);
    for (let z = 0; z < 3; z++) P.push([z === 1 ? 'mur-abime' : 'mur-plein', -0.22, z + 0.5, 90]); for (let z = 3; z < H; z++) if (z !== 5) P.push(['palissade', -0.15, z + 0.5, 90]); for (let z = 0; z < H; z++) if (z !== 5) P.push([z === 8 ? 'grille-forcee' : 'grille', L + 0.12, z + 0.5, 90]);
    for (const x of [0, 1, 2, 4]) P.push(['mur-abime', x + 0.5, 3]); P.push(['mur-porte-defoncee', 3.5, 3]); for (const z of [0, 2]) P.push([z ? 'mur-abime' : 'mur-plein', 5, z + 0.5, 90]); P.push(['pile-angle', 5, 3]);
    P.push(['cheminee', 1.5, 0.42], ['etagere-pillee', 2.6, 0.4], ['cheminee-eteinte', 10.5, 9.55, 180], ['charrette-renversee', 9.65, 2.5, 0], ['statue-brisee', 10.45, 5.4], ['tas-gravats', 3.5, 5.5], ['etal-pille', 5.45, 7.4], ['barricade-tonneaux', 12, 7.5], ['tapis', 2.2, 1.7, 90]);
    P.push(['drapeau-depart', 7.5, 7.0], ['suie-flaque', 12.4, 4.1], ['lanternes-sol', 5.4, 3.42], ['arbre-mort', 14.7, 2.3], ['champignons', 0.4, 9.5], ['guirlande', 11.6, 0.25], ['bouche-egout', 7.6, 3.4]);
    return P;
  },
};

/** 22 x 24 cases, la taille des vraies missions : quatre maisons ouvertes, un marché, un jardin, la fontaine au milieu. */
const place: Plateau = {
  nom: 'La place de la Fontaine', intro: 'Grand plateau de 22 x 24 cases, partie longue.', l: 22, h: 24, but: 6, tenir: 3, reglage: { depart: 6, debut: 6, vague: 2 },
  lampes: [{ ou: [12, 13], allumee: true, modele: 'socle', tour: 0 }, { ou: [7, 6], modele: 'crosse', tour: 0 }, { ou: [18, 2], modele: 'socle', tour: 0 }, { ou: [3, 10], modele: 'crosse', tour: 0 }, { ou: [17, 11], cassee: true, modele: 'crosse', tour: 180 }, { ou: [2, 20], modele: 'socle', tour: 0 }, { ou: [14, 20], cassee: true, modele: 'crosse', tour: 180 }, { ou: [12, 8], cassee: true, modele: 'crosse', tour: 180 }],
  cheminees: [[1, 0], [1, 18], [20, 18]],
  caches: [{ ou: [5, 1], modele: 'cageots', tour: 90 }, { ou: [21, 3], modele: 'tas-bagages', tour: -90 }, { ou: [0, 14], modele: 'coffre-lueurs', tour: 90 }, { ou: [20, 9], modele: 'coffre-lueurs', tour: -90 }, { ou: [5, 23], modele: 'commode', tour: -90 }, { ou: [16, 22], modele: 'cageots', tour: 90 }, { ou: [13, 0], modele: 'caisses', tour: 0 }, { ou: [7, 20], modele: 'tas-bagages', tour: 0 }],
  bouches: [{ ou: [0, 12], nom: "l'ouest" }, { ou: [21, 12], nom: "l'est" }, { ou: [10, 0], nom: 'le nord' }, { ou: [10, 23], nom: 'le sud' }],
  blocs: [...pave(10, 11, 2, 2), [15, 6], ...pave(2, 8, 2, 1), ...pave(5, 9, 2, 1), ...pave(2, 12, 2, 1), ...pave(5, 13, 2, 1), [17, 9], [18, 14], [20, 14], ...pave(15, 16, 2, 1), [7, 18], [12, 17], ...pave(13, 4, 2, 1), ...pave(1, 2, 2, 1), [17, 3], [20, 2], [3, 22], [21, 21], [21, 0]],
  opaques: [[13, 9], [7, 15], ...pave(8, 3, 2, 1), [19, 7], [15, 13], ...pave(8, 20, 5, 2), ...pave(2, 0, 2, 1), ...pave(16, 0, 2, 1), [19, 0], [0, 20], ...pave(18, 23, 2, 1), [15, 1]],
  murs: [...[0, 1, 2, 4, 5].map((x): [number, number, 's'] => [x, 3, 's']), ...[0, 1, 3].map((z): [number, number, 'e'] => [5, z, 'e']), ...[16, 17, 19, 20, 21].map((x): [number, number, 's'] => [x, 3, 's']), ...[0, 1, 3].map((z): [number, number, 'e'] => [15, z, 'e']), ...[0, 1, 2, 3, 5].map((x): [number, number, 's'] => [x, 17, 's']), ...[18, 19, 20, 22, 23].map((z): [number, number, 'e'] => [5, z, 'e']), ...[16, 18, 19, 20, 21].map((x): [number, number, 's'] => [x, 17, 's']), ...[18, 19, 21, 22, 23].map((z): [number, number, 'e'] => [15, z, 'e'])], portes: [[3, 3, 's'], [18, 3, 's'], [4, 17, 's'], [17, 17, 's'], [5, 2, 'e'], [15, 2, 'e'], [5, 21, 'e'], [15, 20, 'e']],
  noires: [[0, 0, 5, 3], [16, 0, 21, 3], [0, 18, 5, 23], [16, 18, 21, 23]], interieurs: [{ nom: 'La boulangerie', en: 'la boulangerie' }, { nom: "L'école", en: "l'école" }, { nom: 'La maison', en: 'la maison' }, { nom: "L'atelier", en: "l'atelier" }], places: [[10, 14], [11, 14], [9, 14], [11, 15]],
  nids: [[6, 11], [15, 9], [9, 5], [13, 18], [4, 15], [18, 6], [9, 18], [14, 19], [11, 2], [1, 5], [19, 12], [1, 6], [16, 15]],
  foyers: [[8.9, 0, 3.4, 1.8], [15.9, 0.3, 16.5, 1.6], [0.3, 0, 12.5, 2.2], [21.7, 0, 12.5, 2.2], [10.5, 0, 0.4, 1.9], [17.5, 0.3, 11.5, 1.2]],
  sol: { allees: [[0, 11, 22, 13], [10, 0, 12, 24]], trottoirs: [[0, 4, 7, 5], [6, 0, 7, 4], [15, 4, 22, 5], [15, 0, 16, 4], [0, 17, 7, 18], [6, 18, 7, 24], [15, 17, 22, 18], [15, 18, 16, 24]], ronds: [{ x: 11, z: 12, r: 3.6 }] },
  decor() {
    const P: Pose[] = [], L = 22, H = 24, dans = (i: number, j: number) => (i < 3 || i > 7) && (j < 2 || j > 8);
    for (let i = 0; i < L / 2; i++) for (let j = 0; j < H / 2; j++) if (dans(i, j)) P.push([j < 2 && i > 7 ? 'sol-carrelage' : 'sol-plancher', i * 2 + 1, j * 2 + 1]);
    for (const x of [17, 19, 21]) P.push(['sol-herbe', x, 10], ['sol-herbe', x, 14, 180]);
    const m = (id: string, xs: number[], z: number) => xs.forEach((x) => P.push([id, x + 0.5, z])), v = (id: string, x: number, zs: number[]) => zs.forEach((z) => P.push([id, x, z + 0.5, 90]));
    m('mur-plein', [0, 1, 2, 4, 5, 6, 8, 11, 13, 14, 16, 17, 19, 21], -0.22); m('mur-fenetre', [3, 18, 20], -0.22); m('mur-abime', [7, 9, 12, 15], -0.22);
    v('mur-plein', -0.22, [0, 1, 3, 18, 20, 21, 23]); v('mur-abime', -0.22, [2, 19, 22]); v('palissade', -0.15, [4, 5, 6, 7, 8, 9, 10, 11, 13, 14, 15, 16, 17]); v('mur-plein', L + 0.22, [0, 2, 3, 18, 19, 21, 22]); v('mur-abime', L + 0.22, [1, 20, 23]); v('grille', L + 0.12, [4, 5, 6, 7, 8, 9, 10, 11, 13, 14, 15, 16, 17]);
    for (const [a, xs, porte] of [[4, [0, 1, 2, 4, 5], 3], [4, [16, 17, 19, 20, 21], 18], [18, [0, 1, 2, 3, 5], 4], [18, [16, 18, 19, 20, 21], 17]] as const) { m('mur-abime', [...xs], a); P.push(['mur-porte-defoncee', porte + 0.5, a]); }
    v('mur-abime', 6, [0, 1, 3, 18, 19, 20, 22, 23]); v('mur-abime', 16, [0, 1, 3, 18, 19, 21, 22, 23]); P.push(['pile-angle', 6, 4], ['pile-angle', 16, 4], ['pile-angle', 6, 18], ['pile-angle', 16, 18]);
    P.push(['fontaine', 11, 12], ['kiosque', 13.5, 9.5, -20], ['statue-allumeur', 7.5, 15.5], ['puits', 15.5, 6.5, 12], ['charrette-renversee', 9.1, 3.5], ['barricade-meubles', 14, 4.5, -4], ['bus-phare', 10.5, 21, 90], ['voiture', 16, 16.5, 3], ['tonneaux', 7.5, 18.5], ['sacs-sable', 12.5, 17.5, 6], ['lilas', 15.5, 1.5]);
    P.push(['etal', 3, 8.5], ['etal-fromage', 6, 9.5, -3], ['etal-tissus', 3, 12.5, 2], ['etal-poisson', 6, 13.5], ['guirlande', 4.6, 10.9], ['guirlande', 4.4, 14.7, 3], ['vivres', 1.45, 9.9, 20]);
    P.push(['arbre-automne', 19.5, 7.5], ['arbre', 15.5, 13.5], ['haie-ronces', 18.5, 14.5], ['haie-ronces', 20.5, 14.5, 8], ['banc', 17.5, 9.5], ['champignons', 21.4, 16.5], ['marelle', 18.6, 5.1, 90]);
    P.push(['cheminee', 1.5, 0.42], ['four-pain', 3, 0.65], ['comptoir', 2, 2.5], ['bibliotheque', 17, 0.45], ['tableau-noir', 19.5, 0.45], ['pupitres', 17.5, 3.4], ['pupitres', 20.5, 2.5, 6], ['globe', 21.4, 0.5], ['cheminee-eteinte', 1.5, 18.6], ['armoire', 0.45, 20.5, 90], ['table-chaises', 3.5, 22.5, 90], ['tapis', 4, 20.4], ['cheminee-eteinte', 20.5, 18.6], ['etabli-atelier', 19, 23.5, 180], ['pile-pneus', 21.45, 21.5]);
    P.push(['drapeau-depart', 9.2, 16.2], ['lanternes-sol', 8.5, 10.4], ['bouche-egout', 13.5, 15.5], ['suie-flaque', 1.4, 13.2], ['suie-flaque', 20.6, 11.2], ['suie-flaque', 9.3, 1.3], ['arbre-mort', -0.9, 8.4], ['arbre-mort', 22.9, 9.4, 90], ['arbre-2', 23, 5.2]);
    return P;
  },
};
export const PLATEAUX: Record<string, Plateau> = { cour, place };
/** « cour », « place », ou « quartiers:marche+lilas/place+quai » : les rangées sont séparées par une barre. */
export type NomPlateau = string;
export function plan(nom: NomPlateau): Plateau { if (PLATEAUX[nom]) return PLATEAUX[nom]; const [grille, reglages] = nom.slice(nom.indexOf(':') + 1).split('?'), g = grille.split('/').map((r) => r.split('+')); return (PLATEAUX[nom] = assemble(g, reglages ? surMesure(g, reglages) : {})); }

// ---------- la partie libre sur mesure ----------
/** Tailles de la partie libre, en quartiers de 11 x 12 cases : colonnes et rangées. La plus grande fait trois fois le « quartier complet » de quatre. */
export const TAILLES = {
  deux: { nom: 'Ruelle', cols: 2, rangs: 1, but: 2, rondes: 8, debut: 3, vague: 1, souffle: 1 }, quatre: { nom: 'Quartier', cols: 2, rangs: 2, but: 3, rondes: 12, debut: 5, vague: 1, souffle: 0.9 }, six: { nom: 'Faubourg', cols: 3, rangs: 2, but: 4, rondes: 15, debut: 7, vague: 0, souffle: 0.75 },
  huit: { nom: 'Ville', cols: 4, rangs: 2, but: 5, rondes: 18, debut: 8, vague: -1, souffle: 0.6 }, douze: { nom: 'Ville entière', cols: 4, rangs: 3, but: 7, rondes: 23, debut: 9, vague: -1, souffle: 0.5 },
} as const;
export type Taille = keyof typeof TAILLES;
/** Combien de quartiers reprendre, par rapport à la taille, et combien de rondes tenir ensuite. */
export const DUREES = { courte: { nom: 'Courte', part: 0.6, tenir: 2 }, normale: { nom: 'Normale', part: 1, tenir: 3 }, longue: { nom: 'Longue', part: 1.3, tenir: 5 } } as const;
export type Duree = keyof typeof DUREES;
/** Éteints déjà dans les rues au départ, et force ajoutée à chaque vague. */
export const HORDES = { rare: { nom: 'Clairsemée', part: 0.5, vague: -1 }, normale: { nom: 'Normale', part: 1, vague: 0 }, dense: { nom: 'Grouillante', part: 1.7, vague: 1 } } as const;
export type Foule = keyof typeof HORDES;
/** Nombre de quartiers à reprendre. */
export const reprises = (t: Taille, d: Duree) => Math.max(1, Math.min(TAILLES[t].cols * TAILLES[t].rangs, Math.round(TAILLES[t].but * DUREES[d].part)));
/** Durée estimée en minutes, d'après les rondes du robot et une demi-minute par héros et par ronde. */
export const minutes = (t: Taille, d: Duree, heros: number) => Math.max(5, Math.round(TAILLES[t].rondes * { courte: 0.7, normale: 1, longue: 1.25 }[d] * heros * 0.5 / 5) * 5);
/** Le nom complet d'un plateau sur mesure : la grille tirée par la graine, puis ses réglages. Il suffit à refaire la même partie. */
export function surCarte(taille: Taille, duree: Duree, foule: Foule, graine: number): NomPlateau {
  const { cols, rangs } = TAILLES[taille], n = cols * rangs; let s = graine >>> 0 || 1; const t = (k: number) => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return (s >>> 8) % k; }, tous = ['place', 'depot', 'quai', 'marche', 'lilas', 'ecole'], l: string[] = []; let sac: string[] = [];
  // chaque quartier sort une fois avant de revenir, et jamais à côté de lui-même
  for (let i = 0; i < n; i++) { if (!sac.length) sac = [...tous]; const voisin = (q: string) => (i % cols > 0 && l[i - 1] === q) || l[i - cols] === q, ok = sac.filter((q) => !voisin(q)), pris = ok.length ? ok[t(ok.length)] : tous.filter((q) => !voisin(q))[t(4) % tous.filter((q) => !voisin(q)).length]; l.push(pris); sac = sac.filter((q) => q !== pris); }
  if (!l.includes('place')) l[t(n)] = 'place'; return `quartiers:${Array.from({ length: rangs }, (_, j) => l.slice(j * cols, (j + 1) * cols).join('+')).join('/')}?${taille}.${duree}.${foule}`;
}
function surMesure(g: string[][], reglages: string): Options {
  const [a, b, c] = reglages.split('.') as [Taille, Duree, Foule], T = TAILLES[a], D = DUREES[b], F = HORDES[c], n = g.length * g[0].length; return { nom: T.nom, but: 1, reprend: reprises(a, b), tenir: D.tenir, max: n > 8 ? 36 : n > 6 ? 30 : 24, reglage: { depart: n < 4 ? 4 : 6, debut: Math.round(T.debut * F.part), vague: T.vague + F.vague, souffle: T.souffle } };
}
/** Un grand plateau pour une partie libre : la place et trois quartiers tirés par la graine, dans un ordre tiré aussi. */
export function auHasard(graine: number) { let s = graine >>> 0 || 1; const t = (n: number) => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return (s >>> 8) % n; }, l = ['depot', 'quai', 'marche', 'lilas', 'ecole']; while (l.length > 3) l.splice(t(l.length), 1); l.splice(t(4), 0, 'place'); for (let i = 3; i > 0; i--) { const j = t(i + 1); [l[i], l[j]] = [l[j], l[i]]; } return `quartiers:${l[0]}+${l[1]}/${l[2]}+${l[3]}`; }
