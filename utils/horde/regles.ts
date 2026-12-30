// Horde : les règles, sans affichage. L'état est un simple objet JSON (sauvegarde et annulation faciles).
// Chaque action modifie l'état et renvoie la liste des faits à animer.

export const L = 16, H = 12;

// Une lettre par boutique, « . » la rue, « p » la place. Entre deux lettres de boutique différentes : un mur, sauf porte.
const PLAN = [
  'aaaa.bbbbb.ccccc',
  'aaaa.bbbbb.ccccc',
  'aaaa.bbbbb.ccccc',
  '................',
  '................',
  'dddd.ppppp..eeee',
  'dddd.ppppp..eeee',
  'dddd.ppppp..eeee',
  '................',
  '................',
  'ffff.gggg.......',
  'ffff.gggg.......',
];
export const zone = (x: number, y: number) => PLAN[y][x];
export const interieur = (x: number, y: number) => !'.p'.includes(zone(x, y));
export const BOUTIQUES: Record<string, string> = { a: 'Boulangerie', b: 'Café des Sports', c: 'Garage', d: 'Pharmacie', e: 'Supérette', f: 'Laverie', g: 'Quincaillerie' };

// Une porte relie deux cases voisines.
export const PORTES: [number, number, number, number][] = [
  [2, 2, 2, 3], [3, 1, 4, 1], [6, 2, 6, 3], [9, 1, 10, 1], [13, 2, 13, 3], [10, 1, 11, 1],
  [3, 6, 4, 6], [1, 7, 1, 8], [12, 6, 11, 6], [14, 7, 14, 8], [2, 10, 2, 9], [6, 10, 6, 9], [8, 11, 9, 11],
];
export const MEUBLES: { x: number; y: number; quoi: string }[] = [
  { x: 1, y: 0, quoi: 'comptoir' }, { x: 6, y: 0, quoi: 'comptoir' }, { x: 7, y: 0, quoi: 'comptoir' },
  { x: 13, y: 0, quoi: 'etabli' }, { x: 2, y: 5, quoi: 'rayon' }, { x: 13, y: 5, quoi: 'rayon' }, { x: 13, y: 7, quoi: 'rayon' },
  { x: 1, y: 11, quoi: 'machines' }, { x: 2, y: 11, quoi: 'machines' }, { x: 7, y: 11, quoi: 'rayon' },
  { x: 7, y: 6, quoi: 'fontaine' }, { x: 6, y: 5, quoi: 'arbre' }, { x: 9, y: 7, quoi: 'arbre' },
  { x: 2, y: 4, quoi: 'voiture' }, { x: 3, y: 4, quoi: 'voiture2' }, { x: 11, y: 4, quoi: 'camion' }, { x: 12, y: 4, quoi: 'camion2' },
  { x: 11, y: 11, quoi: 'bus' }, { x: 12, y: 11, quoi: 'bus2' }, { x: 13, y: 11, quoi: 'bus2' }, { x: 14, y: 11, quoi: 'bus2' },
  { x: 0, y: 8, quoi: 'transfo' },
];
export const TRANSFO = { x: 0, y: 8 };
export const ARRET = [{ x: 12, y: 10 }, { x: 13, y: 10 }];
export const CAISSES = [{ x: 0, y: 0 }, { x: 9, y: 0 }, { x: 15, y: 0 }, { x: 11, y: 0 }, { x: 0, y: 5 }, { x: 15, y: 5 }, { x: 15, y: 7 }, { x: 0, y: 11 }, { x: 5, y: 11 }, { x: 8, y: 5 }];
export const LAMPES = [{ x: 4, y: 3 }, { x: 9, y: 4 }, { x: 14, y: 3 }, { x: 4, y: 8 }, { x: 10, y: 8 }, { x: 14, y: 9 }];
export const BOUCHES = [{ x: 0, y: 3, nom: 'Rue du Canal' }, { x: 10, y: 0, nom: 'Impasse des Lilas' }, { x: 15, y: 4, nom: 'Avenue de la Gare' }, { x: 4, y: 11, nom: 'Passage du Four' }];
const DEPART = [{ x: 9, y: 8 }, { x: 10, y: 9 }, { x: 9, y: 9 }, { x: 11, y: 8 }];

export type HerosId = 'nadia' | 'marcel' | 'ines' | 'tiago' | 'soline' | 'anselme';
export type Talent = 'plancher' | 'ceinture' | 'oeil' | 'rebond' | 'duree' | 'tension' | 'fournil' | 'cuir' | 'foyer' | 'ardeur' | 'passage' | 'moisson';
interface Fiche { nom: string; metier: string; arme: string; don: string; eclat: { nom: string; texte: string; cible?: boolean }; talents: [Talent, Talent]; couleur: string }
// Un don permanent, un coup d'éclat payé par un double, et un talent à choisir en cours de partie.
export const HEROS: Record<HerosId, Fiche> = {
  nadia: { nom: 'Nadia', metier: 'Conductrice du bus de nuit', arme: 'Clé en croix', don: 'Avance de 4 cases par dé au lieu de 3.', eclat: { nom: 'Plein phare', texte: 'Repousse de 2 cases tous les zombies à 3 cases ou moins.' }, talents: ['plancher', 'ceinture'], couleur: '#b8862f' },
  marcel: { nom: 'Marcel', metier: 'Champion de pétanque', arme: 'Boules en acier', don: 'Tire à distance, jusqu’à 5 cases.', eclat: { nom: 'Carreau', texte: 'Élimine un zombie en vue à 7 cases, sans jet et quelle que soit sa résistance.', cible: true }, talents: ['oeil', 'rebond'], couleur: '#a5402c' },
  ines: { nom: 'Inès', metier: 'Électricienne', arme: 'Perche isolante', don: 'Rallume un lampadaire avec n’importe quel dé, et frappe à 2 cases.', eclat: { nom: 'Court-circuit', texte: 'Tous les zombies éclairés sont sonnés : ils perdent leur prochain tour.' }, talents: ['duree', 'tension'], couleur: '#3f8a86' },
  tiago: { nom: 'Tiago', metier: 'Boulanger', arme: 'Pelle à four', don: 'Les dégâts en trop de ses coups passent à un autre zombie voisin.', eclat: { nom: 'Fauchage', texte: 'Inflige la somme du double à tous les zombies autour de lui, diagonales comprises.' }, talents: ['fournil', 'cuir'], couleur: '#75688f' },
  soline: { nom: 'Soline', metier: 'Dernière allumeuse de réverbères', arme: 'Canne d’allumage', don: 'Magie du feu : gagne une braise par tour, deux si elle est dans la lumière.', eclat: { nom: 'Attiser', texte: 'Remplit toutes ses braises.' }, talents: ['foyer', 'ardeur'], couleur: '#c9632a' },
  anselme: { nom: 'Anselme', metier: 'Fossoyeur de Saint-Loup', arme: 'Pelle de fosse', don: 'Magie du noir : gagne une ombre pour chaque zombie éliminé à 3 cases de lui.', eclat: { nom: 'Veillée', texte: 'Remplit toutes ses ombres.' }, talents: ['passage', 'moisson'], couleur: '#5d7f5a' },
};
// Les sorts : un dé, plus des braises (Soline) ou des ombres (Anselme).
export type SortId = 'trait' | 'cercle' | 'aurore' | 'pas' | 'emprise' | 'glas';
export const SORTS: Record<SortId, { qui: HerosId; nom: string; cout: number; texte: string; cible: 'zombie' | 'case' | null }> = {
  trait: { qui: 'soline', nom: 'Trait de braise', cout: 1, texte: 'Brûle un zombie en vue à 6 cases, sans jet. Dégâts : le dé + 2.', cible: 'zombie' },
  cercle: { qui: 'soline', nom: 'Cercle de veille', cout: 2, texte: 'Éclaire les alentours d’une case en vue à 5 cases, pendant 3 tours.', cible: 'case' },
  aurore: { qui: 'soline', nom: 'Aurore', cout: 4, texte: 'Consume tous les zombies éclairés de résistance 4 ou moins, à 5 cases.', cible: null },
  pas: { qui: 'anselme', nom: 'Pas d’ombre', cout: 1, texte: 'Disparaît et ressort dans le noir, à 6 cases maximum, même derrière un mur.', cible: 'case' },
  emprise: { qui: 'anselme', nom: 'Emprise', cout: 2, texte: 'Retourne un zombie en vue à 5 cases : il élimine un voisin pas plus résistant que lui, puis reste sonné.', cible: 'zombie' },
  glas: { qui: 'anselme', nom: 'Glas', cout: 3, texte: 'Sonne tous les zombies à 4 cases, à travers les murs.', cible: null },
};
export const sortsDe = (id: HerosId) => (Object.keys(SORTS) as SortId[]).filter((k) => SORTS[k].qui === id);
export const mage = (id: HerosId) => id === 'soline' || id === 'anselme';
export const TALENTS: Record<Talent, { nom: string; texte: string }> = {
  plancher: { nom: 'Pied au plancher', texte: 'Avance d’une case de plus par dé.' },
  ceinture: { nom: 'Increvable', texte: 'Un cœur de plus au maximum, et tous les cœurs rendus tout de suite.' },
  oeil: { nom: 'Œil de lynx', texte: '+1 pour toucher sur tous ses tirs.' },
  rebond: { nom: 'Ricochet', texte: 'Les dégâts en trop d’un tir passent à un zombie voisin de la cible.' },
  duree: { nom: 'Câblage propre', texte: 'Ses lampadaires tiennent 2 tours de plus.' },
  tension: { nom: 'Haute tension', texte: '+1 dégât par touche contre les zombies éclairés.' },
  fournil: { nom: 'Bras de fournil', texte: '+1 dégât par touche au contact.' },
  foyer: { nom: 'Foyer', texte: 'Une braise de plus par tour, et deux de plus en réserve.' },
  ardeur: { nom: 'Ardeur', texte: '+2 dégâts sur Trait de braise.' },
  passage: { nom: 'Passage', texte: 'Pas d’ombre ne coûte plus de dé.' },
  moisson: { nom: 'Moisson', texte: 'Deux ombres par zombie éliminé, et deux de plus en réserve.' },
  cuir: { nom: 'Peau dure', texte: 'La première morsure de chaque tour lui enlève un cœur de moins.' },
};
export const ORDRE: HerosId[] = ['nadia', 'marcel', 'ines', 'tiago', 'soline', 'anselme'];

