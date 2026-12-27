// Règles de Qui veut gagner des millions à plusieurs. Le téléphone du maître du jeu garde la partie ;
// les candidats n'en reçoivent qu'une copie sans la bonne réponse ni les choix des autres.
export const GAINS = [0, 200, 300, 500, 800, 1500, 3000, 6000, 12000, 24000, 48000, 72000, 100000, 150000, 300000, 1000000];
export const PALIERS = [5, 10, 15];
export const LETTRES = ['A', 'B', 'C', 'D'];
export const JOKERS = { moitie: '50/50', avis: 'Avis du public', appel: 'Appel à un ami' } as const;
export type Joker = keyof typeof JOKERS;

export type Candidat = { id: string; nom: string; avant: number; niv: number; rep: number | null; jokers: Partial<Record<Joker, number>>; caches: number[]; avis: number[] | null;
  bons: number[]; // numéros des questions réussies
  sorti: { motif: 'erreur' | 'arret'; n: number } | null; // règle de l'émission seulement
};
export type Question = { t: string; r: string[] };
export type Partie = {
  v: number; theme: 'tous' | 'enfants' | 'cartes'; duree: number;
  regle: 'douce' | 'tele'; // douce : une erreur ne fait rien perdre ; tele : elle élimine, avec le dernier palier
  lecture: boolean; // seul le maître voit les questions : il les lit, les téléphones n'ont que A, B, C, D
  phase: 'salle' | 'question' | 'reponse' | 'fin';
  n: number; // question en cours, de 1 à 15
  essai: number; // change à chaque nouvelle question posée, même au même numéro
  q: Question | null; juste: number | null; fin: number | null; clos: boolean;
  attente: boolean; // le maître lit encore, personne ne peut répondre
  candidats: Candidat[]; retires: string[]; ferme?: boolean;
};
// Ce que voit un candidat : « rep » vaut null tant que la réponse n'est pas révélée, « fait » dit s'il a répondu.
export type Vue = Omit<Partie, 'juste' | 'fin' | 'candidats'> & { juste: number | null; reste: number | null; candidats: (Candidat & { fait: boolean; votes?: number[] })[] };

export const euros = (niv: number) => GAINS[niv].toLocaleString('fr-FR') + ' €';
export const palier = (niv: number) => Math.max(0, ...PALIERS.filter((p) => p <= niv));
export const classement = <T extends { niv: number }>(l: T[]) => [...l].sort((a, b) => b.niv - a.niv).map((c) => ({ ...c, rang: 1 + l.filter((x) => x.niv > c.niv).length }));

const hasard = (n: number) => Math.floor(Math.random() * n);
const melanger = <T>(l: T[]) => { const m = [...l]; for (let i = m.length - 1; i > 0; i--) { const j = hasard(i + 1); [m[i], m[j]] = [m[j], m[i]]; } return m; };

export const nouvellePartie = (theme: Partie['theme'], duree: number, lecture: boolean, regle: Partie['regle'], candidats: Candidat[] = [], retires: string[] = []): Partie =>
  ({ v: 0, theme, duree, lecture, regle, phase: 'salle', n: 0, essai: 0, q: null, juste: null, fin: null, clos: false, attente: false, retires, candidats: candidats.map((c) => candidat(c.id, c.nom)) });
export const candidat = (id: string, nom: string): Candidat => ({ id, nom, avant: 0, niv: 0, rep: null, jokers: {}, caches: [], avis: null, bons: [], sorti: null });
export const actifs = (p: { candidats: Candidat[] }) => p.candidats.filter((c) => !c.sorti);
export const derniere = (p: Partie) => p.n >= 15 || !actifs(p).length;

// Tire une question du niveau voulu, en évitant celles déjà jouées sur ce téléphone.
export function tirer(niveaux: string[][][], n: number, dejaVues: string[]): { q: Question; juste: number; vues: string[] } {
  const liste = niveaux[Math.floor(((n - 1) * niveaux.length) / 15)];
  let libres = liste.filter((l) => !dejaVues.includes(l[0]));
  let vues = dejaVues;
  if (!libres.length) { // tout le niveau est passé : on le remet en jeu, sauf la dernière posée
    const textes = new Set(liste.map((l) => l[0]));
    libres = liste.filter((l) => l[0] !== dejaVues.at(-1));
    vues = dejaVues.filter((t) => !textes.has(t));
  }
  const [t, bonne, ...fausses] = libres[hasard(libres.length)];
  const r = melanger([bonne, ...fausses]);
  return { q: { t, r }, juste: r.indexOf(bonne), vues: [...vues, t] };
}

