// La campagne : huit missions à la suite, avec les niveaux, le sac, les blessures et la sauvegarde. Tout est en JSON, aucune image ni 3D ici.
import { HEROS, niveau, placesSac, auSac, nouvelle, pvMax, type Difficulte, type Etat, type Heros } from './regles';
import { commenceMission, MISSIONS } from './missions';
import type { Piece } from './equipement';
import { PALIERS } from './voies';

export const CLE_CAMPAGNE = 'horde-campagne-v1';
/** Ce qu'un héros garde d'une mission à l'autre. */
export interface FicheHeros { xp: number; voie: string | null; perso: Piece[]; sac: Piece[]; main: number; gauche: number; corps: number; eclats: string[]; blessure: 0 | 1 | 2 }
export interface Ligne { id: number; gagne: boolean; rondes: number; s: number; n: number; bonus: boolean }
export interface Campagne { v: 1; /** 2 : expérience comptée par dizaines. */ echelle?: 2; etape: number; defaites: number; equipe: string[]; difficulte: Difficulte; soin: string | null; heros: Record<string, FicheHeros>; journal: Ligne[]; partie: { E: Etat; s: number } | null; dernier: Bilan | null }
/** Ce que la dernière mission a rapporté, montré au refuge. */
export interface Bilan { id: number; gagne: boolean; xp: Record<string, number>; niveaux: string[]; bonus: string | null; cause: Etat['fin'] }

/** Au-delà du dernier niveau, chaque palier donne un éclat de lueur : un petit avantage définitif, au choix. */
export const PAS_ECLAT = 150;
export const ECLATS: Record<string, { nom: string; texte: string; max: number }> = {
  coeur: { nom: 'Lueur tenace', texte: '1 cœur de plus.', max: 2 },
  poche: { nom: 'Grande poche', texte: '1 place de plus dans le sac.', max: 1 },
  garde: { nom: 'Veilleur', texte: 'Commence chaque mission avec 2 points de bouclier.', max: 1 },
  fiole: { nom: 'Réserve de lueur', texte: "Commence chaque mission avec un bocal de lueur, s'il a la place.", max: 1 },
};
const dus = (xp: number) => Math.min(5, Math.max(0, Math.floor((xp - PALIERS[3]) / PAS_ECLAT)));
export const eclatsAChoisir = (f: FicheHeros) => Math.max(0, dus(f.xp) - f.eclats.length);
export function prendEclat(C: Campagne, id: string, e: string) { const f = C.heros[id]; if (!f || C.partie || !ECLATS[e] || !eclatsAChoisir(f) || f.eclats.filter((q) => q === e).length >= ECLATS[e].max) return false; f.eclats.push(e); return true; }
/** Points qu'il faut pour la prochaine récompense, et ce qu'elle est. */
export function prochain(f: FicheHeros): { a: number; quoi: string } | null { const n = PALIERS.filter((p) => f.xp >= p).length; if (n < 4) return { a: PALIERS[n], quoi: `niveau ${n + 1}` }; const d = dus(f.xp); return d >= 5 ? null : { a: PALIERS[3] + PAS_ECLAT * (d + 1), quoi: 'éclat de lueur' }; }

const neuve = (): FicheHeros => ({ xp: 0, voie: null, perso: [], sac: [], main: 0, gauche: 0, corps: 0, eclats: [], blessure: 0 });
export const nouvelleCampagne = (equipe: string[], difficulte: Difficulte): Campagne => ({ v: 1, echelle: 2, etape: 1, defaites: 0, equipe: [...equipe], difficulte, soin: null, heros: Object.fromEntries(Object.keys(HEROS).map((id) => [id, neuve()])), journal: [], partie: null, dernier: null });
export const finie = (C: Campagne) => C.etape > MISSIONS.length;
export const pvDepart = (C: Campagne, id: string) => { const f = C.heros[id]; return Math.max(1, pvMax({ id, eclats: f.eclats } as Heros) - (C.soin === id ? 0 : f.blessure)); };
/** Un seul soin à l'infirmerie entre deux missions. */
export const soigneAuRefuge = (C: Campagne, id: string) => { if (!C.partie && C.heros[id]?.blessure) C.soin = C.soin === id ? null : id; };
/** La voie se change librement au refuge, jamais pendant une mission. */
export const changeVoie = (C: Campagne, id: string, voie: string) => { const f = C.heros[id]; if (!C.partie && niveau(f as unknown as Heros) > 1) f.voie = voie; };

