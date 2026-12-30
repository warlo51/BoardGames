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
    const bord = new Float32Array(pos.count * 3), teinte = new Float32Array(pos.count * 3);
    c.set(couleur);
    cles.forEach((k, i) => { const v = somme.get(k)!.clone().normalize(); bord.set([v.x, v.y, v.z], i * 3); teinte.set([c.r, c.g, c.b], i * 3); });
    g.setAttribute('bord', new THREE.BufferAttribute(bord, 3));
    g.setAttribute('color', new THREE.BufferAttribute(teinte, 3));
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
  fini() { const g = mergeGeometries(this.morceaux)!; this.morceaux.forEach((m) => m.dispose()); return g; }
}

const NOIR = '#1a1830';
function yeux(m: Moule, y: number, z: number, col = NOIR, e = 0.062, r = 0.021) { m.boule(r, col, [-e, y, z], [1, 1.5, 0.6]).boule(r, col, [e, y, z], [1, 1.5, 0.6]); }
function socle(m: Moule, col: string, r = 0.36) { m.tube(r, r + 0.03, 0.07, NOIR, [0, 0.035, 0], undefined, 28).tube(r - 0.03, r - 0.03, 0.02, col, [0, 0.075, 0], undefined, 28); }
function jambes(m: Moule, col: string, chaussure: string, e = 0.085, h = 0.3, r = 0.062) {
  for (const s of [-1, 1]) m.os([s * e, 0.17, 0], [s * e, 0.1 + h, 0], r, col).rond(0.12, 0.09, 0.19, chaussure, [s * (e + 0.01), 0.13, 0.03]);
}