export type Sorte = 'trainard' | 'cavaleur' | 'souffleur' | 'vigile' | 'murmure' | 'passeur';
export const ZOMBIES: Record<Sorte, { nom: string; dur: number; pas: number; mal: number; cran: number; texte: string }> = {
  trainard: { nom: 'Traînard', dur: 4, pas: 2, mal: 1, cran: 1, texte: 'Lent, mais jamais seul.' },
  cavaleur: { nom: 'Cavaleur', dur: 3, pas: 4, mal: 1, cran: 1, texte: 'Fragile et très rapide.' },
  vigile: { nom: 'Vigile', dur: 6, pas: 2, mal: 1, cran: 2, texte: 'Casqué et protégé. La lumière ne l’affaiblit pas.' },
  murmure: { nom: 'Murmurante', dur: 4, pas: 2, mal: 1, cran: 2, texte: 'Sorcière. Maudit un héros en vue (un dé de moins) ou relève un Traînard. La lumière la fait taire.' },
  passeur: { nom: 'Passeur', dur: 5, pas: 2, mal: 1, cran: 2, texte: 'Sorcier. Surgit du noir juste à côté de sa proie. Impossible si l’endroit est éclairé.' },
  souffleur: { nom: 'Souffleur', dur: 9, pas: 2, mal: 2, cran: 3, texte: 'Énorme. Il éteint les lampadaires et frappe pour 2.' },
};

// Armes improvisées, tirées au hasard : une base, un état, et parfois une particularité.
// Une attaque dépense un dé du héros, puis lance les dés de l'arme. Chaque dé qui atteint « toucher » blesse ;
// un dé qui atteint « des » (le critique) inflige les dégâts critiques. Aucun dé réussi : c'est un échec.
export type ArmeId = 'tisonnier' | 'couperet' | 'masse' | 'chaine' | 'cloueuse' | 'arbalete' | 'detresse' | 'harpon';
export type Trait = 'tranchante' | 'electrique' | 'sonnante' | 'phosphore' | 'rapide' | 'affutee';
export interface Arme { base: ArmeId; rang: 0 | 1 | 2; trait: Trait | null }
export interface Stats { jets: number; toucher: number; degats: number; critique: number; des: number; loin: number }
export const ARMES: Record<ArmeId, Stats & { nom: string; f?: boolean; genre: 'coup' | 'tir' }> = {
  tisonnier: { nom: 'Tisonnier', genre: 'coup', jets: 2, toucher: 3, degats: 3, critique: 5, des: 6, loin: 1 },
  couperet: { nom: 'Couperet', genre: 'coup', jets: 2, toucher: 4, degats: 3, critique: 6, des: 5, loin: 1 },
  masse: { nom: 'Masse de chantier', f: true, genre: 'coup', jets: 1, toucher: 3, degats: 6, critique: 10, des: 6, loin: 1 },
  chaine: { nom: 'Chaîne d’antivol', f: true, genre: 'coup', jets: 3, toucher: 4, degats: 2, critique: 4, des: 6, loin: 2 },
  cloueuse: { nom: 'Cloueuse', f: true, genre: 'tir', jets: 4, toucher: 4, degats: 2, critique: 3, des: 6, loin: 3 },
  arbalete: { nom: 'Arbalète de stand', f: true, genre: 'tir', jets: 1, toucher: 3, degats: 5, critique: 8, des: 5, loin: 5 },
  detresse: { nom: 'Pistolet de détresse', genre: 'tir', jets: 1, toucher: 3, degats: 4, critique: 7, des: 6, loin: 4 },
  harpon: { nom: 'Harpon', genre: 'tir', jets: 1, toucher: 4, degats: 7, critique: 12, des: 6, loin: 4 },
};
// Ce que chaque héros a en main au départ. Une arme trouvée le remplace.
export const MAINS: Record<HerosId, Stats> = {
  nadia: { jets: 2, toucher: 4, degats: 3, critique: 6, des: 6, loin: 1 },
  marcel: { jets: 2, toucher: 4, degats: 3, critique: 6, des: 6, loin: 5 },
  ines: { jets: 2, toucher: 4, degats: 3, critique: 5, des: 6, loin: 2 },
  tiago: { jets: 2, toucher: 4, degats: 3, critique: 7, des: 6, loin: 1 },
  soline: { jets: 2, toucher: 4, degats: 2, critique: 4, des: 6, loin: 1 },
  anselme: { jets: 1, toucher: 3, degats: 4, critique: 8, des: 6, loin: 1 },
};
export const TRAITS: Record<Trait, { nom: string; texte: string }> = {
  tranchante: { nom: 'Lame large', texte: 'Les dégâts en trop passent à un voisin de la cible.' },
  electrique: { nom: 'Sous tension', texte: '+1 dégât par touche contre un zombie éclairé.' },
  sonnante: { nom: 'Onde de choc', texte: 'Si l’attaque touche, sonne les voisins de la cible : ils perdent leur prochain tour.' },
  phosphore: { nom: 'Phosphore', texte: 'Éclaire la case de la cible pendant 2 tours, même en cas d’échec.' },
  rapide: { nom: 'En main', texte: 'La première attaque du tour rend un dé de 2.' },
  affutee: { nom: 'Affûtage', texte: 'Le critique est plus facile d’un point.' },
};
const ETATS = [['rouillé', 'rouillée'], ['solide', 'solide'], ['d’exception', 'd’exception']];
export const nomArme = (a: Arme) => `${ARMES[a.base].nom} ${ETATS[a.rang][ARMES[a.base].f ? 1 : 0]}`;
// Solide : +1 dégât. D'exception : +1 dégât, +2 au critique, et touche plus facilement.
export function statsArme(a: Arme): Stats {
  const { jets, toucher, degats, critique, des, loin } = ARMES[a.base];
  return { jets, toucher: Math.max(2, toucher - (a.rang === 2 ? 1 : 0)), degats: degats + (a.rang ? 1 : 0), critique: critique + a.rang, des: des - (a.trait === 'affutee' ? 1 : 0), loin };
}
// Un dé fort (5 ou 6) donne de l'élan : l'arme touche plus facilement.
export const ELAN = 5;
export interface Chances { toucher: number; tuer: number; critique: number; moyenne: number }
// Chances exactes : on additionne dé après dé tous les totaux possibles.
export function chances(s: Stats, vie = 99): Chances {
  const crit = (7 - s.des) / 6, simple = Math.max(0, s.des - s.toucher) / 6, rate = 1 - crit - simple;
  let totaux = new Map([[0, 1]]);
  for (let i = 0; i < s.jets; i++) {
    const suite = new Map<number, number>();
    for (const [t, p] of totaux) for (const [d, q] of [[0, rate], [s.degats, simple], [s.critique, crit]]) suite.set(t + d, (suite.get(t + d) ?? 0) + p * q);
    totaux = suite;
  }
  let tuer = 0; for (const [t, p] of totaux) if (t >= vie) tuer += p;
  return { toucher: 1 - rate ** s.jets, tuer, critique: 1 - (1 - crit) ** s.jets, moyenne: s.jets * (simple * s.degats + crit * s.critique) };
}

