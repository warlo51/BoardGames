// Les gestes d'un joueur, écrits comme des données : ["attaque", 12]. Le même geste se joue sur place ou part vers l'hôte d'une partie en ligne.
import { interagis } from './missions';
import type { Place } from './equipement';
import { aiderCivil, allume, attaque, avance, choisit, combine, donne, enMain, equipe, force, fouille, heros, installe, interagitBonus, inverse, laisse, leveVoile, objet, pouvoir, prendVoie, recule, releve, termine, tient, travaille, voyage, type Etat, type Fait, type Travail } from './regles';

const moi = (E: Etat) => E.actif!;
const GESTES = {
  avance: (E: Etat, c: number) => avance(E, moi(E), c),
  voyage: (E: Etat, c: number) => voyage(E, moi(E), c),
  recule: (E: Etat, c: number) => recule(E, moi(E), c),
  attaque: (E: Etat, n: number) => attaque(E, moi(E), n),
  /** Prend cette arme en main si besoin, puis attaque. */
  attaqueAvec: (E: Etat, p: number, n: number) => [...(enMain(heros(E, moi(E))).n === p ? [] : tient(E, moi(E), p)), ...attaque(E, moi(E), n)],
  force: (E: Etat, oui: boolean) => force(E, oui),
  pouvoir: (E: Etat, c?: number | null, gelee = false) => pouvoir(E, moi(E), c ?? undefined, gelee),
  objet: (E: Etat, n: number, but?: string | number | null) => objet(E, moi(E), n, but ?? undefined),
  travaille: (E: Etat, quoi: Travail['quoi'], c: number) => travaille(E, moi(E), quoi, c),
  tient: (E: Etat, n: number) => tient(E, moi(E), n),
  garnit: (E: Etat, n: number, ou: Place | 'sac') => equipe(E, moi(E), n, ou),
  combine: (E: Etat, fait: string) => combine(E, moi(E), fait),
  inverse: (E: Etat) => inverse(E, moi(E)),
  donne: (E: Etat, n: number, a: string) => donne(E, moi(E), n, a),
  laisse: (E: Etat, n: number) => laisse(E, moi(E), n),
  allume: (E: Etat) => allume(E, moi(E)),
  releve: (E: Etat) => releve(E, moi(E)),
  fouille: (E: Etat) => fouille(E, moi(E)),
  interagis: (E: Etat, i: number) => interagis(E, i),
  civil: (E: Etat, action: string) => aiderCivil(E, action),
  bonus: (E: Etat, i: number) => interagitBonus(E, i),
  termine: (E: Etat) => termine(E),
  /** Le choix d'une voie ne dépend pas du tour. */
  voie: (E: Etat, id: string, voie: string): Fait[] => { prendVoie(E, id, voie); return []; },
};
type Suite<T> = T extends [Etat, ...infer R] ? R : never;
export type Ordre = { [K in keyof typeof GESTES]: [K, ...Suite<Parameters<(typeof GESTES)[K]>>] }[keyof typeof GESTES];
export const execute = (E: Etat, [nom, ...reste]: Ordre): Fait[] => (GESTES[nom] as (E: Etat, ...r: unknown[]) => Fait[])(E, ...reste);

/** Ce qu'un geste a donné : l'état d'après, les faits à animer, et si le voile noir s'est levé. */
export interface Coup { E: Etat; F: Fait[]; voile: boolean; s: number }
/** Le héros que ce geste engage. */
export const engage = (E: Etat, o: Ordre, h: string | null) => (o[0] === 'voie' ? o[1] : o[0] === 'force' ? E.jet?.h ?? null : h);
/** L'hôte joue le geste d'un joueur sur une copie : un geste refusé ou cassé ne laisse aucune trace. */
export function arbitre(E0: Etat, o: Ordre, h: string | null, permis: (heros: string) => boolean): Omit<Coup, 's'> | null {
  if (E0.fin || !Array.isArray(o) || !Object.hasOwn(GESTES, o[0])) return null;
  const E: Etat = JSON.parse(JSON.stringify(E0)), id = engage(E, o, h); if (!id || !E.heros.some((q) => q.id === id) || !permis(id)) return null;
  try { installe(E); if (o[0] !== 'voie' && o[0] !== 'force' && E.actif !== id && !choisit(E, id)) return null; const F = execute(E, o); return { E, F, voile: leveVoile(E, F) }; } catch (e) { console.error(e); return null; }
}
