// Personnages 3D : modèles texturés et articulés (fabriqués par outils/horde), poses et animations calculées ici.
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { clone } from 'three/examples/jsm/utils/SkeletonUtils.js';
import type { Lueur } from './effets';
import { borde, encre } from './miniature';

export type Modele = 'nadia' | 'marcel' | 'ines' | 'tiago' | 'soline' | 'anselme' | 'trainard' | 'cavaleur' | 'vigile' | 'souffleur' | 'murmure' | 'passeur';
// fichiers dont le nom diffère ; les anciens héros (nadia.glb, tiago.glb…) restent à côté pour revenir en arrière
const FICHIER: Partial<Record<Modele, string>> = { murmure: 'murmurante', nadia: 'nadia-bus', marcel: 'marcel-petanque', ines: 'ines-reseau', tiago: 'tiago-etude-sl04', soline: 'soline-braise', anselme: 'anselme-mousse' };
const ECHELLE: Record<Modele, number> = { nadia: 0.74, marcel: 0.74, ines: 0.74, tiago: 0.75, soline: 0.74, anselme: 0.74, trainard: 0.665, cavaleur: 0.66, vigile: 0.71, souffleur: 0.78, murmure: 0.72, passeur: 0.72 };
type V = [number, number, number];
// Une pose : direction de chaque membre, dans le repère du buste (x à gauche, y en haut, z devant), et inclinaisons en radians.
// pg et pd orientent les mains : de l'index vers le petit doigt, donc aussi l'axe de l'arme tenue.
interface Pose { bassin: V; buste: V; tete: V; bg: V; ag: V; bd: V; ad: V; cg: V; mg: V; cd: V; md: V; pg: V; pd: V }
const CLES = ['bassin', 'buste', 'tete', 'bg', 'ag', 'bd', 'ad', 'cg', 'mg', 'cd', 'md', 'pg', 'pd'] as const;
const JAMBES = ['bassin', 'cg', 'mg', 'cd', 'md'] as const;
type Cle = [number, Partial<Pose>];
type Style = { repos: Pose; mou: boolean; gestes: Record<string, Cle[]> };

