// Les intérieurs à découvrir (tâche 46) : qui s'y cache, ce qu'on entend du dehors, et ce qui se passe quand un héros y entre.
// Le contenu est fixé au début par la graine, sur un hasard à part : l'indice dit donc toujours vrai. Un intérieur se découvre une seule fois,
// quelle que soit l'entrée : porte, mur percé ou cheminée. Refermer puis rouvrir ne change rien.
import { dedans, debout, ENNEMIS, gain, interieur, libre, lumiere, MAX, onde, P, pose, type Etat, type Fait, type Heros } from './regles';
/** `connu` : un héros s'est assez approché pour entendre. `liste` : les Éteints cachés, vidée à la découverte. */
export interface Lieu { vu: boolean; connu: boolean; liste: string[] }
export const INDICES = ['silence', 'ça remue', 'ça grouille'];
/** Cases de marche, portes barricadées comprises, d'où l'on entend ce qui bouge dedans. */
const OREILLE = 3;
const TROUPES = [[], ['mouche', 'escarbille'], ['cireux', 'mouche', 'escarbille', 'mouche']];
/** Remplit chaque intérieur : un quart sont vides, près de la moitié peu peuplés, les autres dangereux. */
export function peuple(graine: number, equipe: number, plus: number): Lieu[] {
  let s = (graine ^ 0x1D0E5) >>> 0; const tire = (n: number) => { s = (s + 0x6D2B79F5) >>> 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) % n; };
  return P.noires.map(() => { const d = tire(100), n = d < 25 ? 0 : d < 70 ? 1 : 2, liste: string[] = []; let points = n && Math.max(n, n * equipe + plus * Math.ceil(equipe / 2)); for (let i = 0; points > 0; i++) { let t = TROUPES[n][i % TROUPES[n].length]; if (ENNEMIS[t].val > points) t = 'mouche'; points -= ENNEMIS[t].val; liste.push(t); } return { vu: false, connu: false, liste }; });
}
/** 0 : vide, 1 : au plus un point de danger par héros, 2 : davantage. */
export const niveauLieu = (E: Etat, q: Lieu) => { const n = q.liste.reduce((t, x) => t + ENNEMIS[x].val, 0); return !n ? 0 : n <= E.heros.length ? 1 : 2; };
/** Les héros assez proches d'un intérieur inconnu entendent ce qui s'y cache. */
export function ecoute(E: Etat) {
  if (E.lieux.every((q) => q.vu || q.connu)) return; const d = onde(...E.heros.filter(debout).map((h) => h.c));
  for (let c = 0; c < d.length; c++) if (d[c] <= OREILLE && dedans(c)) E.lieux[interieur(c)].connu = true;
}
/** Cases où un Éteint caché peut surgir : libres, dans cet intérieur, jamais à côté d'un héros ; les plus sombres puis les plus éloignées d'abord. */
export function surgir(E: Etat, i: number) {
  const d = onde(...E.heros.filter((h) => !h.sorti).map((h) => h.c)), l = Array.from(d, (_, c) => c).filter((c) => interieur(c) === i && libre(E, c) && d[c] > 1 && d[c] < 999);
  return l.sort((a, b) => lumiere(E, a) - lumiere(E, b) || d[b] - d[a] || a - b);
}
/** À appeler après chaque déplacement d'un héros, ou avec la case qu'il vient d'ouvrir en perçant un mur. */
export function decouvre(E: Etat, h: Heros, F: Fait[], ouverte = h.c) {
  for (const i of new Set([interieur(h.c), interieur(ouverte)])) {
    const q = E.lieux[i]; if (!q || q.vu) continue; q.vu = q.connu = true; gain(h, 'lieu'); const sortis: Fait[] = [];
    for (const t of q.liste) { const c = surgir(E, i)[0]; if (c === undefined || E.ennemis.length >= MAX) break; pose(E, t, c, sortis).repondu = true; }
    q.liste = []; F.push({ t: 'lieu', i, h: h.id, n: sortis.length }, ...sortis);
  }
  ecoute(E);
}
