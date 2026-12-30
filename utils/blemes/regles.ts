// Rue des Blêmes : les règles, sans affichage. L'état est un simple objet JSON (sauvegarde et annulation faciles).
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

export type HerosId = 'nadia' | 'marcel' | 'ines' | 'tiago';
export const HEROS: Record<HerosId, { nom: string; metier: string; arme: string; don: string; don2: string; couleur: string }> = {
  nadia: { nom: 'Nadia', metier: 'Conductrice du bus de nuit', arme: 'Clé en croix', don: 'Avance de 4 cases par dé au lieu de 3.', don2: 'Avance de 5 cases par dé.', couleur: '#f2b134' },
  marcel: { nom: 'Marcel', metier: 'Champion de pétanque', arme: 'Boules en acier', don: 'Tire à distance, jusqu’à 5 cases.', don2: '+1 sur tous ses tirs.', couleur: '#e4572e' },
  ines: { nom: 'Inès', metier: 'Électricienne', arme: 'Perche isolante', don: 'Rallume un lampadaire avec n’importe quel dé, et frappe à 2 cases.', don2: 'Ses lampadaires tiennent 2 tours de plus.', couleur: '#38b6a5' },
  tiago: { nom: 'Tiago', metier: 'Boulanger', arme: 'Pelle à pain', don: 'Le surplus de son coup touche un autre Blême voisin.', don2: '+1 sur tous ses coups.', couleur: '#8f7cf0' },
};
export const ORDRE: HerosId[] = ['nadia', 'marcel', 'ines', 'tiago'];

export type Sorte = 'trainard' | 'cavaleur' | 'souffleur';
export const BLEMES: Record<Sorte, { nom: string; dur: number; pas: number; mal: number; cran: number; texte: string }> = {
  trainard: { nom: 'Traînard', dur: 4, pas: 2, mal: 1, cran: 1, texte: 'Lent, mais jamais seul.' },
  cavaleur: { nom: 'Cavaleur', dur: 3, pas: 4, mal: 1, cran: 1, texte: 'Fragile et très rapide.' },
  souffleur: { nom: 'Souffleur', dur: 9, pas: 2, mal: 2, cran: 3, texte: 'Énorme. Il éteint les lampadaires et frappe pour 2.' },
};

export type Objet = 'fusible' | 'trousse' | 'cafe' | 'bengale' | 'petard' | 'club' | 'rollers' | 'lancepierre';
export const OBJETS: Record<Objet, { nom: string; texte: string; usage: 'garde' | 'clic' | 'cible' }> = {
  fusible: { nom: 'Fusible', texte: 'À poser dans le transformateur. Il en faut trois.', usage: 'garde' },
  trousse: { nom: 'Trousse de secours', texte: 'Rend 2 cœurs au plus blessé, toi ou un voisin.', usage: 'clic' },
  cafe: { nom: 'Thermos de café', texte: 'Ajoute un dé de 6 pour ce tour.', usage: 'clic' },
  bengale: { nom: 'Feu de Bengale', texte: 'Éclaire autour de toi pendant 3 tours.', usage: 'clic' },
  petard: { nom: 'Pétard géant', texte: 'Force 4 sur une case et tout autour, à 5 cases maximum.', usage: 'cible' },
  club: { nom: 'Club de golf', texte: '+2 sur tes coups au contact, pour toute la partie.', usage: 'garde' },
  rollers: { nom: 'Rollers', texte: '+1 case par déplacement, pour toute la partie.', usage: 'garde' },
  lancepierre: { nom: 'Lance-pierre', texte: 'Permet de tirer à 4 cases.', usage: 'garde' },
};

export type Niveau = 'balade' | 'nuit' | 'cauchemar';
export const NIVEAUX: Record<Niveau, { nom: string; texte: string; coeurs: number; flux: number; tours: number }> = {
  balade: { nom: 'Petite nuit', texte: 'Pour découvrir', coeurs: 5, flux: 0.5, tours: 22 },
  nuit: { nom: 'Nuit noire', texte: 'Le jeu normal', coeurs: 4, flux: 1.1, tours: 17 },
  cauchemar: { nom: 'Nuit blanche', texte: 'Pour les habitués', coeurs: 3, flux: 1.9, tours: 15 },
};

