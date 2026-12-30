// Figurines et décor : tout est modelé ici avec des formes simples, sans fichier 3D.
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import type { HerosId, Sorte } from './regles';

type V = [number, number, number];
const c = new THREE.Color();

// Assemble des morceaux colorés en une seule géométrie : une figurine = un seul appel de dessin.
export class Moule {
  morceaux: THREE.BufferGeometry[] = [];
  sorte = 0; // matière des prochains morceaux : 0 lisse, 1 brique, 2 enduit, 3 bois, 4 zinc, 5 bitume, 6 dalle
  base = new THREE.Matrix4();
  ajoute(geo: THREE.BufferGeometry, couleur: string, p: V = [0, 0, 0], r: V = [0, 0, 0], s: V = [1, 1, 1]) {
    const g = geo.index ? geo.toNonIndexed() : geo.clone();
    geo.dispose();
    for (const n of Object.keys(g.attributes)) if (n !== 'position' && n !== 'normal') g.deleteAttribute(n);
    // normales adoucies pour un contour sans trou aux angles
    const pos = g.attributes.position, nor = g.attributes.normal, somme = new Map<string, THREE.Vector3>(), cles: string[] = [];
    for (let i = 0; i < pos.count; i++) {
      const k = `${Math.round(pos.getX(i) * 1e4)},${Math.round(pos.getY(i) * 1e4)},${Math.round(pos.getZ(i) * 1e4)}`;
      cles.push(k);
      if (!somme.has(k)) somme.set(k, new THREE.Vector3());
      somme.get(k)!.add(new THREE.Vector3().fromBufferAttribute(nor, i));
    }
    const vif = couleur[0] === '!'; // « !couleur » : la matière brille d'elle-même (yeux, lampes)
    if (vif) couleur = couleur.slice(1);
    const bord = new Float32Array(pos.count * 3), teinte = new Float32Array(pos.count * 3);
    c.set(couleur);
    cles.forEach((k, i) => { const v = somme.get(k)!.clone().normalize(); bord.set([v.x, v.y, v.z], i * 3); teinte.set([c.r, c.g, c.b], i * 3); });
    g.setAttribute('bord', new THREE.BufferAttribute(bord, 3));
    g.setAttribute('color', new THREE.BufferAttribute(teinte, 3));
    g.setAttribute('lueur', new THREE.BufferAttribute(new Float32Array(pos.count).fill(vif ? 1 : 0), 1));
    g.setAttribute('sorte', new THREE.BufferAttribute(new Float32Array(pos.count).fill(this.sorte), 1));
    const m = new THREE.Matrix4().compose(new THREE.Vector3(...p), new THREE.Quaternion().setFromEuler(new THREE.Euler(...r)), new THREE.Vector3(...s)).premultiply(this.base);
    g.applyMatrix4(m);
    g.attributes.bord.applyNormalMatrix(new THREE.Matrix3().getNormalMatrix(m));
    this.morceaux.push(g);
    return this;
  }
  boite(w: number, h: number, d: number, col: string, p: V, r?: V) { return this.ajoute(new THREE.BoxGeometry(w, h, d), col, p, r); }
  rond(w: number, h: number, d: number, col: string, p: V, r?: V, coin = 0.04) { return this.ajoute(new RoundedBoxGeometry(w, h, d, 2, Math.min(coin, w / 2.1, h / 2.1, d / 2.1)), col, p, r); }
  boule(r: number, col: string, p: V, s?: V) { return this.ajoute(new THREE.SphereGeometry(r, 14, 10), col, p, undefined, s); }
  tube(r1: number, r2: number, h: number, col: string, p: V, r?: V, n = 14) { return this.ajoute(new THREE.CylinderGeometry(r1, r2, h, n), col, p, r); }
  os(a: V, b: V, r: number, col: string) {
    const u = new THREE.Vector3(...a), v = new THREE.Vector3(...b), d = v.clone().sub(u);
    const e = new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize()));
    const m = u.add(v).multiplyScalar(0.5);
    return this.ajoute(new THREE.CapsuleGeometry(r, d.length(), 3, 9), col, [m.x, m.y, m.z], [e.x, e.y, e.z]);
  }
  tour(profil: [number, number][], col: string, p: V = [0, 0, 0], s?: V) { return this.ajoute(new THREE.LatheGeometry(profil.map(([x, y]) => new THREE.Vector2(x, y)), 16), col, p, undefined, s); }
  cone(a: V, b: V, ra: number, rb: number, col: string, plat = 1) {
    const u = new THREE.Vector3(...a), v = new THREE.Vector3(...b), d = v.clone().sub(u), e = new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize())), q = u.add(v).multiplyScalar(0.5);
    return this.ajoute(new THREE.CylinderGeometry(rb, ra, d.length(), 10), col, [q.x, q.y, q.z], [e.x, e.y, e.z], [1, 1, plat]);
  }
  jupe(profil: [number, number][], col: string, de: number, a: number, plat = 0.75, p: V = [0, 0, 0]) { return this.ajoute(new THREE.LatheGeometry(profil.map(([x, y]) => new THREE.Vector2(x, y)), 14, de, a), col, p, undefined, [1, 1, plat]); }
  fini() { const g = mergeGeometries(this.morceaux)!; this.morceaux.forEach((m) => m.dispose()); return g; }
}