export function heros(id: HerosId, couleur: string) {
  const m = new Moule();
  socle(m, couleur);
  if (id === 'nadia') {
    const peau = '#a9653f', veste = '#96304a', bande = '#ffe45c';
    jambes(m, '#1f2748', '#e9e6ff');
    m.tour([[0, 0.36], [0.17, 0.36], [0.185, 0.45], [0.165, 0.66], [0.07, 0.74], [0, 0.75]], veste, undefined, [1, 1, 0.8]);
    m.tour([[0.186, 0.44], [0.194, 0.45], [0.19, 0.5], [0.182, 0.5]], bande, undefined, [1, 1, 0.8]).boite(0.05, 0.13, 0.02, '#f7f4ff', [0, 0.66, 0.108], [-0.3, 0, 0]).boite(0.022, 0.12, 0.022, '#e4572e', [0, 0.64, 0.122], [-0.25, 0, 0]);
    m.boule(0.165, peau, [0, 0.89, 0.01], [1, 1.02, 0.95]);
    for (const [x, y, z, r] of [[-0.14, 0.92, -0.06, 0.09], [0.14, 0.92, -0.06, 0.09], [-0.16, 0.82, -0.04, 0.08], [0.16, 0.82, -0.04, 0.08], [0, 0.86, -0.14, 0.12], [-0.09, 0.78, -0.12, 0.09], [0.09, 0.78, -0.12, 0.09]]) m.boule(r, '#2b1a26', [x, y, z]);
    m.tube(0.17, 0.155, 0.075, veste, [0, 1.0, 0]).tube(0.195, 0.17, 0.05, veste, [0, 1.055, -0.01]).rond(0.24, 0.025, 0.13, NOIR, [0, 0.975, 0.16], [0.25, 0, 0]).rond(0.12, 0.035, 0.02, bande, [0, 1.005, 0.163], undefined, 0.01);
    yeux(m, 0.89, 0.158); m.rond(0.07, 0.015, 0.02, '#6d2f22', [0, 0.815, 0.155]);
    m.os([-0.17, 0.65, 0], [-0.23, 0.46, 0.06], 0.05, veste).boule(0.055, peau, [-0.24, 0.42, 0.08]);
    m.os([0.17, 0.65, 0], [0.27, 0.62, 0.14], 0.05, veste).boule(0.055, peau, [0.28, 0.64, 0.19]);
    for (const [a, b] of [[-1, -1], [1, 1], [-1, 1], [1, -1]]) m.os([0.3, 0.68, 0.23], [0.3 + a * 0.19, 0.68 + b * 0.19, 0.23], 0.024, '#c9d3ea').os([0.3 + a * 0.16, 0.68 + b * 0.16, 0.23], [0.3 + a * 0.2, 0.68 + b * 0.2, 0.23], 0.038, '#8fa0c8');
  } else if (id === 'marcel') {
    const peau = '#f0b48f', polo = '#d6452b';
    jambes(m, peau, '#5a4632', 0.09, 0.2, 0.05);
    m.tube(0.19, 0.17, 0.17, '#c7a873', [0, 0.4, 0], undefined).boule(0.215, polo, [0, 0.57, 0.02], [1, 0.98, 0.92]).tour([[0.12, 0.72], [0.09, 0.77], [0.07, 0.76]], '#fff3df');
    m.boule(0.165, peau, [0, 0.9, 0.02], [1, 1, 0.95]).boule(0.042, '#e59572', [0, 0.885, 0.18]);
    m.os([-0.08, 0.835, 0.16], [-0.012, 0.85, 0.175], 0.026, '#f7f7ff').os([0.08, 0.835, 0.16], [0.012, 0.85, 0.175], 0.026, '#f7f7ff');
    m.boule(0.06, '#f0f0fa', [-0.155, 0.89, -0.03]).boule(0.06, '#f0f0fa', [0.155, 0.89, -0.03]).boule(0.09, '#f0f0fa', [0, 0.87, -0.12]);
    m.boule(0.185, '#4f6a4a', [0, 1.0, 0], [1.05, 0.42, 1.05]).rond(0.22, 0.025, 0.13, '#3f563c', [0, 0.985, 0.17], [0.2, 0, 0]);
    yeux(m, 0.915, 0.168);
    m.os([-0.19, 0.64, 0], [-0.29, 0.52, 0.08], 0.048, polo).boule(0.055, peau, [-0.31, 0.49, 0.1]).boule(0.07, '#b9c4dd', [-0.32, 0.42, 0.12]);
    m.os([0.19, 0.66, 0], [0.31, 0.84, 0.02], 0.048, polo).boule(0.055, peau, [0.32, 0.9, 0.03]).boule(0.082, '#dbe4f7', [0.32, 1.0, 0.04]);
  } else if (id === 'ines') {
    const peau = '#e8b58c', bleu = '#1f8a7d';
    jambes(m, bleu, '#3a2c3f');
    m.tour([[0, 0.36], [0.155, 0.36], [0.165, 0.45], [0.145, 0.66], [0.06, 0.74], [0, 0.75]], '#fff0d9', undefined, [1, 1, 0.8]);
    m.rond(0.23, 0.2, 0.05, bleu, [0, 0.55, 0.1]).tour([[0.158, 0.36], [0.172, 0.4], [0.168, 0.48], [0.16, 0.48]], bleu, undefined, [1, 1, 0.82]).boite(0.035, 0.26, 0.03, bleu, [-0.09, 0.63, 0.095], [-0.2, 0, 0]).boite(0.035, 0.26, 0.03, bleu, [0.09, 0.63, 0.095], [-0.2, 0, 0]).rond(0.1, 0.07, 0.03, '#17695f', [0, 0.53, 0.13]);
    m.rond(0.09, 0.12, 0.08, '#c98234', [-0.18, 0.4, 0.02]);
    m.boule(0.16, peau, [0, 0.88, 0.01]);
    m.boule(0.165, '#7b2d2a', [0, 0.89, -0.03], [1.03, 1.02, 0.95]).os([0, 0.88, -0.19], [0.03, 0.66, -0.25], 0.055, '#7b2d2a').boule(0.15, peau, [0, 0.865, 0.035]);
    m.ajoute(new THREE.SphereGeometry(0.19, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), '#ffc72e', [0, 0.935, 0]).tube(0.215, 0.215, 0.022, '#ffc72e', [0, 0.935, 0.02], undefined, 20).rond(0.05, 0.05, 0.3, '#f0a816', [0, 1.1, 0], undefined, 0.02);
    yeux(m, 0.875, 0.18); m.rond(0.06, 0.014, 0.02, '#a2473d', [0, 0.8, 0.172]);
    m.os([-0.15, 0.65, 0], [-0.1, 0.52, 0.2], 0.045, '#fff0d9').boule(0.052, '#e4572e', [-0.05, 0.5, 0.24]);
    m.os([0.15, 0.65, 0], [0.25, 0.62, 0.17], 0.045, '#fff0d9').boule(0.052, '#e4572e', [0.27, 0.62, 0.21]);
    m.os([-0.24, 0.42, 0.24], [0.62, 0.96, 0.2], 0.02, '#f2efe6').os([0.42, 0.835, 0.21], [0.6, 0.947, 0.2], 0.03, '#e4572e').tube(0.02, 0.05, 0.1, '#c9d3ea', [0.66, 0.985, 0.2], [0, 0, -1]);
  } else {
    const peau = '#c98a5e', tablier = '#f6f1ff', haut = '#6b57d6';
    jambes(m, '#3b3560', '#efe9ff', 0.1, 0.3, 0.07);
    m.tour([[0, 0.36], [0.19, 0.36], [0.2, 0.45], [0.215, 0.64], [0.09, 0.76], [0, 0.77]], haut, undefined, [1, 1, 0.78]);
    m.rond(0.3, 0.36, 0.05, tablier, [0, 0.47, 0.145], [-0.03, 0, 0]).boite(0.03, 0.14, 0.02, tablier, [-0.08, 0.71, 0.115], [-0.5, 0, 0.2]).boite(0.03, 0.14, 0.02, tablier, [0.08, 0.71, 0.115], [-0.5, 0, -0.2]).rond(0.13, 0.08, 0.02, '#d9d0f5', [0, 0.45, 0.175]);
    m.boule(0.165, peau, [0, 0.91, 0.01]).boule(0.15, '#33222b', [0, 0.845, 0.03], [1.04, 0.72, 0.98]).boule(0.1, peau, [0, 0.905, 0.082], [1.15, 0.62, 0.95]).rond(0.07, 0.018, 0.02, '#8f3b33', [0, 0.825, 0.172]);
    m.tube(0.172, 0.17, 0.075, '#f2b134', [0, 1.0, 0]).boule(0.165, '#f2b134', [0, 1.03, 0], [1, 0.45, 1]).os([0.02, 0.99, -0.18], [0.09, 0.9, -0.26], 0.028, '#f2b134');
    yeux(m, 0.93, 0.168);
    m.os([-0.21, 0.67, 0], [-0.3, 0.52, 0.12], 0.062, haut).boule(0.062, peau, [-0.31, 0.5, 0.17]);
    m.os([0.21, 0.67, 0], [0.31, 0.68, 0.12], 0.062, haut).boule(0.062, peau, [0.31, 0.7, 0.17]);
    m.os([-0.4, 0.42, 0.18], [0.38, 0.76, 0.18], 0.022, '#c98f4e').rond(0.36, 0.3, 0.03, '#e8b873', [0.55, 0.84, 0.18], [0, 0, 0.41], 0.012);
  }
  return m.fini();
}