export type Objet = 'fusible' | 'trousse' | 'cafe' | 'bengale' | 'petard' | 'rollers';
export const OBJETS: Record<Objet, { nom: string; texte: string; usage: 'garde' | 'clic' | 'cible' }> = {
  fusible: { nom: 'Fusible', texte: 'À poser dans le transformateur. Il en faut trois.', usage: 'garde' },
  trousse: { nom: 'Trousse de secours', texte: 'Rend 2 cœurs au plus blessé, toi ou un voisin.', usage: 'clic' },
  cafe: { nom: 'Thermos de café', texte: 'Ajoute un dé de 6 pour ce tour.', usage: 'clic' },
  bengale: { nom: 'Feu de Bengale', texte: 'Éclaire autour de toi pendant 3 tours.', usage: 'clic' },
  petard: { nom: 'Bouteille de gaz', texte: 'Explose à 5 cases maximum : 5 dégâts sur la case et tout autour.', usage: 'cible' },
  rollers: { nom: 'Bottes de marche', texte: '+1 case par déplacement, pour toute la partie.', usage: 'garde' },
};

export type Niveau = 'balade' | 'nuit' | 'cauchemar';
export const NIVEAUX: Record<Niveau, { nom: string; texte: string; coeurs: number; flux: number; tours: number }> = {
  balade: { nom: 'Petite nuit', texte: 'Pour découvrir', coeurs: 5, flux: 0.5, tours: 22 },
  nuit: { nom: 'Nuit noire', texte: 'Le jeu normal', coeurs: 4, flux: 1.1, tours: 17 },
  cauchemar: { nom: 'Nuit blanche', texte: 'Pour les habitués', coeurs: 3, flux: 1.9, tours: 15 },
};

export interface Case { x: number; y: number }
export interface Heros extends Case { id: HerosId; joueur: string; pv: number; des: number[]; sac: Objet[]; cran: number; sol: number; monte: boolean; armes: { coup: Arme | null; tir: Arme | null }; trouvee: Arme | null; talent: Talent | null; choix: boolean; vif: boolean; garde: boolean; charge: number; maudit: number }
export interface Zombie extends Case { id: number; sorte: Sorte; sonne?: boolean; plaie?: number }
export interface Etat {
  niveau: Niveau; tour: number; phase: 'lancer' | 'jouer' | 'fin'; gagne: boolean; raison: string; graine: number; suivant: number;
  heros: Heros[]; zombies: Zombie[]; lampes: (Case & { reste: number })[]; feux: (Case & { reste: number })[];
  caisses: (Case & { ouverte: boolean })[]; pioche: (Objet | 'arme')[]; butins: (Case & { arme: Arme })[]; vague: number; fusibles: number; courant: boolean; annonce: Sorte[][]; tues: number;
}
export type Fait =
  | { t: 'marche'; qui: HerosId; chemin: Case[] } | { t: 'coup' | 'tir'; qui: HerosId; cibles: number[]; vers: Case }
  | { t: 'jet'; qui: HerosId; id: number; arme: string; des: number[]; toucher: number; critique: number; degats: number; reste: number; vers: Case } | { t: 'blesse'; id: number; degats: number }
  | { t: 'mort'; id: number } | { t: 'trouve'; qui: HerosId; objet: Objet; caisse: number } | { t: 'lumiere' } | { t: 'boum'; vers: Case }
  | { t: 'pose'; nombre: number } | { t: 'courant' } | { t: 'soin'; qui: HerosId } | { t: 'monte'; qui: HerosId } | { t: 'cran'; qui: HerosId; niveau: number }
  | { t: 'avance'; id: number; chemin: Case[] } | { t: 'mord'; id: number; qui?: HerosId; vers?: Case; mal: number } | { t: 'tombe'; qui: HerosId }
  | { t: 'magie'; qui?: HerosId; id?: number; nom: string; vers: Case; sombre: boolean } | { t: 'saut'; qui?: HerosId; id?: number; vers: Case } | { t: 'maudit'; qui: HerosId }
  | { t: 'eclat'; qui: HerosId; nom: string } | { t: 'pousse'; id: number; chemin: Case[] } | { t: 'sonne'; id: number } | { t: 'arme'; qui: HerosId; caisse: number } | { t: 'butin' } | { t: 'vague'; des: [number, number]; nom: string; texte: string } | { t: 'noir' }
  | { t: 'souffle'; id: number; lampe: number } | { t: 'sort'; id: number } | { t: 'fin' };

const cle = (x: number, y: number) => y * L + x;
const murs = new Set<string>();
for (let y = 0; y < H; y++) for (let x = 0; x < L; x++) for (const [dx, dy] of [[1, 0], [0, 1]]) {
  const u = x + dx, v = y + dy;
  if (u >= L || v >= H) continue;
  const a = zone(x, y).replace('p', '.'), b = zone(u, v).replace('p', '.');
  const porte = PORTES.some(([p, q, r, s]) => (p === x && q === y && r === u && s === v) || (p === u && q === v && r === x && s === y));
  if (a !== b && !porte) murs.add(`${cle(x, y)}-${cle(u, v)}`);
}
export const mur = (x: number, y: number, u: number, v: number) => { const a = cle(x, y), b = cle(u, v); return murs.has(a < b ? `${a}-${b}` : `${b}-${a}`); };
const dedans = (x: number, y: number) => x >= 0 && y >= 0 && x < L && y < H;
const solides = new Set([...MEUBLES, ...CAISSES].map((m) => cle(m.x, m.y)));
export const solide = (x: number, y: number) => solides.has(cle(x, y));
const VOISINS = [[1, 0], [-1, 0], [0, 1], [0, -1]];
export function voisines(c: Case): Case[] {
  return VOISINS.map(([dx, dy]) => ({ x: c.x + dx, y: c.y + dy })).filter((n) => dedans(n.x, n.y) && !mur(c.x, c.y, n.x, n.y));
}
export const touche = (a: Case, b: Case) => Math.abs(a.x - b.x) + Math.abs(a.y - b.y) === 1 && !mur(a.x, a.y, b.x, b.y);
const ecart = (a: Case, b: Case) => Math.hypot(a.x - b.x, a.y - b.y);
const meme = (a: Case, b: Case) => a.x === b.x && a.y === b.y;

