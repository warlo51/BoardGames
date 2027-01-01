// Mission d'essai des Éteints : les règles, sans affichage. Trois actions par héros, un ou plusieurs plateaux (plateaux.ts).
// L'état est un objet JSON, le hasard a une graine. Chaque action renvoie des « faits » que la scène anime. Le jeu en ligne n'utilise pas ce fichier.
import { plan, type NomPlateau, type Plateau } from './plateaux';
import { HAUTEUR, SENS } from './quartiers';
import { PALIERS, VOIES } from './voies';
import { COMMUNS, DEGATS_GAUCHE, DEUX_MAINS, estArme, nomDe, ouVa, PERSOS, RANGS, recette, type Piece, type Place } from './equipement';
import { estUnique, POCHE, UNIQUES } from './uniques';
import { decouvre, ecoute, type Lieu, peuple } from './interieurs';
import { agitChef, finRonde, lache, pasCharge, verifie, type EtatMission, dose } from './missions';
import { actif, EVENEMENTS, neufTirage, ouie, rayon, suieDeRonde, type EnCours, type Tirage } from './evenements';
export type Element = 'neutre' | 'feu' | 'eau' | 'air' | 'terre';
export const ELEMENTS: Element[] = ['feu', 'eau', 'air', 'terre'];
interface FicheHeros { nom: string; role: string; pv: number; pas: number; deg: number; por: number; bruit: number; sac: number; arme: string; pouvoir: string; effet: string; faiblesse: string }
export const HEROS: Record<string, FicheHeros> = {
  odalie: { nom: 'Odalie', role: 'Soutien', pv: 9, pas: 4, deg: 4, por: 2, bruit: 1, sac: 4, arme: 'Perche', pouvoir: 'Rallumer de loin', effet: "Rallume une lampe qu'elle voit à 6 cases.", faiblesse: 'Si elle commence dans le noir : une action de moins, pas de pouvoir.' },
  fournaud: { nom: 'Fournaud', role: 'Tank', pv: 12, pas: 3, deg: 5, por: 1, bruit: 1, sac: 4, arme: 'Pelle', pouvoir: 'Rempart', effet: "Jusqu'à son prochain tour : bloque le passage, prend les coups de ses voisins, réduit leur engagement d’un cran et gagne 1 d’armure.", faiblesse: 'Avance de 3 cases. Son pouvoir fait monter la suie.' },
  isaure: { nom: 'Isaure', role: 'DPS', pv: 7, pas: 4, deg: 4, por: 5, bruit: 1, sac: 4, arme: 'Lentille', pouvoir: 'Trois rayons', effet: 'Un rayon à 4 dégâts et deux à 2, sur trois cibles.', faiblesse: "Un coup de 4 ou plus fêle son bras : plus de pouvoir avant un soin." },
  grimaud: { nom: 'Grimaud', role: 'DPS', pv: 8, pas: 4, deg: 4, por: 1, bruit: 1, sac: 2, arme: 'Hérisson', pouvoir: 'Par la cheminée', effet: "Passe d'une cheminée voisine à n'importe quelle autre. Bruit 1.", faiblesse: 'Deux places de sac.' },
  aubeline: { nom: 'Aubeline', role: 'Heal', pv: 8, pas: 4, deg: 4, por: 2, bruit: 1, sac: 4, arme: 'Enfumoir', pouvoir: 'Lucioles', effet: 'À 4 cases : rend 3 cœurs, ou éclaire une case pour la ronde.', faiblesse: "Si elle entend une action à 2 de bruit ou plus, elle perd son essaim jusqu'à la fin de la ronde suivante." },
  ambroise: { nom: 'Ambroise', role: 'Soutien', pv: 10, pas: 4, deg: 4, por: 1, bruit: 2, sac: 4, arme: 'Cloche', pouvoir: 'Appel', effet: "Attire de 3 cases les Éteints proches d'une case choisie, sans qu'ils frappent. Bruit 2.", faiblesse: "Perd 1 cœur s'il finit son tour en pleine lumière." },
};
export interface FicheEnnemi { nom: string; pv: number; armure: number; pas: number; deg: number; por: number; val: number; texte: string; parade: string; res: [number, number, number, number]; boss?: boolean }
export const ENNEMIS: Record<string, FicheEnnemi> = {
  mouche: { nom: 'Le Mouché', pv: 3, armure: 0, pas: 2, deg: 1, por: 1, val: 1, texte: "Lent. À côté d'un autre Mouché, il fait 1 dégât de plus.", parade: "Sépare-les : pousse-les, attire-les ou vaincs-en un.", res: [-20, 15, -30, 10] },
  escarbille: { nom: "L'Escarbille", pv: 4, armure: 0, pas: 5, deg: 2, por: 1, val: 2, texte: "Rapide. Vise le héros le plus isolé.", parade: "Reste à côté d'un allié : elle ne fait plus que 1 dégât. Elle craint l'eau.", res: [40, -45, 15, -15] },
  cireux: { nom: 'Le Cireux', pv: 6, armure: 3, pas: 2, deg: 2, por: 1, val: 3, texte: "Son armure de cire arrête 3 dégâts. Un raté au contact use l'arme. Sa touche englue.", parade: "Frappe avec du feu, ou attire-le en pleine lumière : il perd 1 armure chaque fois qu'il y agit.", res: [-50, 20, 30, -10] },
  eteigneur: { nom: "L'Éteigneur", pv: 7, armure: 1, pas: 3, deg: 2, por: 1, val: 3, texte: "Va vers la lampe allumée la plus proche et l'éteint.", parade: "Place un héros à côté de cette lampe : il doit s'en prendre à lui d'abord.", res: [-35, 35, -15, 20] },
  filandiere: { nom: 'La Filandière', pv: 5, armure: 0, pas: 2, deg: 2, por: 5, val: 3, texte: "Frappe à 5 cases. Reforme un Mouché une ronde sur deux.", parade: "Blesse-la, même un peu : elle ne reforme personne cette ronde. Un mur arrête ses coups.", res: [-30, -10, 25, 15] },
  conduit: { nom: 'Le Conduit', pv: 10, armure: 1, pas: 2, deg: 4, por: 1, val: 4, texte: "Sort des cheminées dans le noir. Casse une lampe allumée à côté de lui.", parade: "Un coup de 4 dégâts ou plus l'ébranle : jusqu'à la fin de la ronde, il frappe à 2 et ne casse plus de lampe. Une planche bouche une cheminée.", res: [25, -20, -10, 35] },
  nuee: { nom: 'La Nuée', pv: 6, armure: 0, pas: 4, deg: 1, por: 1, val: 2, texte: "Va vers la lumière la plus proche et masque les lampes. Sa touche aveugle.", parade: "Pose une lueur plus près d'elle qu'une lampe : elle la suit. Elle craint l'air.", res: [-15, 15, -45, 40] },
  'allumeur-noir': { boss: true, nom: "L'Allumeur Noir", pv: 20, armure: 4, pas: 3, deg: 3, por: 3, val: 8, texte: "Frappe à 3 cases. Une ronde sur deux, il va noircir un réverbère que tu as retourné.", parade: "Retourne ses réverbères noirs : chacun lui donne 1 point d'armure. Il ne peut pas être poussé.", res: [-20, 10, -10, 15] },
  chaudiere: { boss: true, nom: 'La Chaudière', pv: 24, armure: 5, pas: 2, deg: 3, por: 1, val: 8, texte: 'Dort tant que rien ne la dérange. Va droit sur le héros le plus proche, casse les murs qui la gênent et frappe deux héros à la fois.', parade: "Ferme les vannes : chacune lui retire 2 points d'armure. Elle est lente, et l'eau la fait souffrir.", res: [40, -40, 10, 0] },
  'mere-suie': { boss: true, nom: 'Mère-Suie', pv: 28, armure: 4, pas: 2, deg: 3, por: 5, val: 12, texte: "Frappe à 5 cases sans bouger, et fait naître des Mouchés. À la moitié de ses forces, elle se met à marcher.", parade: "Ouvre les cocons : chaque habitant libéré retire 1 point d'armure et la brûle à chaque ronde. Les piliers arrêtent ses coups.", res: [-15, 5, -20, 20] },
};
export const VAGUES: Record<string, { nom: string; suite: string[]; texte: string }> = {
  traine: { nom: 'La Traîne', suite: ['mouche'], texte: 'des Mouchés en nombre, par une seule rue.' },
  etincelle: { nom: "L'Étincelle", suite: ['escarbille', 'mouche'], texte: 'des Escarbilles et des Mouchés, par deux rues à la fois.' },
  veillee: { nom: 'La Veillée', suite: ['cireux', 'mouche'], texte: 'des Cireux entourés de Mouchés.' },
  etouffoir: { nom: "L'Étouffoir", suite: ['eteigneur', 'nuee', 'mouche'], texte: "des Éteigneurs et une Nuée, par l'entrée la plus proche d'une lampe allumée." },
  toile: { nom: 'La Toile', suite: ['filandiere', 'mouche', 'mouche'], texte: "une Filandière et ses Mouchés, par l'entrée la plus loin des héros." },
  ramonage: { nom: 'Le Ramonage', suite: ['conduit', 'escarbille'], texte: 'des Conduits et des Escarbilles, par les cheminées ouvertes et sans lumière.' },
};

// ---------- le plateau ----------
/** Le plateau en cours. Un seul à la fois : `charge` remplace toutes ces valeurs. */
export let L = 0, H = 0, LAMPES: { c: number; allumee: boolean; cassee: boolean }[] = [], CHEMINEES: number[] = [], CACHES: number[] = [], BOUCHES: { c: number; nom: string }[] = [], P = {} as Plateau;
/** Largeur au sol. À droite commencent les étages, rangés dans la même grille : `REEL` dit où chaque case se trouve vraiment (x, z, hauteur). */
export let LG = 0, REEL: [number, number, number][] = [], NIVEAU = new Int8Array(0);
/** Escaliers (case du haut, case du bas) et fenêtres (case du haut, case juste dessous dans la rue, côté). */
let LIENS = new Map<number, number[]>(), VITRES = new Map<number, { bas: number; s: [number, number] }[]>();
/** Passages qu'on peut barricader : les deux cases, et si le côté est au sud ou à l'est de la première. */
export interface Bord { a: number; b: number; d: 's' | 'e' }
export let PORTES: Bord[] = [], PAROIS: Bord[] = [];
let BLOCS = new Set<number>(), FIXES = new Set<number>(), OPAQUES = new Set<number>(), NOIRES = new Set<number>(), pose0 = ''; const MURS = new Set<string>(), BARRES = new Map<string, number>(), VUE = new Map<number, boolean>();
export const cl = (x: number, z: number) => z * L + x, X = (c: number) => c % L, Z = (c: number) => (c / L) | 0;
const cote = (a: number, b: number) => (a < b ? `${a}-${b}` : `${b}-${a}`);
export function charge(nom: NomPlateau) {
  const p = plan(nom), k = ([x, z]: [number, number]) => cl(x, z); if (P === p && L) return; P = p; L = p.l; H = p.h; MAX = p.max ?? 24; const bord = ([x, z, d]: [number, number, 's' | 'e']): Bord => ({ a: cl(x, z), b: d === 's' ? cl(x, z + 1) : cl(x + 1, z), d }); PAROIS = p.murs.map(bord); PORTES = p.portes.map(bord); pose0 = '';
  LAMPES = p.lampes.map((l) => ({ c: k(l.ou), allumee: !!l.allumee, cassee: !!l.cassee })); CHEMINEES = p.cheminees.map(k); CACHES = p.caches.map((q) => k(q.ou)); BOUCHES = p.bouches.map((q) => ({ c: k(q.ou), nom: q.nom }));
  OPAQUES = new Set([...CHEMINEES, ...p.opaques.map(k)]); FIXES = new Set([...LAMPES.map((l) => l.c), ...CACHES, ...OPAQUES, ...p.blocs.map(k)]);
  LG = p.lg ?? L; REEL = Array.from({ length: L * H }, (_, c) => [X(c), Z(c), 0]); NIVEAU = new Int8Array(L * H); LIENS = new Map(); VITRES = new Map(); for (const [x, z, y] of p.hauteurs ?? []) REEL[cl(x, z)][2] = y;
  for (const e of p.etages ?? []) { for (let j = 0; j < e.r[3]; j++) for (let i = 0; i < e.r[2]; i++) { const c = cl(e.g[0] + i, e.g[1] + j); REEL[c] = [e.r[0] + i, e.r[1] + j, e.niveau * HAUTEUR]; NIVEAU[c] = e.niveau; } const [a, b] = e.marche; LIENS.set(a, [...(LIENS.get(a) ?? []), b]); LIENS.set(b, [...(LIENS.get(b) ?? []), a]); }
  for (const e of p.etages ?? []) for (const [x, z, s] of e.fenetres) { const c = cl(x, z), [rx, rz] = REEL[c], [a, b] = SENS[s]; if (rx + a >= 0 && rz + b >= 0 && rx + a < LG && rz + b < H) VITRES.set(c, [...(VITRES.get(c) ?? []), { bas: cl(rx + a, rz + b), s: [a, b] }]); }
  NOIRES = new Set(); for (const [x0, z0, x1, z1] of p.noires) for (let x = x0; x <= x1; x++) for (let z = z0; z <= z1; z++) NOIRES.add(cl(x, z));
}
/** Ce que l'équipe et la horde ont changé : portes barricadées (cœurs restants), murs percés, réverbères tombés, cheminées bouchées. */
export interface Decor { barres: [porte: number, pv: number][]; trous: number[]; chutes: { i: number; cases: number[] }[]; bouchees: number[]; lieux?: number[]; bloques?: number[]; ouvertes?: number[] }
export const neuf = (): Decor => ({ barres: [], trous: [], chutes: [], bouchees: [] });
/** Met les murs, les portes et les cases bloquées dans l'état de cette partie. À refaire si on passe d'une partie à une autre. */
export function installe(E: { plateau: NomPlateau; decor: Decor }) {
  charge(E.plateau); const D = E.decor, k = JSON.stringify([D.barres.map((q) => q[0]), D.trous, D.chutes, D.lieux, D.bloques, D.ouvertes]); if (k === pose0) return; pose0 = k; VUE.clear(); MURS.clear(); BARRES.clear();
  PAROIS.forEach((m, i) => { if (!D.trous.includes(i)) MURS.add(cote(m.a, m.b)); }); for (const [i] of D.barres) { const q = cote(PORTES[i].a, PORTES[i].b); MURS.add(q); BARRES.set(q, i); } BLOCS = new Set([...FIXES, ...D.chutes.flatMap((q) => q.cases), ...(D.lieux ?? []), ...(D.bloques ?? [])]); OPAQUES = new Set([...CHEMINEES, ...P.opaques.map(([x, z]) => cl(x, z))]); for (const c of D.ouvertes ?? []) { BLOCS.delete(c); OPAQUES.delete(c); }
}
/** Pièces sans fenêtre éclairée : noires dès le début. */
export const dedans = (c: number) => NOIRES.has(c);
/** Numéro de l'intérieur qui contient cette case, ou -1 dehors. */
export const interieur = (c: number) => P.noires.findIndex(([x0, z0, x1, z1]) => X(c) >= x0 && X(c) <= x1 && Z(c) >= z0 && Z(c) <= z1);
export const libreDecor = (c: number) => !BLOCS.has(c);
/** Distance à vol d'oiseau, en cases. Un étage compte pour deux, sauf entre les deux bouts d'un escalier. */
export const ecart = (a: number, b: number) => Math.abs(REEL[a][0] - REEL[b][0]) + Math.abs(REEL[a][1] - REEL[b][1]) + (NIVEAU[a] === NIVEAU[b] ? 0 : LIENS.get(a)?.includes(b) ? 1 : 2 * Math.abs(NIVEAU[a] - NIVEAU[b]));
/** Numéro de l'étage d'une case, ou -1 au sol. */
export const etageDe = (c: number) => (NIVEAU[c] ? P.etages!.findIndex((e) => X(c) >= e.g[0] && X(c) < e.g[0] + e.r[2] && Z(c) >= e.g[1] && Z(c) < e.g[1] + e.r[3]) : -1);
/** La case qui se trouve à cet endroit de la scène, à ce niveau. -1 hors du plancher. */
export const caseReelle = (x: number, z: number, n = 0) => { const a = Math.floor(x), b = Math.floor(z); if (a < 0 || b < 0 || a >= LG || b >= H) return -1; if (!n) return cl(a, b); const e = P.etages?.find((q) => q.niveau === n && a >= q.r[0] && b >= q.r[1] && a < q.r[0] + q.r[2] && b < q.r[1] + q.r[3]); return e ? cl(e.g[0] + a - e.r[0], e.g[1] + b - e.r[1]) : -1; };
/** Les cases de la rue visibles depuis une fenêtre, et les fenêtres visibles de la rue. */
export const vitres = (c: number) => VITRES.get(c) ?? [];
export const voisines = (c: number) => { const r: number[] = [], x = X(c), z = Z(c); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (x + a >= 0 && x + a < L && z + b >= 0 && z + b < H && !MURS.has(cote(c, cl(x + a, z + b)))) r.push(cl(x + a, z + b)); const s = LIENS.get(c); if (s) r.push(...s); return r; };
/** Distance qu'une barricade ajoute : au bruit qui la traverse, et au chemin d'un Éteint qui préfère la contourner. */
const DETOUR = 3;
/** Distances depuis une case en passant à travers les barricades. Sert au bruit et au choix du chemin de la horde. */
export function onde(...de0: number[]) {
  const d = new Int16Array(L * H).fill(999), files: number[][] = [de0]; for (const c of de0) d[c] = 0;
  for (let n = 0; n < files.length; n++) for (const c of files[n] ?? []) { if (d[c] !== n) continue; const va = (v: number, m: number) => { if (libreDecor(v) && m < d[v]) { d[v] = m; (files[m] ??= []).push(v); } }; for (const v of voisines(c)) va(v, n + 1); if (BARRES.size) for (const v of [c + 1, c - 1, c + L, c - L]) if (v >= 0 && BARRES.has(cote(c, v)) && ecart(c, v) === 1) va(v, n + 1 + DETOUR); }
  return d;
}
const touche4 = (a: number, b: number) => voisines(a).includes(b);
/** Deux cases se voient si la ligne droite ne rencontre ni mur ni gros décor. En diagonale, il suffit qu'un des deux côtés soit libre. */
export function voit(a: number, b: number): boolean {
  if (a === b) return true; const k = Math.min(a, b) * L * H + Math.max(a, b), deja = VUE.get(k); if (deja !== undefined) return deja; [a, b] = [Math.min(a, b), Math.max(a, b)];
  if (NIVEAU[a] !== NIVEAU[b] || (NIVEAU[a] && etageDe(a) !== etageDe(b))) { const v = LIENS.get(a)?.includes(b) || deHaut(a, b) || deHaut(b, a); VUE.set(k, v); return v; }
  let x = X(a), z = Z(a); const nx = Math.abs(X(b) - x), nz = Math.abs(Z(b) - z), sx = Math.sign(X(b) - x), sz = Math.sign(Z(b) - z); let ix = 0, iz = 0, ok = true;
  const passe = (p: number, q: number) => !MURS.has(cote(p, q)) && (q === b || !OPAQUES.has(q));
  while (ok && (ix < nx || iz < nz)) { const d = (1 + 2 * ix) * nz - (1 + 2 * iz) * nx, c = cl(x, z); if (d === 0) { const m = cl(x + sx, z), n = cl(x, z + sz), f = cl(x + sx, z + sz); ok = (passe(c, m) && passe(m, f)) || (passe(c, n) && passe(n, f)); x += sx; z += sz; ix++; iz++; } else if (d < 0) { ok = passe(c, cl(x + sx, z)); x += sx; ix++; } else { ok = passe(c, cl(x, z + sz)); z += sz; iz++; } }
  VUE.set(k, ok); return ok;
}
/** D'une fenêtre, on voit la rue devant soi, comme si on se tenait juste dessous. L'inverse est vrai aussi. */
function deHaut(haut: number, bas: number): boolean { return !NIVEAU[bas] && vitres(haut).some(({ bas: o, s }) => (X(bas) - X(o)) * s[0] + (Z(bas) - Z(o)) * s[1] >= 0 && voit(o, bas)); }
export const atteint = (a: number, b: number, portee: number) => (portee === 1 ? touche4(a, b) : ecart(a, b) <= portee && voit(a, b));