const NOIR = '#0c0d10', CUIR = '#2b211b', ACIER = '#8b949c', SANG = '#4a0f0d';
interface Corps { peau: string; haut: string; bas: string; bottes?: string; hanche?: V; cou?: V; carrure?: number; genoux: [V, V]; pieds: [V, V]; coudes: [V, V]; mains: [V, V]; manches?: string; gants?: string; gras?: number }
// Silhouette adulte, à l'échelle d'une vraie figurine : environ sept têtes de haut.
function corps(m: Moule, o: Corps) {
  const h = o.hanche ?? [0, 0.56, 0], c = o.cou ?? [0, 0.93, 0], k = o.carrure ?? 1, g = o.gras ?? 1, w = 0.128 * k;
  for (const i of [0, 1] as const) {
    const s = i ? 1 : -1, hj: V = [h[0] + s * 0.05 * k, h[1], h[2]], p = o.pieds[i], ch: V = [p[0], p[1] + 0.05, p[2]];
    m.cone(hj, o.genoux[i], 0.058 * k, 0.043 * k, o.bas).boule(0.043 * k, o.bas, o.genoux[i]).cone(o.genoux[i], ch, 0.042 * k, 0.032 * k, o.bas);
    m.cone([ch[0], ch[1] + 0.05, ch[2]], ch, 0.042, 0.038, o.bottes ?? CUIR).rond(0.068, 0.05, 0.14, o.bottes ?? CUIR, [p[0], p[1] + 0.015, p[2] + 0.028], [0, s * 0.18, 0], 0.02);
  }
  const mi: V = [(h[0] + c[0]) / 2, (h[1] + c[1]) / 2 - 0.02, (h[2] + c[2]) / 2], po: V = [c[0], c[1] - 0.09, c[2] - 0.005];
  m.boule(0.092 * k, o.bas, h, [1, 0.75, 0.8]).cone(h, mi, 0.092 * k * g, 0.096 * k * g, o.haut, 0.74).cone(mi, po, 0.096 * k * g, 0.125 * k, o.haut, 0.66).boule(0.124 * k, o.haut, po, [1, 0.5, 0.66]);
  m.cone([c[0], c[1] - 0.05, c[2]], [c[0], c[1] + 0.05, c[2] + 0.012], 0.042, 0.034, o.peau);
  for (const i of [0, 1] as const) {
    const s = i ? 1 : -1, ep: V = [c[0] + s * w, c[1] - 0.075, c[2]], ma = o.manches ?? o.haut;
    m.boule(0.052 * k, o.haut, ep).cone(ep, o.coudes[i], 0.045 * k, 0.036 * k, o.haut).boule(0.036 * k, ma, o.coudes[i]).cone(o.coudes[i], o.mains[i], 0.034 * k, 0.025 * k, ma).boule(0.033, o.gants ?? o.peau, o.mains[i], [0.9, 1.15, 0.9]);
  }
}
function tete(m: Moule, p: V, peau: string, r: V = [0, 0, 0], mort = false) {
  const b = m.base.clone(); m.base = b.clone().multiply(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(...r)).setPosition(...p));
  m.boule(0.074, peau, [0, 0.02, -0.006], [0.92, 1.05, 1.06]).rond(0.09, 0.075, 0.085, peau, [0, -0.045, 0.018], [0.1, 0, 0], 0.03).ajoute(new THREE.ConeGeometry(0.016, 0.045, 5), peau, [0, -0.002, 0.08], [-0.25, 0, 0]).rond(0.1, 0.018, 0.03, peau, [0, 0.03, 0.062], undefined, 0.008);
  for (const s of [-1, 1]) m.boule(mort ? 0.02 : 0.013, NOIR, [s * 0.029, 0.012, 0.066], [1.1, 0.75, 0.6]).boule(0.016, peau, [s * 0.071, 0, -0.004], [0.5, 1.2, 0.9]);
  if (mort) { for (const s of [-1, 1]) m.boule(0.0075, '!#d8e6c8', [s * 0.029, 0.012, 0.078]); m.boule(0.026, NOIR, [0, -0.052, 0.056], [0.95, 1.15, 0.5]).boite(0.034, 0.008, 0.01, '#b8ae90', [0, -0.034, 0.07]).boite(0.03, 0.007, 0.01, '#b8ae90', [0, -0.072, 0.066]).boule(0.022, SANG, [0.012, -0.085, 0.052], [1.2, 0.8, 0.6]); }
  else m.boite(0.036, 0.007, 0.01, '#5a332b', [0, -0.05, 0.066]);
  return () => { m.base = b; };
}
function socle(m: Moule, col: string | null, r = 0.31) {
  m.tube(r - 0.015, r, 0.06, '#121417', [0, 0.03, 0], undefined, 30);
  if (col) m.ajoute(new THREE.TorusGeometry(r - 0.012, 0.012, 6, 30), col, [0, 0.058, 0], [Math.PI / 2, 0, 0]);
  for (let i = 0; i < 7; i++) m.rond(0.07 + (i % 3) * 0.02, 0.02, 0.06 + (i % 2) * 0.02, i % 2 ? '#33373a' : '#282b2e', [Math.cos(i * 2.3) * 0.17, 0.062, Math.sin(i * 2.3) * 0.17], [0, i, 0], 0.008);
}
const Y = 0.075; // dessus du socle

