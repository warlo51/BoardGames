// Personnages 3D : modèles texturés et articulés (fabriqués par outils/horde), poses et animations calculées ici.
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { clone } from 'three/examples/jsm/utils/SkeletonUtils.js';

export type Modele = 'nadia' | 'trainard';
const ECHELLE: Record<Modele, number> = { nadia: 0.68, trainard: 0.665 };
type V = [number, number, number];
// Une pose : direction de chaque membre, dans le repère du buste (x à gauche, y en haut, z devant), et inclinaisons en radians.
interface Pose { bassin: V; buste: V; tete: V; bg: V; ag: V; bd: V; ad: V; cg: V; mg: V; cd: V; md: V; main: V }
const CLES = ['bassin', 'buste', 'tete', 'bg', 'ag', 'bd', 'ad', 'cg', 'mg', 'cd', 'md', 'main'] as const;
type Style = { repos: Pose; pas: { ample: number; genou: number; bras: number; penche: number }; gestes: Record<string, [number, Partial<Pose>][]> };

const NADIA: Pose = { bassin: [0, 0.15, 0], buste: [0.06, 0.1, 0], tete: [0.02, 0.12, 0], bg: [0.42, -0.88, 0.05], ag: [-0.42, -0.3, 0.86], bd: [-0.42, -0.88, 0.02], ad: [0.38, 0.0, 0.92], cg: [0.17, -0.97, 0.16], mg: [0.04, -0.98, -0.18], cd: [-0.2, -0.97, -0.08], md: [-0.06, -0.97, -0.22], main: [0, 0, -0.5] };
const TRAINARD: Pose = { bassin: [0.05, 0, 0.05], buste: [0.36, 0.12, 0.14], tete: [0.02, 0.15, -0.38], bg: [0.3, -0.93, 0.2], ag: [0.06, -0.96, 0.28], bd: [-0.5, -0.72, 0.5], ad: [0.02, -0.42, 0.9], cg: [0.1, -0.97, 0.2], mg: [0.03, -0.96, -0.3], cd: [-0.13, -0.98, -0.02], md: [-0.1, -0.94, -0.34], main: [0, 0, 0] };
const STYLES: Record<Modele, Style> = {
  nadia: { repos: NADIA, pas: { ample: 0.75, genou: 1.15, bras: 0.55, penche: 0.2 }, gestes: {
    frappe: [[0.45, { buste: [-0.12, -0.75, -0.1], tete: [0.05, 0.5, 0], bd: [-0.75, 0.45, -0.25], ad: [-0.05, 0.85, -0.5], bg: [0.3, -0.5, 0.7], ag: [-0.3, 0.1, 0.9], cd: [-0.25, -0.93, -0.3] }], [0.6, { buste: [0.42, 0.65, 0.1], tete: [-0.2, -0.4, 0], bd: [0.1, -0.35, 0.95], ad: [0.35, -0.6, 0.7], bg: [0.6, -0.7, -0.35], ag: [0.2, -0.7, 0.6], cg: [0.15, -0.8, 0.6], mg: [0.03, -0.98, -0.1], cd: [-0.2, -0.88, -0.45] }], [1, {}]],
    touche: [[0.25, { buste: [-0.3, -0.35, -0.15], tete: [-0.25, -0.3, 0.2], bg: [0.6, -0.4, 0.6], ag: [-0.5, 0.6, 0.6], cd: [-0.2, -0.9, -0.4] }], [1, {}]],
    signe: [[0.4, { buste: [-0.1, 0, 0], tete: [-0.15, 0, 0], bd: [-0.4, 0.8, 0.3], ad: [0.05, 1, 0.1], bg: [0.6, -0.7, 0.2], ag: [0.5, -0.3, 0.7] }], [0.75, { bd: [-0.4, 0.8, 0.3], ad: [0.05, 1, 0.1] }], [1, {}]],
    fouille: [[0.35, { buste: [0.75, 0, 0], tete: [-0.1, 0, 0], bg: [0.2, -0.6, 0.75], ag: [-0.1, -0.7, 0.7], bd: [-0.25, -0.75, 0.55], ad: [0.1, -0.7, 0.7], cg: [0.15, -0.8, 0.55], mg: [0, -0.85, -0.5], cd: [-0.15, -0.85, 0.5], md: [0, -0.8, -0.6] }], [0.7, { buste: [0.75, 0.15, 0], bg: [0.2, -0.6, 0.75], ag: [0.1, -0.7, 0.7], bd: [-0.25, -0.75, 0.55], ad: [-0.1, -0.6, 0.7], cg: [0.15, -0.8, 0.55], mg: [0, -0.85, -0.5], cd: [-0.15, -0.85, 0.5], md: [0, -0.8, -0.6] }], [1, {}]],
  } },
  trainard: { repos: TRAINARD, pas: { ample: 0.42, genou: 0.5, bras: 0.12, penche: 0.1 }, gestes: {
    frappe: [[0.4, { buste: [0.05, -0.2, 0], tete: [-0.3, 0, -0.1], bg: [0.45, 0.35, 0.75], ag: [0.1, 0.5, 0.85], bd: [-0.45, 0.35, 0.75], ad: [-0.1, 0.5, 0.85] }], [0.6, { buste: [0.75, 0.1, 0], tete: [-0.45, 0, 0.1], bg: [0.2, -0.05, 0.97], ag: [-0.3, -0.3, 0.9], bd: [-0.2, -0.05, 0.97], ad: [0.3, -0.3, 0.9], cg: [0.1, -0.85, 0.5] }], [1, {}]],
    touche: [[0.25, { buste: [-0.25, 0.5, -0.2], tete: [-0.4, 0.3, 0.3], bg: [0.8, -0.4, 0], ag: [0.6, -0.5, 0.5], cd: [-0.2, -0.85, -0.5] }], [1, {}]],
    chute: [[0.4, { buste: [-0.35, 0.3, 0.1], tete: [-0.6, 0.2, 0.3], bg: [0.8, 0.1, 0.4], ag: [0.6, 0.5, 0.5], bd: [-0.8, 0.0, 0.4], ad: [-0.5, 0.6, 0.4], cg: [0.12, -0.75, 0.6], mg: [0.02, -0.7, -0.7], cd: [-0.15, -0.8, 0.5], md: [-0.05, -0.65, -0.75] }], [1, { buste: [-0.1, 0.1, 0.2], tete: [-0.3, 0.5, 0.2], bg: [0.9, -0.2, 0.1], ag: [0.7, 0.5, 0.2], bd: [-0.9, 0.1, 0], ad: [-0.8, 0.4, 0.1], cg: [0.25, -0.95, 0.1], mg: [0.15, -0.95, 0], cd: [-0.2, -0.85, 0.45], md: [-0.1, -0.8, -0.55] }]],
  } },
};
const MEMBRES = [['upperarm_l', 'lowerarm_l', 'bg'], ['lowerarm_l', 'hand_l', 'ag'], ['upperarm_r', 'lowerarm_r', 'bd'], ['lowerarm_r', 'hand_r', 'ad'], ['thigh_l', 'calf_l', 'cg'], ['calf_l', 'foot_l', 'mg'], ['thigh_r', 'calf_r', 'cd'], ['calf_r', 'foot_r', 'md']] as const;