// ---------- l'état ----------
export interface Heros { /** Cartes à usage unique en cours : coup annulé, invisible, sans bruit. */ parade?: boolean; brume?: boolean; muet?: boolean; releveCetteMission?: boolean; id: string; c: number; pv: number; terre: number; sorti: boolean; joue: boolean; actions: number; pouvoir: number; bruit: number; sac: Piece[]; perso: Piece[]; main: number; gauche: number; corps: number; change: boolean; sens: 1 | -1; dir: number; pas: { n: number; de: number; tout: boolean } | null; feutre: boolean; sorti2: boolean; xp: number; gains: string[]; englue: number; aveugle: number; fele: boolean; rempart: boolean; essaim: number; commence: boolean; voie: string | null; don: boolean; unique: boolean; bouclier: number; charge: boolean; sourdine: number; regen: number; defi: boolean; eclats?: string[] }
export interface Ennemi { /** Ne fait rien jusqu'à la fin de la ronde. */ sonne?: boolean; n: number; t: string; c: number; pv: number; armure: number; res: number[]; repondu: boolean; par: string[]; marque?: { h: string; n: number; r: number }; lent?: number; luciole?: number; rosace?: { h: string; n: number }; attire?: boolean; dort?: boolean; max?: number; debut?: number; ebranle?: boolean }
/** `arme` : une vraie attaque, dont les effets s'appliquent. Un rayon secondaire ou un pouvoir n'en a pas. */
export interface Jet { allie?: string; faces?: number[]; il?: number; arme: boolean; h: string; e: number; deg: number; de: number; crit: boolean; touche: boolean; force: boolean; suite: [number, number][]; bruit: number }
export interface Etat { /** Clous posés, et cases tracées à la craie jusqu'à la fin de la ronde `fin`. */ pieges?: { c: number; h: string }[]; craies?: { c: number; fin: number }[]; /** Cases déjà vues par l'équipe, une par caractère : « 1 » vue, « 0 » sous le voile. */ explore?: string; /** Quartiers déjà abordés par un héros. */ contrees?: number[]; repris?: number[]; mission?: EtatMission; bonus?: ObjectifBonus; escorte?: Escorte; plateau: NomPlateau; graine: number; hasard: number; ronde: number; suie: number; haut: number; heros: Heros[]; ennemis: Ennemi[]; suivant: number; lampes: boolean[]; cassees: boolean[]; tenu: number; caches: { vu: boolean; p: Piece[] }[]; pieces: number; tient: number[]; vus: number[]; feux: { c: number; h: string }[]; decor: Decor; halos: { c: number; h: string; par: string; pas: number; fin: number }[]; actif: string | null; jet: Jet | null; lueurs: number[]; bruits: { c: number; n: number }[]; vague: Vague | null; tirage: Tirage; cours: EnCours[]; lieux: Lieu[]; derniere: string; difficulte: Difficulte; fin: null | 'gagne' | 'suie' | 'equipe' | 'civil'; compte: { actions: number; jets: number; tues: number; bruit: number; forces: number; repares: number; combines: number; persos: number; fouilles: number; barres: number; trous: number; chutes: number; uniques?: number } }
/** `de` : un héros lance son dé contre un Éteint ; `il` est le nombre à atteindre. */
/** Une vague annoncée : sa composition et ses entrées ne changent plus. `par` vaut -1 pour une cheminée. */
export interface Vague { id: string; liste: { t: string; par: number }[]; quand: number; evt?: string }
/** Les niveaux de difficulté : suie de départ, points de vague en plus par héros, Éteints de départ en plus. */
export const DIFFICULTES = { veilleuse: { nom: 'Veilleuse', texte: 'Pour découvrir', suie: -2, vague: -1, debut: -1 }, nuit: { nom: 'Nuit', texte: 'Le jeu normal', suie: 0, vague: 0, debut: 0 }, 'nuit-noire': { nom: 'Nuit noire', texte: 'Pour une équipe aguerrie', suie: 2, vague: 1, debut: 2 } };
export type Difficulte = keyof typeof DIFFICULTES;
export type Fait = { t: 'unique'; h: string; id: string; c: number; cases: number[] } | { t: 'saut'; h: string; a: number; avec?: string } | { t: 'piege'; c: number } | { t: 'repris'; i: number; nom: string } | {t:"civil";chemin:number[]} | { t: 'degagement'; h: string; face: number; seuil: number; reussi: boolean } | { t: 'decor'; quoi: 'barre' | 'ote' | 'cede' | 'perce' | 'bouche'; i: number; h?: string; e?: number } | { t: 'cogne'; e: number; i: number; n: number; reste: number } | { t: 'chute'; i: number; h: string; cases: number[] } | { t: 'trouve'; h: string; pieces: Piece[]; reste: number; perso: Piece | null } | { t: 'main'; h: string } | { t: 'brule'; e: number; degats: number; mort: boolean; el?: Element | 'lumiere' } | { t: 'feu'; c: number; h: string } | { t: 'protege'; h: string; texte: string } | { t: 'de'; faces: number[]; critique: number; h: string; e: number; de: number; il: number; touche: boolean; crit: boolean } | { t: 'va'; q: string | number; chemin: number[] } | { t: 'jet'; h: string; e: number; de: number; touche: boolean; crit: boolean; degats: number; pouvoir?: boolean; mort?: boolean } | { t: 'coup'; de: number; il: number; e: number; h: string; vise: string; touche: boolean; crit: boolean; degats: number } | { t: 'tombe'; h: string } | { t: 'releve'; h: string; par: string } | { t: 'soin'; h: string; par: string; n: number; pouvoir?: boolean } | { t: 'lampe'; casse?: boolean; i: number; a: boolean; par: string | number; pouvoir?: boolean } | { t: 'pouvoir'; h: string; c?: number } | { t: 'lueur'; c: number; h: string } | { t: 'cheminee'; h: string; de: number; a: number } | { t: 'bruit'; c: number; n: number } | { t: 'entre'; n: number; c: number } | { t: 'suie'; n: number } | { t: 'vague'; id: string } | { t: 'lieu'; i: number; h: string; n: number } | { t: 'contree'; i: number; h: string; n: number } | { t: 'evenement'; id: string; quoi: 'annonce' | 'debut' | 'fin' } | { t: 'dit'; texte: string; fort?: boolean } | { t: 'signe'; e: number; texte: string; quoi?: 'noircit' | 'dort' | 'sonne' } | { t: 'geste'; h: string; c: number } | { t: 'sautePont'; c: number } | { t: 'passerelle'; c: number } | { t: 'phase'; nom: string } | { t: 'fin' };

export const SUIE_MAX = 20; export let MAX = 24;
/** Actions par héros et par ronde. */
export const ACTIONS = 3;
/** Réglages que le robot compare. */
export const REGLES = { usure: true, perso: 25, parLieu: 2, lueur: 1, outils: true, barricade: 6, chute: 4, evenements: true, /** Chances sur cent de trouver une carte à usage unique dans une cachette. */ uniques: 100 };
export const allumees = (E: Etat) => E.lampes.filter(Boolean).length;
/** Partie sur mesure : un quartier dont toutes les lampes brûlent est repris pour de bon. Plus rien ne les éteint. */
export const COEURS_REPRIS = 4, SUIE_REPRIS = 3;
export const quartierDe = (c: number) => P.quartiers?.findIndex((q) => REEL[c][0] >= q.ou[0] && REEL[c][0] < q.ou[0] + 11 && REEL[c][1] >= q.ou[1] && REEL[c][1] < q.ou[1] + 12) ?? -1;
const acquise = (E: Etat, i: number) => !!E.repris?.some((q) => P.quartiers![q].lampes.includes(i));
/** L'objectif d'une partie libre est-il tenu en ce moment ? */
export const atteintBut = (E: Etat) => (P.reprend ? (E.repris?.length ?? 0) >= P.reprend : allumees(E) >= P.but);
function reprend(E: Etat, F: Fait[]) {
  if (!P.reprend) return; (P.quartiers ?? []).forEach((q, i) => {
    if (E.repris?.includes(i) || !q.lampes.length || !q.lampes.every((l) => E.lampes[l])) return; (E.repris ??= []).push(i); E.suie = Math.max(0, E.suie - SUIE_REPRIS);
    F.push({ t: 'repris', i, nom: q.nom }); for (const h of E.heros) if (!h.sorti) { if (h.terre) F.push({ t: 'releve', h: h.id, par: h.id }); h.terre = 0; h.fele = false; const n = Math.min(COEURS_REPRIS, pvMax(h) - h.pv); if (n > 0) { h.pv += n; F.push({ t: 'soin', h: h.id, par: h.id, n }); } } F.push({ t: 'suie', n: E.suie });
  });
}
const de = (E: { hasard: number }, n: number) => { E.hasard = (E.hasard + 0x6D2B79F5) >>> 0; const s = E.hasard; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) % n; };
export const heros = (E: Etat, id: string) => E.heros.find((h) => h.id === id)!;
/** Cœurs au maximum : la fiche, plus ceux gagnés après le dernier niveau. */
export const pvMax = (h: Heros) => HEROS[h.id].pv + (h.eclats?.filter((q) => q === 'coeur').length ?? 0);
export const debout = (h: Heros) => !h.sorti && !h.terre;
/** Un Éteint peut-il s'en prendre à ce héros ? La brume le cache. */
export const visible = (h: Heros) => debout(h) && !h.brume;
const pris = (E: Etat, sauf?: number) => new Set([...(civil(E)?[civil(E)!.c]:[]),...E.heros.filter((h) => !h.sorti).map((h) => h.c), ...E.ennemis.filter((e) => e.n !== sauf).map((e) => e.c)]);
export const libre = (E: Etat, c: number) => libreDecor(c) && !pris(E).has(c);
export const masquee = (E: Etat, i: number) => E.ennemis.some((e) => e.t === 'nuee' && ecart(e.c, LAMPES[i].c) <= 1);
const DIRS = () => [1, -1, L, -L];
/** Lanterne de poing : sa case et les voisines. Volet-phare : sa case et trois cases devant soi. */
function eclaire(h: Heros, c: number) { if (porte(h, 'lanterne-poing') && (h.c === c || touche4(h.c, c))) return true; if (!porte(h, 'volet-phare')) return false; let k = h.c; for (let i = 0; i < 4; i++) { if (k === c) return true; const v: number = k + DIRS()[h.dir]; if (!voisines(k).includes(v) || OPAQUES.has(v)) return false; k = v; } return false; }
/** 1 éclairée, 0 pénombre, -1 noire. */
export function lumiere(E: Etat, c: number): 1 | 0 | -1 { if (E.lueurs.includes(c) || E.halos.some((q) => q.c === c) || E.ennemis.some((e) => e.luciole && e.c === c) || E.heros.some((h) => debout(h) && eclaire(h, c)) || LAMPES.some((l, i) => E.lampes[i] && !masquee(E, i) && ecart(l.c, c) <= rayon(E) && voit(l.c, c))) return 1; return dedans(c) || E.haut >= 10 ? -1 : 0; }
/** Distances à pied, sans tenir compte des figurines. */
export function marche(c: number, occupe?: Set<number>, stop?: (c: number) => boolean) { const d = new Int16Array(L * H).fill(999), q = [c]; d[c] = 0; for (let i = 0; i < q.length; i++) { if (i && stop?.(q[i])) continue; for (const v of voisines(q[i])) if (libreDecor(v) && d[v] === 999 && !occupe?.has(v)) { d[v] = d[q[i]] + 1; q.push(v); } } return d; }
const chemin = (d: Int16Array, a: number) => { const r = [a]; while (d[a] > 0) { a = voisines(a).find((v) => d[v] === d[a] - 1)!; r.push(a); } return r.reverse(); };

export function nouvelle(plateau: NomPlateau, ids: string[], graine: number, xp = 0, difficulte: Difficulte = 'nuit'): Etat {
  charge(plateau); const decor = neuf(); installe({ plateau, decor }); const D0 = DIFFICULTES[difficulte], g = { depart: P.reglage.depart + D0.suie, debut: P.reglage.debut + D0.debut }, E: Etat = { difficulte, derniere: '', plateau, graine, hasard: graine >>> 0, ronde: 0, suie: g.depart, haut: g.depart, heros: [], ennemis: [], suivant: 1, lampes: LAMPES.map((l) => l.allumee), cassees: LAMPES.map((l) => l.cassee), tenu: 0, caches: CACHES.map(() => ({ vu: false, p: [] })), pieces: 1, tient: [], vus: [], feux: [], decor, halos: [], actif: null, jet: null, lueurs: [], bruits: [], vague: null, tirage: neufTirage(graine), cours: [], lieux: [], fin: null, compte: { actions: 0, jets: 0, tues: 0, bruit: 0, forces: 0, repares: 0, combines: 0, persos: 0, fouilles: 0, barres: 0, trous: 0, chutes: 0 } };
  const pile = Object.entries(COMMUNS).flatMap(([id, o]) => Array<string>(!REGLES.usure && id === 'pain-cire' ? 0 : o.pile ?? 0).fill(id)); for (let i = pile.length - 1; i > 0; i--) { const j = de(E, i + 1); [pile[i], pile[j]] = [pile[j], pile[i]]; }
  for (let k = 0; k < REGLES.parLieu; k++) for (const q of E.caches) if (pile.length) q.p.push(piece(E, pile.pop()!));
  // une carte à usage unique par cachette, tirée à part pour ne rien changer au reste du hasard ; les rares ne sortent qu'une fois par paquet
  const T = { hasard: (graine ^ 0x5bd1e995) >>> 0 }; let paquet: string[] = []; if (REGLES.uniques) for (const q of E.caches) { if (de(T, 100) >= REGLES.uniques) continue; if (!paquet.length) { paquet = Object.entries(UNIQUES).flatMap(([id, u]) => (u.rare ? [id] : [id, id])); for (let i = paquet.length - 1; i > 0; i--) { const j = de(T, i + 1); [paquet[i], paquet[j]] = [paquet[j], paquet[i]]; } } q.p.push(piece(E, paquet.pop()!)); }
  const places = P.places.map(([x, z]) => cl(x, z)), nids = P.nids.map(([x, z]) => cl(x, z)); ids.forEach((id, i) => E.heros.push({ id, c: places[i], pv: HEROS[id].pv, terre: 0, sorti: false, joue: false, actions: 0, pouvoir: 1, bruit: 0, sac: [], perso: [], main: 0, gauche: 0, corps: 0, change: false, sens: -1, dir: 3, pas: null, feutre: false, sorti2: false, xp, gains: [], englue: 0, aveugle: 0, fele: false, rempart: false, essaim: 0, commence: false, voie: null, don: false, unique: false, bouclier: 0, charge: false, sourdine: 0, regen: 0, defi: false }));
  for (const h of E.heros) { const p = piece(E, Object.keys(PERSOS).find((k) => PERSOS[k].heros === h.id && PERSOS[k].genre === 'depart')!); h.perso.push(p); h.main = p.n; }
  if (REGLES.outils) { const [a, b] = [...E.heros].sort((p, q) => HEROS[q.id].sac - HEROS[p.id].sac); a.sac.push(piece(E, 'planches-clous')); (b ?? a).sac.push(piece(E, 'barre-breche')); }
  for (let i = 0; i < Math.min(nids.length, ids.length + g.debut); i++) { const e = pose(E, i % 4 === 3 ? 'escarbille' : 'mouche', nids[i], []); if (P.reprend && ecart(nids[i], places[0]) > 9) e.dort = true; } // une grande ville dort : le bruit la réveille
  E.lieux = peuple(graine, ids.length, D0.vague + (P.reglage.dedans ?? 0)); annonce(E, []); ronde(E, []); ecoute(E); return E;
}
/** Un exemplaire neuf. Une arme tire son élément une fois pour toutes : neutre 60 %, sinon un des quatre. */
function piece(E: Etat, id: string, rang: 0 | 1 | 2 | 3 = 0): Piece { const p: Piece = { n: E.pieces++, id, el: COMMUNS[id]?.el ?? (!estArme(id) || de(E, 100) < 60 ? 'neutre' : ELEMENTS[de(E, 4)]), rang, usure: 0 }; if (id === 'plastron-casseroles') p.reste = 4; if (id === 'planches-clous') p.reste = 2; return p; }
export function pose(E: Etat, t: string, c: number, F: Fait[]) { const f = ENNEMIS[t], e: Ennemi = { n: E.suivant++, t, c, pv: f.pv, armure: f.armure, res: f.res.map((r) => Math.max(-50, Math.min(50, r - 5 + de(E, 11)))), repondu: false, par: [], debut: f.pv }; E.ennemis.push(e); F.push({ t: 'entre', n: e.n, c }); return e; }
/** Prépare la vague suivante : jamais deux fois la même de suite. Elle entre à la fin de la ronde d'après, pour laisser une ronde entière. */
function annonce(E: Etat, F: Fait[]) {
  const l = Object.keys(VAGUES).slice(0, E.haut < 5 ? 3 : 6).filter((k) => k !== E.derniere), id = l[de(E, l.length)], equipe = E.heros.filter(debout).map((h) => h.c), pres = (i: number) => Math.min(...equipe.map((q) => ecart(q, BOUCHES[i].c))), rues = BOUCHES.length > 4 && equipe.length ? BOUCHES.map((_, i) => i).sort((a, b) => pres(a) - pres(b)).slice(0, 4) : BOUCHES.map((_, i) => i) /* dans une grande ville, une vague vient des rues les plus proches */, n = rues.length, hasard = de(E, n), tri = (f: (c: number) => number) => [...rues].sort((a, b) => f(BOUCHES[a].c) - f(BOUCHES[b].c))[0], feux = LAMPES.filter((_, i) => E.lampes[i]).map((q) => q.c);
  const par = id === 'etouffoir' && feux.length ? [tri((c) => Math.min(...feux.map((q) => ecart(q, c))))] : id === 'toile' && equipe.length ? [tri((c) => -Math.min(...equipe.map((q) => ecart(q, c))))] : id === 'etincelle' && n > 1 ? [rues[hasard], rues[(hasard + 1 + de(E, n - 1)) % n]] : [rues[hasard]];
  const liste: Vague['liste'] = [], s = VAGUES[id].suite; let points = E.heros.length * forceVague(E); for (let i = 0; points > 0; i++) { let t = s[i % s.length]; if (ENNEMIS[t].val > points) t = 'mouche'; points -= ENNEMIS[t].val; liste.push({ t, par: id === 'ramonage' && t !== 'mouche' && CHEMINEES.length ? -1 : par[i % par.length] }); }
  E.derniere = id; E.vague = { id, liste, quand: E.ronde + 1 }; F.push({ t: 'vague', id }); if (REGLES.evenements) evenement(E, E.vague, F);
}
/** Tire la carte de cette vague. Les renforts en plus ou en moins sont comptés tout de suite : l'annonce reste exacte. */
function evenement(E: Etat, v: Vague, F: Fait[]) {
  const T = E.tirage; if (!T.paquet.some((k) => k !== 'egares' || v.liste.length > 1)) { const l = Object.keys(EVENEMENTS); for (let i = l.length - 1; i > 0; i--) { const j = de(T, i + 1); [l[i], l[j]] = [l[j], l[i]]; } T.paquet = l; }
  const [id] = T.paquet.splice(T.paquet.findIndex((k) => k !== 'egares' || v.liste.length > 1), 1); v.evt = id; if (id === 'file') for (let i = 0; i < Math.ceil(E.heros.length / 2); i++) v.liste.push({ t: 'mouche', par: Math.max(0, v.liste[0].par) }); if (id === 'egares') v.liste.splice(v.liste.length - Math.max(1, Math.floor(v.liste.length * 0.4)));
  F.push({ t: 'evenement', id, quoi: 'annonce' });
}
/** L'événement commence à la ronde qui suit l'arrivée de sa vague. Le ballot tombe dans la cachette la plus proche de l'équipe. */
function commence(E: Etat, id: string, F: Fait[]) {
  const { duree } = EVENEMENTS[id]; if (!duree) return; const q: EnCours = { id, debut: E.ronde + 1, fin: E.ronde + duree }; E.cours.push(q); F.push({ t: 'evenement', id, quoi: 'debut' }); if (id !== 'ballot') return;
  const d = onde(...E.heros.filter(debout).map((h) => h.c)), loin = (c: number) => Math.min(...voisines(c).map((k) => d[k])); q.cache = CACHES.map((c, i) => ({ i, n: loin(c) })).sort((a, b) => a.n - b.n || a.i - b.i)[0].i; q.pieces = [];
  const sortes = ['bocal-lueur', 'bocal-lueur', 'pain-cire', 'boite-grelots', 'fiole-huile', 'planches-clous']; for (let k = 0; k < 2; k++) { const p = piece(E, sortes.splice(de(E.tirage, sortes.length), 1)[0]); q.pieces.push(p.n); E.caches[q.cache].p.push(p); }
}
/** Au début d'une ronde, ce qui a fait son temps s'arrête. Les objets du ballot qu'aucun héros n'a pris disparaissent. */
function finis(E: Etat, F: Fait[]) { for (const q of E.cours.filter((x) => x.fin < E.ronde)) { if (q.cache !== undefined) E.caches[q.cache].p = E.caches[q.cache].p.filter((p) => !q.pieces!.includes(p.n)); F.push({ t: 'evenement', id: q.id, quoi: 'fin' }); } E.cours = E.cours.filter((q) => q.fin >= E.ronde); }
function ronde(E: Etat, F: Fait[]) { E.ronde++; E.bruits = []; if(E.escorte?.cri){E.bruits.push({c:E.escorte.c,n:2});delete E.escorte.cri;} E.lueurs = E.tient; E.tient = []; E.vus = []; E.feux = []; for (const e of E.ennemis) delete e.luciole; for (const h of E.heros) { h.change = false; h.pas = null; h.feutre = h.sorti2 = false; h.joue = !debout(h); h.gains = []; h.commence = false; h.bruit = 0; h.actions = ACTIONS; h.pouvoir = pouvoirs(h); h.don = false; h.defi = false; if (h.regen && debout(h)) { h.regen--; const a = E.heros.find((q) => q.id === 'aubeline'); if (a && debout(a) && !essaimPerdu(E, a) && h.pv < pvMax(h)) { h.pv++; F.push({ t: 'soin', h: h.id, par: a.id, n: 1 }); } } } E.halos = E.halos.filter((q) => q.fin >= E.ronde); for (const e of E.ennemis) { e.repondu = false; e.debut = e.pv; delete e.attire; delete e.ebranle; delete e.sonne; } if (E.craies) E.craies = E.craies.filter((q) => q.fin >= E.ronde); E.actif = null; F.push({ t: 'phase', nom: `Ronde ${E.ronde}` }); finis(E, F); }

