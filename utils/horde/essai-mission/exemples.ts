// Les exemples de « Comment jouer » : de petites scènes de six cases sur quatre. Des données, aucune règle ; les chiffres suivent regles.ts.
export interface Ici { x: number; y: number }
export interface Pion3 extends Ici { eux?: boolean; /** Portrait, quand le nom du pion n'est pas celui du personnage. */ de?: string; actif?: boolean; mort?: boolean; signe?: [classe: '' | 'mal' | 'ouie', texte: string] | null }
export interface Image {
  dit: string; /** L'image attend que le joueur touche le plateau. */ touche?: boolean; doigt?: Ici;
  pions?: Record<string, Partial<Pion3>>; lampes?: (Ici & { oui: boolean })[]; cache?: Ici | null;
  zone?: number[]; rouge?: number[]; bleu?: number[]; onde?: Ici; flotte?: (Ici & { t: string; c: 'bien' | 'mal' | 'or' })[];
  des?: number[]; il?: number; butin?: string[]; carte?: 0 | 1 | 2; actions?: number; suie?: number;
}
export interface Exemple { titre: string; images: Image[] }
const k = (x: number, y: number) => y * 6 + x;
/** Les cases à `d` pas ou moins. */
const autour = (x: number, y: number, d: number) => Array.from({ length: 24 }, (_, i) => i).filter((i) => { const e = Math.abs((i % 6) - x) + Math.abs(Math.floor(i / 6) - y); return e > 0 && e <= d; });
/** Ce qui reste d'une image à l'autre : les pions, les lampes, les jauges, la carte. Le reste ne dure qu'une image. */
export function image(X: Exemple, n: number): Image & { pions: Record<string, Pion3> } {
  const F = { dit: '', pions: {} } as Image & { pions: Record<string, Pion3> };
  for (const q of X.images.slice(0, n + 1)) { for (const [id, p] of Object.entries(q.pions ?? {})) F.pions[id] = { ...F.pions[id], ...p } as Pion3; for (const c of ['lampes', 'cache', 'carte', 'actions', 'suie'] as const) if (q[c] !== undefined) (F as any)[c] = q[c]; }
  const q = X.images[Math.min(n, X.images.length - 1)]; return { ...F, ...Object.fromEntries(Object.entries(q).filter(([c]) => c !== 'pions')) } as typeof F;
}
const FOURNAUD: Pion3 = { x: 1, y: 2, actif: true }, MOUCHE: Pion3 = { x: 4, y: 2, eux: true };

