// L'équipement des Éteints : des données, aucune règle. Butin commun, matériel réservé à chaque héros (liste 08 bis) et six combinaisons.
import type { Element } from './regles';
import { UNIQUES } from './uniques';
/** `usure` : marques d'une arme, ou utilisations déjà dépensées d'un accessoire. `reste` : ce que le plastron peut encore absorber, ou les planches qui restent. */
export interface Piece { n: number; id: string; el: Element; rang: 0 | 1 | 2 | 3; usure: number; reste?: number }
/** `arme` se tient en main, `porte` agit une fois équipé (voir `ouVa`), `objet` s'utilise une fois, `outil` sert à changer le décor. */
export interface Commun { nom: string; genre: 'arme' | 'porte' | 'objet' | 'outil'; texte: string; deg?: number; por?: number; bruit?: number; el?: Element; crit5?: true; ligne?: true; pile?: number }
export const COMMUNS: Record<string, Commun> = {
  'masse-pave': { nom: 'Masse-pavé', genre: 'arme', deg: 6, por: 1, bruit: 2, texte: 'Lourde et bruyante.', pile: 1 },
  'croc-gouttiere': { nom: 'Croc de gouttière', genre: 'arme', deg: 4, por: 2, bruit: 1, texte: "Tire la cible d'une case.", pile: 1 },
  'eclat-vitre': { nom: 'Éclat de vitre', genre: 'arme', deg: 4, por: 1, bruit: 0, crit5: true, texte: 'Critique sur 5 ou 6.', pile: 2 },
  'barreau-grille': { nom: 'Barreau de grille', genre: 'arme', deg: 5, por: 1, bruit: 1, texte: "Repousse la cible d'une case.", pile: 1 },
  'lance-tuiles': { nom: 'Lance-tuiles', genre: 'arme', deg: 4, por: 5, bruit: 2, texte: 'Tire loin.', pile: 1 },
  'fronde-braises': { nom: 'Fronde à braises', genre: 'arme', deg: 3, por: 4, bruit: 1, el: 'feu', texte: 'Toujours de feu.', pile: 1 },
  'soufflet-etincelles': { nom: 'Soufflet à étincelles', genre: 'arme', deg: 2, por: 3, bruit: 1, el: 'feu', ligne: true, texte: 'Touche tous les Éteints en ligne droite. Toujours de feu.', pile: 1 },
  'bouclier-volet': { nom: 'Bouclier-volet', genre: 'porte', texte: 'Chaque coup reçu fait 1 dégât de moins, sans descendre sous 1.', pile: 1 },
  'plastron-casseroles': { nom: 'Plastron de casseroles', genre: 'porte', texte: 'Absorbe 4 dégâts en tout, puis se brise.', pile: 1 },
  'lanterne-poing': { nom: 'Lanterne de poing', genre: 'porte', texte: 'Éclaire la case du porteur et ses voisines.', pile: 1 },
  'bocal-lueur': { nom: 'Bocal de lueur', genre: 'objet', texte: 'Rend 4 cœurs, à soi ou à un voisin.', pile: 3 },
  'boite-grelots': { nom: 'Boîte à grelots', genre: 'objet', texte: 'Fait un bruit de 4, à 5 cases au plus.', pile: 2 },
  'fiole-huile': { nom: "Fiole d'huile", genre: 'objet', texte: 'Enflamme une case à 4 cases au plus, pour la ronde : 2 dégâts de feu à chaque Éteint qui y passe. Sert aussi à combiner.', pile: 2 },
  'pain-cire': { nom: 'Pain de cire', genre: 'objet', texte: "Efface l'usure de l'arme tenue.", pile: 2 },
  'planches-clous': { nom: 'Planches et clous', genre: 'outil', texte: 'De quoi barricader deux portes, ou boucher une cheminée.', pile: 1 },
  'barre-breche': { nom: 'Barre à brèche', genre: 'outil', texte: "Perce un mur. Ne s'use pas." },
  'lame-feu': { nom: 'Lame de feu', genre: 'arme', deg: 5, por: 1, bruit: 0, el: 'feu', crit5: true, texte: 'Critique sur 5 ou 6. Fait fondre toute la cire.' },
  'volet-phare': { nom: 'Volet-phare', genre: 'porte', texte: 'Chaque coup reçu fait 1 dégât de moins, sans descendre sous 1. Éclaire 3 cases devant soi.' },
  'masse-grelots': { nom: 'Masse à grelots', genre: 'arme', deg: 7, por: 1, bruit: 4, texte: "Très forte, et toute la rue l'entend." },
  'lance-lueurs': { nom: 'Lance-lueurs', genre: 'arme', deg: 4, por: 5, bruit: 2, texte: 'Éclaire la case visée pour la ronde.' },
  'souffle-brasier': { nom: 'Souffle-brasier', genre: 'arme', deg: 4, por: 4, bruit: 1, el: 'feu', ligne: true, texte: 'Touche tous les Éteints en ligne droite. Toujours de feu.' },
  'grappin-toit': { nom: 'Grappin de toit', genre: 'arme', deg: 5, por: 3, bruit: 1, texte: 'Frappe à 3 cases.' },
  ...Object.fromEntries(Object.entries(UNIQUES).map(([id, u]): [string, Commun] => [id, { nom: u.nom, genre: 'objet', texte: u.texte }])),
};
export const RECETTES: [string, string, string][] = [['eclat-vitre', 'fiole-huile', 'lame-feu'], ['bouclier-volet', 'lanterne-poing', 'volet-phare'], ['masse-pave', 'boite-grelots', 'masse-grelots'], ['lance-tuiles', 'bocal-lueur', 'lance-lueurs'], ['soufflet-etincelles', 'fiole-huile', 'souffle-brasier'], ['croc-gouttiere', 'barreau-grille', 'grappin-toit']];