// ---------- niveaux et voies ----------
export const niveau = (h: Heros) => PALIERS.filter((p) => h.xp >= p).length;
/** Le don `n` (1 à 3) de cette voie est-il acquis ? Le troisième n'existe que pour les soigneuses : ailleurs, le niveau 4 double le pouvoir. */
export const don = (h: Heros, voie: string, n: number) => h.voie === voie && niveau(h) > n;
const pouvoirs = (h: Heros) => (niveau(h) > 3 && h.voie && !['lueur', 'miel'].includes(h.voie) ? 2 : 1);
/** Les héros qui ont atteint le niveau 2 et n'ont pas encore de voie. */
export const aChoisir = (E: Etat) => E.heros.filter((h) => !h.sorti && !h.voie && niveau(h) > 1);
export function prendVoie(E: Etat, id: string, voie: string) { const h = heros(E, id); if (h.voie || niveau(h) < 2 || !VOIES[id].some((v) => v.id === voie)) return false; h.voie = voie; if (!h.commence && !h.joue) h.pouvoir = pouvoirs(h); return true; }
/** Dégâts ajoutés par les voies à une attaque contre cette cible. */
export const bonus = (E: Etat, h: Heros, e: Ennemi) => (h.charge && don(h, 'brasier', 1) ? 2 : 0) + (don(h, 'toits', 1) && ((don(h, 'toits', 2) && h.sorti2) || !E.ennemis.some((q) => q !== e && touche4(q.c, e.c))) ? 2 : 0);
/** Bruit total du héros s'il fait encore `n` bruits, fumée de Grimaud comprise. */
export const bruitPrevu = (h: Heros, n: number) => h.muet ? h.bruit : h.bruit + Math.max(0, n - h.sourdine);

// ---------- l'équipement ----------
export const enMain = (h: Heros): Piece => [...h.perso, ...h.sac].find((p) => p.n === h.main) ?? h.perso[0];
/** Un objet n'agit que dans son emplacement. Dans le sac, il attend. */
export const porte = (h: Heros, id: string) => h.sac.some((p) => p.id === id && equipee(h, p.n));
export const equipee = (h: Heros, n: number) => h.main === n || h.gauche === n || h.corps === n;
const tout = (h: Heros, n: number) => [...h.perso, ...h.sac].find((p) => p.n === n), porteeDe = (h: Heros, p: Piece) => COMMUNS[p.id]?.por ?? HEROS[h.id].por;
/** Ce que le héros tient ou porte ne prend pas de place. Ce qui lui est réservé non plus. */
export const auSac = (h: Heros) => h.sac.filter((p) => !equipee(h, p.n) && !estUnique(p.id)).length;
/** Les cartes à usage unique ont leur pochette, à part du sac. */
export const poche = (h: Heros) => h.sac.filter((p) => estUnique(p.id)).length;
export const placesSac = (h: Heros) => HEROS[h.id].sac + +!!h.eclats?.includes('poche');
export const reste = (h: Heros) => placesSac(h) - auSac(h);
/** Seconde arme de la main gauche, si le héros en tient deux. */
export const seconde = (h: Heros) => { const p = h.gauche ? tout(h, h.gauche) : undefined; return p && estArme(p.id) ? p : undefined; };
/** Pourquoi cet objet ne peut pas aller là, ou rien s'il le peut. Sans tenir compte de la place dans le sac. */
function refuse(h: Heros, p: Piece, ou: Place): string {
  if (ou === 'corps') return ouVa(p.id) === 'corps' ? '' : 'Ce n’est pas une protection';
  if (ou === 'main') return estArme(p.id) ? '' : 'Ce n’est pas une arme'; if (p.n === h.main) return 'Déjà dans la main droite';
  const m = enMain(h); if (DEUX_MAINS.has(m.id)) return `${nomDe(m.id)} prend les deux mains`; if (ouVa(p.id) === 'gauche') return ''; if (!estArme(p.id)) return 'Ne se tient pas en main'; if (DEUX_MAINS.has(p.id)) return 'Se tient à deux mains';
  return porteeDe(h, p) === porteeDe(h, m) ? '' : 'Les deux armes n’ont pas la même portée';
}
/** Met l'objet en place, puis lâche ce qui ne va plus avec. Échange les deux mains si l'arme était à gauche. */
function place(h: Heros, p: Piece, ou: Place) { if (ou === 'main') { const avant = h.main; h.main = p.n; if (h.gauche === p.n) h.gauche = avant; } else h[ou] = p.n; accorde(h); }
function accorde(h: Heros) { if (!tout(h, h.main)) h.main = h.perso[0].n; const g = h.gauche ? tout(h, h.gauche) : undefined; if (!g || refuse(h, g, 'gauche')) h.gauche = 0; if (h.corps && !tout(h, h.corps)) h.corps = 0; }
/** Un bouclier, une lanterne ou une protection trouvés se mettent seuls dans un emplacement libre. Une seconde arme, jamais : c'est un choix. */
function enfile(h: Heros, p: Piece) { const ou = ouVa(p.id); if (!ou || ou === 'main' || h[ou] || refuse(h, p, ou)) return false; h[ou] = p.n; return true; }
/** Range autant d'objets que possible, équipés d'abord s'ils ont leur emplacement libre. Renvoie ceux qui n'entrent pas. */
function recoit(h: Heros, l: Piece[]) { const non: Piece[] = [], oui: Piece[] = []; for (const p of l) { h.sac.push(p); if (estUnique(p.id) ? poche(h) <= POCHE : enfile(h, p) || reste(h) >= 0) oui.push(p); else { h.sac.pop(); non.push(p); } } return { oui, non }; }
/** Essaie un changement sur une copie : vrai si le sac ne déborde pas ensuite. */
const tientAuSac = (h: Heros, f: (c: Heros) => void) => { const c: Heros = { ...h, sac: [...h.sac], perso: [...h.perso] }, avant = reste(c); f(c); return reste(c) >= Math.min(0, avant); };
/** Pourquoi ce changement est impossible maintenant, ou rien. */
export function empeche(h: Heros, n: number, ou: Place | 'sac'): string {
  const p = tout(h, n); if (!p) return 'Introuvable'; if (h.change) return 'Déjà changé ce tour'; if (ou === 'sac') { if (n === h.main || !equipee(h, n)) return 'Rien à ranger'; } else { if (h[ou] === n) return 'Déjà en place'; const r = refuse(h, p, ou); if (r) return r; }
  return tientAuSac(h, (c) => (ou === 'sac' ? ote(c, n) : place(c, p, ou))) ? '' : 'Le sac est plein';
}
const ote = (h: Heros, n: number) => { if (h.gauche === n) h.gauche = 0; if (h.corps === n) h.corps = 0; };
/** Changer ce qu'on tient ou ce qu'on porte : gratuit, une fois par tour. */
export function equipe(E: Etat, id: string, n: number, ou: Place | 'sac'): Fait[] { const h = heros(E, id); if (!aLaMain(E, id) || empeche(h, n, ou)) return []; if (ou === 'sac') ote(h, n); else place(h, tout(h, n)!, ou); h.change = true; return [{ t: 'main', h: id }]; }
/** Partie enregistrée avant les emplacements : chaque objet trouve le sien. */
/** Jusqu'où l'équipe lève le voile autour d'elle. */
export const VISION = 8;
export const explore = (E: Etat, c: number) => !E.explore || E.explore[c] === '1';
/** Lève le voile : ce que voient les héros, où ils sont et le long de leurs trajets, et les abords des lampes allumées. Rien ne se recouvre ensuite. Aucune règle n'en dépend. */
export function leveVoile(E: Etat, F: Fait[] = []) {
  const g = E.explore?.length === L * H ? [...E.explore] : Array.from({ length: L * H }, (_, c) => (NIVEAU[c] ? '1' : '0')), lg = P.lg ?? L, ici = new Set<number>(E.heros.filter((h) => !h.sorti).map((h) => h.c)); let change = !E.explore;
  for (const f of F) if (f.t === 'va' && typeof f.q === 'string') for (const c of f.chemin) ici.add(c);
  const montre = (c: number) => { if (g[c] === '0') { g[c] = '1'; change = true; } }, yeux: [number, number][] = [...[...ici].map((c): [number, number] => [c, VISION]), ...LAMPES.flatMap((l, i): [number, number][] => (E.lampes[i] ? [[l.c, 3]] : []))];
  for (const [c, r] of yeux) {
    const [x0, z0] = REEL[c]; for (let z = Math.max(0, z0 - r); z <= Math.min(H - 1, z0 + r); z++) for (let x = Math.max(0, x0 - r); x <= Math.min(lg - 1, x0 + r); x++) {
      const k = cl(x, z); if (Math.hypot(x - x0, z - z0) > r + 0.5 || (g[k] === '1' && g[Math.min(L * H - 1, k + 1)] === '1' && g[Math.max(0, k - 1)] === '1') || !voit(c, k)) continue;
      // le tour d'une case vue se devine : un mur, un arbre, une façade
      for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) if (x + a >= 0 && x + a < lg && z + b >= 0 && z + b < H) montre(cl(x + a, z + b));
    }
  }
  // une maison aperçue montre tous ses murs ; son intérieur reste noir jusqu'à la première visite
  if (change) for (const [a, b, c, d] of P.noires) if (a < lg) { let vue = false; for (let z = b; z <= d && !vue; z++) for (let x = a; x <= c && !vue; x++) vue = g[cl(x, z)] === '1'; if (vue) for (let z = b; z <= d; z++) for (let x = a; x <= c; x++) g[cl(x, z)] = '1'; }
  if (change) E.explore = g.join(''); return change;
}
export function complete(E: Etat) { for (const h of E.heros) { h.gauche ??= 0; h.corps ??= 0; for (const p of [...h.perso, ...h.sac]) if (!equipee(h, p.n)) enfile(h, p); } return E; }
/** Rang actif d'un objet personnel : l'accessoire est toujours porté, une arme ne compte que dans la main droite, le tablier que sur le corps. */
export const rangDe = (h: Heros, id: string): number => { const p = h.perso.find((q) => q.id === id); return !p || (estArme(id) ? h.main !== p.n : ouVa(id) === 'corps' && h.corps !== p.n) ? 0 : p.rang; };
/** L'arme tenue, bonus de rang compris. */
// Nombre de dés, seuil en pénombre. La puissance de référence est celle de la fiche.
// Le reste de la division (ex. pelle 5 = 2 × 2 + 1) ne compte qu'une fois.
export const PROFILS: Record<string, [number, number]> = {
  perche: [2,4], 'fouet-meches': [4,4],
  pelle: [2,4], 'tisonnier-crochets': [1,4],
  lentille: [1,4], 'coupe-verre': [2,4],
  herisson: [2,4], 'corde-suie': [1,3],
  enfumoir: [2,4], 'dard-ruches': [3,4],
  cloche: [1,4], 'diapason-fendu': [2,4],
  'masse-pave': [1,4], 'croc-gouttiere': [1,3], 'eclat-vitre': [1,4],
  'barreau-grille': [2,4], 'lance-tuiles': [2,4], 'fronde-braises': [3,4],
  'soufflet-etincelles': [2,4], 'lame-feu': [1,4], 'masse-grelots': [1,5],
  'lance-lueurs': [1,3], 'souffle-brasier': [2,4], 'grappin-toit': [1,4],
};
export function arme(h: Heros) { const p = enMain(h), o = COMMUNS[p.id], f = HEROS[h.id];
  const [des, seuilBase] = PROFILS[p.id], parDe = Math.floor((o?.deg ?? f.deg) / des);
  return { des, duo: seconde(h) ? 1 : 0, seuilBase, parDe, p, nom: nomDe(p.id), el: p.el, usure: p.usure, deg: (o?.deg ?? f.deg) + p.rang, por: o?.por ?? f.por + (p.id === 'lentille' && p.rang ? 1 : 0), bruit: Math.max(0, (o?.bruit ?? f.bruit) + (seconde(h) ? 1 : 0) - (h.feutre ? 1 : 0)), crit5: !!o?.crit5, ligne: !!o?.ligne }; }
const charges = (p?: Piece) => (p ? (PERSOS[p.id].charges?.[p.rang - 1] ?? 0) - p.usure : 0), accessoire = (h: Heros, id: string) => h.perso.find((p) => p.id === id);
const use = (h: Heros) => { if (REGLES.usure) { const p = enMain(h); p.usure = Math.min(3, p.usure + 1); } };
export const forcable = (h: Heros) => !REGLES.usure || enMain(h).usure < 3;
const aLaMain = (E: Etat, id: string) => !E.fin && !E.jet && E.actif === id;
/** Prendre une arme en main droite : gratuit, une fois par tour. */
export function tient(E: Etat, id: string, n: number): Fait[] { const h = heros(E, id), p = [...h.perso, ...h.sac].find((q) => q.n === n); return p && estArme(p.id) ? equipe(E, id, n, 'main') : []; }
const retire = (h: Heros, n: number) => { const i = h.sac.findIndex((p) => p.n === n), [p] = h.sac.splice(i, 1); accorde(h); return p; };
/** Donner à un voisin : gratuit, butin commun seulement. */
export const receveurs = (E: Etat, id: string, n?: number) => E.heros.filter((a) => a.id !== id && debout(a) && touche4(heros(E, id).c, a.c) && (n !== undefined && estUnique(heros(E, id).sac.find((p) => p.n === n)?.id ?? '') ? poche(a) < POCHE : reste(a) > 0));
export function donne(E: Etat, id: string, n: number, vers: string): Fait[] { const h = heros(E, id), a = receveurs(E, id, n).find((q) => q.id === vers); if (!aLaMain(E, id) || !a || !h.sac.some((p) => p.n === n) || !tientAuSac(h, (c) => void retire(c, n))) return []; const p = retire(h, n); recoit(a, [p]); return [{ t: 'main', h: id }, { t: 'dit', texte: `${HEROS[id].nom} donne à ${HEROS[vers].nom} : ${nomDe(p.id).toLowerCase()}.` }]; }
/** Laisser un objet : il reste dans la cachette voisine s'il y en a une, sinon il est perdu. */
export function laisse(E: Etat, id: string, n: number): Fait[] { const h = heros(E, id); if (!aLaMain(E, id) || !h.sac.some((p) => p.n === n) || !tientAuSac(h, (c) => void retire(c, n))) return []; const i = CACHES.findIndex((c, k) => E.caches[k].vu && touche4(h.c, c)), p = retire(h, n); if (i >= 0) E.caches[i].p.push(p); return [{ t: 'main', h: id }]; }
/** Les combinaisons possibles avec ce qu'il a dans son sac. */
export function combinaisons(h: Heros) { const r: { a: Piece; b: Piece; fait: string }[] = []; h.sac.forEach((a, i) => h.sac.slice(i + 1).forEach((b) => { const fait = recette(a.id, b.id); if (fait && !r.some((q) => q.fait === fait)) r.push({ a, b, fait }); })); return r; }
export function combine(E: Etat, id: string, fait: string): Fait[] {
  const h = heros(E, id), q = combinaisons(h).find((k) => k.fait === fait); if (!q || !paie(E, h)) return []; const tenue = h.main === q.a.n || h.main === q.b.n, base = estArme(q.a.id) ? q.a : q.b; retire(h, q.a.n); retire(h, q.b.n); const p: Piece = { n: E.pieces++, id: fait, el: COMMUNS[fait].el ?? base.el, rang: 0, usure: 0 }; h.sac.push(p); if (tenue && estArme(fait)) place(h, p, 'main'); else enfile(h, p); E.compte.combines++; return [{ t: 'main', h: id }, { t: 'dit', texte: `${HEROS[id].nom} fabrique : ${nomDe(fait).toLowerCase()}.`, fort: true }];
}
/** Fouet de mèches rare : attirer ou repousser. */
export const inverse = (E: Etat, id: string): Fait[] => { const h = heros(E, id); if (aLaMain(E, id)) h.sens = h.sens > 0 ? -1 : 1; return []; };