export interface Case { x: number; y: number }
export interface Heros extends Case { id: HerosId; joueur: string; pv: number; des: number[]; sac: Objet[]; cran: number; sol: number; monte: boolean }
export interface Bleme extends Case { id: number; sorte: Sorte }
export interface Etat {
  niveau: Niveau; tour: number; phase: 'lancer' | 'jouer' | 'fin'; gagne: boolean; raison: string; graine: number; suivant: number;
  heros: Heros[]; blemes: Bleme[]; lampes: (Case & { reste: number })[]; feux: (Case & { reste: number })[];
  caisses: (Case & { ouverte: boolean })[]; pioche: Objet[]; fusibles: number; courant: boolean; annonce: Sorte[][]; tues: number;
}
export type Fait =
  | { t: 'marche'; qui: HerosId; chemin: Case[] } | { t: 'coup' | 'tir'; qui: HerosId; cibles: number[]; vers: Case }
  | { t: 'mort'; id: number } | { t: 'trouve'; qui: HerosId; objet: Objet; caisse: number } | { t: 'lumiere' } | { t: 'boum'; vers: Case }
  | { t: 'pose'; nombre: number } | { t: 'courant' } | { t: 'soin'; qui: HerosId } | { t: 'monte'; qui: HerosId } | { t: 'cran'; qui: HerosId; niveau: number }
  | { t: 'avance'; id: number; chemin: Case[] } | { t: 'mord'; id: number; qui: HerosId; mal: number } | { t: 'tombe'; qui: HerosId }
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
export const resistance = (e: Etat, b: Bleme) => Math.max(1, BLEMES[b.sorte].dur - (eclaire(e, b) ? 2 : 0));
export const niveauHeros = (h: Heros) => (h.cran >= 12 ? 3 : h.cran >= 5 ? 2 : 1);
export const nbDes = (h: Heros) => (niveauHeros(h) === 3 ? 5 : 4);
// Le bus n'attend pas toute la nuit : une équipe réduite a un peu plus de temps.
export const dernierTour = (e: Etat) => NIVEAUX[e.niveau].tours + (4 - e.heros.length) * 2;
export const pvMax = (e: Etat) => NIVEAUX[e.niveau].coeurs;
export const actif = (h: Heros) => !h.sol && !h.monte;
export const trouve = (e: Etat, id: HerosId) => e.heros.find((h) => h.id === id)!;

export function nouvellePartie(equipe: { id: HerosId; joueur: string }[], niveau: Niveau, graine: number): Etat {
  const e: Etat = {
    niveau, tour: 1, phase: 'lancer', gagne: false, raison: '', graine, suivant: 1,
    heros: equipe.map((q, i) => ({ ...q, ...DEPART[i], pv: NIVEAUX[niveau].coeurs, des: [], sac: [], cran: 0, sol: 0, monte: false })),
    blemes: [], lampes: LAMPES.map((l, i) => ({ ...l, reste: i === 4 ? 3 : 0 })), feux: [],
    caisses: CAISSES.map((c) => ({ ...c, ouverte: false })), pioche: [], fusibles: 0, courant: false, annonce: [], tues: 0,
  };
  const reste = melange<Objet>(e, ['trousse', 'trousse', 'cafe', 'bengale', 'petard', 'club', 'rollers', 'lancepierre']).slice(0, 7);
  e.pioche = melange<Objet>(e, ['fusible', 'fusible', 'fusible', ...reste]);
  for (const [x, y] of [[4, 5], [13, 3], [7, 3], [2, 6], [5, 9]]) e.blemes.push({ id: e.suivant++, sorte: 'trainard', x, y });
  annoncer(e);
  return e;
}

