// Les films de coups critiques : quand un film existe pour ce duel, il remplace l'attaque en 3D. Images faites par Maxime, animées sur son PC.
export interface Film { id: string; heros: string; ennemi: string; arme: string; titre: string; src: string; affiche: string; secondes: number }
export const FILMS: Film[] = [
  { id: 'fournaud-mouche', heros: 'fournaud', ennemi: 'mouche', arme: 'pelle', titre: 'Fournaud pulvérise le Mouché', src: '/horde/films/fournaud-mouche.mp4', affiche: '/horde/films/fournaud-mouche.jpg', secondes: 5.9 },
];
/** Le film montre la fin de l'Éteint : il ne vaut que pour un critique qui l'achève, avec l'arme du film en main. */
export const filmDe = (c: { heros: string; ennemi: string; arme: string; crit: boolean; mort?: boolean; pouvoir?: boolean }): Film | null =>
  (c.crit && c.mort && !c.pouvoir && FILMS.find((f) => f.heros === c.heros && f.ennemi === c.ennemi && f.arme === c.arme)) || null;
export type ChoixFilm = 'une' | 'toujours' | 'jamais';
export const CLE_FILMS = 'horde-films', DIT_FILMS: Record<ChoixFilm, string> = { une: 'une fois par partie', toujours: 'toujours', jamais: 'jamais' };
/** Sans choix gardé, un appareil réglé sur « moins d'animations » n'a pas de film. */
export const lisFilms = (garde: string | null, calme = false): ChoixFilm => (garde && Object.hasOwn(DIT_FILMS, garde) ? garde as ChoixFilm : calme ? 'jamais' : 'une');
export const filmSuivant = (c: ChoixFilm): ChoixFilm => (c === 'une' ? 'toujours' : c === 'toujours' ? 'jamais' : 'une');
/** Faut-il jouer ce film ? `vus` : ceux de la partie en cours. */
export const montreFilm = (f: Film, choix: ChoixFilm, vus: ReadonlySet<string>, rapide = false) => !rapide && choix !== 'jamais' && (choix === 'toujours' || !vus.has(f.id));
