// Les choix d'une partie libre, pour l'accueil et pour le salon en ligne.
import type { Decor } from './biomes';
export const PLATEAUX_LIBRES = [{ id: 'cour', nom: 'La cour du fournil', texte: 'Petit plateau, environ 15 minutes' }, { id: 'place', nom: 'Place de la Fontaine', texte: 'Sept lampes, environ 30 minutes' }];
export const DECORS: Record<Decor, { nom: string; texte: string }> = { melange: { nom: 'Voyage', texte: 'Plusieurs milieux qui se suivent' }, ville: { nom: 'Ville', texte: 'Ruelles, places, boutiques' }, foret: { nom: 'Forêt', texte: 'Sapins, clairières, menhirs' }, lac: { nom: 'Lac', texte: 'Passerelles, phare, pêcheurs' }, campagne: { nom: 'Campagne', texte: 'Ferme, moulin, vergers' }, carriere: { nom: 'Carrière', texte: 'Falaises, mine, cristaux' }, ruines: { nom: 'Ruines', texte: 'Cimetière, abbaye, colonnes' } };
export const NIVEAUX = ['Sans voie au début', 'Voie et premier don', 'Deuxième don', 'Tous les dons'];