/** Trois objets par héros : arme de départ, seconde arme, accessoire. Un effet par rang, chacun garde les précédents. */
export interface Perso { heros: string; nom: string; genre: 'depart' | 'autre' | 'accessoire'; effets: [string, string, string]; charges?: [number, number, number] }
export const PERSOS: Record<string, Perso> = {
  perche: { heros: 'odalie', nom: "Perche d'allumeuse", genre: 'depart', effets: ['Une touche éclaire la case visée pour la ronde.', 'Elle éclaire aussi les cases voisines.', 'Elle rallume une lampe intacte à côté de la case visée.'] },
  'fouet-meches': { heros: 'odalie', nom: 'Fouet de mèches', genre: 'autre', effets: ["Une touche attire la cible d'une case.", 'Tu peux choisir de la repousser.', 'Un second Éteint voisin de la cible bouge aussi.'] },
  'broche-veille': { heros: 'odalie', nom: 'Broche de veille', genre: 'accessoire', effets: ['En quittant une case éclairée, elle y laisse une lueur.', "La lueur s'étend à la case suivante.", 'Une fois par mission, la lueur dure une ronde de plus.'], charges: [0, 0, 1] },
  pelle: { heros: 'fournaud', nom: 'Pelle du fournil', genre: 'depart', effets: ["Une touche repousse la cible d'une case.", 'Un second Éteint voisin de la cible recule aussi.', 'Si la cible est bloquée, elle perd 1 cœur.'] },
  'tisonnier-crochets': { heros: 'fournaud', nom: 'Tisonnier à crochets', genre: 'autre', effets: ["Une touche fait fondre un cran d'armure du Cireux.", 'La cire fond avant de compter les dégâts.', 'Un Cireux voisin de la cible fond aussi.'] },
  'tablier-fonte': { heros: 'fournaud', nom: 'Tablier de fonte', genre: 'accessoire', effets: ['Une fois par mission, retire 1 dégât à un coup.', 'Deux fois par mission.', 'Protège aussi un allié voisin.'], charges: [1, 2, 2] },
  lentille: { heros: 'isaure', nom: 'Lentille de verrière', genre: 'depart', effets: ['Portée de 6 cases.', 'Un de ses rayons secondaires tourne au coin des murs.', 'Les deux rayons secondaires tournent.'] },
  'coupe-verre': { heros: 'isaure', nom: 'Coupe-verre', genre: 'autre', effets: ["Une touche marque la cible : le prochain raté d'un allié contre elle est relancé, sans usure.", 'La marque sert deux fois.', 'Si la cible tombe, la marque passe à un Éteint voisin.'] },
  'lunettes-recuit': { heros: 'isaure', nom: 'Lunettes de recuit', genre: 'accessoire', effets: ["Après une attaque depuis la lumière, révèle un Éteint dans le noir à 2 cases : l'équipe le vise sans malus.", 'Révèle deux Éteints.', "L'une des cases révélées est aussi éclairée."] },
  herisson: { heros: 'grimaud', nom: 'Hérisson de cheminée', genre: 'depart', effets: ["Après une touche, il peut reculer d'une case sans action.", 'Ce pas va dans toutes les directions.', 'Après une cheminée, il a deux pas.'] },
  'corde-suie': { heros: 'grimaud', nom: 'Corde à suie', genre: 'autre', effets: ["La cible perd 1 case à son prochain déplacement.", 'Un second Éteint voisin perd aussi 1 case.', "Près d'une cheminée, la cible ne se déplace pas."] },
  'pochon-feutre': { heros: 'grimaud', nom: 'Pochon de feutre', genre: 'accessoire', effets: ['Sortir d’une cheminée fait 1 bruit de moins.', "Sortir d'une cheminée est silencieux.", 'Sa prochaine attaque du tour fait aussi 1 bruit de moins.'] },
  enfumoir: { heros: 'aubeline', nom: 'Enfumoir des ruches', genre: 'depart', effets: ['Son soin porte à 5 cases.', 'Son éclairage aussi.', 'Son soin éclaire la case du héros soigné.'] },
  'dard-ruches': { heros: 'aubeline', nom: 'Dard des ruches', genre: 'autre', effets: ['Une touche pose une luciole : la cible est éclairée partout où elle va.', 'À sa mort, la luciole reste sur place.', 'Elle éclaire alors aussi les cases voisines.'] },
  'voilette-cire': { heros: 'aubeline', nom: 'Voilette de cire', genre: 'accessoire', effets: ['Une fois par mission, le bruit ne disperse pas son essaim.', 'Deux fois par mission.', 'Chaque protection éclaire sa case.'], charges: [1, 2, 2] },
  cloche: { heros: 'ambroise', nom: 'Cloche du beffroi', genre: 'depart', effets: ["Le bruit de son Appel part d'une case plus près du but.", 'De deux cases plus près.', "L'Éteint le plus loin de l'équipe reste en place."] },
  'diapason-fendu': { heros: 'ambroise', nom: 'Diapason fendu', genre: 'autre', effets: ["Une touche attire la cible d'une case vers le dernier bruit.", 'Un second Éteint voisin bouge aussi.', "Sans bruit, la cible s'éloigne de lui."] },
  'gants-sonneur': { heros: 'ambroise', nom: 'Gants de sonneur', genre: 'accessoire', effets: ['Une fois par mission, son Appel fait 1 bruit de moins.', 'Deux fois par mission.', "L'Appel devient silencieux."], charges: [1, 2, 2] },
};
export const RANGS = ['', 'ouvragé', 'rare', 'légendaire'];
export const nomDe = (id: string) => COMMUNS[id]?.nom ?? PERSOS[id].nom;
export const imageDe = (id: string) => (PERSOS[id] && PERSOS[id].genre !== 'accessoire' ? `armes/${id}` : `objets/${id}`);
export const estArme = (id: string) => COMMUNS[id]?.genre === 'arme' || (!!PERSOS[id] && PERSOS[id].genre !== 'accessoire');
export const recette = (a: string, b: string) => RECETTES.find(([p, q]) => (p === a && q === b) || (p === b && q === a))?.[2];

// ---------- emplacements (tâche 47) ----------
/** Main droite : l'arme qui attaque. Main gauche : bouclier, lanterne ou seconde arme. Corps : une protection. L'accessoire du héros est toujours porté. */
export type Place = 'main' | 'gauche' | 'corps';
/** Ces armes prennent les deux mains. Toutes les autres se tiennent d'une seule. */
export const DEUX_MAINS = new Set(['perche', 'pelle', 'cloche', 'masse-pave', 'lance-tuiles', 'fronde-braises', 'soufflet-etincelles', 'masse-grelots', 'lance-lueurs', 'souffle-brasier']);
const GAUCHE = new Set(['bouclier-volet', 'lanterne-poing', 'volet-phare']), CORPS = new Set(['plastron-casseroles', 'tablier-fonte']);
/** L'emplacement propre de cet objet, s'il en a un. */
export const ouVa = (id: string): Place | null => (estArme(id) ? 'main' : GAUCHE.has(id) ? 'gauche' : CORPS.has(id) ? 'corps' : null);
/** Dégâts d'une touche du dé de la main gauche, critique non compté. */
export const DEGATS_GAUCHE = 2;
