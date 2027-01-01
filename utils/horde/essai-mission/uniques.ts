// Les cartes à usage unique (images 301 à 324) : des données, aucune règle. Leurs effets sont dans regles.ts, leur mise en scène dans uniques3d.ts.
/** Ce que la carte vise : `soi` ne demande rien, `zone` et `case` une case, `ennemi`, `allie`, `terre` (un héros tombé) et `lampe` une figurine ou une lampe. */
export type Visee = 'soi' | 'zone' | 'case' | 'ennemi' | 'allie' | 'terre' | 'lampe';
export interface Unique { nom: string; vise: Visee; por: number; usage: 'degats' | 'soin' | 'protection' | 'lumiere' | 'ruse'; texte: string; court: string; libre?: true; rare?: true; bruit?: number; zone?: number; deg?: number; el?: 'feu' | 'eau' | 'air' | 'terre' }
export const UNIQUES: Record<string, Unique> = {
  'grenade-braise': { nom: 'Grenade de braise', vise: 'zone', por: 4, zone: 1, deg: 3, el: 'feu', bruit: 2, usage: 'degats', texte: '3 dégâts de feu sur une case et ses voisines, sans compter l’armure. Fait fondre 1 de cire.', court: 'Faire exploser ici' },
  'ampoule-crue': { nom: 'Ampoule de crue', vise: 'zone', por: 4, zone: 1, deg: 2, el: 'eau', bruit: 1, usage: 'degats', texte: '2 dégâts d’eau sur une case et ses voisines, sans compter l’armure, puis repousse d’une case.', court: 'Noyer cette zone' },
  'bourrasque-bouteille': { nom: 'Bourrasque en bouteille', vise: 'soi', por: 0, zone: 2, el: 'air', usage: 'ruse', texte: 'Repousse de 2 cases tous les Éteints à 2 cases du héros.', court: 'Tout repousser' },
  'graine-roc': { nom: 'Graine de roc', vise: 'ennemi', por: 4, deg: 4, el: 'terre', bruit: 1, usage: 'degats', texte: '4 dégâts de terre à un Éteint, sans compter l’armure. Il ne peut pas bouger à son prochain geste.', court: 'Clouer sur place' },
  'clous-toiture': { nom: 'Clous de toiture', vise: 'case', por: 3, deg: 3, usage: 'degats', texte: 'Piège une case libre : 3 dégâts au premier Éteint qui y entre. Le piège reste en place.', court: 'Poser le piège ici' },
  'petard-foire': { nom: 'Pétard de foire', vise: 'ennemi', por: 5, bruit: 3, usage: 'ruse', texte: 'Un Éteint ne fait plus rien jusqu’à la fin de la ronde. Sans effet sur un chef. Le bruit attire les autres vers lui.', court: 'Étourdir' },
  'tisane-tilleul': { nom: 'Tisane de tilleul', vise: 'allie', por: 1, usage: 'soin', texte: 'Rend 6 cœurs, à soi ou à un voisin.', court: 'Donner la tisane' },
  'pansement-toile': { nom: 'Pansement de toile', vise: 'allie', por: 1, libre: true, usage: 'soin', texte: 'Rend 2 cœurs, soigne une fêlure, la cire et l’aveuglement, à soi ou à un voisin.', court: 'Panser' },
  'etincelle-coeur': { nom: 'Étincelle de cœur', vise: 'terre', por: 3, usage: 'soin', texte: 'Relève un héros à terre à 3 cases au plus, avec 5 cœurs.', court: 'Relever' },
  'pain-epices': { nom: 'Pain d’épices partagé', vise: 'soi', por: 0, zone: 3, usage: 'soin', texte: 'Rend 2 cœurs au héros et à tous ceux qui sont à 3 cases au plus.', court: 'Partager' },
  'craie-veilleur': { nom: 'Craie de veilleur', vise: 'case', por: 2, usage: 'protection', texte: 'Aucun Éteint n’entre sur la case tracée, jusqu’à la fin de la ronde suivante.', court: 'Tracer ici' },
  'parapluie-fer': { nom: 'Parapluie de fer', vise: 'soi', por: 0, libre: true, usage: 'protection', texte: 'Annule le prochain coup reçu par ce héros.', court: 'Se protéger' },
  'flacon-brume': { nom: 'Flacon de brume', vise: 'soi', por: 0, usage: 'protection', texte: 'Aucun Éteint ne peut viser ce héros jusqu’à son prochain tour.', court: 'Disparaître' },
  'ressorts-galoche': { nom: 'Ressorts de galoche', vise: 'case', por: 6, usage: 'ruse', texte: 'Saute jusqu’à 6 cases, même par-dessus un mur ou un Éteint.', court: 'Sauter ici' },
  'cafe-nuit': { nom: 'Café de nuit', vise: 'soi', por: 0, libre: true, usage: 'ruse', texte: 'Donne une action de plus ce tour.', court: 'Une action de plus' },
  'sifflet-rappel': { nom: 'Sifflet de rappel', vise: 'allie', por: 99, libre: true, usage: 'ruse', texte: 'Échange sa place avec un autre héros debout, à toute distance.', court: 'Échanger les places' },
  'passe-partout': { nom: 'Passe-partout', vise: 'soi', por: 0, libre: true, usage: 'ruse', texte: 'Fouille une cachette voisine sans dépenser d’action.', court: 'Ouvrir la cachette' },
  'fusee-detresse': { nom: 'Fusée de détresse', vise: 'case', por: 10, zone: 3, bruit: 2, usage: 'lumiere', texte: 'Éclaire 3 cases autour d’un point jusqu’à la fin de la ronde suivante, et lève le voile noir tout autour.', court: 'Éclairer ici' },
  'meche-eternelle': { nom: 'Mèche éternelle', vise: 'lampe', por: 99, usage: 'lumiere', texte: 'Rallume une lampe déjà découverte, même cassée, à toute distance.', court: 'Rallumer cette lampe' },
  'eponge-suie': { nom: 'Éponge à suie', vise: 'soi', por: 0, usage: 'lumiere', texte: 'Retire 2 de suie à la ville.', court: 'Nettoyer la suie' },
  'plume-muette': { nom: 'Plume muette', vise: 'soi', por: 0, libre: true, usage: 'ruse', texte: 'Le héros ne fait aucun bruit ce tour, même celui déjà fait.', court: 'Silence' },
  'sablier-fele': { nom: 'Sablier fêlé', vise: 'soi', por: 0, usage: 'ruse', texte: 'Retarde d’une ronde la vague annoncée.', court: 'Retarder la vague' },
  'fragment-aube': { nom: 'Fragment d’aube', vise: 'soi', por: 0, zone: 2, deg: 6, rare: true, usage: 'degats', texte: '6 dégâts de lumière à tous les Éteints en vue à 2 cases, sans compter l’armure.', court: 'Libérer l’aube' },
  'cloche-minuit': { nom: 'Cloche de minuit', vise: 'soi', por: 0, zone: 4, rare: true, usage: 'ruse', texte: 'Les Éteints à 4 cases au plus ne font plus rien jusqu’à la fin de la ronde. Sans effet sur un chef.', court: 'Arrêter le temps' },
};
/** Un héros en garde trois au plus, à part du sac. */
export const POCHE = 3;
export const estUnique = (id: string) => id in UNIQUES;
