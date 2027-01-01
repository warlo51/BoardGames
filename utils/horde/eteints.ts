// Horde, « Les Éteints » : catalogue des images 101 à 166 (public/horde/eteints, fabriquées par outils/horde/images/ranger.py).
// Les images de la version en ligne restent dans public/horde/img (images.ts). Noms et pouvoirs : proposition, à valider.
import CADRES from './cadres.json';

export const lien = (p: string) => `/horde/eteints/${p}.webp`;
export type Zone = [x: number, y: number, l: number, h: number]; // en pour cent du cadre
export type CadreId = 'heros' | 'ennemi' | 'boss' | 'equipement' | 'vague' | 'usage-unique';
export const cadre = (id: CadreId) => ({ src: lien(`cadres/${id}`), ...(CADRES[id] as unknown as { rapport: number; zones: Zone[] }) });
export const DOS_DE_CARTE = lien('cadres/dos-carte');

export interface Personnage { id: string; nom: string; titre: string; genre: 'heros' | 'ennemi' | 'boss'; pouvoir: string; faiblesse?: string; voies?: [string, string]; arme?: string; haut?: number }
export const HEROS: Personnage[] = [
  { id: 'odalie', nom: 'Odalie', titre: 'Allumeuse', genre: 'heros', pouvoir: 'Rallume à distance', faiblesse: 'Le noir complet', voies: ['Phare', 'Lueur de vie'], arme: 'perche' },
  { id: 'fournaud', nom: 'Fournaud', titre: 'Four vivant', genre: 'heros', pouvoir: 'Bloque et encaisse', faiblesse: 'Lent, fait monter la suie', voies: ['Fournée', 'Brasier'], arme: 'pelle' },
  { id: 'isaure', nom: 'Isaure', titre: 'Verrière', genre: 'heros', pouvoir: 'Divise son rayon en trois', faiblesse: 'Fragile', voies: ['Prisme', 'Rosace'], arme: 'lentille' },
  { id: 'grimaud', nom: 'Grimaud', titre: 'Blaireau ramoneur', genre: 'heros', pouvoir: 'Passe par les cheminées', faiblesse: 'Petit sac', voies: ['Toits', 'Fumée'], arme: 'herisson' },
  { id: 'aubeline', nom: 'Aubeline', titre: 'Gardienne des lucioles', genre: 'heros', pouvoir: 'Soigne ou éclaire à distance', faiblesse: "Le bruit disperse l'essaim", voies: ['Miel', 'Essaim'], arme: 'enfumoir' },
  { id: 'ambroise', nom: 'Ambroise', titre: 'Sonneur, ancien Éteint', genre: 'heros', pouvoir: 'Déplace la horde au son', faiblesse: 'La pleine lumière', voies: ['Appel', 'Suie'], arme: 'cloche' },
];
export const ENNEMIS: Personnage[] = [
  { id: 'mouche', nom: 'Le Mouché', titre: '', genre: 'ennemi', pouvoir: 'Avance en nombre' },
  { id: 'escarbille', nom: "L'Escarbille", titre: '', genre: 'ennemi', pouvoir: 'Rapide', haut: 45 },
  { id: 'cireux', nom: 'Le Cireux', titre: '', genre: 'ennemi', pouvoir: 'Armure de cire, fond à la chaleur' },
  { id: 'eteigneur', nom: "L'Éteigneur", titre: '', genre: 'ennemi', pouvoir: 'Étouffe les lampes' },
  { id: 'filandiere', nom: 'La Filandière', titre: '', genre: 'ennemi', pouvoir: 'Reforme des Mouchés' },
  { id: 'conduit', nom: 'Le Conduit', titre: '', genre: 'ennemi', pouvoir: 'Sort des cheminées' },
  { id: 'nuee', nom: 'La Nuée', titre: '', genre: 'ennemi', pouvoir: 'Papillons attirés par la lumière' },
  { id: 'allumeur-noir', nom: "L'Allumeur Noir", titre: '', genre: 'boss', pouvoir: '' },
  { id: 'chaudiere', nom: 'La Chaudière', titre: '', genre: 'boss', pouvoir: '' },
  { id: 'mere-suie', nom: 'Mère-Suie', titre: '', genre: 'boss', pouvoir: '' },
];
// Hauteur gardée dans une fenêtre large, en pour cent (0 = haut de l'image), pour ne jamais couper la tête.
export const cadrage = (p: Personnage) => ({ objectPosition: `50% ${p.haut ?? 6}%` });
const dossier = (p: Personnage) => `${p.genre === 'heros' ? 'heros' : 'ennemis'}/${p.id}`;
export const illustration = (p: Personnage) => lien(dossier(p));
export const enPied = (p: Personnage) => lien(`${dossier(p)}-pied`);
export const buste = (p: Personnage) => lien(`${dossier(p)}-buste`);
export const visage = (p: Personnage) => lien(`${dossier(p)}-visage`);