export function heros(id: HerosId, couleur: string) {
  const m = new Moule();
  socle(m, couleur);
  if (id === 'nadia') {
    const peau = '#7a4d35', parka = '#4a2a26', drap = '#3a201e';
    corps(m, { peau, haut: parka, bas: '#20242b', genoux: [[-0.075, 0.33, 0.05], [0.08, 0.32, 0.0]], pieds: [[-0.09, Y, 0.07], [0.1, Y, -0.06]], coudes: [[-0.21, 0.68, 0.0], [0.22, 0.7, 0.03]], mains: [[-0.13, 0.6, 0.16], [0.17, 0.68, 0.2]], gants: CUIR });
    m.jupe([[0.1, 0.62], [0.13, 0.5], [0.155, 0.36]], parka, 0.5, 5.3).jupe([[0.135, 0.37], [0.158, 0.36], [0.158, 0.345]], drap, 0.5, 5.3).tube(0.1, 0.1, 0.035, CUIR, [0, 0.6, 0]).boite(0.03, 0.035, 0.02, '#a08a50', [0, 0.6, 0.095]);
    m.ajoute(new THREE.TorusGeometry(0.062, 0.028, 7, 14), couleur, [0, 0.93, 0.01], [1.45, 0, 0]).cone([0.04, 0.92, 0.07], [0.06, 0.76, 0.1], 0.025, 0.03, couleur, 0.5);
    const f = tete(m, [0, 1.03, 0.02], peau, [0.05, 0.15, 0]);
    m.boule(0.082, '#15110f', [0, 0.03, -0.018], [1, 1, 1]).boule(0.05, '#15110f', [0, -0.03, -0.075]).boule(0.07, peau, [0, 0.0, 0.016], [0.9, 0.95, 0.9]).cone([0, 0.05, -0.004], [0, 0.1, -0.012], 0.081, 0.055, '#23282e').tube(0.083, 0.083, 0.026, '#2f363d', [0, 0.052, -0.004]); f();
    m.cone([-0.17, 0.58, 0.2], [0.33, 0.8, 0.21], 0.015, 0.015, ACIER).cone([-0.03, 0.94, 0.2], [0.19, 0.44, 0.21], 0.015, 0.015, ACIER);
    for (const p of [[-0.17, 0.58, 0.2], [0.33, 0.8, 0.21], [-0.03, 0.94, 0.2], [0.19, 0.44, 0.21]] as V[]) m.boule(0.025, '#5d656c', p);
  } else if (id === 'marcel') {
    const peau = '#a98068', manteau = '#3a3d38';
    corps(m, { peau, haut: manteau, bas: '#2b2824', cou: [0, 0.92, 0.02], genoux: [[-0.07, 0.33, 0.04], [0.09, 0.33, 0.06]], pieds: [[-0.09, Y, -0.04], [0.12, Y, 0.09]], coudes: [[-0.22, 0.7, -0.03], [0.23, 0.82, -0.09]], mains: [[-0.22, 0.52, 0.07], [0.21, 1.02, -0.09]] });
    m.jupe([[0.1, 0.62], [0.125, 0.5], [0.15, 0.28]], manteau, 0.35, 5.58).boite(0.06, 0.2, 0.02, '#8d8776', [0, 0.77, 0.085], [-0.1, 0, 0]).cone([-0.05, 0.9, 0.06], [-0.02, 0.7, 0.1], 0.02, 0.028, manteau, 0.5).cone([0.05, 0.9, 0.06], [0.02, 0.7, 0.1], 0.02, 0.028, manteau, 0.5);
    m.cone([0.12, 0.86, 0.03], [-0.15, 0.55, 0.09], 0.012, 0.012, CUIR).rond(0.09, 0.12, 0.17, '#4a3526', [-0.17, 0.5, -0.02], undefined, 0.02);
    const f = tete(m, [0, 1.02, 0.045], peau, [0.08, -0.12, 0]);
    m.boule(0.05, '#9c9a92', [0, -0.07, 0.03], [1.05, 0.9, 0.95]).cone([-0.035, -0.032, 0.075], [0.035, -0.032, 0.075], 0.013, 0.013, '#aeaca4').boule(0.076, '#8e8c85', [0, 0.01, -0.025], [1, 0.85, 1]).boule(0.095, '#2a2f2c', [0, 0.066, 0.004], [1, 0.36, 1.08]).rond(0.12, 0.012, 0.07, '#23282a', [0, 0.052, 0.085], [0.22, 0, 0], 0.005); f();
    m.boule(0.05, ACIER, [0.215, 1.08, -0.075]).boule(0.046, '#737c84', [-0.225, 0.46, 0.09]);
  } else if (id === 'ines') {
    const peau = '#b58a6c', veste = '#2f3f42', bande = '#b9b48a';
    corps(m, { peau, haut: veste, bas: '#2a2f33', genoux: [[-0.09, 0.34, 0.07], [0.09, 0.32, -0.03]], pieds: [[-0.12, Y, 0.1], [0.11, Y, -0.09]], coudes: [[-0.22, 0.74, 0.06], [0.21, 0.67, 0.02]], mains: [[-0.12, 0.7, 0.2], [0.17, 0.58, 0.17]], gants: '#7a4a24' });
    m.tube(0.11, 0.108, 0.028, bande, [0, 0.72, 0], undefined).tube(0.105, 0.105, 0.045, CUIR, [0, 0.58, 0]);
    for (const [x, z, h] of [[-0.11, 0.03, 0.1], [0.11, 0.02, 0.12], [0.07, -0.08, 0.09]]) m.rond(0.05, h, 0.045, '#4a3526', [x, 0.53, z], undefined, 0.012);
    for (const s of [-1, 1]) m.cone([s * 0.05, 0.6, 0.075], [s * 0.075, 0.88, 0.05], 0.012, 0.012, couleur);
    const f = tete(m, [0, 1.03, 0.02], peau, [0.06, 0.25, 0]);
    m.boule(0.081, '#2a1712', [0, 0.02, -0.02], [1, 1, 1]).cone([0, 0.02, -0.08], [0.02, -0.12, -0.12], 0.035, 0.014, '#2a1712').boule(0.069, peau, [0, 0.0, 0.017], [0.9, 0.95, 0.9]).ajoute(new THREE.SphereGeometry(0.089, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), '#8a7a3a', [0, 0.03, -0.004]).tube(0.098, 0.098, 0.01, '#8a7a3a', [0, 0.032, 0.006]).rond(0.035, 0.03, 0.03, '#1c1f22', [0, 0.066, 0.085], undefined, 0.008).boule(0.013, '!#fff2cf', [0, 0.066, 0.102]); f();
    m.cone([0.34, 0.14, 0.12], [-0.28, 1.12, 0.24], 0.013, 0.013, '#6a4a2a').cone([-0.2, 0.99, 0.225], [-0.28, 1.12, 0.24], 0.02, 0.016, couleur).ajoute(new THREE.TorusGeometry(0.04, 0.01, 6, 12, 4.2), '#a0703a', [-0.3, 1.17, 0.245], [0, 0, 0.5]);
  } else if (id === 'tiago') {
    const peau = '#8f6248', chemise = '#54504a';
    corps(m, { peau, haut: chemise, bas: '#23252b', carrure: 1.18, gras: 1.12, manches: peau, genoux: [[-0.1, 0.33, 0.04], [0.1, 0.33, 0.02]], pieds: [[-0.13, Y, 0.03], [0.14, Y, -0.02]], coudes: [[-0.25, 0.68, 0.02], [0.27, 0.72, 0.0]], mains: [[-0.17, 0.55, 0.18], [0.2, 0.74, 0.18]] });
    m.rond(0.19, 0.42, 0.025, '#3b2a20', [0, 0.58, 0.108], [0.03, 0, 0], 0.01).cone([-0.07, 0.78, 0.1], [-0.05, 0.92, 0.0], 0.012, 0.012, '#3b2a20').cone([0.07, 0.78, 0.1], [0.05, 0.92, 0.0], 0.012, 0.012, '#3b2a20').tube(0.118, 0.118, 0.025, '#241a14', [0, 0.6, 0]).boule(0.03, SANG, [0.05, 0.5, 0.115], [1.4, 1.8, 0.4]);
    const f = tete(m, [0, 1.04, 0.02], peau, [0.08, -0.1, 0]);
    m.boule(0.06, '#17110e', [0, -0.065, 0.022], [1.05, 1.0, 0.95]).cone([0, -0.09, 0.05], [0, -0.16, 0.055], 0.04, 0.015, '#17110e').boule(0.078, '#17110e', [0, 0.035, -0.014], [0.96, 0.85, 1]).tube(0.079, 0.079, 0.028, couleur, [0, 0.055, -0.003]); f();
    m.cone([-0.36, 0.3, 0.2], [0.34, 0.92, 0.17], 0.017, 0.017, '#5a4028').rond(0.2, 0.26, 0.018, '#767f86', [0.46, 1.03, 0.165], [0, 0, -0.85], 0.006).cone([0.3, 0.885, 0.17], [0.4, 0.97, 0.168], 0.026, 0.02, '#4d555b');
  } else if (id === 'soline') {
    const peau = '#c2a08a', cape = '#3b2320';
    corps(m, { peau, haut: '#2b2523', bas: '#1f1d20', carrure: 0.94, genoux: [[-0.06, 0.33, 0.06], [0.07, 0.33, 0.0]], pieds: [[-0.08, Y, 0.09], [0.09, Y, -0.05]], coudes: [[-0.2, 0.72, 0.04], [0.21, 0.76, 0.05]], mains: [[-0.17, 0.86, 0.2], [0.2, 0.62, 0.15]] });
    m.jupe([[0.055, 0.95], [0.15, 0.84], [0.17, 0.6], [0.22, 0.2]], cape, 2.2, 5.0, 0.85).jupe([[0.216, 0.24], [0.223, 0.2], [0.223, 0.185]], couleur, 2.2, 5.0, 0.85).jupe([[0.05, 0.98], [0.085, 0.95], [0.075, 0.9]], cape, 1.4, 5.1, 1).boule(0.018, '#a08a50', [0, 0.91, 0.07]);
    const f = tete(m, [0, 1.03, 0.02], peau, [0.02, -0.2, 0]);
    m.boule(0.08, '#8d3f1f', [0, 0.024, -0.018], [1, 1.02, 1]).boule(0.069, peau, [0, 0.0, 0.017], [0.9, 0.95, 0.9]); for (const s of [-1, 1]) m.cone([s * 0.06, 0.04, 0.01], [s * 0.085, -0.13, -0.01], 0.03, 0.018, '#8d3f1f'); m.cone([0, 0.04, -0.05], [0, -0.17, -0.07], 0.05, 0.03, '#8d3f1f'); f();
    m.cone([0.27, Y, 0.17], [0.15, 1.3, 0.14], 0.013, 0.011, '#40434a').ajoute(new THREE.TorusGeometry(0.045, 0.009, 6, 14, 4.4), '#a08a50', [0.15, 1.35, 0.14], [0, 0, 0.8]).boule(0.026, '!#ffab4a', [0.15, 1.35, 0.14], [1, 1.4, 1]);
    m.boule(0.032, '!#ff8a30', [-0.17, 0.94, 0.22], [0.9, 1.5, 0.9]).boule(0.017, '!#ffd890', [-0.17, 0.99, 0.22], [0.8, 1.7, 0.8]);
  } else {
    const peau = '#9a9084', bure = '#262b28';
    corps(m, { peau, haut: bure, bas: '#1b1d1e', carrure: 1.02, cou: [0, 0.96, 0.03], genoux: [[-0.07, 0.34, 0.03], [0.08, 0.34, 0.04]], pieds: [[-0.09, Y, 0.0], [0.1, Y, 0.05]], coudes: [[-0.23, 0.76, 0.07], [0.22, 0.72, 0.02]], mains: [[-0.25, 0.7, 0.27], [0.21, 0.68, 0.16]] });
    m.jupe([[0.1, 0.66], [0.13, 0.5], [0.19, 0.12]], bure, 0.4, 5.48, 0.85).jupe([[0.06, 0.98], [0.16, 0.89], [0.18, 0.78]], '#1d211f', 0.3, 5.68, 0.8);
    const f = tete(m, [0, 1.05, 0.055], peau, [0.18, 0.1, 0]);
    m.rond(0.05, 0.05, 0.03, '#6f6a62', [0, -0.085, 0.045], undefined, 0.012).tube(0.05, 0.062, 0.085, '#17191a', [0, 0.115, -0.008]).tube(0.135, 0.14, 0.012, '#17191a', [0, 0.073, 0.0], undefined, 20).tube(0.064, 0.064, 0.018, couleur, [0, 0.086, -0.007]); f();
    m.cone([0.27, Y, 0.16], [0.17, 1.12, 0.16], 0.015, 0.014, '#4a3826').rond(0.14, 0.19, 0.016, '#555d60', [0.155, 1.21, 0.16], [0, 0, 0.09], 0.02);
    m.ajoute(new THREE.OctahedronGeometry(0.036, 0), '!#8fd08a', [-0.26, 0.81, 0.29], undefined, [0.8, 1.4, 0.8]); for (let i = 0; i < 3; i++) m.boule(0.009, '!#8fd08a', [-0.26 + Math.cos(i * 2.1) * 0.07, 0.83 + i * 0.03, 0.29 + Math.sin(i * 2.1) * 0.07]);
  }
  return m.fini();
}