// ---------- choix et coûts ----------
/** Prend la main avec un héros. On peut encore changer tant qu'il n'a rien fait. */
export function choisit(E: Etat, id: string): boolean { installe(E); const h = heros(E, id), a = E.actif && heros(E, E.actif); if (E.fin || E.jet || h.joue || !debout(h) || (a && a.id !== id && a.commence)) return false; E.actif = id; return true; }
/** Une action de plus est-elle possible ? */
export const peut = (E: Etat, id: string) => !E.fin && !E.jet && E.actif === id && restantes(E, heros(E, id)) > 0;
const noirOdalie = (E: Etat, h: Heros) => h.id === 'odalie' && !h.commence && lumiere(E, h.c) < 0;
export const restantes = (E: Etat, h: Heros) => h.actions - (noirOdalie(E, h) ? 1 : 0);
/** Son tour commence au premier geste. */
function entame(E: Etat, h: Heros) { if (h.commence) return; h.actions = restantes(E, h); if (noirOdalie(E, h)) h.pouvoir = 0; h.commence = true; h.rempart = h.brume = false; if (h.id === 'odalie') { E.halos = E.halos.filter((q) => q.par !== 'odalie'); for (const a of E.heros) a.bouclier = 0; } }
export function paie(E: Etat, h: Heros) { if (!peut(E, h.id)) return false; entame(E, h); h.actions--; E.compte.actions++; return true; }
export const entendu = (E: Etat, c: number, n: number, F: Fait[]) => { if (n < 2) return; const a = E.heros.find((h) => h.id === 'aubeline'); if (!a || !debout(a) || a.essaim > E.ronde || onde(c)[a.c] > n * ouie(E)) return; const v = accessoire(a, 'voilette-cire'); if (charges(v) > 0) { v!.usure++; if (v!.rang > 2) E.lueurs.push(a.c); F.push({ t: 'protege', h: a.id, texte: 'La voilette protège l’essaim' }); } else a.essaim = E.ronde + 1; };
/** Les Éteints qui répondraient à un bruit : ceux qui l'entendent et n'ont pas encore répondu cette ronde. */
export const entendent = (E: Etat, c: number, n: number) => { if (!n) return []; const d = onde(c); return E.ennemis.filter((e) => !e.repondu && d[e.c] <= n * ouie(E)); };
export const bruit = (E: Etat, h: Heros, n: number) => { if (h.muet) return 0; const k = Math.min(n, h.sourdine); h.sourdine -= k; n -= k; h.bruit += n; E.compte.bruit += n; return n; };
/** L'expérience tombe tout de suite : 10 par point de valeur d'un Éteint vaincu, 10 par aide, 3 par cœur rendu. Une aide de chaque sorte par ronde. */
export const gain = (h: Heros, cle: string, n = 10) => { if (!h.gains.includes(cle)) { h.gains.push(cle); h.xp += n; } };
export const essaimPerdu = (E: Etat, h: Heros) => h.id === 'aubeline' && h.essaim >= E.ronde;
export const pasDe = (h: Heros) => Math.max(1, HEROS[h.id].pas - (h.englue ? 2 : 0));

/** Ce qu'un héros ne traverse pas : les Éteints et les cases en feu. */
const barre = (E: Etat) => new Set([...(civil(E)?[civil(E)!.c]:[]),...E.ennemis.map((e) => e.c), ...E.feux.map((f) => f.c)]);
/** Seul un déplacement ordinaire depuis une case menacée paie le surcoût.
 * Les murs et barricades coupent le contact. Un Rempart voisin couvre un adversaire. */
export function engagement(E: Etat, h: Heros) {
  const cases = voisines(h.c);
  const proches = E.ennemis.filter(e => cases.includes(e.c)).length;
  const couvert = proches > 0 && E.heros.some(a =>
    a.id === 'fournaud' && a !== h && a.rempart && debout(a) && cases.includes(a.c));
  const pression = proches - Number(couvert);
  const cout = pression >= 2 ? 2 : 1;
  const pas = Math.max(1, pasDe(h) - Number(pression > 0) - pasCharge(E, h));
  const seuil = pression >= 3 ? 4 : 0;
  return { proches, couvert, pression, cout, pas, seuil };
}

/** Pas d'un héros vers chaque case. Passer par-dessus un allié ne coûte aucun pas : un pion ne bouche jamais une porte à son équipe. */
function trajets(E: Etat, h: Heros) {
  const d = new Int16Array(L * H).fill(999), avant = new Map<number, number>(), mur = barre(E), allies = new Set(E.heros.filter((a) => a !== h && !a.sorti).map((a) => a.c)), files: number[][] = [[h.c]]; d[h.c] = 0;
  const suivi = civil(E); if (suivi) { allies.add(suivi.c); mur.delete(suivi.c); }
  for (let n = 0; n < files.length; n++) for (const c of files[n]) { if (d[c] !== n) continue; for (const v of voisines(c)) { const m = n + +!allies.has(v); if (!libreDecor(v) || mur.has(v) || m >= d[v]) continue; d[v] = m; avant.set(v, c); (files[m] ??= []).push(v); } }
  return { d, chemin: (c: number) => { const r = [c]; while (r[0] !== h.c) r.unshift(avant.get(r[0])!); return r; } };
}
/** Cases où le héros peut finir une avance, avec leur distance. */
export function atteignables(E: Etat, id: string) { const h = heros(E, id), m = new Map<number, number>(); if (!peut(E, id)) return m;
  const { cout, pas } = engagement(E, h);
  if (restantes(E, h) < cout) return m;
  const { d, chemin: route } = trajets(E, h), o = pris(E), p = civil(E), mene = p?.avec === h.id ? p : undefined; for (let c = 0; c < L * H; c++) if (d[c] > 0 && d[c] <= pas && !o.has(c)) { const a = mene ? route(c).at(-2)! : h.c; if (a === h.c || a === mene?.c || !o.has(a)) m.set(c, d[c]); } return m; }
export function avance(E: Etat, id: string, c: number): Fait[] {
  const h = heros(E, id);
  if (!atteignables(E, id).has(c)) return [];
  const { cout, seuil } = engagement(E, h);
  const F: Fait[] = [];
  if (!paie(E, h)) return [];
  if (seuil) {
    const face = 1 + de(E, 6), reussi = face >= seuil;
    F.push({ t: 'degagement', h: id, face, seuil, reussi });
    if (!reussi) return F;
  }
  if (cout === 2) paie(E, h);
  const ch = trajets(E, h).chemin(c);
  quitte(E, h, ch);
  h.pas = null;
  F.push({ t: 'va', q: id, chemin: ch });
  suitCivil(E,h,ch,F);
  if(!E.fin) decouvre(E, h, F);
  return F;
}
// ---------- déplacement hybride (tâche 44 bis) ----------
/** Un trajet proposé : ses cases, découpées en une étape par action. `arret` : il finit là où un danger commence. */
export interface Trajet { cases: number[]; etapes: number[][]; cout: number; arret: '' | 'menace' | 'interieur' }
/** Les Éteints qui menacent chaque case : à deux pas de marche, ou à portée de tir et en vue. Un mur coupe les deux. */
export function menaces(E: Etat) {
  const m = new Map<number, Set<number>>(), ajoute = (c: number, n: number) => { if (!m.has(c)) m.set(c, new Set()); m.get(c)!.add(n); };
  for (const e of E.ennemis) { const por = ENNEMIS[e.t].por, v = voisines(e.c).filter(libreDecor); for (const c of new Set([...v, ...v.flatMap(voisines)])) ajoute(c, e.n); if (por > 1) for (let c = 0; c < L * H; c++) if (libreDecor(c) && atteint(e.c, c, por)) ajoute(c, e.n); }
  return m;
}
/** Tous les trajets possibles. Loin de tout danger, la portée double. Au-delà d'une avance normale, le trajet s'arrête au premier danger nouveau. Une avance normale n'est jamais réduite. */
export function navigation(E: Etat, id: string) {
  const h = heros(E, id), { proches, cout, pas } = engagement(E, h), routes = new Map<number, Trajet>(), danger = menaces(E), la = danger.get(h.c), mene = civil(E)?.avec === id, exploration = !proches && !la && !mene, portee = pas * (exploration ? 2 : 1), plan = { routes, exploration, portee }, normal = atteignables(E, id);
  if (!normal.size && (!peut(E, id) || restantes(E, h) < cout)) return plan; const court = trajets(E, h);
  for (const c of normal.keys()) { const cases = court.chemin(c); routes.set(c, { cases, etapes: [cases], cout, arret: '' }); }
  if (proches || mene) return plan; // au contact ou avec un civil : une avance à la fois
  const d = new Int16Array(L * H).fill(999), avant = new Map<number, number>(), bute = new Map<number, Trajet['arret']>(), mur = barre(E), suivi = civil(E), allies = new Set([...E.heros.filter((a) => a !== h && !a.sorti).map((a) => a.c), ...(suivi ? [suivi.c] : [])]), files: number[][] = [[h.c]], limite = portee * restantes(E, h); d[h.c] = 0; if (suivi) mur.delete(suivi.c);
  const arret = (c: number): Trajet['arret'] => { const i = interieur(c); return i >= 0 && !E.lieux[i]?.vu && i !== interieur(h.c) ? 'interieur' : [...(danger.get(c) ?? [])].some((n) => !la?.has(n)) ? 'menace' : ''; };
  // passer par-dessus un allié est gratuit, même à la limite du danger : la case libre qui suit devient l'arrêt
  for (let n = 0; n < files.length && n <= limite; n++) for (const c of files[n]) { if (d[c] !== n || (bute.get(c) && !allies.has(c))) continue; for (const v of voisines(c)) { const m = n + +!allies.has(v); if (!libreDecor(v) || mur.has(v) || m >= d[v] || m > limite) continue; d[v] = m; avant.set(v, c); bute.set(v, arret(v) || (allies.has(c) ? bute.get(c) ?? '' : '')); (files[m] ??= []).push(v); } }
  for (let c = 0; c < L * H; c++) {
    if (!d[c] || d[c] > limite || allies.has(c) || routes.has(c)) continue; const cases = [c]; while (cases[0] !== h.c) cases.unshift(avant.get(cases[0])!);
    const etapes: number[][] = []; for (let a = 0; a < cases.length - 1;) { let b = a + 1; for (let k = b; k < cases.length && d[cases[k]] <= (etapes.length + 1) * portee; k++) if (!allies.has(cases[k])) b = k; etapes.push(cases.slice(a, b + 1)); a = b; }
    routes.set(c, { cases, etapes, cout: etapes.length, arret: bute.get(c) ?? '' });
  }
  return plan;
}
/** Suit un trajet, une action par étape. Il s'interrompt si une étape fait surgir quelque chose. */
export function voyage(E: Etat, id: string, c: number): Fait[] {
  const t = navigation(E, id).routes.get(c); if (!t) return []; if (atteignables(E, id).has(c)) return avance(E, id, c);
  const h = heros(E, id), F: Fait[] = [];
  for (const ch of t.etapes) { const avant = E.ennemis.length; if (!paie(E, h)) break; quitte(E, h, ch); h.pas = null; F.push({ t: 'va', q: id, chemin: ch }); decouvre(E, h, F); if (E.ennemis.length > avant) break; }
  return F;
}

/** Change de case : garde la direction, et la broche de veille laisse sa lueur. */
function quitte(E: Etat, h: Heros, ch: number[]) { const r = rangDe(h, 'broche-veille'), a = h.c; if (r && lumiere(E, a) > 0) { const l = r > 1 && ch.length > 2 ? [a, ch[1]] : [a], b = accessoire(h, 'broche-veille'); for (const c of l) if (!E.lueurs.includes(c)) E.lueurs.push(c); if (charges(b) > 0 && E.haut >= 10) { b!.usure++; E.tient.push(...l); } } h.dir = Math.max(0, DIRS().indexOf(ch[ch.length - 1] - ch[ch.length - 2])); h.c = ch[ch.length - 1]; for (const q of E.halos) if (q.h === h.id && q.pas > 0) { q.pas--; q.c = h.c; } }
/** Le pas gratuit de Grimaud, après une touche au hérisson. */
export const pasLibres = (E: Etat, id: string) => { const h = heros(E, id), p = h.pas; return !p || !aLaMain(E, id) ? [] : voisines(h.c).filter((c) => libre(E, c) && !E.feux.some((f) => f.c === c) && (p.tout || ecart(c, p.de) > ecart(h.c, p.de))); };
export function recule(E: Etat, id: string, c: number): Fait[] { const h = heros(E, id); if (!pasLibres(E, id).includes(c)) return []; const ch = [h.c, c]; quitte(E, h, ch); if (!--h.pas!.n) h.pas = null; const F: Fait[] = [{ t: 'va', q: id, chemin: ch }]; suitCivil(E,h,ch,F); if(!E.fin) decouvre(E, h, F); return F; }

// ---------- attaque ----------
export const modifie = (E: Etat, h: Heros, c: number) => (E.vus.includes(c) ? Math.max(0, lumiere(E, c)) : lumiere(E, c)) - (h.aveugle ? 1 : 0);
const seuil = (mod: number) => Math.max(2, Math.min(6, 4 - mod));
export const chance = (mod: number) => Math.round((100 * (7 - seuil(mod))) / 6);
const puissance = (h: Heros, base: number) => base - (enMain(h).usure >= 3 ? 1 : 0);
/** La lame de feu et le tisonnier rare entament la cire avant le coup. */
const armureVue = (h: Heros, e: Ennemi) => (e.t !== 'cireux' ? e.armure : enMain(h).id === 'lame-feu' ? 0 : Math.max(0, e.armure - (rangDe(h, 'tisonnier-crochets') > 1 ? 1 : 0)));
/** Dégâts contre cette cible, armure et élément compris. */
export const degats = (h: Heros, e: Ennemi, base: number, crit: boolean) => apresDefense(h, e, puissance(h, base) * (crit ? 2 : 1));
const apresDefense = (h: Heros, e: Ennemi, brut: number) => { const n = Math.max(0, brut - armureVue(h, e)), el = enMain(h).el, r0 = el === 'neutre' ? 0 : e.res[ELEMENTS.indexOf(el)], r = r0 > 0 && e.rosace && e.rosace.h !== h.id ? Math.max(0, r0 - e.rosace.n) : r0; return Math.round(n * (100 - r)) / 100; };
const aligne = (a: number, b: number) => NIVEAU[a] === NIVEAU[b] && (X(a) === X(b) || Z(a) === Z(b));
export const visables = (E: Etat, id: string) => { const h = heros(E, id), a = arme(h); return E.ennemis.filter((e) => (a.ligne ? aligne(h.c, e.c) && ecart(h.c, e.c) <= a.por && voit(h.c, e.c) : atteint(h.c, e.c, a.por))); };
/** Une arme en ligne touche aussi tous ceux qui sont dans la même direction. */
export const enLigne = (E: Etat, id: string, e: Ennemi) => { const h = heros(E, id), s = (a: number, b: number) => Math.sign(a - b); return arme(h).ligne ? visables(E, id).filter((q) => q !== e && NIVEAU[q.c] === NIVEAU[h.c] && NIVEAU[e.c] === NIVEAU[h.c] && s(X(q.c), X(h.c)) === s(X(e.c), X(h.c)) && s(Z(q.c), Z(h.c)) === s(Z(e.c), Z(h.c))) : []; };
export const probabilite = (nombre: number, il: number) => Math.round(100 * (1 - ((il - 1) / 6) ** nombre));
export function viseDes(h: Heros, mod: number, physique = true) {
  const a = arme(h);
  const nombre = physique ? a.des + a.duo : 1;
  const il = seuil(mod + (physique ? 4 - a.seuilBase : 0));
  return { nombre, il, chance: probabilite(nombre, il) };
}

function lance(E: Etat, h: Heros, e: Ennemi, F: Fait[], physique: boolean, marque = false) {
  const { nombre, il } = viseDes(h, modifie(E, h, e.c), physique);
  const faces = Array.from({ length: marque ? 1 : nombre }, () => 1 + de(E, 6));
  const critique = arme(h).crit5 ? 5 : 6;
  const d = Math.max(...faces), touche = d >= il, crit = touche && d >= critique;
  E.compte.jets += faces.length;
  F.push({ t: 'de', h: h.id, e: e.n, faces, critique, de: d, il, touche, crit });
  return { d, touche, crit, faces, il, critique };
}