// Annonce les sorties du prochain tour : les joueurs voient d'où viendra la horde.
function annoncer(e: Etat) {
  const taille = NIVEAUX[e.niveau].flux * (0.1 + e.heros.length * 0.3) * (1.6 + e.tour * 0.4) + (e.courant ? 2 : 0);
  let n = Math.floor(taille + hasard(e));
  e.annonce = BOUCHES.map(() => []);
  const gros = e.tour % 3 === 2;
  while (n-- > 0) {
    const b = Math.floor(hasard(e) * BOUCHES.length);
    e.annonce[b].push(hasard(e) < Math.min(0.4, 0.08 + e.tour * 0.03) ? 'cavaleur' : 'trainard');
  }
  if (gros) e.annonce[Math.floor(hasard(e) * BOUCHES.length)].unshift('souffleur');
}

export function lancer(e: Etat) {
  for (const h of e.heros) h.des = actif(h) ? Array.from({ length: nbDes(h) }, () => 1 + Math.floor(hasard(e) * 6)).sort() : [];
  e.phase = 'jouer';
}

const occupe = (e: Etat, x: number, y: number, sauf?: Heros) => e.heros.some((h) => h !== sauf && !h.monte && h.x === x && h.y === y) || e.blemes.some((b) => b.x === x && b.y === y);
export const allonge = (h: Heros) => (h.id === 'nadia' ? (niveauHeros(h) > 1 ? 5 : 4) : 3) + h.sac.filter((o) => o === 'rollers').length;

// Cases atteignables avec un dé, et le chemin pour y aller. On passe à côté des amis, jamais à travers un Blême.
export function portee(e: Etat, h: Heros): Map<number, Case[]> {
  const vus = new Map<number, Case[]>([[cle(h.x, h.y), []]]);
  let bord: Case[] = [h];
  for (let d = 0; d < allonge(h); d++) {
    const suite: Case[] = [];
    for (const c of bord) for (const n of voisines(c)) {
      if (vus.has(cle(n.x, n.y)) || solide(n.x, n.y) || e.blemes.some((b) => meme(b, n))) continue;
      vus.set(cle(n.x, n.y), [...vus.get(cle(c.x, c.y))!, n]);
      suite.push(n);
    }
    bord = suite;
  }
  for (const [k] of vus) if (occupe(e, k % L, Math.floor(k / L))) vus.delete(k);
  return vus;
}

export function attaque(e: Etat, h: Heros, b: Bleme): { genre: 'coup' | 'tir'; bonus: number } | null {
  const d = Math.abs(h.x - b.x) + Math.abs(h.y - b.y);
  const contact = touche(h, b) || (h.id === 'ines' && d === 2 && (h.x === b.x || h.y === b.y) && voit(h, b));
  if (contact) return { genre: 'coup', bonus: (h.sac.includes('club') ? 2 : 0) + (h.id === 'tiago' && niveauHeros(h) > 1 ? 1 : 0) + (h.id === 'marcel' && niveauHeros(h) > 1 ? 1 : 0) };
  const loin = Math.max(h.id === 'marcel' ? 5 : 0, h.sac.includes('lancepierre') ? 4 : 0);
  if (loin && ecart(h, b) <= loin && voit(h, b)) return { genre: 'tir', bonus: h.id === 'marcel' && niveauHeros(h) > 1 ? 1 : 0 };
  return null;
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
  if (niveauHeros(h) > avant) faits.push({ t: 'cran', qui: h.id, niveau: niveauHeros(h) });
}
function tuer(e: Etat, h: Heros, b: Bleme, faits: Fait[]) {
  e.blemes = e.blemes.filter((x) => x.id !== b.id);
  e.tues++;
  faits.push({ t: 'mort', id: b.id });
  gagnerCran(h, BLEMES[b.sorte].cran, faits);
}

export function marcher(e: Etat, h: Heros, vers: Case, choisis: number[] = []): Fait[] | null {
  const chemin = portee(e, h).get(cle(vers.x, vers.y));
  const des = choisirDes(h, 1, choisis, true);
  if (!chemin?.length || !des || !actif(h)) return null;
  depenser(h, des);
  h.x = vers.x; h.y = vers.y;
  const faits: Fait[] = [{ t: 'marche', qui: h.id, chemin }];
  monter(e, h, faits);
  return faits;
}
function monter(e: Etat, h: Heros, faits: Fait[]) {
  if (!e.courant || !ARRET.some((a) => meme(a, h))) return;
  h.monte = true; h.des = [];
  faits.push({ t: 'monte', qui: h.id });
  if (e.heros.every((x) => x.monte)) finir(e, true, 'Le dernier bus est parti, et personne n’est resté derrière.', faits);
}
function finir(e: Etat, gagne: boolean, raison: string, faits: Fait[]) { e.phase = 'fin'; e.gagne = gagne; e.raison = raison; faits.push({ t: 'fin' }); }