export function zombie(sorte: Sorte, variante = 0) {
  const m = new Moule(), CHAIR = ['#8d9184', '#7f857d', '#98917f'][variante % 3];
  if (sorte === 'souffleur') {
    const g = '#837f77';
    socle(m, '#5c1713', 0.38);
    for (const s of [-1, 1]) m.cone([s * 0.12, 0.6, 0], [s * 0.17, 0.34, 0.05], 0.11, 0.085, '#2c2a2a').cone([s * 0.17, 0.34, 0.05], [s * 0.18, 0.12, 0], 0.082, 0.06, '#2c2a2a').rond(0.13, 0.07, 0.2, g, [s * 0.18, 0.1, 0.04], undefined, 0.03);
    m.boule(0.27, g, [0, 0.72, 0.05], [1, 0.95, 0.95]).boule(0.25, g, [0, 1.0, -0.03], [1.12, 0.8, 0.85]).boule(0.17, '#9a6a62', [0, 1.12, 0.14], [1.1, 0.85, 0.85]).jupe([[0.24, 0.98], [0.3, 0.76], [0.27, 0.52]], '#33302c', 1.0, 4.3, 0.95);
    for (let i = 0; i < 5; i++) m.cone([-0.1 + i * 0.05, 0.66, 0.29], [-0.11 + i * 0.055, 0.82, 0.285], 0.008, 0.008, SANG);
    const f = tete(m, [0, 1.27, 0.12], g, [0.25, 0, 0], true); m.boule(0.045, NOIR, [0, -0.055, 0.058], [1, 1.3, 0.6]); f();
    for (const s of [-1, 1]) m.boule(0.11, g, [s * 0.29, 1.03, 0]).cone([s * 0.3, 1.02, 0], [s * 0.42, 0.72, 0.08], 0.095, 0.075, g).cone([s * 0.42, 0.72, 0.08], [s * 0.38, 0.45, 0.24], 0.075, 0.058, g).boule(0.075, g, [s * 0.38, 0.4, 0.26], [0.9, 1.2, 0.8]), [0, 1, 2].forEach((i) => m.cone([s * 0.38 + (i - 1) * 0.03, 0.35, 0.28], [s * 0.38 + (i - 1) * 0.036, 0.25, 0.31], 0.014, 0.006, '#4a4640'));
    return m.fini();
  }
  if (sorte === 'murmure') { // robe trempée, cheveux devant le visage, mains levées
    socle(m, '#3f5f6a');
    const robe = '#4a5052';
    corps(m, { peau: '#8b9696', haut: robe, bas: robe, carrure: 0.88, cou: [0, 0.96, 0.02], manches: '#8b9696', genoux: [[-0.05, 0.33, 0], [0.05, 0.33, 0]], pieds: [[-0.05, Y, 0], [0.05, Y, 0]], coudes: [[-0.25, 0.86, 0.06], [0.25, 0.88, 0.06]], mains: [[-0.3, 1.08, 0.17], [0.3, 1.1, 0.17]] });
    m.jupe([[0.09, 0.66], [0.13, 0.45], [0.2, 0.09]], robe, 0, 6.28, 0.9); for (let i = 0; i < 7; i++) m.cone([Math.cos(i * 0.9) * 0.18, 0.2, Math.sin(i * 0.9) * 0.16], [Math.cos(i * 0.9) * 0.23, 0.075, Math.sin(i * 0.9) * 0.2], 0.04, 0.006, '#3b4042');
    const f = tete(m, [0, 1.06, 0.05], '#8b9696', [0.3, 0, 0.12], true); m.boule(0.082, '#101314', [0, 0.03, -0.018]); for (let i = 0; i < 9; i++) m.cone([-0.066 + i * 0.0165, 0.06, 0.03 + (i % 2) * 0.03], [-0.085 + i * 0.021, -0.2 - (i % 3) * 0.05, 0.05 + (i % 2) * 0.02], 0.014, 0.004, '#101314'); m.cone([0, 0, -0.05], [0, -0.3, -0.08], 0.07, 0.03, '#101314'); f();
    for (const s of [-1, 1]) m.ajoute(new THREE.OctahedronGeometry(0.024, 0), '!#7fd4e6', [s * 0.3, 1.18, 0.2]);
    return m.fini();
  }
  if (sorte === 'passeur') { // long manteau, chapeau, masque lisse
    socle(m, '#554070');
    const drap = '#1d1b22';
    corps(m, { peau: '#87808c', haut: drap, bas: drap, carrure: 0.95, hanche: [0, 0.62, 0], cou: [0, 1.07, 0.03], genoux: [[-0.06, 0.36, 0.05], [0.06, 0.36, 0]], pieds: [[-0.07, Y, 0.06], [0.08, Y, -0.04]], coudes: [[-0.2, 0.78, 0.08], [0.26, 0.86, 0.0]], mains: [[-0.16, 0.66, 0.24], [0.36, 0.66, 0.12]] });
    m.jupe([[0.09, 0.8], [0.13, 0.55], [0.21, 0.14]], drap, 0.35, 5.58, 0.85).jupe([[0.05, 1.12], [0.12, 1.14], [0.15, 1.0]], '#2a2631', 0.6, 5.1, 0.85);
    const f = tete(m, [0, 1.17, 0.05], '#aaa49a', [0.1, 0, 0]); m.boule(0.07, '#b7b1a6', [0, -0.012, 0.024], [0.88, 1.2, 0.95]); for (const s of [-1, 1]) m.cone([s * 0.014, 0.018, 0.09], [s * 0.044, 0.004, 0.08], 0.006, 0.004, '!#b48cff'); m.tube(0.058, 0.062, 0.1, '#141318', [0, 0.115, -0.005]).tube(0.12, 0.12, 0.01, '#141318', [0, 0.068, 0], undefined, 20); f();
    for (const [x, y, z] of [[-0.16, 0.6, 0.27], [0.37, 0.59, 0.13]]) for (let i = 0; i < 4; i++) m.cone([x + (i - 1.5) * 0.015, y, z], [x + (i - 1.5) * 0.03, y - 0.13, z + 0.02], 0.007, 0.003, '#87808c');
    return m.fini();
  }
  if (sorte === 'vigile') {
    socle(m, '#33414d');
    corps(m, { peau: CHAIR, haut: '#23282d', bas: '#1d2126', carrure: 1.12, cou: [0.02, 0.9, 0.05], genoux: [[-0.09, 0.32, 0.08], [0.09, 0.33, -0.02]], pieds: [[-0.12, Y, 0.07], [0.12, Y, -0.08]], coudes: [[-0.24, 0.66, 0.08], [0.26, 0.68, 0.04]], mains: [[-0.16, 0.58, 0.22], [0.3, 0.5, 0.18]] });
    m.rond(0.23, 0.25, 0.17, '#2f363c', [0.01, 0.74, 0.035], [0.1, 0, 0], 0.04).rond(0.15, 0.03, 0.01, '#99a0a2', [0.01, 0.79, 0.125], [0.1, 0, 0]); for (const s of [-1, 1]) m.rond(0.09, 0.07, 0.11, '#2f363c', [s * 0.17, 0.86, 0.04], [0, 0, -s * 0.4], 0.03).rond(0.075, 0.13, 0.05, '#2f363c', [s * 0.105, 0.3, s < 0 ? 0.12 : 0.03], undefined, 0.02);
    const f = tete(m, [0.02, 1.0, 0.09], CHAIR, [0.15, 0.1, -0.12], true); m.ajoute(new THREE.SphereGeometry(0.096, 14, 8, 0, Math.PI * 2, 0, Math.PI * 0.58), '#1a1e22', [0, 0.012, -0.012]).rond(0.13, 0.035, 0.02, '#46525a', [0, 0.062, 0.082], [-0.5, 0, 0], 0.008); f();
    m.rond(0.27, 0.46, 0.02, '#3c4a52', [-0.17, 0.56, 0.27], [0, -0.15, 0.06], 0.01).rond(0.2, 0.09, 0.024, '#6e7f88', [-0.17, 0.68, 0.272], [0, -0.15, 0.06], 0.006).boule(0.05, SANG, [-0.12, 0.5, 0.283], [1.2, 1.7, 0.15]).cone([0.3, 0.55, 0.12], [0.31, 0.44, 0.4], 0.014, 0.014, NOIR);
    return m.fini();
  }
  const course = sorte === 'cavaleur';
  socle(m, course ? '#7a2a1c' : null, 0.29);
  if (course) {
    const haut = ['#5a2a26', '#34404a'][variante % 2];
    corps(m, { peau: CHAIR, haut, bas: '#23262b', bottes: '#45423c', carrure: 0.94, hanche: [0, 0.5, -0.04], cou: [0, 0.79, 0.17], manches: CHAIR, genoux: [[-0.08, 0.38, 0.15], [0.08, 0.28, -0.1]], pieds: [[-0.09, 0.14, 0.16], [0.09, 0.22, -0.29]], coudes: [[-0.2, 0.66, 0.26], [0.22, 0.56, 0.02]], mains: [[-0.16, 0.68, 0.45], [0.27, 0.6, 0.18]] });
    m.cone([0, 0.06, 0.02], [-0.02, 0.36, -0.03], 0.02, 0.012, '#1b1d1f');
    const f = tete(m, [0, 0.86, 0.26], CHAIR, [0.1, 0.12, 0.1], true); m.boule(0.076, '#1c1714', [0, 0.034, -0.018], [0.95, 0.85, 1]); f();
  } else {
    const [haut, bas] = [['#41463d', '#26282d'], ['#54483a', '#2c2f36'], ['#363d49', '#2f2822']][variante % 3];
    corps(m, { peau: CHAIR, haut, bas, bottes: variante % 3 === 2 ? CHAIR : '#1d1a18', carrure: 0.96, hanche: [0.02, 0.54, -0.02], cou: [-0.02, 0.86, 0.08], manches: variante % 3 === 1 ? haut : CHAIR, genoux: [[-0.08, 0.31, 0.07], [0.09, 0.31, 0.0]], pieds: [[-0.1, Y, 0.05], [0.13, Y, -0.1]], coudes: [[-0.21, 0.67, 0.17], [0.2, 0.6, 0.06]], mains: [[-0.14, 0.7, 0.36], [0.24, 0.46, 0.2]] });
    for (let i = 0; i < 4; i++) m.cone([-0.06 + i * 0.045, 0.56, 0.06], [-0.07 + i * 0.05, 0.45 + (i % 2) * 0.03, 0.075], 0.032, 0.004, haut);
    for (let i = 0; i < 3; i++) m.cone([-0.07, 0.7 + i * 0.03, 0.1], [0.03, 0.695 + i * 0.03, 0.118], 0.007, 0.007, i ? '#a59c88' : SANG);
    const f = tete(m, [-0.02, 0.96, 0.13], CHAIR, [0.16, 0.2, [0.25, -0.2, 0.1][variante % 3]], true);
    if (variante % 3 === 0) m.boule(0.077, '#1b1815', [0, 0.034, -0.016], [0.96, 0.85, 1]); if (variante % 3 === 1) m.boule(0.03, SANG, [0.045, 0.075, 0.02], [1.2, 0.5, 1.3]); if (variante % 3 === 2) { m.boule(0.08, '#4b4438', [0, 0.025, -0.02]); m.cone([0, 0, -0.05], [0.02, -0.16, -0.07], 0.06, 0.02, '#4b4438').boule(0.066, CHAIR, [0, 0.0, 0.017], [0.92, 0.95, 0.9]); } f();
    m.boule(0.05, SANG, [-0.01, 0.74, 0.115], [1, 1.7, 0.4]);
  }
  return m.fini();
}