/** Prépare la mission : l'état du moteur, avec ce que chaque héros a gardé. */
export function depart(C: Campagne, id: number, graine: number): Etat {
  const E = nouvelle(MISSIONS[id - 1].plateau, C.equipe, graine, 0, C.difficulte), outils = E.heros.flatMap((h) => h.sac.splice(0));
  for (const h of E.heros) {
    const f = C.heros[h.id], n = new Map<number, number>(), copie = (p: Piece): Piece => { const q = { ...p, n: E.pieces++, usure: 0 }; n.set(p.n, q.n); return q; };
    h.xp = f.xp; h.eclats = [...f.eclats]; h.voie = niveau(h) > 1 ? f.voie : null;
    if (f.perso.length) { h.perso = f.perso.map(copie); h.sac = f.sac.map(copie); h.main = n.get(f.main) ?? h.perso[0].n; h.gauche = n.get(f.gauche) ?? 0; h.corps = n.get(f.corps) ?? 0; }
    h.pv = pvDepart(C, h.id); if (f.eclats.includes('garde')) h.bouclier = 2;
  }
  // le refuge prête les planches et la barre à brèche quand personne n'en a
  for (const o of outils) { if (E.heros.some((h) => h.sac.some((p) => p.id === o.id))) continue; const h = [...E.heros].sort((a, b) => place(b) - place(a))[0]; if (place(h) > 0) h.sac.push(o); }
  for (const h of E.heros) if (h.eclats?.includes('fiole') && place(h) > 0) h.sac.push({ n: E.pieces++, id: 'bocal-lueur', el: 'neutre', rang: 0, usure: 0 });
  return commenceMission(E, id);
}
const place = (h: Heros) => placesSac(h) - auSac(h);

/** Range la mission finie. L'expérience est acquise dès qu'elle tombe, même dans une mission perdue ; seul le sac redevient celui d'avant. */
export function bilan(C: Campagne, E: Etat, s: number): Bilan {
  const id = E.mission!.id, gagne = E.fin === 'gagne', B: Bilan = { id, gagne, xp: {}, niveaux: [], bonus: E.bonus?.verse ? E.bonus.bilan ?? '' : null, cause: E.fin }; let total = 0;
  for (const f of Object.values(C.heros)) f.blessure = 0; C.soin = null;
  for (const h of E.heros) {
    const f = C.heros[h.id], n = niveau(f as unknown as Heros), plus = Math.max(0, h.xp - f.xp); f.xp += plus; total += plus; B.xp[h.id] = plus; f.voie = h.voie ?? f.voie;
    if (gagne) { f.perso = h.perso; f.sac = h.sac; f.main = h.main; f.gauche = h.gauche; f.corps = h.corps; }
    if (niveau(f as unknown as Heros) > n) B.niveaux.push(h.id);
  }
  // ceux qui sont restés au refuge apprennent en écoutant les autres
  const banc = Math.floor(total / E.heros.length / 2); for (const [q, f] of Object.entries(C.heros)) if (!E.heros.some((h) => h.id === q)) { const n = niveau(f as unknown as Heros); f.xp += banc; if (banc) B.xp[q] = banc; if (niveau(f as unknown as Heros) > n) B.niveaux.push(q); }
  C.defaites = gagne ? 0 : C.defaites + 1; if (C.defaites < 2) for (const h of E.heros) C.heros[h.id].blessure = h.terre || h.sorti || h.pv <= 0 ? 2 : h.releveCetteMission ? 1 : 0;
  C.journal.unshift({ id, gagne, rondes: E.ronde, s: Math.round(s), n: E.heros.length, bonus: !!E.bonus?.verse }); C.journal.length = Math.min(C.journal.length, 40); if (gagne && id === C.etape) C.etape++; C.partie = null; C.dernier = B; return JSON.parse(JSON.stringify(B));
}
/** Une sauvegarde d'avant le 01/01/2027 comptait par unités : même niveau, même avancée dans le niveau, mêmes éclats. */
const convertit = (xp: number) => { const V = [0, 8, 22, 42]; for (let i = 3; i >= 0; i--) if (xp >= V[i]) return Math.ceil(PALIERS[i] + (xp - V[i]) * (i === 3 ? PAS_ECLAT / 12 : (PALIERS[i + 1] - PALIERS[i]) / (V[i + 1] - V[i]))); return 0; };
/** Relit la sauvegarde. Une sauvegarde abîmée rend `null`, jamais une partie cassée. */
export function relit(texte: string | null): Campagne | null {
  try {
    const C = JSON.parse(texte ?? 'null') as Campagne; if (C?.v !== 1 || !Number.isInteger(C.etape) || C.etape < 1 || C.etape > MISSIONS.length + 1 || !Array.isArray(C.equipe) || C.equipe.length < 2 || C.equipe.length > 4 || C.equipe.some((id) => !HEROS[id])) return null;
    for (const id of Object.keys(HEROS)) { const f = C.heros?.[id]; if (!f || !Number.isFinite(f.xp) || !Array.isArray(f.perso) || !Array.isArray(f.sac) || !Array.isArray(f.eclats)) return null; }
    if (C.echelle !== 2) { for (const f of Object.values(C.heros)) f.xp = convertit(f.xp); for (const h of C.partie?.E?.heros ?? []) h.xp = convertit(h.xp); for (const id in C.dernier?.xp) C.dernier!.xp[id] *= 10; C.echelle = 2; }
    C.journal ??= []; if (C.partie) { const E = C.partie.E; if (!E?.mission || !MISSIONS[E.mission.id - 1] || !Array.isArray(E.heros) || !E.decor || !E.ennemis) C.partie = null; else if (E.fin) bilan(C, E, C.partie.s); } return C;
  } catch { return null; }
}