// Une salve par cible. Les critiques doublent uniquement leurs propres dés.
// Rang, voie et usure sont appliqués à une seule touche, critique en priorité.
export function salve(h: Heros, e: Ennemi, deg: number, faces: number[], il: number) {
  const a = arme(h), crit = a.crit5 ? 5 : 6, droite = a.duo ? faces.slice(0, a.des) : faces, gauche = faces.slice(droite.length).filter(d => d >= il);
  const touches = droite.filter(d => d >= il);
  if (!touches.length && !gauche.length) return 0;
  const critiques = touches.filter(d => d >= crit).length, appoint = gauche.reduce((n, d) => n + DEGATS_GAUCHE * (d >= crit ? 2 : 1), 0);
  // Main gauche seule : ni rang, ni voie, ni usure.
  if (!touches.length) return apresDefense(h, e, appoint);
  const fixe = puissance(h, deg) - a.parDe * a.des;
  return apresDefense(h, e, (touches.length + critiques) * a.parDe + fixe * (critiques ? 2 : 1) + appoint);
}
function applique(E: Etat, h: Heros, e: Ennemi, J: { d: number; touche: boolean; crit: boolean; faces?: number[]; il?: number }, deg: number, F: Fait[], pouvoir = false, arm = !pouvoir) {
  const n = !J.touche ? 0 : arm && J.faces ? salve(h, e, deg, J.faces, J.il!) : degats(h, e, deg, J.crit); delete e.dort; e.pv = Math.round((e.pv - n) * 100) / 100; if (n && !e.par.includes(h.id)) e.par.push(h.id); const secoue = e.t === 'conduit' && n >= 4 && e.pv > 0 && !e.ebranle; if (secoue) e.ebranle = true; if (J.touche && e.t === 'cireux') { const fond = enMain(h).id === 'lame-feu' ? 9 : (enMain(h).el === 'feu' ? 1 : 0) + (rangDe(h, 'tisonnier-crochets') ? 1 : 0); e.armure = Math.max(0, e.armure - fond); }
  if (J.touche) { if (e.rosace && e.rosace.h !== h.id) { const el = enMain(h).el; if (el !== 'neutre' && e.res[ELEMENTS.indexOf(el)] > 0) delete e.rosace; } if (don(h, 'rosace', 1)) e.rosace = { h: h.id, n: don(h, 'rosace', 2) ? 40 : 20 }; }
  const mort = e.pv <= 0; F.push({ t: 'jet', h: h.id, e: e.n, de: J.d, touche: J.touche, crit: J.crit, degats: n, pouvoir, mort }); if (secoue) F.push({ t: 'signe', e: e.n, texte: 'Ébranlé' }); if (!J.touche && e.t === 'cireux' && touche4(h.c, e.c)) use(h);
  if (mort) tue(E, e, h);
  if (J.touche && arm && h.charge && don(h, 'brasier', 1)) { h.charge = false; const v = don(h, 'brasier', 2) && n ? E.ennemis.find((q) => q !== e && touche4(q.c, e.c)) : undefined; if (v) { const k = Math.round(n * 50) / 100; v.pv = Math.round((v.pv - k) * 100) / 100; if (!v.par.includes(h.id)) v.par.push(h.id); const m = v.pv <= 0; F.push({ t: 'brule', e: v.n, degats: k, mort: m }); if (m) tue(E, v, h); } }
  if (J.touche && arm) effets(E, h, e, mort, F);
}
function tue(E: Etat, e: Ennemi, h?: Heros) {
  E.ennemis.splice(E.ennemis.indexOf(e), 1); E.compte.tues++; if(E.bonus?.mission==='lilas') verseBonus(E); verifie(E, []); if (h) h.xp += 10 * ENNEMIS[e.t].val; for (const p of e.par) if (p !== h?.id) heros(E, p).xp += 10;
  const pres = E.ennemis.find((q) => touche4(q.c, e.c)); if (e.marque && e.marque.r > 2 && pres && e.marque.n > 0) pres.marque = { ...e.marque, r: 2 };
  if (e.luciole && e.luciole > 1) E.lueurs.push(e.c, ...(e.luciole > 2 ? voisines(e.c).filter(libreDecor) : []));
}
/** Pousse (sens 1) ou attire (sens -1) d'une case, sans traverser de mur ni de figurine. */
function pousse(E: Etat, e: Ennemi, de0: number, sens: number, F: Fait[]) {
  if (ENNEMIS[e.t].boss) return false; delete e.dort;
  const dx = X(e.c) - X(de0), dz = Z(e.c) - Z(de0), v = voisines(e.c).filter((c) => libre(E, c) && !E.craies?.some((q) => q.c === c) && (ecart(c, de0) - ecart(e.c, de0)) * sens > 0).sort((a, b) => axe(b) - axe(a)); function axe(c: number) { return X(c) !== X(e.c) ? Math.abs(dx) : Math.abs(dz); }
  if (v[0] === undefined || (sens > 0 && axe(v[0]) === 0)) return false; const a = e.c; e.c = v[0]; F.push({ t: 'va', q: e.n, chemin: [a, v[0]] }); traverse(E, e, [v[0]], F); return true;
}
/** Une case en feu brûle chaque Éteint qui y passe. Renvoie la case où il tombe, s'il tombe. */
function traverse(E: Etat, e: Ennemi, cases: number[], F: Fait[]) { for (const c of cases) for (const [f, piege] of [[E.feux.find((q) => q.c === c), false], [E.pieges?.find((q) => q.c === c), true]] as const) { if (!f) continue; const n = piege ? UNIQUES['clous-toiture'].deg! : Math.round(2 * (100 - e.res[0])) / 100; if (piege) { E.pieges!.splice(E.pieges!.indexOf(f), 1); F.push({ t: 'piege', c }); } e.pv = Math.round((e.pv - n) * 100) / 100; if (!e.par.includes(f.h)) e.par.push(f.h); const mort = e.pv <= 0; F.push({ t: 'brule', e: e.n, degats: n, mort }); if (mort) { tue(E, e, heros(E, f.h)); return c; } } return -1; }
/** Les effets de l'arme tenue, une fois par attaque réussie. */
function effets(E: Etat, h: Heros, e: Ennemi, mort: boolean, F: Fait[]) {
  const p = enMain(h), r = p.rang, luit = (c: number) => { if (libreDecor(c) && !E.lueurs.includes(c)) E.lueurs.push(c); }, second = () => E.ennemis.find((q) => q !== e && touche4(q.c, ici)), ici = e.c;
  if (p.id === 'croc-gouttiere' && !mort) pousse(E, e, h.c, -1, F); if (p.id === 'barreau-grille' && !mort) pousse(E, e, h.c, 1, F); if (p.id === 'lance-lueurs') luit(ici); if (!r) return;
  if (p.id === 'perche') { luit(ici); if (r > 1) voisines(ici).forEach(luit); if (r > 2) { const i = LAMPES.findIndex((l, k) => !E.lampes[k] && !E.cassees[k] && ecart(l.c, ici) <= 2); if (i >= 0) rallume(E, h, i, F); } }
  if (p.id === 'fouet-meches') { const s = second(), sens = r > 1 ? h.sens : -1; if (!mort) pousse(E, e, h.c, sens, F); if (r > 2 && s) pousse(E, s, h.c, sens, F); }
  if (p.id === 'pelle') { const s = second(), ok = mort || pousse(E, e, h.c, 1, F); if (r > 1 && s) pousse(E, s, h.c, 1, F); if (r > 2 && !ok && E.ennemis.includes(e)) { e.pv = Math.round((e.pv - 1) * 100) / 100; const m = e.pv <= 0; F.push({ t: 'brule', e: e.n, degats: 1, mort: m }); if (m) tue(E, e, h); } }
  if (p.id === 'tisonnier-crochets' && r > 2) { const s = E.ennemis.find((q) => q !== e && q.t === 'cireux' && q.armure && touche4(q.c, ici)); if (s) s.armure--; }
  if (p.id === 'coupe-verre' && !mort) e.marque = { h: h.id, n: r > 1 ? 2 : 1, r };
  if (p.id === 'herisson') h.pas = { n: r > 2 && h.sorti2 ? 2 : 1, de: ici, tout: r > 1 };
  if (p.id === 'corde-suie') { if (!mort) e.lent = r > 2 && CHEMINEES.some((c) => touche4(c, ici)) ? 99 : 1; const s = second(); if (r > 1 && s) s.lent = Math.max(s.lent ?? 0, 1); }
  if (p.id === 'dard-ruches') { if (mort) { if (r > 1) luit(ici); if (r > 2) voisines(ici).forEach(luit); } else e.luciole = r; }
  if (p.id === 'diapason-fendu') { const b = E.bruits[E.bruits.length - 1], s = second(), va = (q: Ennemi) => { if (!b) { if (r > 2) pousse(E, q, h.c, 1, F); return; } const d = marche(b.c), v = voisines(q.c).filter((c) => libre(E, c) && d[c] < d[q.c])[0]; if (v !== undefined) { const a = q.c; q.c = v; F.push({ t: 'va', q: q.n, chemin: [a, v] }); traverse(E, q, [v], F); } }; if (!mort) va(e); if (r > 1 && s) va(s); }
}
/** Même traversée de grille que voit. Un angle effleuré ne traverse aucune des cases latérales. */
export function trajetTir(a: number, b: number) {
  if (NIVEAU[a] !== NIVEAU[b]) return [b];
  let x=X(a), z=Z(a), ix=0, iz=0;
  const dx=X(b)-x, dz=Z(b)-z, cases:number[]=[];
  while(x!==X(b) || z!==Z(b)){
    const d=(1+2*ix)*Math.abs(dz)-(1+2*iz)*Math.abs(dx);
    if(d<=0){ x+=Math.sign(dx); ix++; }
    if(d>=0){ z+=Math.sign(dz); iz++; }
    cases.push(cl(x,z));
  }
  return cases;
}

export function exposition(E: Etat, id: string, n: number) {
  installe(E);
  const h=heros(E,id), a=arme(h), cible=visables(E,id).find(e=>e.n===n);
  const cases:number[]=[], allies:string[]=[];
  const zone=a.ligne && !!cible && NIVEAU[cible.c]===NIVEAU[h.c];
  if(cible && a.por>=3){
    if(zone){
      const dx=Math.sign(X(cible.c)-X(h.c)), dz=Math.sign(Z(cible.c)-Z(h.c));
      for(let i=1;i<=a.por;i++){
        const x=X(h.c)+i*dx, z=Z(h.c)+i*dz;
        if(x<0 || x>=L || z<0 || z>=H || !voit(h.c,cl(x,z))) break;
        cases.push(cl(x,z));
      }
    } else cases.push(...trajetTir(h.c,cible.c));
    for(const c of cases){
      const q=E.heros.find(o=>o.c===c && o.id!==id && debout(o));
      if(q){ allies.push(q.id); if(!zone) break; }
    }
  }
  return {cases,allies,zone};
}

function impactAllie(E: Etat, id: string, F: Fait[]) {
  const h=heros(E,id);
  if(!debout(h)) return;
  const garde:string[]=[];
  const n=protections(E,h,h.rempart ? 0 : 1,garde);
  h.pv=Math.max(0,h.pv-n);
  F.push({t:'protege',h:id,texte:n ? 'Tir allié −1 PV' : 'Tir allié bloqué'});
  for(const texte of garde) F.push({t:'protege',h:id,texte});
  chuteHeros(E,h,F);
}

export function attaque(E: Etat, id: string, n: number): Fait[] { installe(E); const h = heros(E, id), e = visables(E, id).find((q) => q.n === n); if (!e || !paie(E, h)) return []; const a = arme(h), claire = lumiere(E, h.c) > 0, suite = enLigne(E, id, e).map((q): [number, number] => [q.n, a.deg]), dx = REEL[e.c][0] - REEL[h.c][0], dz = REEL[e.c][1] - REEL[h.c][1]; h.feutre = false; h.dir = Math.abs(dx) >= Math.abs(dz) ? (dx > 0 ? 0 : 1) : dz > 0 ? 2 : 3; const risque = exposition(E,id,n), son = bruit(E,h,a.bruit), F:Fait[] = [];
  if(risque.zone) for(const q of risque.allies) impactAllie(E,q,F);
  F.push(...tire(E,h,e,a.deg+bonus(E,h,e),son,suite,false,true,risque.zone ? undefined : risque.allies[0]));
  const l = rangDe(h,'lunettes-recuit');
  if (l && claire) { const v = E.ennemis.filter((q) => lumiere(E, q.c) < 0 && ecart(q.c, h.c) <= 2 && !E.vus.includes(q.c)).slice(0, l > 1 ? 2 : 1); v.forEach((q, i) => { E.vus.push(q.c); if (l > 2 && !i) E.lueurs.push(q.c); }); } return F; }
/** Un raté peut être forcé : le jet attend alors la réponse du joueur. */
function tire(E: Etat, h: Heros, e: Ennemi, deg: number, sonore: number, suite: [number, number][], force: boolean, arm: boolean, allie?: string): Fait[] {
  const F: Fait[] = []; let J = lance(E, h, e, F, arm); const m = e.marque; if (!J.touche && m && m.n > 0 && m.h !== h.id) { m.n--; F.push({ t: 'protege', h: h.id, texte: 'Marque : relance' }); const bis = lance(E, h, e, F, arm, true);
    J = { ...bis, faces: [bis.d, ...J.faces.slice(1)] };
  }
  if (!J.touche && !force && forcable(h)) { E.jet = { allie, faces: J.faces, il: J.il, arme: arm, h: h.id, e: e.n, deg, de: J.d, crit: false, touche: false, force: false, suite, bruit: sonore }; return F; }
  if (allie && !J.touche) impactAllie(E,allie,F);
  applique(E, h, e, J, deg, F, !arm); return poursuit(E, h, sonore, suite, F, arm);
}
function poursuit(E: Etat, h: Heros, sonore: number, suite: [number, number][], F: Fait[], arm: boolean): Fait[] { while (suite.length) { const [n, deg] = suite.shift()!, e = E.ennemis.find((q) => q.n === n); if (e) return [...F, ...tire(E, h, e, deg, sonore, suite, false, arm && arme(h).ligne)]; } entendu(E, h.c, sonore, F); return F; }
export function force(E: Etat, oui: boolean): Fait[] {
  const j = E.jet; if (!j) return []; E.jet = null; const h = heros(E, j.h), e = E.ennemis.find((q) => q.n === j.e)!, F: Fait[] = []; let sonore = j.bruit;
  if (oui) { if (!actif(E, 'cire')) use(h); sonore += bruit(E, h, 1); E.compte.forces++;  }
  const J = oui ? lance(E,h,e,F,j.arme) : { d:j.de,touche:false,crit:false };
  if (j.allie && !J.touche) impactAllie(E,j.allie,F);
  applique(E,h,e,J,j.deg,F,!j.arme);
  return poursuit(E, h, sonore, j.suite, F, j.arme);
}

// ---------- autres actions ----------
const rallume = (E: Etat, h: Heros, i: number, F: Fait[], pouvoir = false) => { E.lampes[i] = true; E.cassees[i] = false; E.suie = Math.max(0, E.suie - 1); gain(h, 'lampe'); F.push({ t: 'lampe', i, a: true, par: h.id, pouvoir }, { t: 'suie', n: E.suie }); reprend(E, F);
  if (h.don) return; const allies = E.heros.filter((a) => a !== h && debout(a));
  if (don(h, 'phare', 1)) { const a = allies.filter((q) => ecart(q.c, h.c) <= 6 && lumiere(E, q.c) < 1).sort((p, q) => lumiere(E, p.c) - lumiere(E, q.c) || ecart(p.c, h.c) - ecart(q.c, h.c))[0]; if (a) { h.don = true; E.halos.push({ c: a.c, h: a.id, par: 'odalie', pas: don(h, 'phare', 2) ? 1 : 0, fin: E.ronde + 1 }); F.push({ t: 'protege', h: a.id, texte: 'Halo' }); } }
  if (don(h, 'lueur', 1)) for (const a of allies.filter((q) => ecart(q.c, LAMPES[i].c) <= 3 && voit(LAMPES[i].c, q.c))) { h.don = true; if (a.pv < pvMax(a) || a.fele) soigne(E, h, a, 3, F); if (don(h, 'lueur', 2)) { a.bouclier = 2; F.push({ t: 'protege', h: a.id, texte: 'Bouclier 2' }); } } };
export const lampesProches = (E: Etat, id: string) => LAMPES.map((_, i) => i).filter((i) => !E.lampes[i] && !tombee(E, i) && touche4(heros(E, id).c, LAMPES[i].c));
export const tombee = (E: Etat, i: number) => E.decor.chutes.some((q) => q.i === i);
/** Une lampe éteinte coûte une action, sans bruit. Une lampe cassée en coûte deux et fait 1 bruit. */
export const coutLampe = (E: Etat, i: number) => (E.cassees[i] ? { actions: 2, bruit: 1 + +actif(E, 'meches') } : { actions: 1, bruit: +actif(E, 'meches') });
export function allume(E: Etat, id: string): Fait[] {
  const [i] = lampesProches(E, id), F: Fait[] = [], h = heros(E, id); if (i === undefined) return F; const p = coutLampe(E, i); if (!peut(E, id) || restantes(E, h) < p.actions) return F;
  for (let k = 0; k < p.actions; k++) paie(E, h); if (p.bruit) bruit(E, h, p.bruit); rallume(E, h, i, F); return F;
}
export const cachesProches = (E: Etat, id: string) => CACHES.map((_, i) => i).filter((i) => (!E.caches[i].vu || E.caches[i].p.length) && touche4(heros(E, id).c, CACHES[i]));
/** Fouiller : le butin commun du lieu, 1 de suie en moins (chaque cachette garde un peu de lueur), et la première fois 25 % de chances d'un objet réservé à ce héros. Ce qui ne rentre pas dans le sac reste sur place. */
export function fouille(E: Etat, id: string, gratuit = false): Fait[] {
  const h = heros(E, id), [i] = cachesProches(E, id), q = E.caches[i]; if (!q || (q.vu && !prenable(h, q.p)) || (!gratuit && !paie(E, h))) return []; let perso: Piece | null = null; if (!q.vu) { q.vu = true; E.compte.fouilles++; E.suie = Math.max(0, E.suie - REGLES.lueur); if (de(E, 100) < REGLES.perso) perso = butin(E, h, q.p); }
  const { oui: pieces, non } = recoit(h, q.p); q.p = non; if (perso) { const p = h.perso.find((x) => x.id === perso!.id)!; if (!equipee(h, p.n)) enfile(h, p); } return [{ t: 'suie', n: E.suie }, { t: 'trouve', h: id, pieces, reste: q.p.length, perso }];
}
/** Peut-il prendre au moins un de ces objets ? */
export const prenable = (h: Heros, l: Piece[]) => recoit({ ...h, sac: [...h.sac] }, l).oui.length > 0;
/** Rang d'abord (60, 32, 8 %), puis un des trois objets du héros qui peut encore progresser. Sinon, un bocal. */
export function butin(E: Etat, h: Heros, lieu: Piece[]): Piece | null {
  const d = de(E, 100), rang = d < 60 ? 1 : d < 92 ? 2 : 3, l = Object.keys(PERSOS).filter((k) => PERSOS[k].heros === h.id && (h.perso.find((p) => p.id === k)?.rang ?? 0) < rang); if (!l.length) { lieu.push(piece(E, 'bocal-lueur')); return null; }
  const id = l[de(E, l.length)], a = h.perso.find((p) => p.id === id); E.compte.persos++; if (a) { a.rang = rang; return { ...a }; } const p = piece(E, id, rang); h.perso.push(p); return { ...p };
}
export const aRelever = (E: Etat, id: string) => E.heros.filter((a) => a.terre && !a.sorti && touche4(heros(E, id).c, a.c));
export function releve(E: Etat, id: string): Fait[] { const h = heros(E, id), [a] = aRelever(E, id); if (!a || !paie(E, h)) return []; a.terre = 0; a.releveCetteMission=true; a.pv = 3; gain(h, 'releve'); return [{ t: 'releve', h: a.id, par: id }]; }
const soigne = (E: Etat, h: Heros, a: Heros, n: number, F: Fait[], pouvoir = false) => { const v = Math.min(pvMax(a), a.pv + n) - a.pv; a.pv += v; a.fele = false; if (v >= 1) gain(h, 'soin', Math.min(12, 3 * Math.round(v))); F.push({ t: 'soin', h: a.id, par: h.id, n: v, pouvoir }); };
/** Bocal : un voisin ou soi-même. Grelots et huile : une case. Cire : l'arme tenue. */
export function objet(E: Etat, id: string, n: number, cible?: string | number): Fait[] {
  const h = heros(E, id), p = h.sac.find((q) => q.n === n), F: Fait[] = []; if (!p) return F; if (estUnique(p.id)) return unique(E, h, p, typeof cible === 'string' ? heros(E, cible).c : cible); const a = typeof cible === 'string' ? heros(E, cible) : h;
  if (p.id === 'bocal-lueur') { if (!debout(a) || (a !== h && !touche4(h.c, a.c)) || (a.pv >= pvMax(a) && !a.fele) || !paie(E, h)) return F; soigne(E, h, a, 4, F); }
  else if (p.id === 'pain-cire') { if (!enMain(h).usure || !paie(E, h)) return F; enMain(h).usure = 0; E.compte.repares++; F.push({ t: 'dit', texte: `L'arme de ${HEROS[id].nom} est réparée.` }); }
  else if (p.id === 'boite-grelots') { if (typeof cible !== 'number' || ecart(h.c, cible) > 5 || !libreDecor(cible) || !paie(E, h)) return F; E.bruits.push({ c: cible, n: 4 }); entendu(E, cible, 4, F); F.push({ t: 'bruit', c: cible, n: 4 }); }
  else if (p.id === 'fiole-huile') { if (typeof cible !== 'number' || !casesHuile(E, id).includes(cible) || !paie(E, h)) return F; E.feux.push({ c: cible, h: id }); F.push({ t: 'feu', c: cible, h: id }); const e = E.ennemis.find((q) => q.c === cible); if (e) traverse(E, e, [cible], F); }
  else return F;
  retire(h, n); return F;
}
export const casesHuile = (E: Etat, id: string) => { const h = heros(E, id); return Array.from({ length: L * H }, (_, c) => c).filter((c) => libreDecor(c) && ecart(c, h.c) <= 4 && voit(h.c, c) && civil(E)?.c !== c && !E.heros.some((a) => !a.sorti && a.c === c) && !E.feux.some((f) => f.c === c)); };