export function coffre(ouvert = false) {
  const m = new Moule(), o = '#4a4f3a', b = '#34382b';
  m.rond(0.6, 0.27, 0.38, o, [0, 0.145, 0], undefined, 0.02);
  for (const x of [-0.2, 0.2]) m.boite(0.05, 0.285, 0.395, b, [x, 0.145, 0]).boite(0.04, 0.05, 0.02, ACIER, [x, 0.25, 0.2]);
  m.boite(0.17, 0.09, 0.005, '#a39f86', [0, 0.15, 0.192]);
  if (ouvert) m.boite(0.54, 0.01, 0.32, NOIR, [0, 0.283, 0]).rond(0.6, 0.06, 0.38, o, [0, 0.42, -0.27], [-1.25, 0, 0], 0.02);
  else m.rond(0.62, 0.075, 0.4, o, [0, 0.31, 0], undefined, 0.02).boite(0.05, 0.08, 0.41, b, [-0.2, 0.31, 0]).boite(0.05, 0.08, 0.41, b, [0.2, 0.31, 0]);
  return m.fini();
}
export const coffreOuvert = () => coffre(true);
// Une arme laissée au sol, roulée dans une toile.
export function paquet() {
  const m = new Moule();
  m.cone([-0.22, 0.07, 0.02], [0.22, 0.07, -0.05], 0.05, 0.06, '#5a4a36').cone([0.2, 0.08, -0.05], [0.34, 0.1, -0.07], 0.018, 0.012, ACIER).tube(0.062, 0.062, 0.03, CUIR, [-0.08, 0.07, 0], [0, 0, Math.PI / 2]).tube(0.066, 0.066, 0.03, CUIR, [0.09, 0.07, -0.03], [0, 0, Math.PI / 2]);
  return m.fini();
}
