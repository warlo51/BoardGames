// Règles de Mamie Moule Maki. Le téléphone qui crée la partie garde l'état ; les autres en reçoivent une copie
// sans les réponses tant que le temps n'est pas écoulé.
export const LETTRES = [...'ABCDEFGHIJLMNOPRSTUV']; // vingt faces, sans K, Q, W, X, Y, Z
export const NB = 8; // catégories par manche
export const DE = 4000; // durée du lancer de dé, avant le chrono

export type Joueur = { id: string; nom: string; reps: string[]; rev: number; fini: boolean; points: (number | null)[] };
export type Partie = {
  v: number; source: 'famille' | 'adultes' | 'boite'; duree: number; manches: number;
  phase: 'salle' | 'ecriture' | 'votes' | 'manche' | 'creatif' | 'fin';
  n: number; essai: number; // essai change à chaque lancer de dé, même si la manche est recommencée
  lettre: string; lettres: string[]; carte: string[]; fin: number | null;
  cat: number; // catégorie en cours de délibération
  votes: Record<string, Record<string, boolean>>; // « catégorie|réponse » : qui accepte, qui refuse
  fusions: Record<string, string[][]>; // réponses jugées identiques malgré l'écriture, par catégorie
  finalistes: string[] | null; coups: Record<string, string>; gagnants: string[];
  joueurs: Joueur[]; retires: string[]; ferme?: boolean;
};
export type Vue = Omit<Partie, 'fin' | 'joueurs'> & { reste: number | null; joueurs: (Joueur & { remplies: number })[] };
type Etat = Pick<Partie, 'lettre' | 'votes' | 'fusions' | 'finalistes'> & { joueurs: Joueur[] };
export type Groupe = { cle: string; texte: string; ids: string[]; defaut: '' | 'lettre' | 'doublon'; electeurs: string[]; refus: string[]; conteste: boolean; refuse: boolean; points: number };

const vides = () => Array<string>(NB).fill('');
export const joueur = (id: string, nom: string): Joueur => ({ id, nom, reps: vides(), rev: 0, fini: false, points: [] });
export const nouvellePartie = (source: Partie['source'], duree: number, manches: number, joueurs: Joueur[] = [], retires: string[] = []): Partie =>
  ({ v: 0, source, duree, manches, phase: 'salle', n: 0, essai: 0, lettre: '', lettres: [], carte: [], fin: null, cat: 0, votes: {}, fusions: {}, finalistes: null, coups: {}, gagnants: [], retires, joueurs: joueurs.map((j) => joueur(j.id, j.nom)) });