// --- héros : une garde commune, puis la tenue de chacun d'après sa planche ---
const GARDE: Pose = { bassin: [0, 0.12, 0], buste: [0.05, 0.08, 0], tete: [0.02, 0.08, 0], bg: [0.3, -0.93, 0.05], ag: [0.05, -0.93, 0.32], bd: [-0.3, -0.93, 0.05], ad: [-0.05, -0.93, 0.32], cg: [0.27, -0.95, 0.14], mg: [0.08, -0.98, -0.12], cd: [-0.27, -0.95, -0.08], md: [-0.08, -0.98, -0.14], pg: [0.15, -0.2, -0.95], pd: [-0.15, -0.2, -0.95] };
const TOUCHE: Cle[] = [[0.25, { buste: [-0.3, -0.35, -0.15], tete: [-0.25, -0.3, 0.2], bg: [0.6, -0.5, 0.5], cd: [-0.2, -0.9, -0.4] }], [1, {}]];
const FOUILLE: Cle[] = [[0.35, { buste: [0.75, 0, 0], tete: [-0.1, 0, 0], bg: [0.2, -0.6, 0.75], ag: [-0.1, -0.7, 0.7], cg: [0.15, -0.8, 0.55], mg: [0, -0.85, -0.5], cd: [-0.15, -0.85, 0.5], md: [0, -0.8, -0.6] }], [0.7, { buste: [0.75, 0.15, 0], bg: [0.2, -0.6, 0.75], ag: [0.1, -0.7, 0.7], cg: [0.15, -0.8, 0.55], mg: [0, -0.85, -0.5], cd: [-0.15, -0.85, 0.5], md: [0, -0.8, -0.6] }], [1, {}]];
const FENTE: Partial<Pose> = { cg: [0.15, -0.8, 0.6], mg: [0.03, -0.98, -0.1], cd: [-0.2, -0.88, -0.45] };
// coup ample d'une arme longue tenue à droite : le fer passe derrière l'épaule, puis s'abat devant
const FAUCHE: Cle[] = [[0.45, { buste: [-0.12, -0.7, -0.1], tete: [0.05, 0.5, 0], bd: [-0.8, 0.1, -0.2], ad: [-0.1, 0.8, -0.3], pd: [-0.5, 0.75, -0.5], bg: [-0.1, -0.5, 0.85], ag: [-0.75, 0.3, 0.5], cd: [-0.25, -0.93, -0.3] }], [0.6, { buste: [0.4, 0.6, 0.1], tete: [-0.2, -0.4, 0], bd: [0, -0.5, 0.85], ad: [0.3, -0.35, 0.9], pd: [0.3, -0.35, 0.9], bg: [0.3, -0.75, 0.55], ag: [-0.3, -0.3, 0.9], ...FENTE }], [0.75, { pd: [0.4, -0.6, 0.7], buste: [0.4, 0.6, 0.1], bd: [0.05, -0.6, 0.8], ...FENTE }], [1, {}]];
// même coup pour une arme dont la tête est du côté du pouce (pelle de Tiago)
const ABAT: Cle[] = FAUCHE.map(([t, p]) => [t, p.pd ? { ...p, pd: p.pd.map((v) => -v) as V } : p]);
const JETTE: Cle[] = [[0.45, { buste: [-0.1, -0.65, -0.1], tete: [0, 0.55, 0], bd: [-0.8, 0.0, -0.55], ad: [-0.2, 0.85, -0.45], bg: [0.35, -0.2, 0.9], ag: [0.05, 0.1, 1], cd: [-0.25, -0.93, -0.3] }], [0.6, { buste: [0.35, 0.55, 0.05], tete: [-0.2, -0.4, 0], bd: [-0.1, 0.05, 1], ad: [0.1, -0.1, 1], bg: [0.6, -0.7, -0.35], ...FENTE }], [1, {}]];
const LANCE: Cle[] = [[0.4, { buste: [-0.15, 0.25, 0], tete: [-0.2, 0, 0], bg: [0.6, -0.55, 0.35], ag: [0.3, 0.7, 0.5] }], [0.62, { buste: [0.25, -0.35, 0], tete: [-0.1, 0.2, 0], bg: [0.25, -0.1, 0.95], ag: [0.05, 0.15, 1], ...FENTE }], [0.8, { buste: [0.25, -0.35, 0], bg: [0.25, -0.1, 0.95], ag: [0.05, 0.15, 1] }], [1, {}]];
const heros = (repos: Partial<Pose>, gestes: Record<string, Cle[]>): Style => ({ repos: { ...GARDE, ...repos }, mou: false, gestes: { touche: TOUCHE, fouille: FOUILLE, signe: [[0.4, { buste: [-0.12, 0, 0], tete: [-0.2, 0, 0], bd: [-0.45, 0.75, 0.3], ad: [0.05, 1, 0.1], pd: [0, -1, 0.1] }], [0.75, { buste: [-0.12, 0, 0], bd: [-0.45, 0.75, 0.3], ad: [0.05, 1, 0.1], pd: [0, -1, 0.1] }], [1, {}]], ...gestes } });