const BLEME = '#d9d4ee', OMBRE = '#a79fcb', LUEUR = '#5ff2ff';
export function bleme(sorte: Sorte, variante = 0) {
  const m = new Moule();
  if (sorte === 'souffleur') {
    socle(m, '#5a5480', 0.4);
    for (const s of [-1, 1]) m.os([s * 0.14, 0.17, 0], [s * 0.15, 0.36, 0], 0.1, '#463f6b').rond(0.18, 0.1, 0.24, '#241f3d', [s * 0.15, 0.13, 0.03]);
    m.boule(0.36, '#7a3f5e', [0, 0.66, 0], [1, 1, 0.9]).boule(0.3, BLEME, [0, 0.6, 0.09], [0.86, 0.75, 0.9]).tube(0.2, 0.26, 0.12, '#e2a33a', [0, 0.95, 0.03]).os([0.12, 0.92, 0.22], [0.17, 0.68, 0.33], 0.045, '#e2a33a');
    m.boule(0.2, BLEME, [0, 1.12, 0.07]).boule(0.115, '#f0b9cf', [-0.13, 1.06, 0.18]).boule(0.115, '#f0b9cf', [0.13, 1.06, 0.18]).tube(0.045, 0.06, 0.06, NOIR, [0, 1.05, 0.28], [Math.PI / 2, 0, 0]);
    yeux(m, 1.17, 0.25, LUEUR, 0.075, 0.032); m.os([-0.14, 1.26, 0.2], [-0.04, 1.225, 0.26], 0.018, NOIR).os([0.14, 1.26, 0.2], [0.04, 1.225, 0.26], 0.018, NOIR);
    m.os([-0.08, 1.31, 0], [-0.12, 1.38, -0.03], 0.02, OMBRE).os([0.03, 1.32, 0], [0.05, 1.4, -0.02], 0.02, OMBRE);
    for (const s of [-1, 1]) m.os([s * 0.32, 0.8, 0], [s * 0.45, 0.5, 0.16], 0.095, '#7a3f5e').boule(0.12, BLEME, [s * 0.46, 0.4, 0.2]);
    return m.fini();
  }
  const course = sorte === 'cavaleur';
  socle(m, course ? '#b03a5b' : '#5a5480', 0.32);
  const [haut, bas] = course ? [['#e23e63', '#f0f0ff'], ['#ff7a3d', '#2b2f5e']][variante % 2] : [['#5b7a6a', '#3d3a58'], ['#8a6a4a', '#46506e'], ['#53649c', '#5a4a3a']][variante % 3];
  if (course) {
    m.os([-0.08, 0.4, -0.02], [-0.09, 0.3, 0.14], 0.055, bas).os([-0.09, 0.3, 0.14], [-0.09, 0.16, 0.12], 0.045, BLEME).rond(0.1, 0.07, 0.18, '#ffe45c', [-0.09, 0.13, 0.16]);
    m.os([0.08, 0.4, -0.02], [0.09, 0.27, -0.12], 0.055, bas).os([0.09, 0.27, -0.12], [0.09, 0.24, -0.27], 0.045, BLEME).rond(0.1, 0.18, 0.07, '#ffe45c', [0.09, 0.25, -0.31]);
    m.os([0, 0.42, 0], [0, 0.62, 0.11], 0.125, haut).boite(0.27, 0.035, 0.27, '#ffffff', [0, 0.53, 0.06], [0.5, 0, 0]);
    m.boule(0.145, BLEME, [0, 0.8, 0.2]).tube(0.15, 0.148, 0.04, haut, [0, 0.86, 0.19], [0.25, 0, 0]).rond(0.12, 0.05, 0.05, NOIR, [0, 0.74, 0.31]).boite(0.1, 0.014, 0.02, '#ffffff', [0, 0.757, 0.334]);
    for (const [x, y, z] of [[-0.05, 0.95, 0.17], [0.03, 0.97, 0.16], [0.09, 0.93, 0.13]]) m.os([x, y - 0.04, z], [x * 1.5, y + 0.03, z - 0.08], 0.024, '#4a3560');
    yeux(m, 0.82, 0.325, LUEUR, 0.056, 0.026);
    m.os([-0.13, 0.62, 0.1], [-0.2, 0.62, 0.34], 0.036, BLEME).boule(0.045, OMBRE, [-0.2, 0.63, 0.39]).os([0.13, 0.62, 0.08], [0.23, 0.52, -0.1], 0.036, BLEME).boule(0.045, OMBRE, [0.25, 0.5, -0.14]);
  } else {
    m.os([-0.08, 0.17, 0.05], [-0.08, 0.38, 0], 0.058, bas).rond(0.11, 0.08, 0.18, NOIR, [-0.09, 0.13, 0.09]).os([0.09, 0.17, -0.05], [0.08, 0.38, 0], 0.055, bas).rond(0.11, 0.08, 0.18, BLEME, [0.1, 0.12, -0.02], [0, -0.5, 0]);
    m.tour([[0, 0.35], [0.17, 0.35], [0.16, 0.45], [0.165, 0.6], [0.08, 0.7], [0, 0.71]], haut, [0, 0, 0.02], [1, 1, 0.78]);
    for (const [x, h] of [[-0.12, 0.07], [-0.04, 0.05], [0.05, 0.08], [0.13, 0.05]]) m.boite(0.07, h, 0.03, haut, [x, 0.34, 0.11]);
    m.boite(0.08, 0.1, 0.02, OMBRE, [0.05, 0.55, 0.135], [0, 0, 0.3]);
    m.ajoute(new THREE.SphereGeometry(0.165, 14, 10), BLEME, [0.03, 0.83, 0.07], [0, 0, -0.22], [1, 1.06, 0.95]).rond(0.09, 0.06, 0.05, NOIR, [0.02, 0.755, 0.205], [0, 0, -0.2]).boite(0.03, 0.02, 0.02, '#ffffff', [0.035, 0.772, 0.232]);
    yeux(m, 0.86, 0.222, LUEUR, 0.062, 0.029);
    const cheveux = ['#3d3452', '#8b7f68', '#5b2f35'][variante % 3];
    if (variante % 3 === 1) m.boule(0.05, cheveux, [-0.13, 0.87, 0.02]).boule(0.05, cheveux, [0.19, 0.83, 0.02]);
    else m.boule(0.16, cheveux, [0.045, 0.9, 0.0], [1.02, 0.72, 1]).os([-0.05, 0.98, 0.12], [-0.02, 0.92, 0.2], 0.03, cheveux);
    m.os([-0.17, 0.61, 0.03], [-0.17, 0.62, 0.22], 0.048, haut).os([-0.17, 0.62, 0.22], [-0.15, 0.6, 0.33], 0.036, BLEME).boule(0.05, OMBRE, [-0.15, 0.6, 0.38]);
    m.os([0.17, 0.6, 0.03], [0.2, 0.52, 0.2], 0.048, haut).os([0.2, 0.52, 0.2], [0.19, 0.5, 0.3], 0.036, BLEME).boule(0.05, OMBRE, [0.19, 0.5, 0.35]);
  }
  return m.fini();
}

export function coffre() {
  const m = new Moule();
  m.rond(0.56, 0.34, 0.42, '#d8893a', [0, 0.19, 0]).rond(0.6, 0.12, 0.46, '#f0a94e', [0, 0.4, 0]).boite(0.08, 0.42, 0.47, '#7a4a2a', [-0.17, 0.22, 0]).boite(0.08, 0.42, 0.47, '#7a4a2a', [0.17, 0.22, 0]).rond(0.12, 0.12, 0.05, '#ffe45c', [0, 0.32, 0.23]);
  return m.fini();
}
export function coffreOuvert() {
  const m = new Moule();
  m.rond(0.56, 0.3, 0.42, '#8a5a35', [0, 0.17, 0]).boite(0.46, 0.02, 0.32, NOIR, [0, 0.325, 0]).rond(0.6, 0.1, 0.46, '#a8703c', [0, 0.45, -0.3], [-1.2, 0, 0]);
  return m.fini();
}
