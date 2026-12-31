// Corps articulé d'un personnage des Éteints : une pose est décrite en directions, les jambes suivent les pieds, les gestes sont des suites de poses.
import * as THREE from 'three';

type V = number[];
/** Repère du buste : x vers sa gauche, y en haut, z devant. Unités du modèle (environ 1,8 de haut). */
export interface Pose {
  va: V; /* déplacement avec le socle : côté, devant */ saut: V; /* hauteur du corps au-dessus du socle */ sombre: V; /* enfoncement du socle */ t: V; /* bascule entière */
  c: V; /* décalage du bassin */ bassin: V; buste: V; tete: V; /* angles : avant, tour, côté */
  bg: V; ag: V; bd: V; ad: V; /* bras et avant-bras gauche et droit, en directions */ fg: V; fd: V; /* direction de l'arme, puis 1 si elle est imposée */
  pg: V; pd: V; /* pieds, écart depuis leur place */ e: V; /* éclatement de l'essaim */ f: V; /* effacement en suie, 0 à 1 */
}
export type Cle = [t: number, pose: Partial<Pose> | null, elan?: 'vif' | 'lent'];
const NOMS = ['va', 'saut', 'sombre', 't', 'c', 'bassin', 'buste', 'tete', 'bg', 'ag', 'bd', 'ad', 'fg', 'fd', 'pg', 'pd', 'e', 'f'] as const;
const V3 = THREE.Vector3, Q4 = THREE.Quaternion, UN = new Q4(), e1 = new THREE.Euler(), q1 = new Q4(), q2 = new Q4(), a1 = new V3(), a2 = new V3(), a3 = new V3(), a4 = new V3(), a5 = new V3();
const euler = (v: V, q = new Q4()) => q.setFromEuler(e1.set(v[0], v[1], v[2], 'YXZ'));
export interface Allure { rythme: number; pas: number; leve: number; penche?: number; roule?: number; bras?: number; quatre?: boolean; flotte?: boolean }
export interface Infos { axe_l: V; axe_r: V; taille: number }