// Ligne de vue : les murs arrêtent le regard, pas les meubles ni les figurines.
export function voit(a: Case, b: Case): boolean {
  const n = Math.max(1, Math.ceil(ecart(a, b) * 12));
  let x = a.x, y = a.y;
  for (let i = 1; i <= n; i++) {
    const u = Math.round(a.x + ((b.x - a.x) * i) / n), v = Math.round(a.y + ((b.y - a.y) * i) / n);
    if (u === x && v === y) continue;
    if (u !== x && v !== y) {
      const parX = !mur(x, y, u, y) && !mur(u, y, u, v), parY = !mur(x, y, x, v) && !mur(x, v, u, v);
      if (!parX && !parY) return false;
    } else if (mur(x, y, u, v)) return false;
    x = u; y = v;
  }
  return true;
}

function hasard(e: Etat) { // mulberry32
  e.graine = (e.graine + 0x6d2b79f5) | 0;
  let t = Math.imul(e.graine ^ (e.graine >>> 15), 1 | e.graine);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
function melange<T>(e: Etat, liste: T[]) {
  for (let i = liste.length - 1; i > 0; i--) { const j = Math.floor(hasard(e) * (i + 1)); [liste[i], liste[j]] = [liste[j], liste[i]]; }
  return liste;
}

export const RAYON = 2.3;
export const allumee = (e: Etat, l: { reste: number }) => e.courant ? l.reste >= 0 : l.reste > 0;
export function eclaire(e: Etat, c: Case) {
  return [...e.lampes.filter((l) => allumee(e, l)), ...e.feux].some((l) => ecart(l, c) <= RAYON && voit(l, c));
}
// Ce qu'il reste à lui enlever : les blessures s'additionnent d'une attaque à l'autre.
export const resistance = (e: Etat, b: Zombie) => Math.max(1, ZOMBIES[b.sorte].dur - (b.plaie ?? 0) - (b.sorte !== 'vigile' && eclaire(e, b) ? 2 : 0));
export const niveauHeros = (h: Heros) => (h.cran >= 12 ? 3 : h.cran >= 5 ? 2 : 1);
export const nbDes = (h: Heros) => (niveauHeros(h) === 3 ? 5 : 4);
// Le bus n'attend pas toute la nuit : une équipe réduite a un peu plus de temps.
export const dernierTour = (e: Etat) => NIVEAUX[e.niveau].tours + (4 - e.heros.length) * 2;
export const chargeMax = (h: Heros) => (h.talent === 'foyer' || h.talent === 'moisson' ? 6 : 4);
const charger = (h: Heros, n: number) => { h.charge = Math.min(chargeMax(h), h.charge + n); };
export const pvMax = (e: Etat, h?: Heros) => NIVEAUX[e.niveau].coeurs + (h?.talent === 'ceinture' ? 1 : 0);
export const actif = (h: Heros) => !h.sol && !h.monte;
export const trouve = (e: Etat, id: HerosId) => e.heros.find((h) => h.id === id)!;

export function nouvellePartie(equipe: { id: HerosId; joueur: string }[], niveau: Niveau, graine: number): Etat {
  const e: Etat = {
    niveau, tour: 1, phase: 'lancer', gagne: false, raison: '', graine, suivant: 1,
    heros: equipe.map((q, i) => ({ ...q, ...DEPART[i], pv: NIVEAUX[niveau].coeurs, des: [], sac: [], cran: 0, sol: 0, monte: false, armes: { coup: null, tir: null }, trouvee: null, talent: null, choix: false, vif: true, garde: true, charge: mage(q.id) ? 2 : 0, maudit: 0 })),
    zombies: [], lampes: LAMPES.map((l, i) => ({ ...l, reste: i === 4 ? 3 : 0 })), feux: [],
    caisses: CAISSES.map((c) => ({ ...c, ouverte: false })), pioche: [], butins: [], vague: 3, fusibles: 0, courant: false, annonce: [], tues: 0,
  };
  const reste = melange<Objet>(e, ['trousse', 'cafe', 'bengale', 'petard', 'rollers']).slice(0, 3);
  e.pioche = melange<Objet | 'arme'>(e, ['fusible', 'fusible', 'fusible', 'arme', 'arme', 'arme', 'arme', ...reste]);
  for (const [x, y] of [[4, 5], [13, 3], [7, 3], [2, 6], [5, 9]]) e.zombies.push({ id: e.suivant++, sorte: 'trainard', x, y });
  annoncer(e);
  return e;
}

// Entre deux vagues, quelques zombies isolés, annoncés un tour à l'avance.
const poids = (e: Etat) => NIVEAUX[e.niveau].flux * (0.1 + e.heros.length * 0.3);
function annoncer(e: Etat) {
  let n = Math.floor(poids(e) * (0.8 + e.tour * 0.16) + (e.courant ? 1 : 0) + hasard(e));
  e.annonce = BOUCHES.map(() => []);
  while (n-- > 0) e.annonce[Math.floor(hasard(e) * BOUCHES.length)].push(hasard(e) < Math.min(0.35, 0.05 + e.tour * 0.03) ? 'cavaleur' : 'trainard');
}

// Tous les 3 tours, deux dés décident de la vague. La nuit avançant, le résultat monte.
export const RYTHME = 3;
export const VAGUES = [
  { min: 0, nom: 'Silence', texte: 'Presque rien. Profitez-en.', force: 0.35, sortes: ['trainard'] },
  { min: 5, nom: 'Procession', texte: 'Ils arrivent en rang, lentement.', force: 1, sortes: ['trainard', 'trainard', 'trainard', 'cavaleur'] },
  { min: 7, nom: 'Débandade', texte: 'Ceux-là courent.', force: 1.25, sortes: ['cavaleur', 'cavaleur', 'trainard'] },
  { min: 9, nom: 'Messe noire', texte: 'Des sorciers marchent avec eux. Gardez la lumière.', force: 1.2, sortes: ['murmure', 'passeur', 'trainard', 'trainard'] },
  { min: 10, nom: 'Cordon', texte: 'Les Vigiles ouvrent la marche.', force: 1.5, sortes: ['vigile', 'trainard', 'cavaleur'] },
  { min: 12, nom: 'Grande extinction', texte: 'Un Souffleur arrive et tous les lampadaires s’éteignent.', force: 1.6, sortes: ['souffleur', 'trainard', 'cavaleur', 'trainard'] },
] as const;
export const elan = (e: Etat) => (e.tour >= 6 ? 1 : 0) + (e.tour >= 12 ? 1 : 0) + (e.courant ? 1 : 0);
export const vagueDe = (total: number) => [...VAGUES].reverse().find((v) => total >= v.min)!;

function tirerArme(e: Etat): Arme {
  const bases = Object.keys(ARMES) as ArmeId[], base = bases[Math.floor(hasard(e) * bases.length)], q = hasard(e) + e.tour * 0.015;
  const rang = q > 0.88 ? 2 : q > 0.52 ? 1 : 0, sortes = Object.keys(TRAITS) as Trait[];
  const trait = base === 'detresse' ? 'phosphore' : hasard(e) < [0.25, 0.5, 1][rang] ? sortes[Math.floor(hasard(e) * sortes.length)] : null;
  return { base, rang, trait };
}
// Prendre l'arme trouvée : l'ancienne reste au sol, un ami peut venir la ramasser.
export function prendreArme(e: Etat, h: Heros, oui: boolean): Fait[] | null {
  if (!h.trouvee) return null;
  const g = ARMES[h.trouvee.base].genre, laisse = oui ? h.armes[g] : h.trouvee;
  if (oui) h.armes[g] = h.trouvee;
  if (laisse) e.butins.push({ x: h.x, y: h.y, arme: laisse });
  h.trouvee = null;
  return [{ t: 'butin' }];
}
export function choisirTalent(e: Etat, h: Heros, t: Talent): Fait[] | null {
  if (!h.choix || !HEROS[h.id].talents.includes(t)) return null;
  h.choix = false; h.talent = t;
  if (t === 'ceinture' && !h.sol) h.pv = pvMax(e, h);
  return [{ t: 'soin', qui: h.id }];
}

export function lancer(e: Etat) {
  for (const h of e.heros) h.des = actif(h) ? Array.from({ length: Math.max(1, nbDes(h) - h.maudit) }, () => 1 + Math.floor(hasard(e) * 6)).sort() : [];
  for (const h of e.heros) {
    h.vif = h.garde = true; h.maudit = 0;
    if (h.id === 'soline' && actif(h)) charger(h, (eclaire(e, h) ? 2 : 1) + (h.talent === 'foyer' ? 1 : 0));
  }
  e.phase = 'jouer';
}

const occupe = (e: Etat, x: number, y: number, sauf?: Heros) => e.heros.some((h) => h !== sauf && !h.monte && h.x === x && h.y === y) || e.zombies.some((b) => b.x === x && b.y === y);
export const allonge = (h: Heros) => (h.id === 'nadia' ? 4 : 3) + (h.talent === 'plancher' ? 1 : 0) + h.sac.filter((o) => o === 'rollers').length;

// Cases atteignables avec un dé, et le chemin pour y aller. On passe à côté des amis, jamais à travers un zombie.
export function portee(e: Etat, h: Heros): Map<number, Case[]> {
  const vus = new Map<number, Case[]>([[cle(h.x, h.y), []]]);
  let bord: Case[] = [h];
  for (let d = 0; d < allonge(h); d++) {
    const suite: Case[] = [];
    for (const c of bord) for (const n of voisines(c)) {
      if (vus.has(cle(n.x, n.y)) || solide(n.x, n.y) || e.zombies.some((b) => meme(b, n))) continue;
      vus.set(cle(n.x, n.y), [...vus.get(cle(c.x, c.y))!, n]);
      suite.push(n);
    }
    bord = suite;
  }
  for (const [k] of vus) if (occupe(e, k % L, Math.floor(k / L))) vus.delete(k);
  return vus;
}

export interface Attaque extends Stats { genre: 'coup' | 'tir'; nom: string; arme: Arme | null }
// L'arme qui servira contre ce zombie, avec tous les bonus sauf l'élan. null : hors de portée.
export function attaque(e: Etat, h: Heros, b: Zombie): Attaque | null {
  const d = Math.abs(h.x - b.x) + Math.abs(h.y - b.y), { coup, tir } = h.armes, clair = eclaire(e, b);
  const avec = (genre: 'coup' | 'tir', arme: Arme | null): Attaque => {
    const s = arme ? statsArme(arme) : { ...MAINS[h.id] };
    const plus = (clair && arme?.trait === 'electrique' ? 1 : 0) + (clair && h.talent === 'tension' ? 1 : 0) + (genre === 'coup' && h.talent === 'fournil' ? 1 : 0);
    return { ...s, toucher: Math.max(2, s.toucher - (genre === 'tir' && h.talent === 'oeil' ? 1 : 0)), degats: s.degats + plus, critique: s.critique + plus, genre, arme, nom: arme ? nomArme(arme) : HEROS[h.id].arme };
  };
  const longue = h.id === 'ines' || (coup && ARMES[coup.base].loin > 1);
  if (touche(h, b) || (longue && d === 2 && (h.x === b.x || h.y === b.y) && voit(h, b))) return avec('coup', coup);
  const loin = Math.max(h.id === 'marcel' ? 5 : 0, tir ? ARMES[tir.base].loin : 0);
  if (loin && ecart(h, b) <= loin && voit(h, b)) return avec('tir', tir);
  return null;
}
export const avecElan = <T extends Stats>(a: T, de: number): T => ({ ...a, toucher: Math.max(2, a.toucher - (de >= ELAN ? 1 : 0)) });
// Le dé dépensé pour attaquer : celui choisi, sinon un dé qui donne de l'élan, sinon le plus petit.
export function deAttaque(h: Heros, choisis: number[] = []): number | null {
  if (choisis.length) return choisis.length === 1 ? choisis[0] : null;
  const rang = h.des.map((d, i) => ({ d, i })).sort((p, q) => p.d - q.d);
  return (rang.find((x) => x.d >= ELAN) ?? rang[0])?.i ?? null;
}

// Les dés à dépenser (indices) : ceux choisis s'ils suffisent, sinon la combinaison qui gaspille le moins.
export function choisirDes(h: Heros, besoin: number, choisis: number[] = [], unSeul = false): number[] | null {
  const somme = (s: number[]) => s.reduce((t, i) => t + h.des[i], 0);
  if (choisis.length) return somme(choisis) >= besoin && !(unSeul && choisis.length > 1) ? choisis : null;
  let mieux: number[] | null = null, note = Infinity;
  for (let m = 1; m < 1 << h.des.length; m++) {
    const s = h.des.map((_, i) => i).filter((i) => (m >> i) & 1);
    if ((unSeul && s.length > 1) || somme(s) < besoin) continue;
    const n = s.length * 10 + somme(s);
    if (n < note) { note = n; mieux = s; }
  }
  return mieux;
}
const depenser = (h: Heros, des: number[]) => { h.des = h.des.filter((_, i) => !des.includes(i)); };

function gagnerCran(h: Heros, n: number, faits: Fait[]) {
  const avant = niveauHeros(h);
  h.cran += n;
  if (avant === 1 && niveauHeros(h) > 1) h.choix = true;
  if (niveauHeros(h) > avant) faits.push({ t: 'cran', qui: h.id, niveau: niveauHeros(h) });
}
function tuer(e: Etat, h: Heros, b: Zombie, faits: Fait[]) {
  e.zombies = e.zombies.filter((x) => x.id !== b.id);
  e.tues++;
  for (const x of e.heros) if (x.id === 'anselme' && actif(x) && ecart(x, b) <= 3) charger(x, x.talent === 'moisson' ? 2 : 1);
  if (b.sorte === 'souffleur' || hasard(e) < 0.07) { e.butins.push({ x: b.x, y: b.y, arme: tirerArme(e) }); faits.push({ t: 'butin' }); }
  faits.push({ t: 'mort', id: b.id });
  gagnerCran(h, ZOMBIES[b.sorte].cran, faits);
}
// Enlève des points de résistance ; renvoie les dégâts en trop si le zombie tombe.
function blesser(e: Etat, h: Heros, b: Zombie, degats: number, faits: Fait[]): number {
  const vie = resistance(e, b);
  if (degats <= 0) return 0;
  if (degats >= vie) { tuer(e, h, b, faits); return degats - vie; }
  b.plaie = (b.plaie ?? 0) + degats;
  faits.push({ t: 'blesse', id: b.id, degats });
  return 0;
}

export function marcher(e: Etat, h: Heros, vers: Case, choisis: number[] = []): Fait[] | null {
  const chemin = portee(e, h).get(cle(vers.x, vers.y));
  const des = choisirDes(h, 1, choisis, true);
  if (!chemin?.length || !des || !actif(h)) return null;
  depenser(h, des);
  h.x = vers.x; h.y = vers.y;
  const faits: Fait[] = [{ t: 'marche', qui: h.id, chemin }];
  ramasser(e, h, faits);
  monter(e, h, faits);
  return faits;
}
function ramasser(e: Etat, h: Heros, faits: Fait[]) {
  const sol = e.butins.findIndex((b) => meme(b, h));
  if (sol >= 0) { h.trouvee = e.butins.splice(sol, 1)[0].arme; faits.push({ t: 'arme', qui: h.id, caisse: -1 }); }
}
function monter(e: Etat, h: Heros, faits: Fait[]) {
  if (!e.courant || !ARRET.some((a) => meme(a, h))) return;
  h.monte = true; h.des = [];
  faits.push({ t: 'monte', qui: h.id });
  if (e.heros.every((x) => x.monte)) finir(e, true, 'Le dernier bus est parti, et personne n’est resté derrière.', faits);
}
function finir(e: Etat, gagne: boolean, raison: string, faits: Fait[]) { e.phase = 'fin'; e.gagne = gagne; e.raison = raison; faits.push({ t: 'fin' }); }

export function frapper(e: Etat, h: Heros, b: Zombie, choisis: number[] = []): Fait[] | null {
  const base = actif(h) && e.phase === 'jouer' ? attaque(e, h, b) : null, de = deAttaque(h, choisis);
  if (!base || de === null) return null;
  const a = avecElan(base, h.des[de]);
  depenser(h, [de]);
  const des = Array.from({ length: a.jets }, () => 1 + Math.floor(hasard(e) * 6));
  const degats = des.reduce((t, d) => t + (d >= a.des ? a.critique : d >= a.toucher ? a.degats : 0), 0), vie = resistance(e, b);
  const faits: Fait[] = [
    { t: 'jet', qui: h.id, id: b.id, arme: a.nom, des, toucher: a.toucher, critique: a.des, degats, reste: Math.max(0, vie - degats), vers: { x: b.x, y: b.y } },
    { t: a.genre, qui: h.id, cibles: degats ? [b.id] : [], vers: { x: b.x, y: b.y } },
  ];
  let surplus = blesser(e, h, b, degats, faits);
  const trait = a.arme?.trait, autour = (x: Zombie) => x !== b && ecart(x, b) < 1.5 && voit(b, x);
  // les dégâts en trop passent au suivant : autour du héros pour Tiago, autour de la cible sinon
  if ((h.id === 'tiago' && a.genre === 'coup') || trait === 'tranchante' || (h.talent === 'rebond' && a.genre === 'tir')) while (surplus > 0) {
    const voisins = e.zombies.filter((x) => (h.id === 'tiago' && touche(h, x)) || autour(x)).sort((x, y) => resistance(e, y) - resistance(e, x));
    const autre = voisins.find((x) => resistance(e, x) <= surplus) ?? voisins.at(-1);
    if (!autre) break;
    surplus = blesser(e, h, autre, surplus, faits);
  }
  if (trait === 'sonnante' && degats) for (const x of e.zombies.filter(autour)) { x.sonne = true; faits.push({ t: 'sonne', id: x.id }); }
  if (trait === 'phosphore') { e.feux.push({ x: b.x, y: b.y, reste: 2 }); faits.push({ t: 'lumiere' }); }
  if (trait === 'rapide' && h.vif) h.des.push(2);
  h.vif = false;
  return faits;
}

// Le coup d'éclat coûte un double : on prend celui choisi, sinon le plus petit qui suffit.
export function double(h: Heros, choisis: number[] = [], force = 0): number[] | null {
  if (choisis.length) return choisis.length === 2 && h.des[choisis[0]] === h.des[choisis[1]] ? choisis : null;
  let mieux: number[] | null = null;
  h.des.forEach((d, i) => { const j = h.des.indexOf(d, i + 1); if (j > 0 && (!mieux || (h.des[mieux[0]] * 2 < force ? d > h.des[mieux[0]] : d < h.des[mieux[0]] && d * 2 >= force))) mieux = [i, j]; });
  return mieux;
}
export const autourDe = (e: Etat, h: Heros) => e.zombies.filter((b) => ecart(b, h) < 1.5 && voit(h, b));
export function ciblesEclat(e: Etat, h: Heros): Zombie[] {
  if (mage(h.id)) return [];
  if (h.id === 'nadia') return e.zombies.filter((b) => ecart(b, h) <= 3 && voit(h, b));
  if (h.id === 'marcel') return e.zombies.filter((b) => ecart(b, h) <= 7 && voit(h, b));
  if (h.id === 'ines') return e.zombies.filter((b) => !b.sonne && eclaire(e, b));
  return autourDe(e, h);
}
export function eclat(e: Etat, h: Heros, choisis: number[] = [], cible?: Zombie): Fait[] | null {
  const cibles = actif(h) && e.phase === 'jouer' ? ciblesEclat(e, h) : [];
  if (mage(h.id)) {
    const d = actif(h) && h.charge < chargeMax(h) ? double(h, choisis) : null;
    if (!d) return null;
    depenser(h, d); h.charge = chargeMax(h);
    return [{ t: 'eclat', qui: h.id, nom: HEROS[h.id].eclat.nom }];
  }
  const des = double(h, choisis, h.id === 'tiago' && cibles.length ? Math.max(...cibles.map((b) => resistance(e, b))) : 0);
  if (!des || !cibles.length || (h.id === 'marcel' && !cibles.includes(cible!))) return null;
  const force = h.des[des[0]] * 2 + (h.talent === 'fournil' ? 1 : 0);
  depenser(h, des);
  const faits: Fait[] = [{ t: 'eclat', qui: h.id, nom: HEROS[h.id].eclat.nom }];
  if (h.id === 'marcel') { faits.push({ t: 'tir', qui: h.id, cibles: [cible!.id], vers: { x: cible!.x, y: cible!.y } }); tuer(e, h, cible!, faits); }
  if (h.id === 'tiago') for (const b of cibles) blesser(e, h, b, force, faits);
  if (h.id === 'ines') for (const b of cibles) { b.sonne = true; faits.push({ t: 'sonne', id: b.id }); }
  if (h.id === 'nadia') for (const b of cibles.sort((p, q) => ecart(q, h) - ecart(p, h))) {
    const chemin: Case[] = [];
    for (let i = 0; i < 2; i++) {
      const n = voisines(b).filter((c) => !solide(c.x, c.y) && !occupe(e, c.x, c.y) && ecart(c, h) > ecart(b, h)).sort((p, q) => ecart(q, h) - ecart(p, h))[0];
      if (!n) break;
      b.x = n.x; b.y = n.y; chemin.push(n);
    }
    if (chemin.length) faits.push({ t: 'pousse', id: b.id, chemin });
  }
  return faits;
}

// Où un sort peut viser : cases (y * L + x) pour un lieu, positions des zombies pour une proie.
export function ciblesSort(e: Etat, h: Heros, id: SortId): Case[] {
  const toutes = Array.from({ length: L * H }, (_, k) => ({ x: k % L, y: Math.floor(k / L) }));
  if (id === 'trait') return e.zombies.filter((b) => ecart(b, h) <= 6 && voit(h, b));
  if (id === 'emprise') return e.zombies.filter((b) => ecart(b, h) <= 5 && voit(h, b) && proieDe(e, b));
  if (id === 'cercle') return toutes.filter((c) => ecart(c, h) <= 5 && voit(h, c));
  if (id === 'pas') return toutes.filter((c) => ecart(c, h) <= 6 && !solide(c.x, c.y) && !occupe(e, c.x, c.y) && !eclaire(e, c));
  if (id === 'aurore') return e.zombies.filter((b) => ecart(b, h) <= 5 && eclaire(e, b) && resistance(e, b) <= 4);
  return e.zombies.filter((b) => !b.sonne && ecart(b, h) <= 4);
}
const proieDe = (e: Etat, b: Zombie) => e.zombies.filter((x) => x !== b && touche(x, b) && resistance(e, x) <= resistance(e, b)).sort((x, y) => resistance(e, y) - resistance(e, x))[0];
export const forceTrait = (h: Heros) => 2 + (h.talent === 'ardeur' ? 2 : 0);
// Trait de braise : le plus petit dé qui achève la cible, sinon le plus fort.
const desTrait = (e: Etat, h: Heros, b: Zombie, choisis: number[]) => choisirDes(h, Math.max(1, resistance(e, b) - forceTrait(h)), choisis, true) ?? choisirDes(h, choisis.length ? 1 : Math.max(0, ...h.des), choisis, true);
export function peutLancer(e: Etat, h: Heros, id: SortId, choisis: number[] = []) {
  if (!actif(h) || e.phase !== 'jouer' || h.charge < SORTS[id].cout || !(choisirDes(h, 1, choisis, true) || (id === 'pas' && h.talent === 'passage'))) return false;
  return ciblesSort(e, h, id).length > 0;
}
export function lancerSort(e: Etat, h: Heros, id: SortId, choisis: number[] = [], vers?: Case): Fait[] | null {
  if (SORTS[id].qui !== h.id || !peutLancer(e, h, id, choisis)) return null;
  const cibles = ciblesSort(e, h, id), c = vers && cibles.find((q) => meme(q, vers)), b = c && e.zombies.find((q) => meme(q, c));
  if (SORTS[id].cible && !c) return null;
  const gratuit = id === 'pas' && h.talent === 'passage', des = gratuit ? [] : id === 'trait' ? desTrait(e, h, b!, choisis) : choisirDes(h, 1, choisis, true);
  if (!des) return null;
  const force = des.length ? h.des[des[0]] + forceTrait(h) : 0;
  depenser(h, des); h.charge -= SORTS[id].cout;
  const ou = c ? { x: c.x, y: c.y } : { x: h.x, y: h.y }, faits: Fait[] = [{ t: 'magie', qui: h.id, nom: SORTS[id].nom, vers: ou, sombre: h.id === 'anselme' }];
  if (id === 'trait') blesser(e, h, b!, force, faits);
  if (id === 'cercle') { e.feux.push({ ...ou, reste: 3 }); faits.push({ t: 'lumiere' }); }
  if (id === 'aurore') for (const x of cibles as Zombie[]) tuer(e, h, x, faits);
  if (id === 'pas') { h.x = ou.x; h.y = ou.y; faits.push({ t: 'saut', qui: h.id, vers: ou }); ramasser(e, h, faits); monter(e, h, faits); }
  if (id === 'emprise') { const p = proieDe(e, b!)!; faits.push({ t: 'mord', id: b!.id, vers: { x: p.x, y: p.y }, mal: 0 }); tuer(e, h, p, faits); b!.sonne = true; faits.push({ t: 'sonne', id: b!.id }); }
  if (id === 'glas') for (const x of cibles as Zombie[]) { x.sonne = true; faits.push({ t: 'sonne', id: x.id }); }
  return faits;
}

export const FOUILLE = 3, LAMPE = 4, RELEVER = 4;
export type Geste = { genre: 'fouiller' | 'allumer' | 'poser' | 'relever'; index: number; besoin: number; ou: Case };
// Ce que le héros peut faire de là où il se tient.
export function gestes(e: Etat, h: Heros): Geste[] {
  if (!actif(h) || e.phase !== 'jouer') return [];
  const g: Geste[] = [];
  if (!e.courant && h.sac.includes('fusible') && touche(h, TRANSFO)) g.push({ genre: 'poser', index: 0, besoin: 1, ou: TRANSFO });
  e.heros.forEach((x, i) => { if (x.sol && touche(h, x)) g.push({ genre: 'relever', index: i, besoin: RELEVER, ou: x }); });
  e.caisses.forEach((c, i) => { if (!c.ouverte && touche(h, c)) g.push({ genre: 'fouiller', index: i, besoin: FOUILLE, ou: c }); });
  e.lampes.forEach((l, i) => { if (!allumee(e, l) && (meme(h, l) || touche(h, l))) g.push({ genre: 'allumer', index: i, besoin: h.id === 'ines' ? 1 : LAMPE, ou: l }); });
  return g;
}
export function agir(e: Etat, h: Heros, g: Geste, choisis: number[] = []): Fait[] | null {
  if (!gestes(e, h).some((x) => x.genre === g.genre && x.index === g.index)) return null;
  const des = choisirDes(h, g.besoin, choisis, true);
  if (!des) return null;
  depenser(h, des);
  const faits: Fait[] = [];
  if (g.genre === 'fouiller') {
    e.caisses[g.index].ouverte = true;
    const objet = e.pioche.pop()!;
    if (objet === 'arme') { h.trouvee = tirerArme(e); faits.push({ t: 'arme', qui: h.id, caisse: g.index }); return faits; }
    h.sac.push(objet);
    faits.push({ t: 'trouve', qui: h.id, objet, caisse: g.index });
    if (objet === 'fusible') gagnerCran(h, 1, faits);
  } else if (g.genre === 'allumer') {
    e.lampes[g.index].reste = h.talent === 'duree' ? 5 : 3;
    faits.push({ t: 'lumiere' });
    gagnerCran(h, 1, faits);
  } else if (g.genre === 'relever') {
    const x = e.heros[g.index];
    x.sol = 0; x.pv = 2;
    faits.push({ t: 'soin', qui: x.id });
  } else {
    while (h.sac.includes('fusible')) { h.sac.splice(h.sac.indexOf('fusible'), 1); e.fusibles++; }
    faits.push({ t: 'pose', nombre: e.fusibles });
    if (e.fusibles >= 3) {
      e.courant = true;
      for (const l of e.lampes) l.reste = 0;
      annoncer(e);
      faits.push({ t: 'courant' });
      for (const x of e.heros) if (actif(x)) monter(e, x, faits);
    }
  }
  return faits;
}

export function utiliser(e: Etat, h: Heros, objet: Objet, vers?: Case): Fait[] | null {
  const i = h.sac.indexOf(objet);
  if (i < 0 || !actif(h) || e.phase !== 'jouer') return null;
  const faits: Fait[] = [];
  if (objet === 'trousse') {
    const x = e.heros.filter((q) => actif(q) && (q === h || touche(q, h)) && q.pv < pvMax(e, q)).sort((a, b) => a.pv - b.pv)[0];
    if (!x) return null;
    x.pv = Math.min(pvMax(e, x), x.pv + 2);
    faits.push({ t: 'soin', qui: x.id });
  } else if (objet === 'cafe') { h.des.push(6); }
  else if (objet === 'bengale') { e.feux.push({ x: h.x, y: h.y, reste: 3 }); faits.push({ t: 'lumiere' }); }
  else if (objet === 'petard') {
    if (!vers || ecart(h, vers) > 5 || !voit(h, vers)) return null;
    faits.push({ t: 'boum', vers });
    for (const b of e.zombies.filter((b) => ecart(b, vers) < 1.5 && voit(vers, b))) blesser(e, h, b, 5, faits);
  } else return null;
  h.sac.splice(i, 1);
  return faits;
}

function distances(cibles: Case[]): Int16Array {
  const d = new Int16Array(L * H).fill(999);
  let bord = cibles;
  for (const c of cibles) d[cle(c.x, c.y)] = 0;
  while (bord.length) {
    const suite: Case[] = [];
    for (const c of bord) for (const n of voisines(c)) {
      if (d[cle(n.x, n.y)] < 999 || solide(n.x, n.y)) continue;
      d[cle(n.x, n.y)] = d[cle(c.x, c.y)] + 1;
      suite.push(n);
    }
    bord = suite;
  }
  return d;
}

// Fin du tour des joueurs : les zombies avancent, mordent, puis d'autres arrivent.
export function tourDesZombies(e: Etat): Fait[] {
  const faits: Fait[] = [];
  const vivants = () => e.heros.filter(actif);
  let vers = distances(vivants());
  for (const b of [...e.zombies].sort((p, q) => vers[cle(p.x, p.y)] - vers[cle(q.x, q.y)])) {
    if (!vivants().length) break;
    if (b.sonne) { b.sonne = false; continue; }
    const info = ZOMBIES[b.sorte];
    // sorciers : la lumière les prive de magie
    if (b.sorte === 'murmure' && !eclaire(e, b)) {
      const proie = vivants().filter((h) => ecart(h, b) <= 5 && voit(b, h) && !h.maudit).sort((p, q) => ecart(p, b) - ecart(q, b))[0];
      if (proie) { proie.maudit = 1; faits.push({ t: 'magie', id: b.id, nom: 'Malédiction', vers: { x: proie.x, y: proie.y }, sombre: true }, { t: 'maudit', qui: proie.id }); continue; }
      const trou = voisines(b).find((c) => !solide(c.x, c.y) && !occupe(e, c.x, c.y));
      if (trou && e.tour % 2 && e.zombies.length < 26) { const n = { id: e.suivant++, sorte: 'trainard' as Sorte, ...trou, sonne: false }; e.zombies.push(n); faits.push({ t: 'magie', id: b.id, nom: 'Rappel', vers: trou, sombre: true }, { t: 'sort', id: n.id }); }
    }
    if (b.sorte === 'passeur' && vers[cle(b.x, b.y)] > 2 && !eclaire(e, b)) {
      const trou = vivants().filter((h) => ecart(h, b) <= 9).sort((p, q) => ecart(p, b) - ecart(q, b)).flatMap((h) => voisines(h)).find((c) => !solide(c.x, c.y) && !occupe(e, c.x, c.y) && !eclaire(e, c));
      if (trou) { b.x = trou.x; b.y = trou.y; faits.push({ t: 'saut', id: b.id, vers: { ...trou } }); continue; }
    }
    const lampes = b.sorte === 'souffleur' ? e.lampes.filter((l) => allumee(e, l)) : [];
    const carte = lampes.length && vers[cle(b.x, b.y)] > 1 ? distances(lampes) : vers;
    const colle = carte === vers && vers[cle(b.x, b.y)] === 1; // déjà au contact : il mord sans bouger
    const chemin: Case[] = [];
    for (let p = info.pas - (eclaire(e, b) ? 1 : 0); p > 0 && !colle; p--) {
      const ici = carte[cle(b.x, b.y)];
      if (ici <= (carte === vers ? 1 : 0)) break;
      const n = voisines(b).filter((c) => !solide(c.x, c.y) && !occupe(e, c.x, c.y) && carte[cle(c.x, c.y)] <= ici && !chemin.some((q) => meme(q, c))).sort((p1, q1) => carte[cle(p1.x, p1.y)] - carte[cle(q1.x, q1.y)])[0];
      if (!n) break;
      b.x = n.x; b.y = n.y;
      chemin.push(n);
    }
    if (chemin.length) faits.push({ t: 'avance', id: b.id, chemin });
    const l = b.sorte === 'souffleur' ? e.lampes.findIndex((q) => allumee(e, q) && (meme(q, b) || touche(q, b))) : -1;
    if (l >= 0) { e.lampes[l].reste = e.courant ? -2 : 0; faits.push({ t: 'souffle', id: b.id, lampe: l }); continue; }
    // Arriver au contact coûte le souffle : seuls les Cavaleurs mordent dans la foulée.
    if (!colle && b.sorte !== 'cavaleur') continue;
    const proie = vivants().filter((h) => touche(h, b)).sort((p, q) => p.pv - q.pv)[0];
    if (!proie) continue;
    const mal = info.mal - (proie.talent === 'cuir' && proie.garde ? 1 : 0);
    proie.garde = false;
    proie.pv = Math.max(0, proie.pv - mal);
    faits.push({ t: 'mord', id: b.id, qui: proie.id, mal });
    if (!proie.pv) { proie.sol = 4; faits.push({ t: 'tombe', qui: proie.id }); vers = distances(vivants()); }
  }

  if (--e.vague <= 0) { // la vague : deux dés, un tableau
    e.vague = RYTHME;
    const des: [number, number] = [1 + Math.floor(hasard(e) * 6), 1 + Math.floor(hasard(e) * 6)], v = vagueDe(des[0] + des[1] + elan(e));
    faits.push({ t: 'vague', des, nom: v.nom, texte: v.texte });
    if (v.min === 12 && !e.courant) { for (const l of e.lampes) l.reste = 0; faits.push({ t: 'noir' }); }
    const portes = melange(e, [0, 1, 2, 3]).slice(0, 2), n = Math.max(1, Math.round(poids(e) * v.force * (2.6 + e.tour * 0.35)));
    for (let i = 0; i < n; i++) e.annonce[portes[i % 2]].push(i === 0 ? v.sortes[0] : v.sortes[v.min >= 10 ? 1 + Math.floor(hasard(e) * (v.sortes.length - 1)) : Math.floor(hasard(e) * v.sortes.length)]);
    if (v.min === 10 && n > 4) e.annonce[portes[1]].push('vigile');
  }

  BOUCHES.forEach((bouche, i) => {
    let liste = e.annonce[i];
    if (eclaire(e, bouche)) liste = liste.slice(0, Math.ceil(liste.length / 2)); // la lumière en retient la moitié
    for (const sorte of liste) {
      if (e.zombies.length >= 26) break;
      const d = distances([bouche]);
      const libre = Array.from(d.keys()).filter((k) => d[k] < 4 && !interieur(k % L, Math.floor(k / L)) && !occupe(e, k % L, Math.floor(k / L))).sort((p, q) => d[p] - d[q])[0];
      if (libre === undefined) continue;
      const b = { id: e.suivant++, sorte, x: libre % L, y: Math.floor(libre / L) };
      e.zombies.push(b);
      faits.push({ t: 'sort', id: b.id });
    }
  });

  for (const l of e.lampes) if (!e.courant && l.reste > 0) l.reste--; else if (e.courant && l.reste < 0) l.reste++;
  for (const f of e.feux) f.reste--;
  e.feux = e.feux.filter((f) => f.reste > 0);
  for (const h of e.heros) if (h.sol && --h.sol === 0) { h.sol = 1; finir(e, false, `${HEROS[h.id].nom} n’a pas été relevé à temps.`.replace('relevé', h.id === 'nadia' || h.id === 'ines' ? 'relevée' : 'relevé'), faits); return faits; }
  if (!vivants().length) { finir(e, false, 'Toute l’équipe est à terre.', faits); return faits; }
  if (e.tour >= dernierTour(e)) { finir(e, false, 'Trop tard : le dernier bus est parti sans vous.', faits); return faits; }
  e.tour++;
  for (const h of e.heros) h.des = [];
  e.phase = 'lancer';
  annoncer(e);
  return faits;
}