const q1 = new THREE.Quaternion(), q2 = new THREE.Quaternion(), v1 = new THREE.Vector3(), v2 = new THREE.Vector3(), e1 = new THREE.Euler(), UN = new THREE.Quaternion();
const copie = (p: Pose): Pose => Object.fromEntries(CLES.map((k) => [k, [...p[k]]])) as unknown as Pose;
const melange = (a: Pose, b: Partial<Pose>, k: number) => { for (const c of CLES) { const w = b[c]; if (w) for (let i = 0; i < 3; i++) a[c][i] += (w[i] - a[c][i]) * k; } };
const doux = (t: number) => t * t * (3 - 2 * t);

export class Figure {
  marche = 0; phase = 0; vie = Math.random() * 20;
  private os: Record<string, THREE.Bone> = {}; private monde: Record<string, THREE.Quaternion> = {}; private repos: Record<string, THREE.Vector3> = {};
  private geste: { cles: [number, Partial<Pose>][]; t: number; duree: number; fige: boolean } | null = null;
  private poids = 0; private pose: Pose; private style: Style; private cheville = 0;
  constructor(public objet: THREE.Object3D, modele: Modele) {
    this.style = STYLES[modele]; this.pose = copie(this.style.repos);
    objet.traverse((o) => { if ((o as THREE.Bone).isBone) { this.os[o.name] = o as THREE.Bone; this.repos[o.name] = o.position.clone(); this.monde[o.name] = new THREE.Quaternion(); } });
    let o: THREE.Object3D = this.os.foot_l; while ((o as THREE.Bone).isBone) { this.cheville += o.position.y; o = o.parent!; }
    this.maj(0);
  }
  joue(nom: string, duree: number, fige = false) { const cles = this.style.gestes[nom]; if (cles) this.geste = { cles, t: 0, duree, fige }; }
  private tourne(nom: string, parent: string, q: THREE.Quaternion) { this.monde[nom].copy(q); this.os[nom].quaternion.copy(q2.copy(this.monde[parent] ?? UN).invert()).multiply(q); }
  maj(dt: number, allure = 1) {
    const p = this.pose, { repos, pas } = this.style; this.vie += dt; for (const c of CLES) for (let i = 0; i < 3; i++) p[c][i] = repos[c][i];
    this.poids += ((this.marche ? 1 : 0) - this.poids) * Math.min(1, dt * 14);
    // au repos : souffle et léger balancement
    const s = Math.sin(this.vie * 1.7), l = Math.sin(this.vie * 0.63), lourd = pas.ample < 0.5;
    p.buste[0] += s * 0.018; p.buste[2] += l * (lourd ? 0.07 : 0.02); p.buste[1] += l * 0.04; p.tete[1] += Math.sin(this.vie * 0.41) * (lourd ? 0.12 : 0.22); p.tete[2] += lourd ? Math.sin(this.vie * 0.9) * 0.08 : 0; p.bg[2] += s * 0.03; p.ag[1] += s * 0.05; p.ad[1] += s * 0.03;
    if (this.poids > 0.01) { // marche : deux jambes en opposition, genou plié au passage, bras opposés
      this.phase += dt * allure; const k = this.poids, f = this.phase, jambe = (c: 'cg' | 'cd', m: 'mg' | 'md', a: number, x: number, ample: number) => { const h = Math.sin(a) * ample + 0.08, g = Math.max(0, Math.cos(a)) * pas.genou + 0.12; p[c][0] += (x - p[c][0]) * k; p[c][1] += (-Math.cos(h) - p[c][1]) * k; p[c][2] += (Math.sin(h) - p[c][2]) * k; p[m][0] += (x * 0.4 - p[m][0]) * k; p[m][1] += (-Math.cos(h - g) - p[m][1]) * k; p[m][2] += (Math.sin(h - g) - p[m][2]) * k; };
      jambe('cg', 'mg', f, 0.09, pas.ample); jambe('cd', 'md', f + Math.PI, -0.09, pas.ample * (lourd ? 0.7 : 1));
      p.buste[0] += pas.penche * k; p.buste[1] += Math.sin(f) * 0.16 * k; p.bassin[1] -= Math.sin(f) * 0.12 * k; p.buste[2] += Math.cos(f) * (lourd ? 0.1 : 0.03) * k; p.tete[0] -= pas.penche * 0.7 * k;
      p.bg[2] -= Math.sin(f) * pas.bras * k; p.ag[2] -= Math.sin(f) * pas.bras * 0.6 * k; p.bd[2] += Math.sin(f) * pas.bras * k;
    }
    const g = this.geste;
    if (g) {
      g.t = Math.min(1, g.t + dt / g.duree); let i = 0; while (i < g.cles.length - 1 && g.t > g.cles[i][0]) i++;
      const t0 = i ? g.cles[i - 1][0] : 0, k = doux((g.t - t0) / (g.cles[i][0] - t0)), avant = i ? g.cles[i - 1][1] : {};
      const a = copie(p), b = copie(p); melange(a, avant, 1); melange(b, g.cles[i][1], 1); for (const c of CLES) for (let j = 0; j < 3; j++) p[c][j] = a[c][j] + (b[c][j] - a[c][j]) * k;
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
    this.tourne('hand_l', 'lowerarm_l', q1.copy(this.monde.lowerarm_l)); v2.set(...p.ad).normalize().applyQuaternion(this.monde.spine_03); this.tourne('hand_r', 'lowerarm_r', q1.setFromAxisAngle(v2, p.main[2]).multiply(this.monde.lowerarm_r).clone());
    // le pied le plus bas touche toujours le sol
    let bas = 1e9; for (const c of ['l', 'r']) { v1.copy(this.repos[`thigh_${c}`]).applyQuaternion(this.monde.pelvis); v1.add(v2.copy(this.repos[`calf_${c}`]).applyQuaternion(this.monde[`thigh_${c}`])).add(v2.copy(this.repos[`foot_${c}`]).applyQuaternion(this.monde[`calf_${c}`])); bas = Math.min(bas, v1.y); }
    os.pelvis.position.y = this.cheville - bas - os.Root.position.y;
  }
  private tourneCou(tete: THREE.Quaternion) { const t = tete.clone(); this.tourne('neck_01', 'spine_03', q1.copy(this.monde.spine_03).slerp(t, 0.45).clone()); return t; }
}

// Charge les modèles une fois, puis en tire autant de copies que voulu.
export function creerModeles(matiere: (p: THREE.MeshStandardMaterialParameters, teinte: THREE.Color | null) => THREE.Material, pret: () => void) {
  const faits = new Map<Modele, { scene: THREE.Object3D; matieres: THREE.Material[] }>(), chargeur = new GLTFLoader();
  const TEINTES: Record<Modele, (string | null)[]> = { nadia: [null], trainard: ['#ffffff', '#8fa3bd', '#b98f6c'] };
  const tout = Promise.all((Object.keys(ECHELLE) as Modele[]).map(async (n) => {
    const { scene } = await chargeur.loadAsync(`/horde/3d/${n}.glb`); let m!: THREE.MeshStandardMaterial; scene.traverse((o: any) => { if (o.isMesh) m = o.material; });
    for (const t of [m.map!, m.normalMap!]) t.anisotropy = 4;
    faits.set(n, { scene, matieres: TEINTES[n].map((t) => matiere({ map: m.map, normalMap: m.normalMap, roughnessMap: m.roughnessMap, metalnessMap: m.metalnessMap, roughness: 1, metalness: 1, side: THREE.DoubleSide }, t ? new THREE.Color(t) : null)) }); m.dispose();
  })).then(pret).catch((e) => console.error('modèles 3D', e)); // sans modèle, l'ancienne figurine reste
  return {
    tout, a: (n: string): n is Modele => faits.has(n as Modele),
    cree(n: Modele, variante = 0) {
      const f = faits.get(n)!, o = clone(f.scene); let corps!: THREE.SkinnedMesh;
      o.traverse((x: any) => { if (x.isMesh) { corps = x; x.material = f.matieres[variante % f.matieres.length]; x.castShadow = x.receiveShadow = true; corps.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 0.8, 0), 1.6); } });
      const k = ECHELLE[n] * (n === 'trainard' ? [1, 1.03, 0.96][variante % 3] : 1); o.scale.setScalar(k); return { objet: o, corps, figure: new Figure(o, n) };
    },
    detruire() { for (const { scene, matieres } of faits.values()) { scene.traverse((o: any) => o.geometry?.dispose()); for (const m of matieres as THREE.MeshStandardMaterial[]) { m.map?.dispose(); m.normalMap?.dispose(); m.roughnessMap?.dispose(); m.dispose(); } } },
  };
}
