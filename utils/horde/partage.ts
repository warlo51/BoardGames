// Le partage des héros dans un salon en ligne : personne n'en prend trop, et chaque joueur présent garde une place. Aucun réseau ici.
export const MAX_HEROS = 4;
export interface Partage { joueurs: { id: string; la: boolean }[]; qui: Record<string, string>; equipe: string[] | null }
const places = (s: Partage) => s.equipe?.length ?? MAX_HEROS, presents = (s: Partage) => s.joueurs.filter((j) => j.la), la = (s: Partage, id?: string) => !!s.joueurs.find((j) => j.id === id)?.la;
export const siens = (s: Partage, id: string) => Object.keys(s.qui).filter((h) => s.qui[h] === id);
/** Héros permis par joueur : les places divisées par les joueurs présents, arrondi au-dessus. */
export const limite = (s: Partage) => Math.max(1, Math.ceil(places(s) / Math.max(1, presents(s).length)));
/** Places que les joueurs présents n'occupent pas. Les héros d'un absent sont à reprendre. */
const libres = (s: Partage) => places(s) - Object.values(s.qui).filter((j) => la(s, j)).length;
const sansHeros = (s: Partage, sauf?: string) => presents(s).filter((j) => j.id !== sauf && !siens(s, j.id).length).length;
export function peutPrendre(s: Partage, h: string, id: string) {
  if ((s.qui[h] && (s.qui[h] === id || la(s, s.qui[h]))) || (s.equipe && !s.equipe.includes(h)) || libres(s) < 1) return false; const n = siens(s, id).length;
  return !n || (n < limite(s) && libres(s) - 1 >= sansHeros(s, id));
}
export function prend(s: Partage, h: string, id: string) { if (!peutPrendre(s, h, id)) return false; delete s.qui[h]; if (Object.keys(s.qui).length >= places(s)) delete s.qui[Object.keys(s.qui).find((k) => !la(s, s.qui[k]))!]; s.qui[h] = id; return true; }
/** Quelqu'un arrive : ceux qui ont trop de héros rendent les derniers choisis. */
export function equilibre(s: Partage) {
  const rend = (id: string) => { delete s.qui[siens(s, id).pop()!]; }, max = limite(s); for (const j of presents(s)) while (siens(s, j.id).length > max) rend(j.id);
  while (libres(s) < sansHeros(s)) { const j = presents(s).sort((a, b) => siens(s, b.id).length - siens(s, a.id).length)[0]; if (siens(s, j.id).length < 2) break; rend(j.id); }
}