// ---------- les cartes à usage unique ----------
const toutes = () => Array.from({ length: L * H }, (_, c) => c), chef = (e: Ennemi) => !!ENNEMIS[e.t].boss;
/** Les Éteints pris dans la zone d'une carte autour de cette case. */
export const dansZone = (E: Etat, id: string, c: number) => { const z = UNIQUES[id].zone ?? 0; return E.ennemis.filter((e) => ecart(e.c, c) <= z && voit(c, e.c)); };
/** Peut-elle encore servir ce tour ? Une carte rapide ne demande aucune action. */
export const aMain = (E: Etat, id: string, carte: string) => (UNIQUES[carte].libre ? aLaMain(E, id) && debout(heros(E, id)) : peut(E, id));
/** Les cases que cette carte peut viser. Une carte sans cible rend la case du héros. Aucune case : `motif` dit pourquoi. */
export function ciblesUnique(E: Etat, id: string, carte: string): { cases: number[]; motif?: string } {
  const h = heros(E, id), u = UNIQUES[carte], vue = (c: number) => ecart(h.c, c) <= u.por && voit(h.c, c), rend = (cases: number[], motif: string) => (cases.length ? { cases } : { cases, motif }), soi = (ok: boolean, motif: string) => rend(ok ? [h.c] : [], motif);
  if (!aMain(E, id, carte)) return { cases: [], motif: 'Plus d’action' };
  switch (carte) {
    case 'grenade-braise': case 'ampoule-crue': { const pres = E.ennemis.flatMap((e) => toutes().filter((c) => ecart(c, e.c) <= u.zone!)); return rend([...new Set(pres)].filter((c) => libreDecor(c) && vue(c) && dansZone(E, carte, c).length), 'Aucun Éteint à portée'); }
    case 'graine-roc': case 'petard-foire': return rend(E.ennemis.filter((e) => vue(e.c) && !(carte === 'petard-foire' && (chef(e) || e.sonne))).map((e) => e.c), 'Aucun Éteint à portée');
    case 'bourrasque-bouteille': return soi(dansZone(E, carte, h.c).some((e) => !chef(e)), 'Aucun Éteint à 2 cases');
    case 'fragment-aube': return soi(dansZone(E, carte, h.c).length > 0, 'Aucun Éteint à 2 cases');
    case 'cloche-minuit': return soi(E.ennemis.some((e) => !chef(e) && ecart(e.c, h.c) <= u.zone!), 'Aucun Éteint à 4 cases');
    case 'clous-toiture': case 'craie-veilleur': return rend(toutes().filter((c) => vue(c) && libre(E, c) && !E.feux.some((f) => f.c === c) && !E.pieges?.some((q) => q.c === c) && !E.craies?.some((q) => q.c === c)), 'Aucune case libre');
    case 'tisane-tilleul': case 'pansement-toile': return rend(E.heros.filter((a) => debout(a) && (a === h || touche4(h.c, a.c)) && (a.pv < pvMax(a) || (carte === 'pansement-toile' && (a.fele || a.englue > 0 || a.aveugle > 0)))).map((a) => a.c), 'Personne à soigner');
    case 'etincelle-coeur': return rend(E.heros.filter((a) => a.terre && !a.sorti && ecart(a.c, h.c) <= u.por).map((a) => a.c), 'Personne à relever');
    case 'pain-epices': return soi(E.heros.some((a) => debout(a) && ecart(a.c, h.c) <= u.zone! && a.pv < pvMax(a)), 'Personne à soigner');
    case 'parapluie-fer': return soi(!h.parade, 'Déjà protégé');
    case 'flacon-brume': return soi(!h.brume, 'Déjà caché');
    case 'plume-muette': return soi(!h.muet, 'Déjà silencieux');
    case 'ressorts-galoche': return rend(toutes().filter((c) => c !== h.c && ecart(c, h.c) <= u.por && NIVEAU[c] === NIVEAU[h.c] && (!NIVEAU[c] || etageDe(c) === etageDe(h.c)) && libre(E, c) && explore(E, c) && !E.feux.some((f) => f.c === c) && (interieur(c) < 0 || interieur(c) === interieur(h.c) || !!E.lieux[interieur(c)]?.vu)), 'Nulle part où atterrir');
    case 'sifflet-rappel': return rend(E.heros.filter((a) => a !== h && debout(a)).map((a) => a.c), 'Aucun autre héros debout');
    case 'passe-partout': return soi(cachesProches(E, id).some((i) => !E.caches[i].vu || prenable(h, E.caches[i].p)), 'Aucune cachette à côté');
    case 'fusee-detresse': return { cases: toutes().filter((c) => !NIVEAU[c] && ecart(c, h.c) <= u.por) };
    case 'meche-eternelle': return rend(LAMPES.flatMap((l, i) => (!E.lampes[i] && !tombee(E, i) && explore(E, l.c) ? [l.c] : [])), 'Aucune lampe éteinte en vue');
    case 'eponge-suie': return soi(E.suie > 0, 'Aucune suie à retirer');
    case 'sablier-fele': return soi(!!E.vague, 'Aucune vague annoncée');
  }
  return soi(true, '');
}
/** Un coup d'une carte : l'armure ne compte pas, la résistance à l'élément oui. */
export const degatsUnique = (e: Ennemi, carte: string) => { const u = UNIQUES[carte]; return Math.round((u.deg ?? 0) * (100 - (u.el ? e.res[ELEMENTS.indexOf(u.el)] : 0))) / 100; };
function touche(E: Etat, h: Heros, e: Ennemi, carte: string, F: Fait[]) {
  const n = degatsUnique(e, carte); delete e.dort; e.pv = Math.round((e.pv - n) * 100) / 100; if (!e.par.includes(h.id)) e.par.push(h.id); if (UNIQUES[carte].el === 'feu' && e.t === 'cireux') e.armure = Math.max(0, e.armure - 1); if (e.t === 'conduit' && n >= 4) e.ebranle = true;
  const mort = e.pv <= 0; F.push({ t: 'brule', e: e.n, degats: n, mort, el: UNIQUES[carte].el ?? 'lumiere' }); if (mort) tue(E, e, h); return !mort;
}
/** Joue une carte à usage unique : elle disparaît, puis ses effets s'enchaînent. */
function unique(E: Etat, h: Heros, p: Piece, cible?: number): Fait[] {
  installe(E); const u = UNIQUES[p.id], T = ciblesUnique(E, h.id, p.id).cases, c = u.vise === 'soi' ? h.c : cible; if (c === undefined || !T.includes(c)) return []; if (!u.libre && !paie(E, h)) return [];
  const pris0 = u.zone ? toutes().filter((k) => ecart(k, c) <= u.zone! && libreDecor(k)) : [c], F: Fait[] = [{ t: 'unique', h: h.id, id: p.id, c, cases: pris0 }], vises = E.ennemis.filter((e) => e.c === c), a = E.heros.find((q) => q.c === c && !q.sorti); retire(h, p.n); E.compte.uniques = (E.compte.uniques ?? 0) + 1;
  switch (p.id) {
    case 'grenade-braise': case 'graine-roc': for (const e of u.zone ? dansZone(E, p.id, c) : vises) if (touche(E, h, e, p.id, F) && !u.zone) e.lent = 99; break;
    case 'ampoule-crue': for (const e of dansZone(E, p.id, c)) if (touche(E, h, e, p.id, F)) pousse(E, e, e.c === c ? h.c : c, 1, F); break;
    case 'bourrasque-bouteille': for (const e of dansZone(E, p.id, h.c).sort((x, y) => ecart(y.c, h.c) - ecart(x.c, h.c))) for (let k = 0; k < 2 && E.ennemis.includes(e); k++) if (!pousse(E, e, h.c, 1, F)) break; break;
    case 'fragment-aube': for (const e of dansZone(E, p.id, h.c)) touche(E, h, e, p.id, F); if (!E.lueurs.includes(h.c)) E.lueurs.push(h.c); break;
    case 'petard-foire': for (const e of vises) { e.sonne = true; delete e.dort; } break;
    case 'cloche-minuit': for (const e of E.ennemis) if (!chef(e) && ecart(e.c, h.c) <= u.zone!) e.sonne = true; break;
    case 'clous-toiture': (E.pieges ??= []).push({ c, h: h.id }); break;
    case 'craie-veilleur': (E.craies ??= []).push({ c, fin: E.ronde + 1 }); break;
    case 'tisane-tilleul': soigne(E, h, a!, 6, F); break;
    case 'pansement-toile': a!.englue = a!.aveugle = 0; soigne(E, h, a!, 2, F); break;
    case 'pain-epices': for (const q of E.heros) if (debout(q) && ecart(q.c, h.c) <= u.zone! && q.pv < pvMax(q)) soigne(E, h, q, 2, F); break;
    case 'etincelle-coeur': a!.terre = 0; a!.releveCetteMission = true; a!.pv = 5; gain(h, 'releve'); F.push({ t: 'releve', h: a!.id, par: h.id }); break;
    case 'parapluie-fer': h.parade = true; F.push({ t: 'protege', h: h.id, texte: 'Prochain coup annulé' }); break;
    case 'flacon-brume': h.brume = true; F.push({ t: 'protege', h: h.id, texte: 'Invisible' }); break;
    case 'plume-muette': E.compte.bruit -= h.bruit; h.bruit = 0; h.muet = true; F.push({ t: 'protege', h: h.id, texte: 'Silencieux' }); break;
    case 'cafe-nuit': entame(E, h); h.actions++; F.push({ t: 'protege', h: h.id, texte: '+1 action' }); break;
    case 'ressorts-galoche': if (E.escorte?.avec === h.id) E.escorte.avec = null; h.pas = null; h.c = c; F.push({ t: 'saut', h: h.id, a: c }); decouvre(E, h, F); break;
    case 'sifflet-rappel': if (E.escorte && [h.id, a!.id].includes(E.escorte.avec ?? '')) E.escorte.avec = null; h.pas = null; [h.c, a!.c] = [a!.c, h.c]; F.push({ t: 'saut', h: h.id, a: h.c, avec: a!.id }); decouvre(E, h, F); break;
    case 'passe-partout': F.push(...fouille(E, h.id, true)); break;
    case 'fusee-detresse': { const l = pris0.filter((k) => voit(c, k) || ecart(k, c) < 2); E.lueurs.push(...l.filter((k) => !E.lueurs.includes(k))); E.tient.push(...l); eclaireVoile(E, c, u.zone! + 2); break; }
    case 'meche-eternelle': rallume(E, h, LAMPES.findIndex((l) => l.c === c), F); break;
    case 'eponge-suie': E.suie = Math.max(0, E.suie - 2); F.push({ t: 'suie', n: E.suie }); break;
    case 'sablier-fele': E.vague!.quand++; F.push({ t: 'dit', texte: 'La vague est retardée d’une ronde.', fort: true }); break;
  }
  if (u.bruit) { const but = h.muet ? 0 : u.bruit; if (but) { E.bruits.push({ c, n: but }); E.compte.bruit += but; F.push({ t: 'bruit', c, n: but }); entendu(E, c, but, F); } }
  return F;
}
/** Lève le voile dans un cercle, sans tenir compte des murs. */
function eclaireVoile(E: Etat, c: number, r: number) { if (!E.explore) return; const g = [...E.explore], [x, z] = REEL[c]; for (let k = 0; k < g.length; k++) if (!NIVEAU[k] && Math.hypot(REEL[k][0] - x, REEL[k][1] - z) <= r + 0.5) g[k] = '1'; E.explore = g.join(''); }

// ---------- le décor à casser ----------
const outil = (h: Heros, id: string) => h.sac.find((p) => p.id === id), autre = (b: Bord, c: number) => (b.a === c ? b.b : b.b === c ? b.a : -1);
/** Ce qu'un héros peut faire au décor autour de lui. `c` est la case à toucher pour choisir, `cases` ce qui sera écrasé ou bloqué. */
export interface Travail { quoi: 'barre' | 'ote' | 'bouche' | 'perce' | 'chute'; i: number; c: number; cases: number[]; bloque?: number }
export const COUTS: Record<Travail['quoi'], { nom: string; actions: number; bruit: number }> = { barre: { nom: 'Barricader', actions: 1, bruit: 1 }, ote: { nom: 'Ôter la barricade', actions: 1, bruit: 1 }, bouche: { nom: 'Boucher la cheminée', actions: 1, bruit: 1 }, perce: { nom: 'Percer le mur', actions: 2, bruit: 3 }, chute: { nom: 'Renverser le réverbère', actions: 2, bruit: 3 } };
/** Vrai si tout reste accessible à pied (une barricade se casse, elle n'enferme pas) quand ces cases sont bloquées. */
function ouvert(cases: number[]) { const av = BLOCS; BLOCS = new Set([...av, ...cases]); const d = onde(BOUCHES[0].c), ok = Array.from({ length: L * H }, (_, c) => c).every((c) => !libreDecor(c) || d[c] < 999) && [...LAMPES.map((l) => l.c), ...CACHES, ...CHEMINEES].every((c) => cases.includes(c) || voisines(c).some((v) => libreDecor(v))); BLOCS = av; return ok; }
export function travaux(E: Etat, id: string): Travail[] {
  const h = heros(E, id), T: Travail[] = [], D = E.decor;
  PORTES.forEach((p, i) => { const c = autre(p, h.c); if (c < 0) return; if (D.barres.some((q) => q[0] === i)) T.push({ quoi: 'ote', i, c, cases: [c] }); else if (outil(h, 'planches-clous')) T.push({ quoi: 'barre', i, c, cases: [c] }); });
  if (outil(h, 'planches-clous')) CHEMINEES.forEach((c, i) => { if (touche4(h.c, c) && !D.bouchees.includes(i)) T.push({ quoi: 'bouche', i, c, cases: [c] }); });
  if (outil(h, 'barre-breche')) PAROIS.forEach((m, i) => { const c = autre(m, h.c); if (c >= 0 && libreDecor(c) && !D.trous.includes(i)) T.push({ quoi: 'perce', i, c, cases: [c] }); });
  // il faut garder assez de lampes pour gagner ; le poteau couvre deux cases, la lanterne éclate sur la troisième
  if (LAMPES.length - D.chutes.length > (!E.mission || E.mission.id === 1 ? P.but : E.mission.id === 7 ? 99 : 1)) LAMPES.forEach((l, i) => { if ((P.reprend && !acquise(E, i)) || P.lampes[i].modele !== 'crosse' || tombee(E, i) || !touche4(h.c, l.c)) return; for (const s of DIRS()) { const cases: number[] = []; let c = l.c; for (let k = 0; k < 3; k++) { const v = c + s; if (!voisines(c).includes(v) || !libreDecor(v)) break; cases.push(v); c = v; } if (cases.length > 1 && !cases.includes(civil(E)?.c ?? -1) && !E.heros.some((q) => !q.sorti && cases.includes(q.c)) && ouvert(cases.slice(0, 2))) T.push({ quoi: 'chute', i, c: cases[0], cases, bloque: 2 }); } });
  return T;
}
export function travaille(E: Etat, id: string, quoi: Travail['quoi'], c: number): Fait[] {
  const h = heros(E, id), t = travaux(E, id).find((q) => q.quoi === quoi && q.c === c), F: Fait[] = [], D = E.decor, p = COUTS[quoi]; if (!t || !peut(E, id) || restantes(E, h) < p.actions) return F;
  for (let k = 0; k < p.actions; k++) paie(E, h); bruit(E, h, p.bruit);
  if (quoi === 'barre' || quoi === 'bouche') { const o = outil(h, 'planches-clous')!; if (!--o.reste!) retire(h, o.n); }
  if (quoi === 'barre') { D.barres.push([t.i, REGLES.barricade]); E.compte.barres++; } if (quoi === 'ote') D.barres = D.barres.filter((q) => q[0] !== t.i); if (quoi === 'bouche') D.bouchees.push(t.i); if (quoi === 'perce') { D.trous.push(t.i); E.compte.trous++; }
  if (quoi !== 'chute') { F.push({ t: 'decor', quoi, i: t.i, h: id }); installe(E); if (quoi === 'perce') decouvre(E, h, F, t.c); return F; }
  E.compte.chutes++; E.lampes[t.i] = false; E.cassees[t.i] = false; F.push({ t: 'chute', i: t.i, h: id, cases: t.cases });
  for (const e of E.ennemis.filter((q) => t.cases.includes(q.c))) { e.pv = Math.round((e.pv - REGLES.chute) * 100) / 100; if (!e.par.includes(id)) e.par.push(id); const mort = e.pv <= 0; F.push({ t: 'brule', e: e.n, degats: REGLES.chute, mort }); if (mort) tue(E, e, h); else if (e.t === 'conduit') e.ebranle = true; }
  const d = onde(...t.cases.slice(0, 2)); D.chutes.push({ i: t.i, cases: t.cases.slice(0, 2) }); installe(E);
  // ceux qui survivent sous le poteau sont rejetés sur la case libre la plus proche
  for (const e of E.ennemis.filter((q) => !libreDecor(q.c))) { const v = Array.from({ length: L * H }, (_, k) => k).filter((k) => libre(E, k)).sort((a, b) => d[a] - d[b])[0], a = e.c; e.c = v; F.push({ t: 'va', q: e.n, chemin: [a, v] }); }
  monte(E, 1, F); if ((E.fin = perdu(E))) F.push({ t: 'fin' }); return F;
}