/** Les seize, dans l’ordre des planches. */
export const PERSONNAGES: Personnage[] = [...HEROS, ...ENNEMIS];

export const ARMES_HEROS: Record<string, string> = { perche: "La perche d'Odalie", pelle: 'La pelle de Fournaud', lentille: "La lentille d'Isaure", herisson: 'Le hérisson de Grimaud', enfumoir: "L'enfumoir d'Aubeline", cloche: "La cloche d'Ambroise" };
export const arme = (id: string, mini = false) => lien(`armes/${id}${mini ? '-mini' : ''}`);
export const EQUIPEMENTS: Record<string, string> = {
  'masse-pave': 'Masse-pavé', 'croc-gouttiere': 'Croc de gouttière', 'eclat-vitre': 'Éclat de vitre', 'barreau-grille': 'Barreau de grille', 'lance-tuiles': 'Lance-tuiles', 'fronde-braises': 'Fronde à braises', 'soufflet-etincelles': 'Soufflet à étincelles',
  'bouclier-volet': 'Bouclier-volet', 'plastron-casseroles': 'Plastron de casseroles', 'lanterne-poing': 'Lanterne de poing', 'barre-breche': 'Barre à brèche', 'planches-clous': 'Planches et clous', 'bocal-lueur': 'Bocal de lueur', 'boite-grelots': 'Boîte à grelots', 'fiole-huile': "Fiole d'huile", 'pain-cire': 'Pain de cire',
};
export const COMBINAISONS: Record<string, string> = { 'lame-feu': 'Lame de feu', 'volet-phare': 'Volet-phare', 'masse-grelots': 'Masse à grelots', 'lance-lueurs': 'Lance-lueurs', 'souffle-brasier': 'Souffle-brasier', 'grappin-toit': 'Grappin de toit' };
export const equipement = (id: string, mini = false) => lien(`objets/${id}${mini ? '-mini' : ''}`);

// Hors du butin commun. Chaque paire appartient à un seul héros.
export const EXCLUSIFS: Record<string, { arme: string; nom: string; accessoire: string; libelle: string }> = {
  odalie: { arme: 'fouet-meches', nom: 'Fouet de mèches', accessoire: 'broche-veille', libelle: 'Broche de veille' },
  fournaud: { arme: 'tisonnier-crochets', nom: 'Tisonnier à crochets', accessoire: 'tablier-fonte', libelle: 'Tablier de fonte' },
  isaure: { arme: 'coupe-verre', nom: 'Coupe-verre', accessoire: 'lunettes-recuit', libelle: 'Lunettes de recuit' },
  grimaud: { arme: 'corde-suie', nom: 'Corde à suie', accessoire: 'pochon-feutre', libelle: 'Pochon de feutre' },
  aubeline: { arme: 'dard-ruches', nom: 'Dard des ruches', accessoire: 'voilette-cire', libelle: 'Voilette de cire' },
  ambroise: { arme: 'diapason-fendu', nom: 'Diapason fendu', accessoire: 'gants-sonneur', libelle: 'Gants de sonneur' },
};
