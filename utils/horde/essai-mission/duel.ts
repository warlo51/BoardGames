// Un coup critique de Fournaud qui achève un Mouché, tiré avec les vraies règles : sert à la page d'essai du film et à son test.
import { attaque, H, installe, L, libre, NIVEAU, nouvelle, visables, X, Z, type Etat, type Fait } from './regles';
export function coupDuDuel(): { avant: Etat; apres: Etat; faits: Fait[] } {
  const E = nouvelle('cour', ['fournaud'], 53), h = E.heros[0], modele = E.ennemis[0];
  E.explore = '1'.repeat(L * H); E.lampes = E.lampes.map(() => true); E.actif = h.id; E.ennemis = [];
  const c = Array.from({ length: L * H }, (_, k) => k).find((k) => !NIVEAU[k] && Math.abs(X(h.c) - X(k)) + Math.abs(Z(h.c) - Z(k)) === 1 && libre(E, k)); if (c === undefined) throw new Error('Pas de place à côté de Fournaud');
  E.ennemis = [{ ...modele, n: 900, t: 'mouche', c, pv: 3, max: 3, armure: 0, res: [-20, 15, -30, 10], repondu: false, par: [] }]; E.lieux = []; installe(E);
  if (!visables(E, h.id).length) throw new Error('Le Mouché n’est pas à portée');
  for (let g = 1; g < 3000; g++) { const avant = structuredClone(E); avant.hasard = g; const apres = structuredClone(avant), faits = attaque(apres, h.id, 900); if (faits.some((f) => f.t === 'jet' && f.crit && f.mort)) { installe(avant); return { avant, apres, faits }; } }
  throw new Error('Aucun coup critique trouvé');
}