// --- zombies : lents ou vifs, mais toujours affaissés ---
const MORT: Pose = { ...GARDE, bassin: [0.05, 0, 0.05], buste: [0.36, 0.12, 0.14], tete: [0.02, 0.15, -0.38], bg: [0.3, -0.93, 0.2], ag: [0.06, -0.96, 0.28], bd: [-0.5, -0.72, 0.5], ad: [0.02, -0.42, 0.9], cg: [0.1, -0.97, 0.2], mg: [0.03, -0.96, -0.3], cd: [-0.13, -0.98, -0.02], md: [-0.1, -0.94, -0.34], pg: [0.4, 0, -0.9], pd: [-0.95, -0.1, -0.1] };
const CHUTE: Cle[] = [[0.4, { buste: [-0.35, 0.3, 0.1], tete: [-0.6, 0.2, 0.3], bg: [0.8, 0.1, 0.4], ag: [0.6, 0.5, 0.5], bd: [-0.8, 0.0, 0.4], ad: [-0.5, 0.6, 0.4], cg: [0.12, -0.75, 0.6], mg: [0.02, -0.7, -0.7], cd: [-0.15, -0.8, 0.5], md: [-0.05, -0.65, -0.75] }], [1, { buste: [-0.1, 0.1, 0.2], tete: [-0.3, 0.5, 0.2], bg: [0.9, -0.2, 0.1], ag: [0.7, 0.5, 0.2], bd: [-0.9, 0.1, 0], ad: [-0.8, 0.4, 0.1], cg: [0.25, -0.95, 0.1], mg: [0.15, -0.95, 0], cd: [-0.2, -0.85, 0.45], md: [-0.1, -0.8, -0.55] }]];
const MORSURE: Cle[] = [[0.4, { buste: [0.05, -0.2, 0], tete: [-0.3, 0, -0.1], bg: [0.45, 0.35, 0.75], ag: [0.1, 0.5, 0.85], bd: [-0.45, 0.35, 0.75], ad: [-0.1, 0.5, 0.85], pg: [1, 0, 0], pd: [-1, 0, 0] }], [0.6, { buste: [0.75, 0.1, 0], tete: [-0.45, 0, 0.1], bg: [0.2, -0.05, 0.97], ag: [-0.3, -0.3, 0.9], bd: [-0.2, -0.05, 0.97], ad: [0.3, -0.3, 0.9], cg: [0.1, -0.85, 0.5], pg: [1, 0, 0], pd: [-1, 0, 0] }], [1, {}]];
const zombie = (repos: Partial<Pose>, mou: boolean, gestes: Record<string, Cle[]> = {}): Style => ({ repos: { ...MORT, ...repos }, mou, gestes: { frappe: MORSURE, chute: CHUTE, touche: [[0.25, { buste: [-0.25, 0.5, -0.2], tete: [-0.4, 0.3, 0.3], bg: [0.8, -0.4, 0], ag: [0.6, -0.5, 0.5], cd: [-0.2, -0.85, -0.5] }], [1, {}]], ...gestes } });
const PAUMES: Partial<Pose> = { bg: [0.5, -0.8, 0.2], ag: [0.75, 0.12, 0.65], bd: [-0.5, -0.8, 0.2], ad: [-0.75, 0.12, 0.65], pg: [-0.65, 0, 0.75], pd: [0.65, 0, 0.75] };