export const EXEMPLES: Exemple[] = [
  { titre: 'Le but', images: [
    { dit: 'La ville est éteinte. Rallumez ses lampes, tous ensemble.', lampes: [{ x: 1, y: 0, oui: false }, { x: 4, y: 1, oui: false }], pions: { odalie: { x: 2, y: 2 }, fournaud: { x: 3, y: 2 } }, suie: 6 },
    { dit: 'Chaque lampe rallumée vous rapproche de la victoire.', lampes: [{ x: 1, y: 0, oui: true }, { x: 4, y: 1, oui: true }], suie: 4 },
    { dit: 'Perdu si la suie atteint 20, ou si tous les héros sont à terre.', suie: 20, lampes: [{ x: 1, y: 0, oui: false }, { x: 4, y: 1, oui: false }] } ] },
  { titre: 'Avancer', images: [
    { dit: 'Touche une case turquoise.', touche: true, doigt: { x: 4, y: 1 }, zone: autour(1, 2, 4), pions: { odalie: { x: 1, y: 2, actif: true } }, actions: 3 },
    { dit: 'Odalie y va. Cela coûte une action.', pions: { odalie: { x: 4, y: 1 } }, actions: 2, flotte: [{ x: 4, y: 1, t: '−1 action', c: 'or' }] },
    { dit: 'Chaque héros a trois actions par tour.' } ] },
  { titre: 'Attaquer', images: [
    { dit: 'Touche ta carte, puis l’ennemi. Ou glisse-la sur lui.', touche: true, doigt: { x: 3, y: 2 }, pions: { fournaud: { ...FOURNAUD, x: 2 }, mouche: { ...MOUCHE, x: 3 } }, rouge: [k(3, 2)], carte: 1, actions: 3 },
    { dit: 'Les dés roulent tout seuls.', carte: 2, actions: 2, des: [5, 2] },
    { dit: '4 ou plus, c’est touché. Le Mouché tombe !', des: [5, 2], carte: 1, pions: { mouche: { mort: true } }, flotte: [{ x: 3, y: 2, t: '−3 cœurs', c: 'bien' }] } ] },
  { titre: 'La lumière aide', images: [
    { dit: 'Dans le noir, tu touches mal : il faut 5 ou plus.', lampes: [{ x: 3, y: 1, oui: false }], pions: { fournaud: { ...FOURNAUD, x: 2 }, mouche: { ...MOUCHE, x: 3 } }, des: [4, 3], il: 5, flotte: [{ x: 3, y: 2, t: 'Raté', c: 'mal' }] },
    { dit: 'Touche la lampe pour la rallumer.', touche: true, doigt: { x: 3, y: 1 }, actions: 2 },
    { dit: 'En pleine lumière, 3 suffit !', lampes: [{ x: 3, y: 1, oui: true }], actions: 1, des: [4, 3], il: 3, flotte: [{ x: 3, y: 2, t: 'Touché !', c: 'bien' }] },
    { dit: 'Les ennemis, eux, préfèrent le noir.' } ] },
  { titre: 'Le bruit attire', images: [
    { dit: 'Touche l’ennemi pour frapper.', touche: true, doigt: { x: 2, y: 2 }, pions: { fournaud: FOURNAUD, mouche: { ...MOUCHE, x: 2 }, autre: { x: 4, y: 2, eux: true, de: 'escarbille' } }, rouge: [k(2, 2)], bleu: autour(1, 2, 3), carte: 1 },
    { dit: 'Frapper fait du bruit.', onde: { x: 1, y: 2 }, pions: { mouche: { mort: true }, autre: { signe: ['ouie', '!'] } } },
    { dit: 'Celui qui a entendu arrive à la fin de ton tour !', pions: { autre: { x: 2, y: 2, signe: null } } },
    { dit: 'La zone bleue montre jusqu’où ça s’entend.', bleu: autour(1, 2, 3) } ] },
  { titre: 'Esquiver un coup', images: [
    { dit: 'Le signe au-dessus de l’ennemi annonce son coup.', pions: { isaure: { x: 2, y: 2, actif: true }, mouche: { x: 4, y: 2, eux: true, signe: ['mal', '⚔ 1'] } }, rouge: [k(3, 2), k(2, 2)], actions: 1 },
    { dit: 'Mets Isaure à l’abri : touche la case.', touche: true, doigt: { x: 0, y: 0 }, zone: autour(2, 2, 4).filter((i) => i % 6 < 3) },
    { dit: 'Elle s’éloigne.', pions: { isaure: { x: 0, y: 0 } }, actions: 0 },
    { dit: 'Il avance, mais ne peut plus la frapper.', pions: { mouche: { x: 2, y: 2, signe: null } }, flotte: [{ x: 2, y: 2, t: 'Trop loin', c: 'bien' }] } ] },
  { titre: 'Fouiller', images: [
    { dit: 'Une cachette ! Mets-toi à côté et touche-la.', touche: true, doigt: { x: 3, y: 1 }, cache: { x: 3, y: 1 }, pions: { grimaud: { x: 2, y: 1, actif: true } }, actions: 3, suie: 6 },
    { dit: 'Deux objets pour ton sac, et un peu moins de suie.', cache: null, actions: 2, suie: 5, butin: ['bocal-lueur', 'lame-feu'], flotte: [{ x: 3, y: 1, t: 'Suie −1', c: 'bien' }] },
    { dit: 'Tu peux en donner à un héros voisin.', pions: { aubeline: { x: 2, y: 2 } } } ] },
  { titre: 'La suie et les vagues', images: [
    { dit: 'La suie monte de 1 à chaque ronde.', suie: 5, pions: { ambroise: { x: 1, y: 2 }, fournaud: { x: 2, y: 2 } } },
    { dit: 'À 6, une vague s’annonce. Tu vois par où elle viendra.', suie: 6, rouge: [k(5, 0), k(5, 1)], flotte: [{ x: 4, y: 1, t: 'Une vague !', c: 'mal' }] },
    { dit: 'Tu as une ronde pour te préparer.', rouge: [k(5, 0), k(5, 1)], pions: { ambroise: { x: 2, y: 1 } } },
    { dit: 'Les voilà !', suie: 7, pions: { m1: { x: 5, y: 0, eux: true, de: 'mouche' }, m2: { x: 5, y: 1, eux: true, de: 'escarbille' } } } ] },
  { titre: 'Jouer ensemble', images: [
    { dit: 'Chaque héros a son point fort.', pions: { aubeline: { x: 1, y: 1 }, fournaud: { x: 2, y: 2 }, isaure: { x: 1, y: 3 }, mouche: { x: 4, y: 2, eux: true, signe: ['mal', '⚔ 1'] } } },
    { dit: 'Avec son Rempart, Fournaud prend les coups des autres.', pions: { mouche: { x: 3, y: 2, signe: null }, fournaud: { actif: true } }, flotte: [{ x: 2, y: 2, t: 'Protège', c: 'or' }] },
    { dit: 'Aubeline soigne.', pions: { fournaud: { actif: false }, aubeline: { actif: true } }, flotte: [{ x: 2, y: 2, t: '+3', c: 'bien' }] },
    { dit: 'Isaure tire de loin. À vous de jouer !', pions: { aubeline: { actif: false }, isaure: { actif: true }, mouche: { mort: true } }, flotte: [{ x: 3, y: 2, t: 'Vaincu', c: 'bien' }] } ] },
];