// ---------- pouvoirs ----------
export type Cibles = { type: 'direct' | 'ennemi' | 'case' | 'lampe' | 'soin'; cases: number[]; motif?: string };
const rayons = (E: Etat, h: Heros, coin = false) => E.ennemis.filter((e) => ecart(h.c, e.c) <= 5 + +(rangDe(h, 'lentille') > 0) && (coin || voit(h.c, e.c)));
/** Où le pouvoir peut servir maintenant. Aucune case : `motif` dit pourquoi. */
export function ciblesPouvoir(E: Etat, id: string): Cibles {
  const h = heros(E, id), non = (motif: string): Cibles => ({ type: 'direct', cases: [], motif }), toutes = Array.from({ length: L * H }, (_, c) => c); if (!h.pouvoir) return non('Déjà utilisé cette ronde.');
  if (id === 'odalie') { if (noirOdalie(E, h)) return non('Trop sombre ici.'); const l = LAMPES.filter((q, i) => !E.lampes[i] && !E.cassees[i] && ecart(q.c, h.c) <= 6 && voit(h.c, q.c)).map((q) => q.c); return l.length ? { type: 'lampe', cases: l } : non('Aucune lampe éteinte en vue à 6 cases.'); }
  if (id === 'fournaud') return { type: 'direct', cases: [h.c] };
  if (id === 'isaure') { if (h.fele) return non('Son bras est fêlé : il faut un soin.'); const l = rayons(E, h).map((e) => e.c); return l.length ? { type: 'ennemi', cases: l } : non(`Aucune cible en vue à ${5 + +(rangDe(h, 'lentille') > 0)} cases.`); }
  if (id === 'grimaud') { const d = CHEMINEES.findIndex((c, i) => touche4(h.c, c) && !E.decor.bouchees.includes(i)); if (d < 0) return non("Il doit être à côté d'une cheminée ouverte."); const l = CHEMINEES.flatMap((q, i) => (i === d || E.decor.bouchees.includes(i) ? [] : voisines(q))).filter((c) => libre(E, c)); return l.length ? { type: 'case', cases: l } : non('Les autres sorties sont bouchées.'); }
  if (id === 'aubeline') { if (essaimPerdu(E, h)) return non("Le bruit a dispersé l'essaim."); return { type: 'soin', cases: toutes.filter((c) => libreDecor(c) && ecart(h.c, c) <= (rangDe(h, 'enfumoir') > 1 || (rangDe(h, 'enfumoir') && E.heros.some((a) => a.c === c && debout(a) && (a.pv < pvMax(a) || a.fele))) ? 5 : 4) && voit(h.c, c)) }; }
  return { type: 'case', cases: toutes.filter((c) => libreDecor(c) && ecart(h.c, c) <= 6 && E.ennemis.some((e) => ecart(e.c, c) <= 5)) };
}
export const geleePrete = (h: Heros) => don(h, 'miel', 3) && !h.unique;
export function pouvoir(E: Etat, id: string, c?: number, gelee = false): Fait[] {
  const h = heros(E, id), T = ciblesPouvoir(E, id), F: Fait[] = []; if (!T.cases.length || (T.type !== 'direct' && !T.cases.includes(c!)) || !paie(E, h)) return F; h.pouvoir--;
  if (id === 'odalie') rallume(E, h, LAMPES.findIndex((l) => l.c === c), F, true);
  if (id === 'fournaud') { h.rempart = true; monte(E, 1, F); F.unshift({ t: 'pouvoir', h: id }); }
  if (id === 'isaure') { const e = E.ennemis.find((q) => q.c === c)!, droit = rayons(E, h), r = rangDe(h, 'lentille'); let coins = r > 2 ? 2 : r > 1 ? 1 : 0; const autres = rayons(E, h, r > 1).filter((q) => q !== e).sort((a, b) => ecart(a.c, e.c) - ecart(b.c, e.c)).filter((q) => droit.includes(q) || coins-- > 0).slice(0, 2); const vides = Math.min(2 - autres.length, don(h, 'prisme', 2) ? 2 : don(h, 'prisme', 1) ? 1 : 0), son = bruit(E, h, 1); F.push({ t: 'pouvoir', h: id, c }); F.push(...tire(E, h, e, 4 + r + 2 * vides, son, autres.map((q) => [q.n, 2]), false, false)); }
  if (id === 'grimaud') { const de0 = h.c; if(E.escorte?.avec===h.id) E.escorte.avec=null; h.c = c!; h.sorti2 = true; const r = rangDe(h, 'pochon-feutre'); if (!r) bruit(E, h, 1); if (r > 2) h.feutre = true; F.push({ t: 'cheminee', h: id, de: de0, a: c! }); decouvre(E, h, F); }
  if (id === 'aubeline') { const a = E.heros.find((q) => q.c === c && debout(q)); if (a && (a.pv < pvMax(a) || a.fele)) { const royale = gelee && geleePrete(h); if (royale) { h.unique = true; a.englue = a.aveugle = 0; F.push({ t: 'protege', h: a.id, texte: 'Gelée royale' }); } soigne(E, h, a, royale ? 8 : don(h, 'miel', 1) ? 5 : 3, F, true); if (don(h, 'miel', 2)) a.regen = 3; if (rangDe(h, 'enfumoir') > 2) E.lueurs.push(a.c); } else { E.lueurs.push(c!); F.push({ t: 'lueur', c: c!, h: id }); if (don(h, 'essaim', 1)) { const d = marche(c!), p = E.heros.filter((q) => q !== h && debout(q) && d[q.c] < 9).sort((x, y) => +x.joue - +y.joue || d[x.c] - d[y.c])[0]; if (p) { for (const k of chemin(marche(p.c), c!)) if (!E.lueurs.includes(k)) E.lueurs.push(k); if (don(h, 'essaim', 2)) { E.halos = E.halos.filter((q) => q.par !== id); E.halos.push({ c: p.c, h: p.id, par: id, pas: 99, fin: E.ronde + +p.joue }); } F.push({ t: 'protege', h: p.id, texte: 'Chemin éclairé' }); } } } }
  if (id === 'ambroise') {
    const g = accessoire(h, 'gants-sonneur'), r = rangDe(h, 'cloche'), d = marche(h.c); let n = 2; if (charges(g) > 0) { g!.usure++; n = g!.rang > 2 ? 0 : 1; }
    const but = d[c!] < 999 ? c! : h.c, ch = chemin(d, but), source = ch[Math.min(r, 2, ch.length - 1)]; if (n && source !== h.c) { E.bruits.push({ c: source, n }); E.compte.bruit += n; F.push({ t: 'bruit', c: source, n }); } else bruit(E, h, n); F.push({ t: 'pouvoir', h: id, c }); const l = E.ennemis.filter((e) => ecart(e.c, c!) <= 5).sort((a, b) => ecart(a.c, c!) - ecart(b.c, c!)); if (r > 2 && l.length > 1) { const loin = (e: Ennemi) => Math.min(...E.heros.filter(debout).map((a) => ecart(a.c, e.c))); l.splice(l.indexOf([...l].sort((a, b) => loin(b) - loin(a))[0]), 1); } for (const e of l) bouge(E, e, c!, 3, 0, F); const la = l.filter((e) => E.ennemis.includes(e)); if (don(h, 'appel', 1)) for (const e of [...la].sort((a, b) => pres(E, a) - pres(E, b)).slice(0, don(h, 'appel', 2) ? 2 : 1)) e.lent = 99; if (don(h, 'suie', 1)) { h.defi = true; for (const e of E.ennemis) e.attire = la.includes(e); } entendu(E, source, n, F);
  }
  return F;
}

const pres = (E: Etat, e: Ennemi) => Math.min(99, ...E.heros.filter(debout).map((a) => ecart(a.c, e.c)));

// ---------- la ville ----------
export function monte(E: Etat, n: number, F: Fait[]) { E.suie += n; const av = E.haut; E.haut = Math.max(E.haut, E.suie); F.push({ t: 'suie', n: E.suie }); if ((E.haut >> 1) > (av >> 1) && !E.vague) annonce(E, F); if (av < 5 && E.haut >= 5) F.push({ t: 'dit', texte: 'La suie atteint 5 : les six vagues peuvent venir, et elles grossissent.', fort: true }); if (av < 15 && E.haut >= 15) F.push({ t: 'dit', texte: 'La suie atteint 15 : les vagues sont à leur plus fort. À 20, tout est perdu.', fort: true }); if (av < 10 && E.haut >= 10) F.push({ t: 'dit', texte: 'La suie atteint 10 : les rues sans lampe deviennent noires, et les vagues grossissent.', fort: true }); }
/** Distance de chaque case au but, barricades comprises. Un but dans le décor (une lampe) se rejoint par ses voisines. */
const vers = (but: number) => (libreDecor(but) ? onde(but) : onde(...voisines(but).filter(libreDecor)));
/** Si le plus court chemin passe par une barricade voisine, l'Éteint la frappe, sans dé. */
function cogne(E: Etat, e: Ennemi, but: number, F: Fait[]) {
  if (!BARRES.size) return; const loin = vers(but), q = E.decor.barres.filter(([i]) => autre(PORTES[i], e.c) >= 0 && loin[autre(PORTES[i], e.c)] + 1 + DETOUR === loin[e.c])[0]; if (!q) return;
  const n = ENNEMIS[e.t].deg; q[1] -= n; F.push({ t: 'cogne', e: e.n, i: q[0], n, reste: Math.max(0, q[1]) }); if (q[1] <= 0) { E.decor.barres = E.decor.barres.filter((r) => r !== q); F.push({ t: 'decor', quoi: 'cede', i: q[0], e: e.n }); installe(E); }
}
export function bouge(E: Etat, e: Ennemi, but: number, pas: number, portee: number, F: Fait[]) {
  const o = pris(E, e.n); for (const q of E.craies ?? []) if (q.c !== e.c) o.add(q.c); const F0 = E.heros.find((h) => h.id === 'fournaud' && h.rempart && debout(h)), arret = (c: number) => !!F0 && touche4(c, F0.c), ok = (c: number) => c === but || (portee ? atteint(c, but, portee) : false);
  if (ok(e.c)) return; const d = marche(e.c, o, arret), loin = vers(but); let but2 = -1, mieux = 99999;
  for (let c = 0; c < L * H; c++) if (d[c] <= pas && (c === e.c || !o.has(c))) { const v = (ok(c) ? 0 : loin[c] * 100) + d[c]; if (v < mieux) { mieux = v; but2 = c; } }
  if (but2 >= 0 && but2 !== e.c) { const ch = chemin(d, but2), i = F.push({ t: 'va', q: e.n, chemin: ch }) - 1, m = traverse(E, e, ch.slice(1), F); if (m >= 0) (F[i] as Extract<Fait, { t: 'va' }>).chemin = ch.slice(0, ch.indexOf(m) + 1); else e.c = but2; }
}
/** Dégâts de base d'un Éteint contre ce héros, avant le dé et les protections. */
export function frappeDe(E: Etat, e: Ennemi, vise: Heros) {
  const n = ENNEMIS[e.t].deg; if (e.t === 'mouche') return n + +E.ennemis.some((q) => q !== e && q.t === 'mouche' && touche4(q.c, e.c)); if (e.t === 'conduit' && e.ebranle) return 2;
  return e.t === 'escarbille' && E.heros.some((q) => q !== vise && debout(q) && touche4(q.c, vise.c)) ? 1 : n;
}
export function blesse(E: Etat, e: Ennemi, vise: Heros, F: Fait[], defi = false) {
  const base = frappeDe(E, e, vise), j = 1 + de(E, 6), touche = j === 6 || (j !== 1 && j - lumiere(E, vise.c) >= 4), crit = j === 6, four = E.heros.find((h) => h.id === 'fournaud' && !defi && debout(h) && h !== vise && touche4(h.c, vise.c)), saute = !!four && !four.rempart && touche && !four.don && don(four, 'fournee', 1) && four.pv > base * (crit ? 2 : 1), tank = four && (four.rempart || saute) ? four : undefined, h = tank ?? vise;
  let n = touche ? Math.max(0, base * (crit ? 2 : 1) - (h.rempart ? 1 : 0)) : 0; const garde: string[] = [];
  if (saute) { four!.don = true; garde.push('Interception'); if (n && don(four!, 'fournee', 2)) { n = Math.max(0, n - 2); monte(E, 1, F); } }
  if (defi && n && don(h, 'suie', 2) && lumiere(E, h.c) < 1) { n = Math.max(0, n - 2); garde.push('Le manteau de suie retire 2 dégâts'); }
  n = protections(E,h,n,garde);
  if (touche && don(h, 'brasier', 1)) h.charge = true;
  if (tank && touche) tank.xp += 10;
  h.pv = Math.max(0, h.pv - n); F.push({ t: 'coup', de: j, il: Math.max(2, Math.min(6, 4 + lumiere(E, vise.c))), e: e.n, h: h.id, vise: vise.id, touche, crit, degats: n }); for (const texte of garde) F.push({ t: 'protege', h: h.id, texte });
  if (n) { if (e.t === 'cireux') h.englue = h.joue ? 2 : 1; if (e.t === 'nuee') h.aveugle = h.joue ? 2 : 1; if (h.id === 'isaure' && n >= 4) h.fele = true; }
  chuteHeros(E,h,F);
}
function protections(E: Etat,h: Heros,n: number,garde: string[]) {
  if (n && h.parade) { h.parade = false; garde.push('Le parapluie arrête le coup'); return 0; }
  if (n > 1 && (porte(h, 'bouclier-volet') || porte(h, 'volet-phare'))) { n--; garde.push('Le volet retire 1 dégât'); }
  const T = E.heros.find((q) => q.id === 'fournaud' && debout(q)), ta = T && rangDe(T, 'tablier-fonte') ? accessoire(T, 'tablier-fonte') : undefined; if (T && ta && charges(ta) > 0 && (n > 1 || n >= h.pv) && n && (h === T || (ta.rang > 2 && touche4(T.c, h.c)))) { n--; ta.usure++; garde.push('Le tablier retire 1 dégât'); }
  const pl = h.sac.find((q) => q.id === 'plastron-casseroles' && h.corps === q.n); if (n && pl) { const a = Math.min(n, pl.reste!); n -= a; pl.reste! -= a; garde.push(pl.reste ? `Le plastron absorbe ${a}` : 'Le plastron se brise'); if (!pl.reste) retire(h, pl.n); }
  if (n && h.bouclier) { const a = Math.min(n, h.bouclier); n -= a; h.bouclier -= a; garde.push(`Le bouclier absorbe ${a}`); }
  const O = E.heros.find((q) => q.id === 'odalie' && q !== h && debout(q) && don(q, 'lueur', 3) && !q.unique); if (n >= h.pv && O && lumiere(E, h.c) > 0) { n = h.pv - 1; O.unique = true; garde.push('Dernière braise : il reste debout'); }
  return n;
}
function chuteHeros(E: Etat,h: Heros,F: Fait[]){
  if (!h.pv) { if (E.escorte?.avec === h.id) E.escorte.avec = null; h.terre = 3; h.rempart = h.brume = false; h.englue = h.aveugle = 0; F.push({ t: 'tombe', h: h.id }); lache(E, h, F); monte(E, 1, F); }
}
/** Une Filandière blessée pendant la ronde ne reforme personne. */
export const filCoupe = (e: Ennemi) => e.pv < (e.debut ?? e.pv);
/** Un Éteint agit : `but` est le bruit qu'il suit ; sans bruit, il choisit sa cible. */
export function agit(E: Etat, e: Ennemi, but: number | null, F: Fait[]) {
  const f = ENNEMIS[e.t], V = E.heros.filter(visible); if (!V.length) return; if (e.sonne) return void F.push({ t: 'signe', e: e.n, texte: '', quoi: 'sonne' });
  if (e.dort) { if (V.some((h) => ecart(h.c, e.c) <= 2 && voit(h.c, e.c))) { delete e.dort; F.push({ t: 'signe', e: e.n, texte: 'Il se réveille' }); } else F.push({ t: 'signe', e: e.n, texte: '', quoi: 'dort' }); return; }
  const pas = Math.max(e.lent ? 0 : 1, f.pas + +actif(E, 'presse') - (lumiere(E, e.c) > 0 ? 1 : 0) - (e.lent ?? 0)); delete e.lent; if (f.boss) return agitChef(E, e, pas, F);
  if (e.t === 'cireux' && e.armure > 0 && lumiere(E, e.c) > 0) { e.armure--; F.push({ t: 'signe', e: e.n, texte: 'Sa cire fond' }); }
  if (e.t === 'eteigneur') {
    const l = LAMPES.map((q, i) => ({ c: q.c, i })).filter((q) => E.lampes[q.i] && !acquise(E, q.i)).sort((a, b) => ecart(a.c, e.c) - ecart(b.c, e.c))[0];
    if (l) {
      const g = V.filter((h) => touche4(h.c, l.c)).sort((a, b) => ecart(a.c, e.c) - ecart(b.c, e.c))[0], vers0 = g ? g.c : l.c; bouge(E, e, vers0, pas, 1, F); if (!E.ennemis.includes(e)) return;
      if (g) { if (atteint(e.c, g.c, 1)) blesse(E, e, g, F); else cogne(E, e, vers0, F); } else if (touche4(e.c, l.c)) { E.lampes[l.i] = false; F.push({ t: 'lampe', i: l.i, a: false, par: e.n }); monte(E, 1, F); } else cogne(E, e, l.c, F); return;
    }
  }
  if (e.t === 'nuee') {
    const l = [...LAMPES.filter((_, i) => E.lampes[i]).map((q) => q.c), ...E.lueurs, ...E.halos.map((q) => q.c)].sort((a, b) => ecart(a, e.c) - ecart(b, e.c))[0];
    if (l !== undefined) { bouge(E, e, l, pas, 1, F); if (!E.ennemis.includes(e)) return; const c = V.filter((h) => atteint(e.c, h.c, 1))[0]; if (c) blesse(E, e, c, F); else cogne(E, e, l, F); return; }
  }
  if (but === null) { const seul = (h: Heros) => Math.min(99, ...V.filter((a) => a !== h).map((a) => ecart(a.c, h.c))), vus = V.filter((h) => ecart(h.c, e.c) <= 6 && voit(h.c, e.c)).sort((a, b) => (e.t === 'escarbille' ? seul(b) - seul(a) : 0) || ecart(a.c, e.c) - ecart(b.c, e.c)), gros = [...E.bruits].sort((a, b) => b.n - a.n)[0]; but = vus[0]?.c ?? gros?.c ?? [...V].sort((a, b) => ecart(a.c, e.c) - ecart(b.c, e.c))[0].c; }
  bouge(E, e, but, pas, V.some((h) => h.c === but) ? f.por : 0, F); if (!E.ennemis.includes(e)) return;
  const A = V.find((h) => h.id === 'ambroise' && h.defi && e.attire && atteint(e.c, h.c, f.por)); delete e.attire; if (A) { A.defi = false; F.push({ t: 'protege', h: A.id, texte: 'Défi' }); return blesse(E, e, A, F, true); }
  const c = V.filter((h) => atteint(e.c, h.c, f.por)).sort((a, b) => +(b.c === but) - +(a.c === but) || a.pv - b.pv)[0]; if (c) return blesse(E, e, c, F);
  const l = e.t === 'conduit' && !e.ebranle ? LAMPES.findIndex((q, i) => E.lampes[i] && !acquise(E, i) && touche4(e.c, q.c)) : -1; if (l >= 0) { E.lampes[l] = false; E.cassees[l] = true; F.push({ t: 'lampe', i: l, a: false, par: e.n, casse: true }); monte(E, 1, F); } else cogne(E, e, but, F);
}
const perdu = (E: Etat) => E.heros.every((h) => !debout(h)) ? 'equipe' as const : E.suie >= SUIE_MAX ? 'suie' as const : null;
/** Fin du tour d'un héros : la ville répond à ses bruits. Après le dernier, la horde avance et la ronde se termine. */
// Les positions appartiennent au scénario et non au catalogue de campagne.
export const SECONDAIRES = {
  fournil: {lieu:'Cour du fournil', titre:'La dernière fournée', texte:'Prélevez une braise dans chacun des deux fours.', verbes:['Prélever la braise','Prélever la braise'], mode:'libre', gain:'armure'},
  marche: {lieu:'Marché couvert', titre:'Le colis oublié', texte:'Prenez le colis au stand A et livrez-le au stand B avec le même héros.', verbes:['Prendre le colis','Livrer le colis'], mode:'porteur', gain:'xp'},
  ecole: {lieu:'École', titre:'Les deux registres', texte:'Deux héros différents doivent récupérer chacun un registre.', verbes:['Sauver le registre','Sauver le registre'], mode:'duo', gain:'suie'},
  canal: {lieu:'Quai du canal', titre:'Les eaux noires', texte:'Fermez la vanne A avant d’ouvrir la vanne B.', verbes:['Fermer la vanne','Ouvrir la vanne'], mode:'ordre', gain:'suie'},
  lilas: {lieu:'Rue des Lilas', titre:'La garde de l’Allumeur', texte:'Éliminez deux Éteints avant de quitter la rue.', verbes:[], mode:'chasse', gain:'xp'},
  depot: {lieu:'Dépôt des bus', titre:'Coupure d’urgence', texte:'Coupez les deux conduites de la Chaudière pendant la même ronde.', verbes:['Couper la conduite','Couper la conduite'], mode:'ronde', gain:'armure'},
  place: {lieu:'Place du bus-phare', titre:'À couvert !', texte:'Utilisez Protéger sur le civil avant son évacuation.', verbes:[], mode:'protection', gain:'armure'},
  fontaine: {lieu:'Sous la fontaine', titre:'Le silence de Mère-Suie', texte:'Scellez les deux évents avec des héros dont le bruit actuel est nul.', verbes:['Sceller l’évent','Sceller l’évent'], mode:'silence', gain:'suie'},
} as const;
export type MissionBonus = keyof typeof SECONDAIRES;
export const PRIMES = {armure:'+1 bouclier par héros debout',xp:'+10 d’expérience par héros debout',suie:'−2 suie, minimum 0'};
export interface ObjectifBonus {
  mission:MissionBonus; cases:number[]; faits:number[]; premier?:string; ronde:number;
  depart:number; verse:boolean; bilan?:string;
}
export function ajouteBonus(E:Etat,mission:MissionBonus,cases:number[]){
  installe(E);
  const fiche=SECONDAIRES[mission];
  if(E.bonus || E.fin || cases.length!==fiche.verbes.length || new Set(cases).size!==cases.length ||
    cases.some(c=>!Number.isInteger(c)||c<0||c>=L*H||!libreDecor(c)) || (fiche.mode==='protection'&&!E.escorte)) return false;
  E.bonus={mission,cases:[...cases],faits:[],ronde:E.ronde,depart:E.compte.tues,verse:false};
  return true;
}
export function essaiBonus(mission:MissionBonus){
  const E=missionEscorte('enfant');
  const sites:Record<MissionBonus,number[]>={
    fournil:[74,78],marche:[74,79],ecole:[74,100],canal:[75,78],
    lilas:[],depot:[74,78],place:[],fontaine:[74,79]
  };
  if(!ajouteBonus(E,mission,sites[mission])) throw Error('Sites secondaires invalides');
  return E;
}
function etapesBonus(E:Etat){
  const b=E.bonus!;
  return !b.verse && SECONDAIRES[b.mission].mode==='ronde' && b.ronde!==E.ronde ? [] : b.faits;
}
export function suiviBonus(E:Etat){
  const b=E.bonus!, fiche=SECONDAIRES[b.mission];
  const total=fiche.mode==='protection'?1:2;
  const faits=etapesBonus(E);
  const nombre=fiche.mode==='chasse'?Math.min(total,E.compte.tues-b.depart):faits.length;
  const h=E.heros.find(a=>a.id===E.actif);
  const sites=b.cases.map((c,i)=>{
    const proche=!!h&&(h.c===c || touche4(h.c,c));
    const marque=String.fromCharCode(65+i);
    let raison='';
    if(faits.includes(i)) raison='Fait';
    else if((fiche.mode==='ordre'||fiche.mode==='porteur') && i>0 && !faits.includes(0)) raison='Après A';
    else if(!h || !debout(h) || !peut(E,h.id)) raison='Héros indisponible';
    else if(fiche.mode==='porteur' && b.premier && b.premier!==h.id) raison='Avec '+HEROS[b.premier].nom;
    else if(fiche.mode==='duo' && b.premier===h.id) raison='Autre héros';
    else if(fiche.mode==='silence'&&h.bruit>0) raison='Trop de bruit';
    else if(!proche) raison='Approchez-vous';
    else if(E.ennemis.some(e=>e.c===c)||E.feux.some(q=>q.c===c)) raison='Site bloqué';
    return {c,i,marque,raison,fait:faits.includes(i),verbe:fiche.verbes[i]};
  });
  return {fiche,total,nombre,sites,recompense:PRIMES[fiche.gain]};
}
function verseBonus(E:Etat){
  const b=E.bonus;
  if(!b||b.verse||E.fin) return;
  const {fiche,nombre,total,recompense}=suiviBonus(E);
  if(nombre<total)return;
  b.verse=true;
  const equipe=E.heros.filter(debout);
  if(fiche.gain==='armure') for(const h of equipe) h.bouclier++;
  if(fiche.gain==='xp') for(const h of equipe) h.xp+=10;
  if(fiche.gain==='suie'){
    b.bilan='−'+Math.min(2,E.suie)+' suie';
    E.suie=Math.max(0,E.suie-2);
  }else b.bilan=recompense+' · '+equipe.map(h=>HEROS[h.id].nom).join(', ');
}
export function interagitBonus(E:Etat,i:number):Fait[]{
  installe(E);
  const b=E.bonus;
  if(!b||b.verse||!E.actif||E.fin||E.jet)return [];
  const site=suiviBonus(E).sites[i];
  if(!site||site.raison||!paie(E,heros(E,E.actif)))return [];
  b.faits=[...etapesBonus(E),i];b.ronde=E.ronde;b.premier??=E.actif;
  verseBonus(E);
  return [{t:'dit',texte:b.verse?'Objectif rempli · '+b.bilan:site.marque+' · '+site.verbe,fort:b.verse}];
}

