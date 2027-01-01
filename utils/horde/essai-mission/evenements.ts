// Les événements de vague des Éteints (tâche 45) : une carte accompagne chaque vague annoncée. Données et questions simples, sans affichage.
// L'ordre des cartes ne dépend que de la graine de la partie : les jets des joueurs ne le changent pas. Une carte ne revient qu'une fois le paquet vidé.
export type Genre = 'lumiere' | 'suie' | 'bruit' | 'renforts' | 'ressources';
/** `duree` : nombre de rondes pleines après l'arrivée de la vague. Zéro : la carte change seulement la composition de sa vague. */
export interface Evenement { nom: string; genre: Genre; bon: boolean; duree: number; texte: string }
export const EVENEMENTS: Record<string, Evenement> = {
  cendre: { nom: 'Vent de cendre', genre: 'lumiere', bon: false, duree: 2, texte: "Les lampes n'éclairent plus qu'à 2 cases, au lieu de 3." },
  flammes: { nom: 'Flammes hautes', genre: 'lumiere', bon: true, duree: 2, texte: 'Les lampes éclairent à 4 cases, au lieu de 3.' },
  retombees: { nom: 'Les retombées', genre: 'suie', bon: false, duree: 2, texte: 'La suie monte de 2 en fin de ronde, au lieu de 1.' },
  pluie: { nom: 'Pluie claire', genre: 'suie', bon: true, duree: 2, texte: 'La suie ne monte plus toute seule en fin de ronde.' },
  echo: { nom: 'Rues creuses', genre: 'bruit', bon: false, duree: 2, texte: "Chaque point de bruit s'entend à 4 cases, au lieu de 3." },
  brume: { nom: 'Brume de laine', genre: 'bruit', bon: true, duree: 2, texte: "Chaque point de bruit s'entend à 2 cases, au lieu de 3." },
  file: { nom: 'La file s’allonge', genre: 'renforts', bon: false, duree: 0, texte: 'Un Mouché de plus pour deux héros accompagne cette vague.' },
  egares: { nom: 'Les égarés', genre: 'renforts', bon: true, duree: 0, texte: 'Une partie de cette vague se perd en route.' },
  presse: { nom: 'Le pas pressé', genre: 'renforts', bon: false, duree: 1, texte: "Tous les Éteints avancent d'une case de plus." },
  ballot: { nom: 'Le ballot perdu', genre: 'ressources', bon: true, duree: 2, texte: 'Deux objets tombent dans la cachette la plus proche. Ceux qui restent disparaissent à la fin.' },
  cire: { nom: 'Cire tiède', genre: 'ressources', bon: true, duree: 2, texte: "Forcer un jet n'use pas l'arme." },
  meches: { nom: 'Mèches humides', genre: 'ressources', bon: false, duree: 2, texte: 'Rallumer ou réparer une lampe à la main fait 1 bruit de plus.' },
};
/** Un événement en cours : actif de la ronde `debut` à la ronde `fin` comprises. Le ballot retient sa cachette et ses objets. */
export interface EnCours { id: string; debut: number; fin: number; cache?: number; pieces?: number[] }
export interface Tirage { paquet: string[]; hasard: number }
export const neufTirage = (graine: number): Tirage => ({ paquet: [], hasard: (graine ^ 0x5EED45) >>> 0 });
export const actif = (E: { ronde: number; cours: EnCours[] }, id: string) => E.cours.some((q) => q.id === id && q.debut <= E.ronde && E.ronde <= q.fin);
/** Rondes qu'il reste à jouer avec cet événement, celle en cours comprise. */
export const reste = (E: { ronde: number }, q: EnCours) => q.fin - Math.max(E.ronde, q.debut) + 1;
/** Cases éclairées autour d'une lampe. */
export const rayon = (E: { ronde: number; cours: EnCours[] }) => 3 + +actif(E, 'flammes') - +actif(E, 'cendre');
/** Cases parcourues par chaque point de bruit. */
export const ouie = (E: { ronde: number; cours: EnCours[] }) => 3 + +actif(E, 'echo') - +actif(E, 'brume');
/** Suie ajoutée à la fin de la ronde. Dans une grande ville elle monte moins souvent : `souffle` 0,5 veut dire une ronde sur deux. */
export const suieDeRonde = (E: { ronde: number; cours: EnCours[] }, souffle = 1) => (actif(E, 'pluie') ? 0 : Math.floor(E.ronde * souffle) - Math.floor((E.ronde - 1) * souffle)) + +actif(E, 'retombees');