const STYLES: Record<Modele, Style> = {
  nadia: heros({ buste: [0.09, -0.42, 0.05], tete: [-0.14, 0.72, 0.05], cg: [0.35, -0.89, 0.29], md: [-0.03, -0.96, -0.28], bg: [0.42, -0.88, 0.05], ag: [-0.42, -0.3, 0.86], bd: [-0.42, -0.88, 0.02], ad: [0.38, 0, 0.92], pd: [0.35, -0.9, 0.1], pg: [0.3, -0.9, 0.2] }, { frappe: FAUCHE }),
  marcel: heros({ buste: [0.18, 0.41, -0.1], tete: [-0.22, -0.68, 0.02], cd: [-0.36, -0.9, 0.21], mg: [0.06, -0.95, -0.27], bd: [-0.42, -0.72, 0.5], ad: [-0.12, 0.88, 0.45], pd: [-0.9, 0, 0.2] }, { frappe: JETTE, magie: JETTE }),
  ines: heros({ buste: [0, -0.37, 0.04], tete: [-0.21, 0.6, -0.03], cg: [0.17, -0.95, 0.25], cd: [-0.27, -0.93, -0.12], bg: [0.38, -0.85, 0.3], ag: [0.1, 0.02, 1], pg: [-0.29, -1, 0.1] }, { frappe: [[0.45, { buste: [-0.05, 0.7, 0], tete: [0, -0.6, 0], bg: [0.5, -0.6, -0.55], ag: [0.1, -0.2, 0.95], pg: [-0.1, -0.15, -1], bd: [-0.2, -0.3, 0.9], ad: [0.6, 0.1, 0.75], cd: [-0.25, -0.93, -0.3] }], [0.6, { buste: [0.3, -0.45, 0], tete: [-0.15, 0.35, 0], bg: [0.15, -0.25, 0.95], ag: [0, 0, 1], pg: [0, 0.1, -1], bd: [-0.4, -0.6, 0.6], ...FENTE }], [0.75, { buste: [0.3, -0.45, 0], bg: [0.15, -0.25, 0.95], pg: [0, 0.1, -1], ...FENTE }], [1, {}]], signe: [[0.4, { buste: [-0.12, 0, 0], tete: [-0.2, 0, 0], bg: [0.45, 0.6, 0.4], ag: [0.05, 1, 0.15], pg: [0, -1, 0.1] }], [0.75, { bg: [0.45, 0.6, 0.4], ag: [0.05, 1, 0.15], pg: [0, -1, 0.1] }], [1, {}]] }),
  tiago: heros({ bassin: [0, 0.12, 0], buste: [0.02, -0.12, 0.02], tete: [-0.16, 0.42, 0.04], bd: [-0.45, -0.85, 0.25], ad: [0.45, -0.55, 0.7], pd: [-0.62, -0.77, -0.15], bg: [0.45, -0.75, 0.53], ag: [-0.38, 0.235, 0.88], pg: [-0.62, -0.77, -0.15], cg: [0.32, -0.93, 0.16], mg: [0.1, -0.98, -0.1], cd: [-0.3, -0.95, -0.08], md: [-0.1, -0.98, -0.14] }, { frappe: ABAT }),
  soline: heros({ buste: [-0.04, 0.48, 0.05], tete: [-0.16, 0.12, -0.13], cd: [-0.14, -0.93, 0.27], cg: [0.22, -0.96, -0.08], bd: [-0.4, -0.84, 0.3], ad: [-0.12, 0.12, 0.97], pd: [0.19, -1, 0.1], bg: [0.38, -0.85, 0.32], ag: [0.46, 0.47, 0.8], pg: [-0.94, 0, 0.32] }, { frappe: ABAT, magie: LANCE }),
  anselme: heros({ buste: [0.13, -0.34, -0.08], tete: [-0.23, 0.09, 0.02], cg: [0.16, -0.97, 0.11], cd: [-0.19, -0.98, 0.04], bd: [-0.42, -0.85, 0.22], ad: [-0.1, 0.02, 0.97], pd: [0, -1, 0.04], bg: [0.38, -0.86, 0.3], ag: [0.42, 0.42, 0.85], pg: [-0.92, 0, 0.4] }, { frappe: FAUCHE, magie: LANCE }),
  trainard: zombie({}, true),
  cavaleur: zombie({ bassin: [0.25, 0, 0], buste: [0.6, -0.1, 0.05], tete: [-0.38, 0.1, -0.12], bd: [-0.4, -0.5, 0.78], ad: [0.15, -0.2, 0.95], bg: [0.55, -0.75, -0.3], ag: [0.1, -0.75, 0.65], cg: [0.1, -0.85, 0.5], mg: [0.03, -0.85, -0.55], cd: [-0.13, -0.9, -0.38], md: [-0.05, -0.85, -0.55] }, false),
  vigile: zombie({ buste: [0.16, 0.2, 0.05], tete: [-0.06, -0.1, -0.12], bd: [-0.5, -0.8, 0.32], ad: [0.72, -0.05, 0.68], pd: [0.18, -0.97, 0.1], bg: [0.42, -0.9, 0.05], ag: [0.12, -0.95, 0.28], pg: [0.15, -0.7, 0.7], cg: [0.2, -0.97, 0.14], mg: [0.05, -0.97, -0.16], cd: [-0.2, -0.97, -0.02], md: [-0.07, -0.97, -0.2] }, true, { frappe: [[0.45, { buste: [0, 0.45, 0], tete: [0, -0.4, 0], bg: [0.75, 0.35, -0.3], ag: [0.1, 0.85, -0.2], pg: [0.3, 0.6, -0.7] }], [0.6, { buste: [0.45, -0.5, 0], tete: [-0.2, 0.3, 0], bg: [0.1, -0.1, 0.98], ag: [-0.2, -0.4, 0.9], pg: [-0.1, -0.35, 0.95], cg: [0.1, -0.85, 0.5] }], [1, {}]], touche: [[0.25, { buste: [-0.15, 0.35, -0.1], tete: [-0.3, 0.2, 0.2], bd: [-0.4, -0.5, 0.75], ad: [0.75, 0.25, 0.6], cd: [-0.2, -0.88, -0.45] }], [1, {}]] }),
  souffleur: zombie({ bassin: [0, 0, 0], buste: [-0.02, 0.05, 0.03], tete: [-0.42, 0.05, 0.06], bg: [0.52, -0.85, 0.08], ag: [0.12, -0.96, 0.25], bd: [-0.52, -0.85, 0.08], ad: [-0.12, -0.96, 0.25], pg: [0.3, 0, -0.95], pd: [-0.3, 0, -0.95], cg: [0.17, -0.98, 0.06], mg: [0.03, -0.99, -0.08], cd: [-0.17, -0.98, 0.0], md: [-0.03, -0.99, -0.1] }, true, { souffle: [[0.4, { buste: [-0.32, 0, 0], tete: [-0.65, 0, 0], bg: [0.8, -0.55, -0.2], bd: [-0.8, -0.55, -0.2] }], [0.6, { buste: [0.42, 0, 0], tete: [-0.35, 0, 0], bg: [0.6, -0.6, -0.5], bd: [-0.6, -0.6, -0.5] }], [0.85, { buste: [0.36, 0, 0], tete: [-0.3, 0, 0], bg: [0.6, -0.6, -0.5], bd: [-0.6, -0.6, -0.5] }], [1, {}]] }),
  murmure: zombie({ bassin: [0, 0, 0], buste: [0.06, 0, 0.05], tete: [-0.12, 0, 0.1], ...PAUMES, cg: [0.05, -1, 0.02], mg: [0.02, -1, -0.02], cd: [-0.05, -1, 0], md: [-0.02, -1, -0.03] }, true, { magie: [[0.4, { buste: [-0.15, 0, 0], tete: [0.05, 0, 0], bg: [0.7, 0.3, 0.3], ag: [0.5, 0.8, 0.3], bd: [-0.7, 0.3, 0.3], ad: [-0.5, 0.8, 0.3] }], [0.62, { buste: [0.3, 0, 0], bg: [0.3, -0.1, 0.95], ag: [0, 0.1, 1], bd: [-0.3, -0.1, 0.95], ad: [0, 0.1, 1] }], [1, {}]] }),
  passeur: zombie({ bassin: [0, -0.1, 0], buste: [0.1, -0.12, 0.02], tete: [0.1, 0.1, 0.14], bg: [0.3, -0.38, 0.87], ag: [-0.12, 0.05, 1], pg: [1, 0, 0.1], bd: [-0.28, -0.95, 0.08], ad: [-0.05, -0.97, 0.22], pd: [-0.2, 0, -0.97], cg: [0.12, -0.99, 0.06], mg: [0.03, -0.99, -0.06], cd: [-0.12, -0.99, 0], md: [-0.03, -0.99, -0.08] }, true, { magie: [[0.45, { buste: [-0.2, 0, 0], bg: [0.6, 0.6, 0.4], ag: [0.1, 0.9, 0.4], bd: [-0.6, 0.6, 0.4], ad: [-0.1, 0.9, 0.4] }], [1, {}]] }),
};
const MEMBRES = [['upperarm_l', 'lowerarm_l', 'bg'], ['lowerarm_l', 'hand_l', 'ag'], ['upperarm_r', 'lowerarm_r', 'bd'], ['lowerarm_r', 'hand_r', 'ad'], ['thigh_l', 'calf_l', 'cg'], ['calf_l', 'foot_l', 'mg'], ['thigh_r', 'calf_r', 'cd'], ['calf_r', 'foot_r', 'md']] as const;