export const CIVILS = {
  enfant: {nom:'Lison', role:'Enfant perdue', effet:'Reste auprès de son escorte jusqu’au refuge.'},
  blesse: {nom:'Basile', role:'Blessé', effet:'Soignez-le avant de le recruter. Un soin coûte une action.'},
  panique: {nom:'Éloi', role:'Civil paniqué', effet:'Seul et menacé, il fuit d’un pas et fait 2 bruits.'},
  artisan: {nom:'Maëlle', role:'Artisane', effet:'Au recrutement, répare une arme usée du héros, une fois.'},
  guide: {nom:'Nora', role:'Guide', effet:'Révèle la cache non fouillée la plus proche au recrutement.'},
} as const;
export type ProfilCivil = keyof typeof CIVILS;
export interface Escorte {
  profil:ProfilCivil; c:number; sortie:number; pv:number; soigne:boolean;
  avec:string|null; garde:boolean; aide:boolean; etat:'attente'|'sauve'|'perdu';
  objectif:'principal'|'bonus'; indice?:number; cri?:boolean;
}
export function missionEscorte(profil:ProfilCivil,objectif:Escorte['objectif']='principal'){
  const E=nouvelle('cour',['isaure','fournaud'],49);
  E.heros[0].c=88; E.heros[1].c=100;
  E.ennemis=E.ennemis.filter(e=>![72,99].includes(e.c));
  if(profil==='artisan'||profil==='guide') E.ennemis[0].c=91;
  if(profil==='panique') E.ennemis[0].c=101;
  E.escorte={profil,c:87,sortie:95,pv:2,soigne:profil!=='blesse',avec:null,garde:false,aide:false,etat:'attente',objectif};
  if(profil==='artisan') enMain(E.heros[0]).usure=2;
  choisit(E,'isaure');
  return E;
}
function civil(E:Etat) { return E.escorte?.etat==='attente'?E.escorte:undefined; }
export function distanceRefuge(E:Etat){
  const p=E.escorte!, obstacles=barre(E);
  for(const a of E.heros) if(!a.sorti && a.id!==p.avec) obstacles.add(a.c);
  if(obstacles.has(p.sortie)) return new Int16Array(L*H).fill(999);
  return marche(p.sortie,obstacles);
}
export function actionsCivil(E:Etat){
  const p=civil(E), id=E.actif, choix:string[]=[];
  if(!p || !id || !peut(E,id)) return choix;
  const h=heros(E,id);
  if(!debout(h)||!voisines(h.c).includes(p.c)) return choix;
  if(!p.soigne) choix.push('Soigner');
  else if(p.avec!==id) choix.push(p.avec?'Prendre le relais':'Escorter');
  if(!p.garde) choix.push('Protéger');
  return choix;
}
export function aiderCivil(E:Etat,action:string):Fait[]{
  installe(E);
  const p=civil(E);
  if(!p||!actionsCivil(E).includes(action)) return [];
  const h=heros(E,E.actif!);
  if(!paie(E,h)) return [];
  let texte=CIVILS[p.profil].nom;
  if(action==='Protéger'){
    if(E.bonus?.mission==='place'&&!E.bonus.verse){E.bonus.faits=[0];verseBonus(E);}
    p.garde=true;texte+=' est à couvert pour cette ronde.';}
  else if(action==='Soigner'){p.soigne=true;texte+=' peut maintenant marcher.';}
  else {
    p.avec=h.id;
    texte+=' suit '+HEROS[h.id].nom+'.';
    if(!p.aide && p.profil==='artisan'){
      const piece=[...h.perso,...h.sac].find(q=>estArme(q.id)&&q.usure>0);
      if(piece){piece.usure=0;texte+=' Arme réparée.';p.aide=true;}
    }
    if(!p.aide && p.profil==='guide'){
      const d=marche(p.c);
      p.indice=CACHES.filter((c,i)=>!E.caches[i].vu).sort((a,b)=>d[a]-d[b])[0];
      if(p.indice!==undefined){p.aide=true;texte+=' Cache repérée.';}
    }
  }
  const F:Fait[]=[{t:'dit',texte}];
  evacue(E,F);
  return F;
}
function evacue(E:Etat,F:Fait[]){
  const p=civil(E);
  if(!p?.avec) return;
  const h=heros(E,p.avec);
  // un allié posé sur l'arrivée ne la bouche pas : arriver à côté de lui suffit
  const tenue=E.heros.some(a=>a!==h&&!a.sorti&&a.c===p.sortie)&&[h.c,p.c].some(c=>voisines(c).includes(p.sortie));
  if(!debout(h)||(h.c!==p.sortie&&p.c!==p.sortie&&!tenue)||!voisines(h.c).includes(p.c)) return;
  p.etat='sauve'; p.avec=null;
  F.push({t:'dit',texte:CIVILS[p.profil].nom+' est au refuge !',fort:true});
  if(p.objectif==='principal'){E.fin='gagne';F.push({t:'fin'});}
}
function suitCivil(E:Etat,h:Heros,ch:number[],F:Fait[]){
  const p=civil(E);
  if(!p||p.avec!==h.id) return;
  const k=ch.indexOf(p.c), chemin=k>0 ? ch.slice(k,-1) : [p.c,...ch.slice(0,-1)];
  const passe=(c:number,fin:boolean)=>libre(E,c)||(!fin&&E.heros.some(a=>a.c===c&&!a.sorti));
  if(chemin.some((c,i)=>i>0 && (!voisines(chemin[i-1]).includes(c)||!passe(c,i===chemin.length-1)||E.feux.some(f=>f.c===c)))){
    p.avec=null; F.push({t:'dit',texte:'Passage bloqué. Revenez chercher le civil.'});return;
  }
  p.c=chemin[chemin.length-1];
  F.push({t:'civil',chemin});
  evacue(E,F);
}
export function dangerCivil(E:Etat,F:Fait[]){
  const p=civil(E);
  if(!p||E.fin) return;
  if(p.avec && (!debout(heros(E,p.avec))||!voisines(p.c).includes(heros(E,p.avec).c))) p.avec=null;
  const nom=CIVILS[p.profil].nom;
  // en mission, un héros debout à côté d'elle écarte un Éteint
  const danger=()=>E.ennemis.filter(e=>!e.dort&&voisines(p.c).includes(e.c)).length>(E.mission&&p.avec?1:0);
  const protege=p.garde;p.garde=false;
  if(!danger()) return;
  if(protege){F.push({t:'dit',texte:nom+' reste à couvert.'});return;}
  if(p.profil==='panique'&&!p.avec){
    const c=voisines(p.c).find(c=>libre(E,c)&&!E.feux.some(f=>f.c===c)&&!E.ennemis.some(e=>voisines(e.c).includes(c)));
    if(c!==undefined){F.push({t:'civil',chemin:[p.c,c]});p.c=c;}
    p.cri=true;E.compte.bruit+=2;
    F.push({t:'dit',texte:nom+' panique ! +2 bruit.'});
    if(!danger())return;
  }
  p.pv--;
  if(p.pv){F.push({t:'dit',texte:nom+' est en danger. Il reste 1 PV.',fort:true});return;}
  p.etat='perdu';p.avec=null;
  F.push({t:'dit',texte:nom+' est perdu.',fort:true});
  if(p.objectif==='principal'){E.fin='civil';F.push({t:'fin'});}
  else monte(E,2,F);
}

export function termine(E: Etat): Fait[] {
  if (!E.actif || E.jet || E.fin) return []; installe(E); const F: Fait[] = [], h = heros(E, E.actif); if (!h.commence) h.rempart = h.brume = false; h.sourdine = 0; h.muet = false; if (h.id === 'odalie' && !h.commence) { E.halos = E.halos.filter((q) => q.par !== 'odalie'); for (const a of E.heros) a.bouclier = 0; }
  if (don(h, 'fumee', 1)) { const a = E.heros.filter((q) => q !== h && debout(q) && ecart(q.c, h.c) <= 3).sort((p, q) => +p.joue - +q.joue || ecart(p.c, h.c) - ecart(q.c, h.c))[0]; if (a) { a.sourdine = don(h, 'fumee', 2) ? 2 : 1; F.push({ t: 'protege', h: a.id, texte: `Fumée : ${a.sourdine} bruit de moins` }); } }
  h.joue = true; h.pas = null; h.englue = Math.max(0, h.englue - 1); h.aveugle = Math.max(0, h.aveugle - 1);
  if (h.id === 'ambroise' && lumiere(E, h.c) > 0 && h.pv > 1) { h.pv--; F.push({ t: 'dit', texte: 'La pleine lumière brûle Ambroise : 1 cœur de moins.' }); }
  const avant = E.bruits.filter((b) => !(b as any).fini), S = [...avant]; if (h.bruit) { const b = { c: h.c, n: h.bruit }; E.bruits.push(b); S.push(b); F.push({ t: 'bruit', ...b }); } for (const b of S) (b as any).fini = true; E.actif = null;
  if (S.length) { const champs = S.map((b) => ({ b, d: onde(b.c) })); let dit = false; for (const e of [...E.ennemis]) { if (e.repondu || !E.ennemis.includes(e)) continue; const s = champs.filter((q) => q.d[e.c] <= q.b.n * ouie(E)).sort((a, b) => b.b.n - a.b.n)[0]; if (!s) continue; if (!dit) { F.push({ t: 'phase', nom: 'La ville répond au bruit' }); dit = true; } e.repondu = true; if (e.dort) { delete e.dort; F.push({ t: 'signe', e: e.n, texte: 'Réveillé' }); continue; } agit(E, e, s.b.c, F); if ((E.fin = perdu(E))) { F.push({ t: 'fin' }); return F; } } }
  if (E.heros.some((q) => !q.joue && debout(q))) return F;
  F.push({ t: 'phase', nom: 'La horde avance' }); for (const e of [...E.ennemis]) { if (!E.ennemis.includes(e)) continue; agit(E, e, null, F); if ((E.fin = perdu(E))) { F.push({ t: 'fin' }); return F; } }
  if (E.ronde % 2 === 0) for (const e of E.ennemis.filter((q) => q.t === 'filandiere')) { if (filCoupe(e)) { F.push({ t: 'signe', e: e.n, texte: 'Fil coupé' }); continue; } const c = voisines(e.c).find((v) => libre(E, v)); if (c !== undefined && E.ennemis.length < MAX) pose(E, 'mouche', c, F); }
  dangerCivil(E,F);
  if(E.fin) return F;
  finRonde(E, F); if (E.fin) return F;
  if (E.escorte?.objectif!=='principal' && atteintBut(E)) { E.tenu++; if (E.tenu >= P.tenir) { E.fin = 'gagne'; F.push({ t: 'fin' }); return F; } F.push({ t: 'dit', texte: `${P.reprend ? `${E.repris!.length} quartier${E.repris!.length > 1 ? 's' : ''} repris` : `${allumees(E)} lampes brûlent`} : ${E.tenu} ronde${E.tenu > 1 ? 's' : ''} sur ${P.tenir}.`, fort: true }); }
  const v = E.vague; if (v && v.quand <= E.ronde) { E.vague = null; vague(E, v, F); if (v.evt) commence(E, v.evt, F); }
  for (const q of E.heros) if (q.terre && !q.sorti && --q.terre === 0) { q.sorti = true; F.push({ t: 'dit', texte: `La lueur de ${HEROS[q.id].nom} s'éteint. La mission continue sans ce héros.`, fort: true }); }
  monte(E, suieDeRonde(E, P.reglage.souffle), F); if ((E.fin = perdu(E))) { F.push({ t: 'fin' }); return F; } ronde(E, F); return F;
}
export interface Intention { chemin: number[]; quoi: 'dort' | 'sonne' | 'noircit' | 'avance' | 'attend' | 'frappe' | 'eteint' | 'casse' | 'cogne' | 'brule'; h?: string; n?: number; i?: number; reforme: boolean }
/** Ce que chaque Éteint fera quand la horde avancera, si plus rien ne bouge d'ici là. Joué sur une copie, sans dire si le coup touche. */
export function intentions(E: Etat): Map<number, Intention> {
  installe(E); const C = JSON.parse(JSON.stringify(E)) as Etat, m = new Map<number, Intention>(), equipe = JSON.stringify(E.heros); let decor = false;
  for (const e of [...C.ennemis]) {
    if (!C.ennemis.includes(e)) continue; const F: Fait[] = []; agit(C, e, null, F); const I: Intention = { chemin: [], quoi: 'attend', reforme: e.t === 'filandiere' && E.ronde % 2 === 0 && !filCoupe(e) };
    for (const f of F) { if (f.t === 'va' && f.q === e.n) { I.chemin = f.chemin; I.quoi = 'avance'; } else if (f.t === 'coup') { I.quoi = 'frappe'; I.h = f.vise; I.n = frappeDe(C, e, heros(C, f.vise)); } else if (f.t === 'lampe') { I.quoi = f.casse ? 'casse' : 'eteint'; I.i = f.i; } else if (f.t === 'signe' && f.quoi) I.quoi = f.quoi; else if (f.t === 'cogne') { I.quoi = 'cogne'; I.n = f.n; } else if (f.t === 'brule' && f.mort) I.quoi = 'brule'; else if (f.t === 'decor') decor = true; }
    m.set(e.n, I); C.heros = JSON.parse(equipe);
  }
  if (decor) installe(E); return m;
}
export const forceVague = (E: Etat) => Math.max(E.mission ? 0.34 : P.reprend ? 0.5 : 1, dose(E) + P.reglage.vague + DIFFICULTES[E.difficulte].vague + Math.min(E.mission ? 2 : 3, Math.floor(E.haut / (E.mission ? 6 : 5))));
/** Cases autour d'une cheminée ouverte ou d'un mur percé, hors de la pleine lumière : par là sortent les Éteints du Ramonage. */
const conduits = (E: Etat) => [...CHEMINEES.filter((_, k) => !E.decor.bouchees.includes(k)).flatMap((k) => voisines(k)), ...E.decor.trous.flatMap((k) => [PAROIS[k].a, PAROIS[k].b])].filter((q) => libre(E, q) && lumiere(E, q) < 1);
function vague(E: Etat, v: Vague, F: Fait[]) {
  F.push({ t: 'phase', nom: `${VAGUES[v.id].nom} arrive` }); const acces = new Map<number, number[]>(), rue = (b: number) => { if (!acces.has(b)) { const d = marche(BOUCHES[b].c); acces.set(b, Array.from({ length: L * H }, (_, c) => c).filter((c) => d[c] < 999).sort((x, y) => d[x] - d[y])); } return acces.get(b)!.find((q) => libre(E, q)); }, secours = de(E, BOUCHES.length);
  for (const { t, par } of v.liste) { if (E.ennemis.length >= MAX) break; const c = par < 0 ? conduits(E)[0] ?? rue(secours) : rue(par); if (c !== undefined) pose(E, t, c, F); }
}
installe({ plateau: 'cour', decor: neuf() });