export class Acteur {
  vie = Math.random() * 20; marche = false; fige = false; pose: Pose;
  private os: Record<string, THREE.Object3D> = {}; private repos: Record<string, THREE.Vector3> = {}; private m: Record<string, THREE.Quaternion> = {}; private monde0: Record<string, THREE.Vector3> = {};
  private base: Pose; private avant: Pose | null = null; private fondu = 1; private pasMarche = 0; private phase = 0; private boite = new THREE.Vector3();
  private geste: { cles: Cle[]; t: number; duree: number; faits: [number, () => void][]; tient: boolean; fin?: () => void } | null = null;
  constructor(public objet: THREE.Object3D, private infos: Infos, private allure: Allure, garde: Partial<Pose>) {
    objet.traverse((o) => { if ((o as THREE.Bone).isBone) { this.os[o.name] = o; this.repos[o.name] = o.position.clone(); this.m[o.name] = new Q4(); } });
    for (const n in this.os) { const p = new V3(); let o: THREE.Object3D | null = this.os[n]; while (o && (o as THREE.Bone).isBone) { p.add(this.repos[o.name]); o = o.parent; } this.monde0[n] = p; }
    const d = (n: string) => this.repos[n].clone().normalize().toArray();
    this.base = { va: [0, 0], saut: [0], sombre: [0], t: [0, 0, 0], c: [0, 0, 0], bassin: [0, 0, 0], buste: [0, 0, 0], tete: [0, 0, 0], bg: d('lowerarm_l'), ag: d('hand_l'), bd: d('lowerarm_r'), ad: d('hand_r'), fg: [...infos.axe_l.map((x) => -x), 0], fd: [...infos.axe_r.map((x) => -x), 0], pg: [0, 0, 0], pd: [0, 0, 0], e: [0], f: [0], ...garde };
    this.pose = this.copie(this.base); this.applique(this.pose);
  }
  private copie(p: Pose) { const r = {} as Pose; for (const n of NOMS) r[n] = [...p[n]]; return r; }
  get occupe() { return !!this.geste; }
  joue(cles: Cle[], duree: number, faits: [number, () => void][] = [], tient = false, fin?: () => void) { this.avant = this.copie(this.pose); this.fondu = 0; this.geste = { cles, t: 0, duree, faits: [...faits].sort((a, b) => a[0] - b[0]), tient, fin }; }
  repose() { if (this.geste) { this.avant = this.copie(this.pose); this.fondu = 0; } this.geste = null; }
  maj(dt: number) {
    this.vie += dt; const p = this.copie(this.base), L = this.allure, s = Math.sin(this.vie * 1.7), l = Math.sin(this.vie * 0.63);
    p.buste[0] += s * 0.018; p.buste[1] += l * 0.035; p.buste[2] += l * (L.roule ?? 0) * 0.35; p.tete[1] += Math.sin(this.vie * 0.41) * 0.16; p.tete[2] += Math.sin(this.vie * 0.9) * (L.roule ?? 0) * 0.5; p.c[1] += -0.006 + s * 0.006; for (const c of ['ag', 'ad'] as const) p[c][1] += s * 0.03;
    if (L.flotte) { p.saut[0] += 0.05 + Math.sin(this.vie * 2.1) * 0.035; p.t[1] += this.vie * 0.25; }
    this.pasMarche += ((this.marche ? 1 : 0) - this.pasMarche) * Math.min(1, dt * 7);
    if (this.pasMarche > 0.01) { const w = this.pasMarche; this.phase += dt * L.rythme * Math.PI * 2; const f = this.phase, pas = (n: 'pg' | 'pd', q: number) => { const x = Math.sin(q); p[n][2] += -Math.cos(q) * L.pas * w; p[n][1] += Math.max(0, x) * L.leve * w; }; pas('pg', f); pas('pd', f + Math.PI);
      const b = (L.bras ?? 0.4) * w, k = Math.cos(f); p.bg[2] += k * b; p.ag[2] += k * b * 0.8 + b * 0.3; p.bd[2] -= k * b; p.ad[2] += -k * b * 0.8 + b * 0.3; p.c[1] += (Math.abs(Math.sin(f)) - 0.75) * 0.045 * w; p.c[0] += Math.sin(f) * -0.02 * w; p.buste[0] += (L.penche ?? 0.06) * w; p.buste[1] += -k * 0.14 * w; p.bassin[1] += k * 0.1 * w; p.buste[2] += Math.sin(f) * (L.roule ?? 0.03) * w; if (L.flotte) p.saut[0] += Math.sin(f) * 0.06 * w; }
    const g = this.geste;
    if (g) {
      g.t = Math.min(1, g.t + dt / g.duree);
      for (const n of NOMS) { let a = 0, va: V | null = null, b = 1, vb: V | null = null, el: Cle[2], vu = false, suite = false; for (const [t, q, e] of g.cles) { const v = q === null ? null : q[n]; if (v === undefined) continue; if (t <= g.t) { a = t; va = v; vu = true; } else { b = t; vb = v; el = e; vu = suite = true; break; } } if (!vu) continue; if (!suite) { if (va) p[n] = [...va]; continue; }
        let k = Math.max(0, Math.min(1, (g.t - a) / (b - a))); k = el === 'vif' ? k * k * k : el === 'lent' ? 1 - (1 - k) ** 3 : k * k * (3 - 2 * k); const A = va ?? p[n], B = vb ?? p[n]; p[n] = A.map((x, i) => x + (B[i] - x) * k); }
      while (g.faits.length && g.t >= g.faits[0][0]) g.faits.shift()![1]();
      if (g.t >= 1 && this.geste === g && !g.tient) { this.geste = null; g.fin?.(); }
    }
    if (this.avant) { this.fondu = Math.min(1, this.fondu + dt / 0.14); const k = 1 - this.fondu * this.fondu * (3 - 2 * this.fondu); for (const n of NOMS) p[n] = p[n].map((x, i) => x + (this.avant![n][i] - x) * k); if (this.fondu >= 1) this.avant = null; }
    this.pose = p; this.applique(p);
  }
  private met(n: string, parent: string | null, q: THREE.Quaternion) { const m = this.m[n].copy(q); this.os[n].quaternion.copy(q2.copy(parent ? this.m[parent] : UN).invert()).multiply(m); }
  private applique(p: Pose) {
    const { os, repos, m } = this; this.met('Root', null, UN);
    const Q = euler(p.bassin); this.met('pelvis', 'Root', Q); let av = 'pelvis';
    for (const [n, k] of [['spine_01', 0.3], ['spine_02', 0.65], ['spine_03', 1]] as const) { this.met(n, av, euler(p.bassin.map((x, i) => x * (1 - k) + p.buste[i] * k), q1)); av = n; }
    const T = euler(p.tete).premultiply(m.spine_03); this.met('neck_01', 'spine_03', q1.copy(m.spine_03).slerp(T, 0.45)); this.met('head', 'neck_01', T);
    for (const c of ['l', 'r'] as const) { this.met(`clavicle_${c}`, 'spine_03', q1.copy(m.spine_03)); const g = c === 'l'; this.membre(`upperarm_${c}`, `lowerarm_${c}`, `clavicle_${c}`, g ? p.bg : p.bd); this.membre(`lowerarm_${c}`, `hand_${c}`, `upperarm_${c}`, g ? p.ag : p.ad); this.main(c, g ? p.ag : p.ad, g ? p.fg : p.fd); }
    // jambes : on vise la cheville, le genou suit ; si le pied est trop loin, le bassin descend
    const P = a5.copy(this.monde0.pelvis).add(a1.set(p.c[0], p.c[1], p.c[2])); if (this.allure.quatre) { for (const [c, o] of [['l', p.pg], ['r', p.pd]] as const) { os[`foot_${c}`].position.copy(repos[`foot_${c}`]).add(a1.set(o[0], o[1], o[2])); const u = c === 'l' ? p.pd : p.pg; os[`ball_${c}`].position.copy(repos[`ball_${c}`]).add(a1.set(u[0] - o[0], u[1] - o[1], u[2] - o[2])); } }
    else {
      const hanche: THREE.Vector3[] = [], but: THREE.Vector3[] = []; let baisse = 0;
      (['l', 'r'] as const).forEach((c, i) => { const o = i ? p.pd : p.pg, h = (hanche[i] = repos[`thigh_${c}`].clone().applyQuaternion(m.pelvis)), a = (but[i] = this.monde0[`foot_${c}`].clone().add(a1.set(o[0], o[1], o[2]))), L = (repos[`calf_${c}`].length() + repos[`foot_${c}`].length()) * 0.9995, x = P.x + h.x - a.x, z = P.z + h.z - a.z, plat = x * x + z * z; baisse = Math.max(baisse, P.y + h.y - a.y - Math.sqrt(Math.max(0.01, L * L - plat))); }); P.y -= baisse;
      (['l', 'r'] as const).forEach((c, i) => { const r1 = repos[`calf_${c}`], r2 = repos[`foot_${c}`], l1 = r1.length(), l2 = r2.length(), H = hanche[i].add(P), D = but[i].clone().sub(H), d = Math.min(D.length(), (l1 + l2) * 0.9999), ligne0 = a2.copy(r1).add(r2), d0 = ligne0.length(); D.normalize(); ligne0.normalize();
        const pole = a3.copy(r1).addScaledVector(ligne0, -r1.dot(ligne0)); if (pole.lengthSq() < 1e-6) pole.set(0, 0, 1); pole.normalize(); pole.lerp(a4.set((c === 'l' ? 1 : -1) * 0.18, 0, 1), Math.min(1, Math.max(0, d0 - d) * 9)).applyQuaternion(q1.setFromUnitVectors(ligne0, D)); pole.addScaledVector(D, -pole.dot(D)).normalize();
        const co = Math.max(-1, Math.min(1, (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d))), G = D.clone().multiplyScalar(co).addScaledVector(pole, Math.sqrt(1 - co * co)), J = D.clone().multiplyScalar(d).addScaledVector(G, -l1).normalize();
        this.met(`thigh_${c}`, 'pelvis', q1.setFromUnitVectors(a1.copy(r1).normalize(), G)); this.met(`calf_${c}`, `thigh_${c}`, q1.setFromUnitVectors(a1.copy(r2).normalize(), J)); const o = i ? p.pd : p.pg; this.met(`foot_${c}`, `calf_${c}`, q1.setFromEuler(e1.set(Math.max(-0.7, Math.min(0.9, o[1] * (1 - o[2] * 9))), 0, 0))); });
    }
    os.pelvis.position.copy(P).sub(this.monde0.Root);
    this.objet.position.y = p.saut[0] * this.objet.scale.y + this.boite.y; euler(p.t, this.objet.quaternion);
  }
  /** Hauteur du dessus du socle. */
  pied(y: number) { this.boite.y = y; this.applique(this.pose); }
  private membre(n: string, enfant: string, parent: string, d: V) { a1.copy(this.repos[enfant]).normalize().applyQuaternion(this.m[parent]); a2.set(d[0], d[1], d[2]).normalize().applyQuaternion(this.m.spine_03); this.met(n, parent, q1.setFromUnitVectors(a1, a2).multiply(this.m[parent])); }
  private main(c: 'l' | 'r', bras: V, vers: V) {
    const bas = `lowerarm_${c}`, w = vers[3], axe = this.infos[`axe_${c}`]; if (w < 0.01) return this.met(`hand_${c}`, bas, q1.copy(this.m[bas]));
    const ax = a2.set(bras[0], bras[1], bras[2]).normalize().applyQuaternion(this.m.spine_03), but = a3.set(vers[0], vers[1], vers[2]).normalize().applyQuaternion(this.m.spine_03), av = a1.set(-axe[0], -axe[1], -axe[2]).applyQuaternion(this.m[bas]);
    // l'avant-bras prend la moitié de la torsion, le poignet termine
    const a = a4.copy(av).addScaledVector(ax, -av.dot(ax)), b = a5.copy(but).addScaledVector(ax, -but.dot(ax)); let t = 0; if (a.lengthSq() > 1e-4 && b.lengthSq() > 1e-3) t = Math.atan2(new V3().crossVectors(a, b).dot(ax), a.dot(b)) * Math.min(1, b.length() * 2.5) * w;
    const M = new Q4().setFromAxisAngle(ax, t).multiply(this.m[bas]); this.met(bas, `upperarm_${c}`, q1.setFromAxisAngle(ax, t / 2).multiply(this.m[bas])); av.set(-axe[0], -axe[1], -axe[2]).applyQuaternion(M); const R = new Q4().setFromUnitVectors(av, but); M.premultiply(new Q4().slerp(R, w)); this.met(`hand_${c}`, bas, M);
  }
  /** Point du monde porté par un os, `p` dans le repère du modèle au repos. */
  lieu(os: string, p: V = [0, 0, 0]) { return this.os[os].localToWorld(new V3(p[0], p[1], p[2])); }
}
