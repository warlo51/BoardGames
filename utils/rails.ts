// Les Aventuriers du Rail, cartes Europe et France : barème et calculs.
export const TRAINS = [
  { id: 'Bleu', fond: '#2766b0', texte: '#ffffff' },
  { id: 'Rouge', fond: '#c93226', texte: '#ffffff' },
  { id: 'Vert', fond: '#2c7f45', texte: '#ffffff' },
  { id: 'Jaune', fond: '#f0bd2d', texte: '#1a2a38' },
  { id: 'Noir', fond: '#2b2b2f', texte: '#ffffff' },
];
export const POINTS: Record<number, number> = { 1: 1, 2: 2, 3: 4, 4: 7, 5: 10, 6: 15, 8: 21 };
const LONGUEURS = Object.keys(POINTS).map(Number);
// Longueurs de route, wagons par joueur et bonus propres à chaque plateau.
export const CARTES = {
  europe: { nom: 'Europe', wagons: 45, longueurs: [1, 2, 3, 4, 6, 8], gares: true, globetrotter: false },
  france: { nom: 'France', wagons: 40, longueurs: [1, 2, 3, 4, 5, 6], gares: false, globetrotter: true },
};
export type Carte = keyof typeof CARTES;

export type Joueur = { nom: string; couleur: string; routes: Record<number, number>; billets: number[]; gares: number | null; chemin: number | null };
export type Resultat = { nom: string; couleur: string; total: number; reussis: number; rates: number; meilleur: number; gagne: boolean };
export type Partie = { id: string; date: string; carte: Carte; joueurs: Resultat[] };
export type Etape = { titre: string; gains: number[] };

export const nouveau = (nom: string, couleur: string): Joueur => ({ nom, couleur, routes: Object.fromEntries(LONGUEURS.map((l) => [l, 0])), billets: [], gares: null, chemin: null });
const somme = (l: number[]) => l.reduce((a, b) => a + b, 0);
export const wagons = (j: Joueur) => somme(LONGUEURS.map((l) => l * j.routes[l]));
export const pointsRoutes = (j: Joueur) => somme(LONGUEURS.map((l) => POINTS[l] * j.routes[l]));
// Les ex æquo reçoivent tous le bonus.
const bonus = (valeurs: number[], points: number) => { const max = Math.max(...valeurs); return valeurs.map((v) => (v && v === max ? points : 0)); };
const reussis = (j: Joueur) => j.billets.filter((b) => b > 0);

export const manque = (j: Joueur, carte: Carte) => {
  const c = CARTES[carte];
  if (wagons(j) > c.wagons) return `${j.nom} a plus de ${c.wagons} wagons posés.`;
  if (c.gares && j.gares === null) return `Indique les gares restantes de ${j.nom}.`;
  if (!j.chemin) return `Indique le plus long chemin de ${j.nom}.`;
  return '';
};

// Le dévoilement : routes, gares, billets un par un (du plus petit au plus gros), puis les bonus.
export const etapes = (joueurs: Joueur[], carte: Carte): Etape[] => {
  const tries = joueurs.map((j) => [...j.billets].sort((a, b) => Math.abs(a) - Math.abs(b)));
  const max = Math.max(...tries.map((t) => t.length));
  return [
    { titre: 'Routes posées', gains: joueurs.map(pointsRoutes) },
    ...(CARTES[carte].gares ? [{ titre: 'Gares restantes', gains: joueurs.map((j) => 4 * (j.gares ?? 0)) }] : []),
    // Les plus gros billets tombent ensemble à la fin, même si les joueurs n'en ont pas le même nombre.
    ...Array.from({ length: max }, (_, i) => ({ titre: `Billets, ${i + 1} sur ${max}`, gains: tries.map((t) => t[i - (max - t.length)] ?? 0) })),
    { titre: 'Plus long chemin', gains: bonus(joueurs.map((j) => j.chemin ?? 0), 10) },
    ...(CARTES[carte].globetrotter ? [{ titre: 'Globetrotter, le plus de billets réussis', gains: bonus(joueurs.map((j) => reussis(j).length), 15) }] : []),
  ];
};

export const classement = (joueurs: Joueur[], carte: Carte): Resultat[] => {
  const e = etapes(joueurs, carte);
  const l = joueurs.map((j, i) => {
    const total = somme(e.map((x) => x.gains[i]));
    const r = reussis(j);
    // Départage du livret : billets réussis, puis gares non construites, puis chemin le plus long.
    return { j, cle: [total, r.length, CARTES[carte].gares ? j.gares ?? 0 : 0, j.chemin ?? 0], r };
  }).sort((a, b) => { const k = a.cle.findIndex((v, i) => v !== b.cle[i]); return k < 0 ? 0 : b.cle[k] - a.cle[k]; });
  return l.map(({ j, cle, r }) => ({ nom: j.nom, couleur: j.couleur, total: cle[0], reussis: r.length, rates: j.billets.length - r.length, meilleur: Math.max(0, ...r), gagne: cle.join() === l[0].cle.join() }));
};

export const partieValide = (p: any): p is Partie => !!p && typeof p.id === 'string' && /^\d{4}-\d\d-\d\d$/.test(p.date) && Object.hasOwn(CARTES, p.carte) && Array.isArray(p.joueurs) && p.joueurs.length > 1 && p.joueurs.length < 6
  && p.joueurs.every((j: any) => j && typeof j.nom === 'string' && j.nom && TRAINS.some((t) => t.id === j.couleur) && ['total', 'reussis', 'rates', 'meilleur'].every((k) => Number.isFinite(j[k])) && typeof j.gagne === 'boolean');