const q1 = new THREE.Quaternion(), q2 = new THREE.Quaternion(), v1 = new THREE.Vector3(), v2 = new THREE.Vector3(), v3 = new THREE.Vector3(), v4 = new THREE.Vector3(), v5 = new THREE.Vector3(), v6 = new THREE.Vector3(), e1 = new THREE.Euler(), UN = new THREE.Quaternion();
const copie = (p: Pose): Pose => Object.fromEntries(CLES.map((k) => [k, [...p[k]]])) as unknown as Pose;
const melange = (a: Pose, b: Partial<Pose>, k: number) => { for (const c of CLES) { const w = b[c]; if (w) for (let i = 0; i < 3; i++) a[c][i] += (w[i] - a[c][i]) * k; } };
const doux = (t: number) => t * t * (3 - 2 * t);

export class Figure {
  vie = Math.random() * 20;
  private os: Record<string, THREE.Bone> = {}; private monde: Record<string, THREE.Quaternion> = {}; private repos: Record<string, THREE.Vector3> = {};
  private geste: { cles: [number, Partial<Pose>][]; t: number; duree: number; fige: boolean } | null = null;
  private pose: Pose; private style: Style; private cheville = 0;
  constructor(public objet: THREE.Object3D, modele: Modele, private reperes: { axe_l: V; axe_r: V }) {
    this.style = STYLES[modele]; this.pose = copie(this.style.repos);
    objet.traverse((o) => { if ((o as THREE.Bone).isBone) { this.os[o.name] = o as THREE.Bone; this.repos[o.name] = o.position.clone(); this.monde[o.name] = new THREE.Quaternion(); } });
    let o: THREE.Object3D = this.os.foot_l; while ((o as THREE.Bone).isBone) { this.cheville += o.position.y; o = o.parent!; }
    this.os.head.scale.setScalar(1.1); // tête un peu forte, comme une figurine peinte
    this.maj(0);
  }
  joue(nom: string, duree: number, fige = false) { const cles = this.style.gestes[nom] ?? (nom === 'magie' ? this.style.gestes.signe : undefined); if (cles) this.geste = { cles, t: 0, duree, fige }; }
  private tourne(nom: string, parent: string, q: THREE.Quaternion) { this.monde[nom].copy(q); this.os[nom].quaternion.copy(q2.copy(this.monde[parent] ?? UN).invert()).multiply(q); }
  maj(dt: number) {
    const p = this.pose, { repos, mou } = this.style; this.vie += dt; for (const c of CLES) for (let i = 0; i < 3; i++) p[c][i] = repos[c][i];
    // au repos : souffle et léger balancement
    const s = Math.sin(this.vie * 1.7), l = Math.sin(this.vie * 0.63), lourd = mou;
    p.buste[0] += s * 0.018; p.buste[2] += l * (lourd ? 0.07 : 0.02); p.buste[1] += l * 0.04; p.tete[1] += Math.sin(this.vie * 0.41) * (lourd ? 0.12 : 0.22); p.tete[2] += lourd ? Math.sin(this.vie * 0.9) * 0.08 : 0; p.bg[2] += s * 0.03; p.ag[1] += s * 0.05; p.ad[1] += s * 0.03;
    const g = this.geste;
    if (g) {
      g.t = Math.min(1, g.t + dt / g.duree); let i = 0; while (i < g.cles.length - 1 && g.t > g.cles[i][0]) i++;
      const t0 = i ? g.cles[i - 1][0] : 0, k = doux((g.t - t0) / (g.cles[i][0] - t0)), avant = i ? g.cles[i - 1][1] : {};
      const a = copie(p), b = copie(p); melange(a, avant, 1); melange(b, g.cles[i][1], 1); for (const c of CLES) for (let j = 0; j < 3; j++) p[c][j] = a[c][j] + (b[c][j] - a[c][j]) * k;
      for (const c of JAMBES) for (let j = 0; j < 3; j++) p[c][j] = repos[c][j]; // les pieds sont collés au socle
      if (g.t >= 1 && !g.fige) this.geste = null;
    }
    this.applique(p);
  }
  private applique(p: Pose) {
    const os = this.os; this.monde.Root.identity();
    this.tourne('pelvis', 'Root', q1.setFromEuler(e1.set(...p.bassin, 'YXZ')));
    let av = 'pelvis'; for (const [n, k] of [['spine_01', 0.3], ['spine_02', 0.65], ['spine_03', 1]] as const) { this.tourne(n, av, q1.setFromEuler(e1.set(p.bassin[0] * (1 - k) + p.buste[0] * k, p.bassin[1] * (1 - k) + p.buste[1] * k, p.bassin[2] * (1 - k) + p.buste[2] * k, 'YXZ'))); av = n; }
    q1.setFromEuler(e1.set(...p.tete, 'YXZ')).premultiply(this.monde.spine_03); this.tourne('head', 'neck_01', this.tourneCou(q1));
    for (const c of ['clavicle_l', 'clavicle_r']) this.tourne(c, 'spine_03', q1.copy(this.monde.spine_03));
    for (const [n, enfant, k] of MEMBRES) {
      const pa = os[n].parent!.name, bras = k[0] === 'b' || k[0] === 'a';
      v1.copy(this.repos[enfant]).normalize().applyQuaternion(this.monde[pa]); v2.set(...p[k]).normalize(); if (bras) v2.applyQuaternion(this.monde.spine_03);
      this.tourne(n, pa, q1.setFromUnitVectors(v1, v2).multiply(this.monde[pa]).clone());
    }
    for (const c of ['l', 'r']) { this.tourne(`foot_${c}`, `calf_${c}`, q1.copy(this.monde[`calf_${c}`]).slerp(UN, 0.85).clone()); this.os[`ball_${c}`].quaternion.identity(); }
    this.poignet('l', p.ag, p.pg); this.poignet('r', p.ad, p.pd);
    // le pied le plus bas touche toujours le sol
    let bas = 1e9; for (const c of ['l', 'r']) { v1.copy(this.repos[`thigh_${c}`]).applyQuaternion(this.monde.pelvis); v1.add(v2.copy(this.repos[`calf_${c}`]).applyQuaternion(this.monde[`thigh_${c}`])).add(v2.copy(this.repos[`foot_${c}`]).applyQuaternion(this.monde[`calf_${c}`])); bas = Math.min(bas, v1.y); }
    os.pelvis.position.y = this.cheville - bas - os.Root.position.y;
  }
  // La main se tourne vers la direction voulue : l'avant-bras fait la moitié de la torsion, le poignet finit le geste.
  private poignet(c: 'l' | 'r', bras: V, vers: V) {
    const bas = `lowerarm_${c}`, ax = v2.set(...bras).normalize().applyQuaternion(this.monde.spine_03), but = v3.set(...vers).normalize().applyQuaternion(this.monde.spine_03), av = v1.set(...this.reperes[`axe_${c}`]).applyQuaternion(this.monde[bas]);
    const a = v4.copy(av).addScaledVector(ax, -av.dot(ax)), b = v5.copy(but).addScaledVector(ax, -but.dot(ax)); let t = 0;
    if (a.lengthSq() > 1e-4 && b.lengthSq() > 1e-3) t = Math.atan2(v6.crossVectors(a, b).dot(ax), a.dot(b)) * Math.min(1, b.length() * 2.5);
    const main = new THREE.Quaternion().setFromAxisAngle(ax, t).multiply(this.monde[bas]); this.tourne(bas, `upperarm_${c}`, q1.setFromAxisAngle(ax, t / 2).multiply(this.monde[bas]).clone());
    av.set(...this.reperes[`axe_${c}`]).applyQuaternion(main); this.tourne(`hand_${c}`, bas, main.premultiply(q1.setFromUnitVectors(av, but)));
  }
  private tourneCou(tete: THREE.Quaternion) { const t = tete.clone(); this.tourne('neck_01', 'spine_03', q1.copy(this.monde.spine_03).slerp(t, 0.45).clone()); return t; }
}

