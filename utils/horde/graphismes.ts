// Les réglages graphiques de Horde : quatre profils, le choix automatique, les ambiances des missions et les paliers de suie. Aucune 3D ici.

export type Profil = 'leger' | 'equilibre' | 'beau' | 'maximum';
export type ChoixProfil = 'auto' | Profil;
export interface Reglages {
  /** Côté de la carte d'ombres de la lune, et nombre d'images entre deux mises à jour. */
  ombres: 1024 | 2048 | 4096; cadence: number;
  /** Pixels calculés par pixel d'écran, au plus. */
  pixels: number; lissage: 0 | 2 | 4;
  /** Ombres de contact calculées à l'image (0 : une simple tache sous les figurines), halo des lumières. */
  contact: 0 | 8 | 16; halo: boolean;
  /** Occlusion et lumière rebondie du décor. */
  indirect: boolean;
  /** Brume de hauteur, faisceaux des lampes, nombre de poussières par lampe. */
  brume: boolean; faisceaux: boolean; poussieres: number;
}
export const PROFILS: Record<Profil, { nom: string; texte: string; r: Reglages }> = {
  leger: { nom: 'Léger', texte: 'Téléphone ou ordinateur ancien : fluide d’abord.', r: { ombres: 1024, cadence: 3, pixels: 1, lissage: 0, contact: 0, halo: true, indirect: true, brume: false, faisceaux: true, poussieres: 0 } },
  equilibre: { nom: 'Équilibré', texte: 'Presque tout, en un peu moins fin.', r: { ombres: 2048, cadence: 2, pixels: 1.5, lissage: 2, contact: 8, halo: true, indirect: true, brume: true, faisceaux: true, poussieres: 10 } },
  beau: { nom: 'Beau', texte: 'Tous les effets, pour un ordinateur récent.', r: { ombres: 4096, cadence: 2, pixels: 2, lissage: 2, contact: 16, halo: true, indirect: true, brume: true, faisceaux: true, poussieres: 22 } },
  maximum: { nom: 'Maximum', texte: 'Image la plus nette, sans compter.', r: { ombres: 4096, cadence: 1, pixels: 2, lissage: 4, contact: 16, halo: true, indirect: true, brume: true, faisceaux: true, poussieres: 34 } },
};
const ORDRE: Profil[] = ['leger', 'equilibre', 'beau', 'maximum'];
export const estProfil = (p: unknown): p is Profil => typeof p === 'string' && Object.hasOwn(PROFILS, p);
/** Un cran plus léger, ou `null` au plus bas. */
export const plusLeger = (p: Profil): Profil | null => ORDRE[ORDRE.indexOf(p) - 1] ?? null;

export interface Appareil { carte: string; tactile: boolean; coeurs: number; memoire?: number; pixels: number; cote: number }
/** Le profil de départ : d'après la carte graphique quand elle se nomme, sinon d'après l'appareil. Jamais « Maximum » sans le demander. */
export function devine(a: Appareil): Profil {
  const c = a.carte.toLowerCase();
  if (/swiftshader|llvmpipe|software|basic render/.test(c)) return 'leger';
  if (a.tactile && a.cote < 820) return a.coeurs >= 6 && a.pixels >= 2 && a.cote >= 380 ? 'equilibre' : 'leger';
  if (/rtx|radeon rx|apple m\d|arc a\d|gtx 1[06]/.test(c)) return 'beau';
  if (a.tactile) return 'equilibre';
  if (/intel|uhd|iris|mali|adreno|powervr|apple gpu/.test(c)) return (a.memoire ?? 8) < 4 || a.coeurs < 4 ? 'leger' : 'equilibre';
  return a.coeurs >= 8 ? 'beau' : 'equilibre';
}

// --- le choix, gardé sur l'appareil ---
export const CLE_GRAPHISMES = 'horde-graphismes';
export interface Garde { choix: ChoixProfil; /** Ce que le mode automatique a appris ici. */ appris?: Profil; /** La 3D s'est arrêtée au dernier essai. */ echec?: boolean }
export function lisGarde(texte: string | null): Garde {
  try { const g = JSON.parse(texte ?? 'null'); return { choix: estProfil(g?.choix) ? g.choix : 'auto', ...(estProfil(g?.appris) ? { appris: g.appris } : {}), ...(g?.echec === true ? { echec: true } : {}) }; } catch { return { choix: 'auto' }; }
}
/** Le profil à appliquer. Après une panne de la 3D, on repart du plus léger, quel que soit le choix. */
export const profilDe = (g: Garde, a: Appareil): Profil => g.echec ? 'leger' : g.choix !== 'auto' ? g.choix : g.appris ?? devine(a);

/** Mode automatique : quatre relevés d'une seconde d'affilée sous 40 images, à netteté déjà réduite, font descendre d'un cran. */
export function surveille(descend: () => void) { let lents = 0, debut = 0; return (ips: number, part: number) => { if (++debut < 6) return; lents = ips < 40 && part <= 0.65 ? lents + 1 : 0; if (lents >= 4) { lents = 0; debut = 0; descend(); } }; }

