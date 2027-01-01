// Les mesures du laboratoire graphique : l'ordre des essais et le résumé d'une série de temps d'image. Aucune 3D ici.
import type { Profil } from './graphismes';

/** Un essai : le côté montré (A : l'image d'avant ; B : la nouvelle) et le profil appliqué. */
export interface Essai { cote: 'A' | 'B'; profil: Profil }
/** A, B, B, A : l'échauffement de la machine pèse autant sur les deux côtés. */
export const duel = (profil: Profil): Essai[] => (['A', 'B', 'B', 'A'] as const).map((cote) => ({ cote, profil }));
/** Les quatre profils à l'aller puis au retour, pour la même raison. */
export const revue = (): Essai[] => { const p: Profil[] = ['leger', 'equilibre', 'beau', 'maximum']; return [...p, ...p.slice().reverse()].map((profil) => ({ cote: 'B', profil })); };
export interface Resume { images: number; ips: number; moyenne: number; p95: number }
export function resume(ms: number[]): Resume {
  if (!ms.length || ms.some((t) => !Number.isFinite(t) || t <= 0)) throw new Error('Échantillon invalide');
  const tri = [...ms].sort((a, b) => a - b), moyenne = ms.reduce((a, b) => a + b, 0) / ms.length, r = (x: number) => Math.round(x * 100) / 100;
  return { images: ms.length, ips: r(1000 / moyenne), moyenne: r(moyenne), p95: r(tri[Math.ceil(0.95 * tri.length) - 1]) };
}