// Charge les modèles une fois, puis en tire autant de copies que voulu. « pret » est rappelé à chaque arrivée : la figurine provisoire est remplacée au fil du chargement.
export function creerModeles(matiere: (p: THREE.MeshStandardMaterialParameters, teinte: THREE.Color | null) => THREE.Material, lueur: (l: Lueur) => THREE.Object3D, pret: () => void) {
  type Extras = { axe_l: V; axe_r: V; taille: number; lueurs: Lueur[] };
  const faits = new Map<Modele, { scene: THREE.Object3D; matieres: THREE.Material[]; extras: Extras }>(), chargeur = new GLTFLoader(), plume = encre();
  const TEINTES: Partial<Record<Modele, string[]>> = { trainard: ['#ffffff', '#8fa3bd', '#b98f6c'] };
  const charge = async (n: Modele) => {
    const { scene } = await chargeur.loadAsync(`/horde/3d/${FICHIER[n] ?? n}.glb`); let m!: THREE.MeshStandardMaterial, extras!: Extras; scene.traverse((o: any) => { if (o.isMesh) { m = o.material; extras = o.userData as Extras; borde(o.geometry); } });
    for (const t of [m.map!, m.normalMap!]) t.anisotropy = 4;
    faits.set(n, { scene, extras, matieres: (TEINTES[n] ?? [null]).map((t) => matiere({ map: m.map, normalMap: m.normalMap, roughnessMap: m.roughnessMap, metalnessMap: m.metalnessMap, roughness: 1, metalness: 1, side: THREE.DoubleSide }, t ? new THREE.Color(t) : null)) }); m.dispose(); pret();
  };
  const tout = Promise.all((Object.keys(ECHELLE) as Modele[]).map((n) => charge(n).catch((e) => console.error('modèle 3D', n, e)))); // sans modèle, l'ancienne figurine reste
  return {
    tout, a: (n: string): n is Modele => faits.has(n as Modele), hauteur: (n: string) => { const f = faits.get(n as Modele); return f ? f.extras.taille * ECHELLE[n as Modele] : 1.2; },
    cree(n: Modele, variante = 0) {
      const f = faits.get(n)!, o = clone(f.scene); let corps!: THREE.SkinnedMesh;
      o.traverse((x: any) => { if (x.isMesh) { corps = x; x.material = f.matieres[variante % f.matieres.length]; x.castShadow = x.receiveShadow = true; corps.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 0.8, 0), 1.6); } });
      const trait = new THREE.SkinnedMesh(corps.geometry, plume); trait.bind(corps.skeleton, corps.bindMatrix); trait.boundingSphere = corps.boundingSphere; trait.position.copy(corps.position); trait.quaternion.copy(corps.quaternion); trait.scale.copy(corps.scale); corps.parent!.add(trait);
      for (const l of f.extras.lueurs) { const g = lueur(l); g.position.set(...l.p); o.getObjectByName(l.os)!.add(g); }
      const k = ECHELLE[n] * (f.matieres.length > 1 ? [1, 1.03, 0.96][variante % 3] : 1); // Renforcer la silhouette sans changer la hauteur ni les points de prise.
      const largeur = n === 'tiago' ? 1.14 : n === 'marcel' ? 1.15 : n === 'nadia' || n === 'ines' || n === 'soline' || n === 'anselme' ? 1.07 : 1;
      o.scale.set(k * largeur, k, k * largeur); return { objet: o, corps, figure: new Figure(o, n, f.extras) };
    },
    detruire() { for (const { scene, matieres } of faits.values()) { scene.traverse((o: any) => o.geometry?.dispose()); for (const m of matieres as THREE.MeshStandardMaterial[]) { m.map?.dispose(); m.normalMap?.dispose(); m.roughnessMap?.dispose(); m.dispose(); } } },
  };
}