export function poser(p: Partie, n: number, tirage: { q: Question; juste: number } | null) {
  const memeNumero = n === p.n;
  p.n = n;
  p.essai++;
  p.phase = 'question';
  p.q = tirage?.q ?? null;
  p.juste = tirage?.juste ?? null;
  p.clos = false;
  p.attente = p.lecture;
  p.fin = null;
  if (!p.lecture) ouvrir(p);
  for (const c of p.candidats) {
    if (memeNumero) for (const j of Object.keys(c.jokers) as Joker[]) if (c.jokers[j] === n) delete c.jokers[j]; // question changée : jokers rendus
    c.avant = c.niv;
    c.rep = null;
    c.caches = [];
    c.avis = null;
  }
}

// Laisse répondre les candidats et lance le chrono.
export function ouvrir(p: Partie) {
  p.attente = false;
  p.fin = p.duree ? Date.now() + p.duree * 1000 : null;
}

// Bonne réponse : un échelon de plus. Erreur ou silence : selon la règle. Rejouable si le maître corrige la lettre.
export function reveler(p: Partie, juste: number) {
  p.phase = 'reponse';
  p.juste = juste;
  p.fin = null;
  p.clos = true;
  for (const c of p.candidats) {
    if (c.sorti && (c.sorti.n < p.n || c.sorti.motif === 'arret')) continue;
    const bon = c.rep === juste;
    c.bons = [...c.bons.filter((n) => n !== p.n), ...(bon ? [p.n] : [])];
    c.niv = bon ? Math.min(15, c.avant + 1) : p.regle === 'tele' ? palier(c.avant) : c.avant;
    c.sorti = !bon && p.regle === 'tele' ? { motif: 'erreur', n: p.n } : null;
  }
}

// Règle de l'émission : partir avec ses gains au lieu de répondre.
export function arreter(p: Partie, c: Candidat): boolean {
  if (p.regle !== 'tele' || p.phase !== 'question' || p.clos || c.rep !== null || c.sorti) return false;
  c.sorti = { motif: 'arret', n: p.n };
  return true;
}

// Cent spectateurs imaginaires, moins sûrs d'eux quand la question est difficile.
function public100(juste: number, n: number, caches: number[]): number[] {
  const [min, max] = n <= 5 ? [60, 85] : n <= 10 ? [45, 70] : [28, 55];
  const votes = [0, 0, 0, 0];
  votes[juste] = min + hasard(max - min + 1);
  const autres = [0, 1, 2, 3].filter((i) => i !== juste && !caches.includes(i));
  for (let i = votes[juste]; i < 100; i++) votes[autres[hasard(autres.length)]]++;
  return votes;
}

export function jouerJoker(p: Partie, c: Candidat, j: Joker): boolean {
  if (p.phase !== 'question' || p.clos || p.attente || c.sorti || c.rep !== null || c.jokers[j] !== undefined) return false;
  if (j === 'moitie') {
    if (!p.q || p.juste === null) return false;
    c.caches = melanger([0, 1, 2, 3].filter((i) => i !== p.juste)).slice(0, 2);
  }
  if (j === 'avis') {
    if (p.juste !== null) c.avis = public100(p.juste, p.n, c.caches);
    else if (p.candidats.length < 2) return false; // cartes de la boîte : seuls les autres candidats peuvent aider
  }
  if (j === 'appel' && p.fin) p.fin += 60000;
  c.jokers[j] = p.n;
  return true;
}

export function vue(p: Partie): Vue {
  const { fin, ...reste } = p;
  const montre = p.phase !== 'question';
  return {
    ...reste,
    q: p.lecture ? null : p.q,
    juste: montre ? p.juste : null,
    reste: fin ? Math.max(0, fin - Date.now()) : null,
    candidats: p.candidats.map((c) => ({
      ...c,
      rep: montre ? c.rep : null,
      fait: c.rep !== null,
      votes: c.avis ?? (c.jokers.avis === p.n ? [0, 1, 2, 3].map((i) => p.candidats.filter((x) => x.id !== c.id && x.rep === i).length) : undefined),
    })),
  };
}