// Les articles, nombres et prépositions de tête ne comptent pas : « un parapluie » commence par P.
const TETE = /^(?:(?:de la|a la|au|aux|du|des|de|le|la|les|un|une|en|a|mon|ma|mes|ton|ta|tes|son|sa|ses|\d+)\s+|(?:de l|a l|l|d)\s*['’]\s*)(?=\S)/;
const simple = (t: string) => t.toLowerCase().replace(/œ/g, 'oe').replace(/æ/g, 'ae').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/^[^a-z0-9]+/, '').trim();
const noyau = (t: string) => simple(t).replace(TETE, '').replace(/^[^a-z0-9]+/, '');
export const bonneLettre = (t: string, lettre: string) => noyau(t).startsWith(lettre.toLowerCase());
const cle = (t: string) => noyau(t).replace(/[^a-z0-9]+/g, ' ').trim().split(' ').map((m) => (m.length > 3 ? m.replace(/[sx]$/, '') : m)).join(' ');

export const joue = (p: Pick<Partie, 'finalistes'>, id: string) => !p.finalistes || p.finalistes.includes(id);

// Réponses d'une catégorie, les identiques ensemble, avec leur vote et leurs points.
export function groupes(p: Etat, cat: number): Groupe[] {
  const l = new Map<string, Groupe>();
  for (const j of p.joueurs) {
    const texte = j.reps[cat]?.trim();
    if (!texte || !joue(p, j.id)) continue;
    const k = cle(texte);
    const doublon = !!k && j.reps.slice(0, cat).some((r) => cle(r) === k);
    const defaut = !bonneLettre(texte, p.lettre) ? 'lettre' : doublon ? 'doublon' : '';
    const fusion = defaut ? undefined : p.fusions[cat]?.find((ids) => ids.includes(j.id));
    const c = defaut ? `x:${j.id}` : fusion ? `f:${fusion.join()}` : `r:${k}`;
    const g = l.get(c);
    if (!g) l.set(c, { cle: c, texte, ids: [j.id], defaut, electeurs: [], refus: [], conteste: false, refuse: false, points: 0 });
    else {
      g.ids.push(j.id);
      if (!g.texte.split(' / ').some((t) => cle(t) === k)) g.texte += ` / ${texte}`;
    }
  }
  // En finale, ce sont les autres joueurs qui jugent, s'il y en a.
  const dehors = p.joueurs.filter((j) => !joue(p, j.id));
  const juges = (dehors.length ? dehors : p.joueurs).map((j) => j.id);
  for (const g of l.values()) {
    const v = p.votes[`${cat}|${g.cle}`] ?? {};
    g.electeurs = juges.filter((id) => !g.ids.includes(id));
    g.refus = g.electeurs.filter((id) => v[id] === false);
    g.conteste = !g.defaut && g.electeurs.some((id) => v[id] !== undefined);
    g.refuse = !!g.defaut || g.refus.length > g.electeurs.length / 2; // égalité ou silence : acceptée
    g.points = g.refuse ? 0 : g.ids.length > 1 ? 1 : 2;
  }
  return [...l.values()];
}
export const pointsDe = (p: Etat, id: string) => Array.from({ length: NB }, (_, c) => groupes(p, c).find((g) => g.ids.includes(id))?.points ?? 0).reduce((a, b) => a + b, 0);

export function voter(p: Partie, id: string, cat: number, k: string, ok: boolean): boolean {
  if (p.phase !== 'votes' || cat !== p.cat) return false;
  const g = groupes(p, cat).find((x) => x.cle === k);
  if (!g || g.defaut || !g.electeurs.includes(id)) return false;
  (p.votes[`${cat}|${k}`] ??= {})[id] = ok;
  return true;
}

// Manches gagnées : meilleur score de la manche, ex æquo compris.
export const victoires = (p: { joueurs: Joueur[]; manches: number }, id: string) => {
  let v = 0;
  for (let i = 0; i < p.manches; i++) {
    const max = Math.max(0, ...p.joueurs.map((j) => j.points[i] ?? 0));
    if (max && p.joueurs.find((j) => j.id === id)?.points[i] === max) v++;
  }
  return v;
};
const meilleurs = (ids: string[], note: (id: string) => number) => { const max = Math.max(...ids.map(note)); return ids.filter((id) => note(id) === max); };

const hasard = <T>(l: T[]) => l[Math.floor(Math.random() * l.length)];
// Tire les catégories sans reprendre celles déjà jouées sur ce téléphone, tant qu'il en reste.
export function piocher(toutes: string[], vues: string[]): { carte: string[]; vues: string[] } {
  let deja = vues.filter((c) => toutes.includes(c));
  if (toutes.length - deja.length < NB) deja = deja.slice(-NB);
  const libres = toutes.filter((c) => !deja.includes(c));
  const carte: string[] = [];
  while (carte.length < NB) carte.push(libres.splice(Math.floor(Math.random() * libres.length), 1)[0]);
  return { carte, vues: [...vues.filter((c) => !toutes.includes(c)), ...deja, ...carte] };
}

export function lancer(p: Partie, n: number, carte: string[], lettre = '') {
  if (p.lettres.length >= LETTRES.length) p.lettres = [];
  p.n = n;
  p.essai++;
  p.phase = 'ecriture';
  p.lettre = lettre || hasard(LETTRES.filter((l) => !p.lettres.includes(l)));
  p.lettres.push(p.lettre);
  p.carte = carte;
  p.fin = Date.now() + DE + p.duree * 1000;
  p.cat = 0;
  p.votes = {};
  p.fusions = {};
  for (const j of p.joueurs) { j.reps = vides(); j.rev = 0; j.fini = false; }
}
export function clore(p: Partie) { p.phase = 'votes'; p.cat = 0; p.fin = null; }
export function compter(p: Partie) {
  for (const j of p.joueurs) {
    while (j.points.length < p.n) j.points.push(null);
    j.points[p.n - 1] = joue(p, j.id) ? pointsDe(p, j.id) : null;
  }
  p.phase = 'manche';
}
export const terminer = (p: Partie, gagnants: string[]) => { p.phase = 'fin'; p.fin = null; p.gagnants = gagnants; };
export const enTete = (p: Partie) => meilleurs(p.joueurs.map((j) => j.id), (id) => victoires(p, id));

// Après les résultats d'une manche : « true » s'il faut relancer le dé (manche suivante ou finale).
export function suite(p: Partie): boolean {
  if (!p.finalistes) {
    if (p.n < p.manches) return true;
    const tete = enTete(p);
    if (tete.length === 1) { terminer(p, tete); return false; }
    p.finalistes = tete;
    return true;
  }
  const ids = p.finalistes.filter((id) => p.joueurs.some((j) => j.id === id));
  const tete = meilleurs(ids, (id) => p.joueurs.find((j) => j.id === id)!.points[p.n - 1] ?? 0);
  if (tete.length > 1 && p.joueurs.length > ids.length) { p.phase = 'creatif'; p.finalistes = tete; p.coups = {}; } // les autres votent pour le plus créatif
  else terminer(p, tete);
  return false;
}
export const depouiller = (p: Partie) => terminer(p, meilleurs(p.finalistes ?? [], (id) => Object.values(p.coups).filter((x) => x === id).length));

export function vue(p: Partie): Vue {
  const { fin, ...reste } = p;
  return { ...reste, reste: fin ? Math.max(0, fin - Date.now()) : null, joueurs: p.joueurs.map((j) => ({ ...j, reps: p.phase === 'ecriture' ? [] : j.reps, remplies: j.reps.filter((r) => r.trim()).length })) };
}