// --- ambiances ---
export interface Ambiance {
  nom: string; /** Ciel, sol et force de la lumière d'ensemble. */ ciel: string; sol: string; force: number;
  /** Lumière de face, qui modèle les figurines. */ face: string; intensite: number;
  /** Reflets du ciel. */ ibl: number; lune: string; clair: number; lampe: string;
  fond: string; brume: string; epaisse: number; haute: number;
  /** Teinte des ombres et des clairs, et saturation de l'image finale. */ ombre: [number, number, number]; clairs: [number, number, number]; sature: number;
}
const FORGE: Ambiance = { nom: 'Feu de forge', ciel: '#93a1bc', sol: '#844121', force: 0.59, face: '#ffad62', intensite: 1.05, ibl: 0.66, lune: '#a8c4e6', clair: 1.5, lampe: '#ffb673', fond: '#0c151e', brume: '#5a5360', epaisse: 0.34, haute: 0.55, ombre: [0.90, 0.99, 1.10], clairs: [1.05, 1, 0.94], sature: 1.02 };
const ambiance = (a: Partial<Ambiance> & { nom: string }): Ambiance => ({ ...FORGE, ...a });
/** Une ambiance par mission : du fournil chaud à la fontaine noire, la ville se refroidit puis le foyer la rallume. */
export const MISSIONS_AMBIANCE: Record<number, Ambiance> = {
  1: FORGE,
  2: ambiance({ nom: 'Marché aux lanternes', ciel: '#8fa39a', sol: '#6d4a24', face: '#ffc07a', intensite: 0.95, ibl: 0.62, lune: '#b4cbbd', lampe: '#ffc26e', fond: '#0d1714', brume: '#4f5a4c', epaisse: 0.3, ombre: [0.92, 1.03, 1.0], clairs: [1.05, 1.01, 0.9] }),
  3: ambiance({ nom: 'Craie et cour vide', ciel: '#9db3cc', sol: '#4d4a44', force: 0.64, face: '#f5d3a8', intensite: 0.85, ibl: 0.58, lune: '#bcd6f2', clair: 1.7, lampe: '#ffcb8c', fond: '#0e1822', brume: '#66788a', epaisse: 0.32, ombre: [0.90, 1.0, 1.10], clairs: [1.02, 1.0, 0.96], sature: 0.95 }),
  4: ambiance({ nom: 'Brume du canal', ciel: '#7fa6b4', sol: '#2f4044', force: 0.64, face: '#ffc795', intensite: 0.8, ibl: 0.74, lune: '#9ad0dc', clair: 1.6, lampe: '#ffc080', fond: '#0a1a20', brume: '#5b8089', epaisse: 0.55, haute: 0.85, ombre: [0.82, 1.03, 1.12], clairs: [1.03, 1.0, 0.95] }),
  5: ambiance({ nom: 'Lilas et gaz éteint', ciel: '#9a93c4', sol: '#4b3340', force: 0.59, face: '#ffb18a', intensite: 0.9, ibl: 0.6, lune: '#b9b4ee', clair: 1.55, lampe: '#ffae78', fond: '#14121f', brume: '#62557c', epaisse: 0.38, ombre: [0.96, 0.94, 1.14], clairs: [1.05, 0.98, 0.95] }),
  6: ambiance({ nom: 'Rouille et vapeur', ciel: '#8d9a94', sol: '#7a3a18', force: 0.56, face: '#ff9a52', intensite: 1.1, ibl: 0.84, lune: '#a5bfc0', clair: 1.35, lampe: '#ffa45c', fond: '#15130f', brume: '#6b5542', epaisse: 0.42, haute: 0.7, ombre: [0.90, 1.0, 1.02], clairs: [1.07, 0.99, 0.88] }),
  7: ambiance({ nom: 'Nuit blanche', ciel: '#a9c0de', sol: '#3a4250', force: 0.67, face: '#dfe6ff', intensite: 0.75, ibl: 0.7, lune: '#d3e6ff', clair: 2.0, lampe: '#ffc88c', fond: '#101a28', brume: '#7f93ad', epaisse: 0.36, ombre: [0.84, 0.97, 1.16], clairs: [1.0, 1.0, 1.0], sature: 0.92 }),
  8: ambiance({ nom: 'Le foyer sous la ville', ciel: '#6a5f8e', sol: '#8c3314', force: 0.53, face: '#ff8a48', intensite: 1.15, ibl: 0.62, lune: '#8f8fd0', clair: 1.2, lampe: '#ff9d58', fond: '#100c16', brume: '#553248', epaisse: 0.46, haute: 0.65, ombre: [0.95, 0.90, 1.16], clairs: [1.08, 0.97, 0.88], sature: 1.06 }),
};
/** La partie libre garde le « Feu de forge » choisi pour les essais ; en pleine nature, l'air est plus froid. */
export const ambianceDe = (plateau: string, mission?: number, nature = false): Ambiance => mission && MISSIONS_AMBIANCE[mission] ? MISSIONS_AMBIANCE[mission] : nature ? MISSIONS_AMBIANCE[4] : /^m(\d)$/.test(plateau) ? MISSIONS_AMBIANCE[+plateau[1]] ?? FORGE : FORGE;

// --- suie ---
export const SEUILS_SUIE = [25, 50, 75, 100] as const;
/** Palier atteint, de 0 à 4. Il redescend dès que la jauge redescend. */
export const palierSuie = (suie: number, max: number) => SEUILS_SUIE.filter((s) => 100 * suie >= s * max).length;
/** Part de suie montrée : surtout le palier, et un peu de la jauge pour que l'approche se sente. */
export const partSuie = (suie: number, max: number) => { const j = Math.max(0, Math.min(1, suie / max)); return Math.min(1, 0.85 * palierSuie(suie, max) / 4 + 0.15 * j); };