export function frapper(e: Etat, h: Heros, b: Bleme, choisis: number[] = []): Fait[] | null {
  const a = actif(h) ? attaque(e, h, b) : null;
  if (!a) return null;
  const besoin = resistance(e, b) - a.bonus;
  const des = choisirDes(h, Math.max(1, besoin), choisis);
  if (!des) return null;
  let surplus = des.reduce((t, i) => t + h.des[i], 0) - besoin;
  depenser(h, des);
  const faits: Fait[] = [{ t: a.genre, qui: h.id, cibles: [b.id], vers: { x: b.x, y: b.y } }];
  tuer(e, h, b, faits);
  if (h.id === 'tiago' && a.genre === 'coup') {
    for (;;) {
      const autre = e.blemes.filter((x) => touche(h, x) && resistance(e, x) <= surplus).sort((x, y) => resistance(e, y) - resistance(e, x))[0];
      if (!autre) break;
      surplus -= resistance(e, autre);
      tuer(e, h, autre, faits);
    }
  }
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
    h.sac.push(objet);
    faits.push({ t: 'trouve', qui: h.id, objet, caisse: g.index });
    if (objet === 'fusible') gagnerCran(h, 1, faits);
  } else if (g.genre === 'allumer') {
    e.lampes[g.index].reste = h.id === 'ines' && niveauHeros(h) > 1 ? 5 : 3;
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
    const x = e.heros.filter((q) => actif(q) && (q === h || touche(q, h)) && q.pv < pvMax(e)).sort((a, b) => a.pv - b.pv)[0];
    if (!x) return null;
    x.pv = Math.min(pvMax(e), x.pv + 2);
    faits.push({ t: 'soin', qui: x.id });
  } else if (objet === 'cafe') { h.des.push(6); }
  else if (objet === 'bengale') { e.feux.push({ x: h.x, y: h.y, reste: 3 }); faits.push({ t: 'lumiere' }); }
  else if (objet === 'petard') {
    if (!vers || ecart(h, vers) > 5 || !voit(h, vers)) return null;
    faits.push({ t: 'boum', vers });
    for (const b of e.blemes.filter((b) => ecart(b, vers) < 1.5 && voit(vers, b) && resistance(e, b) <= 4)) tuer(e, h, b, faits);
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

// Fin du tour des joueurs : les Blêmes avancent, mordent, puis d'autres arrivent.
export function tourDesBlemes(e: Etat): Fait[] {
  const faits: Fait[] = [];
  const vivants = () => e.heros.filter(actif);
  let vers = distances(vivants());
  for (const b of [...e.blemes].sort((p, q) => vers[cle(p.x, p.y)] - vers[cle(q.x, q.y)])) {
    if (!vivants().length) break;
    const info = BLEMES[b.sorte];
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
    proie.pv = Math.max(0, proie.pv - info.mal);
    faits.push({ t: 'mord', id: b.id, qui: proie.id, mal: info.mal });
    if (!proie.pv) { proie.sol = 4; faits.push({ t: 'tombe', qui: proie.id }); vers = distances(vivants()); }
  }

  BOUCHES.forEach((bouche, i) => {
    let liste = e.annonce[i];
    if (eclaire(e, bouche)) liste = liste.slice(0, 1); // la lumière les retient
    for (const sorte of liste) {
      if (e.blemes.length >= 26) break;
      const d = distances([bouche]);
      const libre = Array.from(d.keys()).filter((k) => d[k] < 4 && !interieur(k % L, Math.floor(k / L)) && !occupe(e, k % L, Math.floor(k / L))).sort((p, q) => d[p] - d[q])[0];
      if (libre === undefined) continue;
      const b = { id: e.suivant++, sorte, x: libre % L, y: Math.floor(libre / L) };
      e.blemes.push(b);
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
