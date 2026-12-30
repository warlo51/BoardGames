// La ville : sol peint, murs, meubles, bus. Tout est fusionné pour rester léger sur téléphone.
import * as THREE from 'three';
import { Moule } from './figurines';
import { ARRET, H, L, LAMPES, MEUBLES, PORTES, interieur, mur, zone } from '../regles';

export const wx = (x: number) => x - (L - 1) / 2;
export const wz = (y: number) => y - (H - 1) / 2;
export const HAUT = 0.82; // hauteur des murs
const TEINTES: Record<string, { mur: string; haut: string; sol: [string, string]; motif: 'damier' | 'planches' | 'dalle' }> = {
  a: { mur: '#5a3a30', haut: '#8a7a66', sol: ['#7d7263', '#5d5347'], motif: 'damier' },
  b: { mur: '#2f4238', haut: '#6f7566', sol: ['#4e3627', '#40291d'], motif: 'planches' },
  c: { mur: '#3b4450', haut: '#707880', sol: ['#4e5256', '#3f4347'], motif: 'dalle' },
  d: { mur: '#40544e', haut: '#8a928a', sol: ['#7c8480', '#5d6865'], motif: 'damier' },
  e: { mur: '#5c4a2a', haut: '#857a60', sol: ['#6e6a62', '#58544c'], motif: 'dalle' },
  f: { mur: '#3c4a5c', haut: '#747f88', sol: ['#717a80', '#525d66'], motif: 'damier' },
  g: { mur: '#4b2f34', haut: '#776a62', sol: ['#5a4432', '#463424'], motif: 'planches' },
};
const ENSEIGNES: Record<string, string> = { a: 'BOULANGERIE', b: 'CAFÉ DES SPORTS', c: 'GARAGE', d: 'PHARMACIE', e: 'SUPÉRETTE', f: 'LAVERIE', g: 'QUINCAILLERIE' };

function toile(w: number, h: number) { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')!] as const; }
export function texture(c: HTMLCanvasElement) { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; }

export function sol() {
  const P = 112, [c, g] = toile(L * P, H * P);
  let s = 7; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  g.fillStyle = '#2a2d31'; g.fillRect(0, 0, c.width, c.height);
  for (let i = 0; i < 5000; i++) { g.fillStyle = r() > 0.5 ? '#a8a69e14' : '#10143022'; g.fillRect(r() * c.width, r() * c.height, 2 + r() * 4, 2 + r() * 3); }
  // chaussée, trottoirs
  const trottoir = (x: number, y: number, w: number, h: number) => {
    g.fillStyle = '#4a4d50'; g.fillRect(x * P, y * P, w * P, h * P);
    g.strokeStyle = '#2a2d31'; g.lineWidth = 3;
    for (let i = 0; i <= w * 2; i++) { g.beginPath(); g.moveTo((x + i / 2) * P, y * P); g.lineTo((x + i / 2) * P, (y + h) * P); g.stroke(); }
    for (let i = 0; i <= h * 2; i++) { g.beginPath(); g.moveTo(x * P, (y + i / 2) * P); g.lineTo((x + w) * P, (y + i / 2) * P); g.stroke(); }
    g.strokeStyle = '#121416'; g.lineWidth = 7; g.strokeRect(x * P, y * P, w * P, h * P);
  };
  trottoir(0, 3, 4, 0.4); trottoir(5, 3, 5, 0.4); trottoir(11, 3, 5, 0.4); trottoir(0, 8, 4, 0.4); trottoir(12, 8, 4, 0.4); trottoir(0, 9.6, 4, 0.4); trottoir(5, 9.6, 4, 0.4);
  trottoir(9, 10, 7, 2); trottoir(4, 0, 0.35, 3); trottoir(10, 0, 0.3, 3);
  g.fillStyle = '#8c8b84'; for (let x = 0.3; x < L; x += 1.1) if (!(x > 3.8 && x < 5) && !(x > 9.6 && x < 11.8)) { g.fillRect(x * P, 4.2 * P, 0.5 * P, 6); g.fillRect(x * P, 8.98 * P, 0.5 * P, 6); }
  for (const x of [4, 10.5]) for (let i = 0; i < 5; i++) { g.fillRect((x + 0.05 + i * 0.2) * P, 3.5 * P, 0.11 * P, 1.35 * P); g.fillRect((x + 0.05 + i * 0.2) * P, 8.5 * P, 0.11 * P, 1.0 * P); }
  // la place : gazon, allées, rosace autour de la fontaine
  g.save(); g.beginPath(); g.rect(5 * P, 5 * P, 5 * P, 3 * P); g.clip();
  g.fillStyle = '#2c3527'; g.fillRect(5 * P, 5 * P, 5 * P, 3 * P);
  for (let i = 0; i < 900; i++) { g.strokeStyle = r() > 0.5 ? '#434c33' : '#1f271c'; g.lineWidth = 3; const x = (5 + r() * 5) * P, y = (5 + r() * 3) * P; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 3, y - 10); g.stroke(); }
  g.fillStyle = '#5c574c'; g.fillRect(5 * P, 6.12 * P, 5 * P, 0.76 * P); g.fillRect(7.12 * P, 5 * P, 0.76 * P, 3 * P);
  g.beginPath(); g.arc(7.5 * P, 6.5 * P, 1.05 * P, 0, 7); g.fill();
  g.strokeStyle = '#3d3a33'; g.lineWidth = 3; for (const q of [0.62, 0.84, 1.05]) { g.beginPath(); g.arc(7.5 * P, 6.5 * P, q * P, 0, 7); g.stroke(); }
  for (let a = 0; a < 24; a++) { g.beginPath(); g.moveTo((7.5 + Math.cos(a / 3.82) * 0.62) * P, (6.5 + Math.sin(a / 3.82) * 0.62) * P); g.lineTo((7.5 + Math.cos(a / 3.82) * 1.05) * P, (6.5 + Math.sin(a / 3.82) * 1.05) * P); g.stroke(); }
  g.restore(); g.strokeStyle = '#121416'; g.lineWidth = 8; g.strokeRect(5 * P, 5 * P, 5 * P, 3 * P);
  // sols des boutiques
  for (let y = 0; y < H; y++) for (let x = 0; x < L; x++) {
    if (!interieur(x, y)) continue;
    const t = TEINTES[zone(x, y)];
    g.fillStyle = t.sol[0]; g.fillRect(x * P, y * P, P, P); g.fillStyle = t.sol[1];
    if (t.motif === 'damier') for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { if ((i + j) % 2) g.fillRect((x + i / 4) * P, (y + j / 4) * P, P / 4, P / 4); }
    if (t.motif === 'planches') { for (let j = 0; j < 4; j++) { if (r() > 0.45) g.fillRect(x * P, (y + j / 4) * P, P, P / 4); g.fillStyle = '#1d1410'; g.fillRect(x * P, (y + j / 4) * P, P, 3); g.fillRect((x + ((j * 0.37) % 1)) * P, (y + j / 4) * P, 3, P / 4); g.fillStyle = t.sol[1]; } }
    if (t.motif === 'dalle') { g.strokeStyle = t.sol[1]; g.lineWidth = 5; g.strokeRect(x * P, y * P, P / 2, P / 2); g.strokeRect((x + 0.5) * P, (y + 0.5) * P, P / 2, P / 2); }
  }
  // fissures, traces de pneus, sang séché
  for (let i = 0; i < 70; i++) { let x = r() * c.width, y = r() * c.height, a = r() * 6; g.strokeStyle = '#0b0c0db0'; g.lineWidth = 1 + r() * 2.5; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 9; k++) { a += (r() - 0.5) * 1.3; x += Math.cos(a) * 16; y += Math.sin(a) * 16; g.lineTo(x, y); } g.stroke(); }
  for (const [x, y, l, a] of [[5, 4.5, 4, 0.12], [8, 9.2, 5, -0.1], [10.6, 5, 3, 1.5]]) for (const d of [0, 0.42]) { g.save(); g.translate(x * P, (y + d) * P); g.rotate(a); g.fillStyle = '#0a0b0c55'; g.fillRect(0, 0, l * P, 11); g.restore(); }
  for (const [x, y, q] of [[6.4, 3.6, 0.5], [2.6, 6.5, 0.38], [12.6, 6.6, 0.45], [9.6, 9.3, 0.42], [2.2, 1.5, 0.35], [4.5, 9.4, 0.4]]) for (let k = 0; k < 16; k++) { const a = r() * 6.28, d = r() * q; g.fillStyle = '#3a0d0b70'; g.beginPath(); g.ellipse((x + Math.cos(a) * d) * P, (y + Math.sin(a) * d) * P, (q - d) * 34 + 3, (q - d) * 24 + 2, a, 0, 7); g.fill(); }
  // taches, bouche d'égout, arrêt de bus
  for (let i = 0; i < 16; i++) { g.fillStyle = '#12141630'; g.beginPath(); g.ellipse(r() * c.width, r() * c.height, 10 + r() * 34, 8 + r() * 20, r() * 3, 0, 7); g.fill(); }
  for (const [x, y] of [[7.5, 4.6], [2.4, 9.3], [13.2, 8.7]]) { g.fillStyle = '#17191c'; g.beginPath(); g.arc(x * P, y * P, 24, 0, 7); g.fill(); g.strokeStyle = '#4b4f54'; g.lineWidth = 3; for (const q of [8, 15, 22]) { g.beginPath(); g.arc(x * P, y * P, q, 0, 7); g.stroke(); } }
  g.fillStyle = '#a5823a'; g.font = `600 ${0.42 * P}px "Saira Extra Condensed", sans-serif`; g.textAlign = 'center'; g.fillText('BUS', 13 * P, 10.42 * P);
  g.strokeStyle = '#a5823a'; g.lineWidth = 7; g.setLineDash([22, 14]); g.strokeRect((ARRET[0].x + 0.06) * P, 10.06 * P, 1.88 * P, 0.88 * P); g.setLineDash([]);
  // quadrillage discret, pour lire les cases
  g.strokeStyle = '#0f12301f'; g.lineWidth = 3;
  for (let x = 1; x < L; x++) { g.beginPath(); g.moveTo(x * P, 0); g.lineTo(x * P, c.height); g.stroke(); }
  for (let y = 1; y < H; y++) { g.beginPath(); g.moveTo(0, y * P); g.lineTo(c.width, y * P); g.stroke(); }
  return texture(c);
}

const estPorte = (x: number, y: number, u: number, v: number) => PORTES.find(([a, b, p, q]) => (a === x && b === y && p === u && q === v) || (p === x && q === y && a === u && b === v));

export function ville() {
  const m = new Moule(), verre = new Moule();
  // le socle de la maquette : bitume, terre, cailloux
  m.boite(L + 0.3, 0.16, H + 0.3, '#17191c', [0, -0.12, 0]).boite(L + 0.1, 0.5, H + 0.1, '#2e2723', [0, -0.45, 0]).boite(L - 0.2, 0.3, H - 0.2, '#1f1b19', [0, -0.85, 0]);
  for (let i = 0; i < 26; i++) { const x = -7.6 + ((i * 3.7) % 15.2), y = -0.35 - ((i * 0.13) % 0.4); m.boule(0.07 + (i % 4) * 0.025, i % 3 ? '#4a443e' : '#5a534a', [x, y, i % 2 ? 6.04 : -6.04], [1.4, 0.9, 0.5]); }
  m.tube(0.12, 0.12, 1.2, '#4a4f54', [3.4, -0.5, 6.0], [0, 0, Math.PI / 2]).tube(0.17, 0.17, 0.12, '#5f656a', [2.8, -0.5, 6.0], [0, 0, Math.PI / 2]);

  // murs : une arête = un pan
  const pan = (x: number, z: number, long: boolean, k: string, vitrine: boolean, haut: number) => {
    const t = TEINTES[k], b = (w: number, h: number, d: number, col: string, dy: number, dl = 0) => long ? m.boite(w, h, d, col, [x + dl, dy, z]) : m.boite(d, h, w, col, [x, dy, z + dl]);
    if (vitrine) {
      b(1.02, 0.26, 0.13, t.mur, 0.13); b(1.02, 0.1, 0.13, t.mur, haut - 0.05); b(0.07, haut, 0.12, t.mur, haut / 2, -0.47); b(0.07, haut, 0.12, t.mur, haut / 2, 0.47); b(0.03, haut - 0.3, 0.06, '#8d8d88', haut / 2 + 0.05);
      if (long) verre.boite(0.88, haut - 0.35, 0.02, '#8fa3a8', [x, haut / 2 + 0.08, z]); else verre.boite(0.02, haut - 0.35, 0.88, '#8fa3a8', [x, haut / 2 + 0.08, z]);
    } else { b(1.08, haut, 0.12, t.mur, haut / 2); b(1.09, 0.12, 0.135, NOIRCI, 0.06); }
    b(1.1, 0.06, 0.18, t.haut, haut + 0.03);
  };
  const NOIRCI = '#15171a';
  for (let y = 0; y < H; y++) for (let x = 0; x < L; x++) {
    const k = zone(x, y), ici = interieur(x, y);
    if (ici && y === 0) pan(wx(x), wz(y) - 0.5, true, k, false, 1.35);
    if (ici && y === H - 1) pan(wx(x), wz(y) + 0.5, true, k, false, 0.3);
    if (ici && x === 0) pan(wx(x) - 0.5, wz(y), false, k, false, HAUT);
    if (ici && x === L - 1) pan(wx(x) + 0.5, wz(y), false, k, false, HAUT);
    for (const [dx, dy] of [[1, 0], [0, 1]]) {
      const u = x + dx, v = y + dy;
      if (u >= L || v >= H) continue;
      const px = wx(x) + dx / 2, pz = wz(y) + dy / 2, q = ici ? k : zone(u, v);
      if (mur(x, y, u, v)) pan(px, pz, dy === 1, q, dy === 1 && (x + y) % 3 !== 0, HAUT);
      else if (estPorte(x, y, u, v)) {
        const t = TEINTES[q];
        for (const s of [-0.46, 0.46]) m.boite(0.1, 1.02, 0.1, t.haut, dy ? [px + s, 0.51, pz] : [px, 0.51, pz + s]);
        m.boite(dy ? 1.02 : 0.12, 0.1, dy ? 0.12 : 1.02, t.haut, [px, 1.04, pz]);
        m.boite(dy ? 0.8 : 0.34, 0.015, dy ? 0.34 : 0.8, '#1a1b1d', [px, 0.012, pz]);
      }
    }
  }
  // stores rayés au-dessus des vitrines
  for (const [x0, x1, col] of [[0, 1.5, '#6b2f22'], [7, 9.5, '#2f4238']] as const) for (let x = x0, i = 0; x <= x1; x += 0.25, i++) m.boite(0.25, 0.03, 0.34, i % 2 ? '#7d7565' : col, [wx(x) - 0.25, 0.84, wz(2) + 0.67], [0.45, 0, 0]);

  for (const { x: cx, y: cy, quoi } of MEUBLES) {
    const x = wx(cx), z = wz(cy);
    if (quoi === 'comptoir') {
      m.rond(0.96, 0.46, 0.5, '#3f2a1e', [x, 0.23, z + 0.1]).rond(1.02, 0.06, 0.58, '#7c7262', [x, 0.49, z + 0.1]).boite(0.9, 0.05, 0.2, '#3f2a1e', [x, 0.95, z - 0.38]);
      if (zone(cx, cy) === 'a') for (let i = 0; i < 5; i++) { m.os([x - 0.3 + i * 0.14, 0.55, z], [x - 0.24 + i * 0.14, 0.55, z + 0.26], 0.04, '#6b5236'); m.boule(0.07, '#5a4530', [x - 0.36 + i * 0.18, 1.02, z - 0.38], [1.2, 0.7, 1]); }
      else for (let i = 0; i < 5; i++) m.tube(0.035, 0.045, 0.2, ['#6b2f22', '#3b5a48', '#a5823a', '#3d4a62', '#6b4a55'][i], [x - 0.36 + i * 0.18, 1.07, z - 0.38]).tube(0.015, 0.015, 0.08, '#8d8d88', [x - 0.36 + i * 0.18, 1.2, z - 0.38]);
      if (cx === 7) m.rond(0.24, 0.24, 0.2, '#7a8086', [x + 0.2, 0.64, z]).tube(0.04, 0.035, 0.07, '#a8a69e', [x - 0.15, 0.55, z + 0.2]);
    }
    if (quoi === 'etabli') { m.rond(0.96, 0.08, 0.6, '#5a4430', [x, 0.46, z]); for (const s of [-0.4, 0.4]) m.boite(0.08, 0.44, 0.5, '#33261e', [x + s, 0.22, z]); m.rond(0.34, 0.16, 0.2, '#6b2f22', [x - 0.18, 0.58, z]).tube(0.03, 0.03, 0.2, '#7a8086', [x - 0.18, 0.7, z], [0, 0, Math.PI / 2]).os([x + 0.1, 0.53, z - 0.1], [x + 0.36, 0.53, z + 0.12], 0.025, '#7a8086').boite(0.9, 0.5, 0.03, '#6b5330', [x, 0.98, z - 0.42]).os([x - 0.2, 0.85, z - 0.38], [x - 0.2, 1.15, z - 0.38], 0.02, '#7a8086').os([x + 0.15, 0.85, z - 0.38], [x + 0.05, 1.15, z - 0.38], 0.02, '#6b2f22'); }
    if (quoi === 'rayon') { m.boite(0.9, 0.82, 0.1, '#6a6c6b', [x, 0.41, z]); for (let e = 0; e < 3; e++) { m.boite(0.9, 0.04, 0.46, '#54575a', [x, 0.08 + e * 0.27, z]); for (let i = 0; i < 6; i++) for (const s of [-1, 1]) m.rond(0.1, 0.13 + ((i * 7 + e) % 3) * 0.02, 0.1, ['#6b2f22', '#a5823a', '#3b5a48', '#3d4a62', '#6b4a55', '#7d7565'][(i * 5 + e * 2 + cx) % 6], [x - 0.36 + i * 0.145, 0.18 + e * 0.27, z + s * 0.14], undefined, 0.015); } }
    if (quoi === 'machines') m.rond(0.86, 0.74, 0.66, '#83868a', [x, 0.37, z + 0.05]).tube(0.23, 0.23, 0.06, '#565e66', [x, 0.36, z - 0.29], [Math.PI / 2, 0, 0], 20).tube(0.17, 0.17, 0.08, '#1b232c', [x, 0.36, z - 0.3], [Math.PI / 2, 0, 0], 20).boite(0.6, 0.08, 0.03, '#3d4a62', [x, 0.66, z - 0.29]);
    if (quoi === 'fontaine') m.tube(0.46, 0.5, 0.24, '#5d5c58', [x, 0.12, z], undefined, 20).tube(0.38, 0.38, 0.03, '#1d2a2c', [x, 0.245, z], undefined, 20).tour([[0, 0.24], [0.1, 0.24], [0.06, 0.5], [0.22, 0.6], [0.22, 0.65], [0, 0.65]], '#6d6b66', [x, 0, z]).boule(0.09, '#6d6b66', [x, 0.74, z]);
    if (quoi === 'arbre') { // arbre mort
      m.cone([x, 0, z], [x + 0.05, 0.75, z], 0.09, 0.055, '#2b231d');
      for (const [p, q, r1] of [[[0.05, 0.72, 0], [-0.28, 1.3, 0.1], 0.04], [[0.05, 0.72, 0], [0.3, 1.45, -0.1], 0.042], [[-0.1, 1.0, 0.04], [-0.12, 1.5, -0.15], 0.022], [[0.17, 1.05, -0.05], [0.42, 1.25, 0.18], 0.022], [[0.24, 1.25, -0.07], [0.18, 1.75, -0.2], 0.018], [[-0.2, 1.16, 0.07], [-0.46, 1.36, 0.02], 0.016]] as [[number, number, number], [number, number, number], number][]) m.cone([x + p[0], p[1], z + p[2]], [x + q[0], q[1], z + q[2]], r1, 0.006, '#2b231d');
    }
    if (quoi === 'voiture') {
      const w = x + 0.5; m.rond(1.62, 0.26, 0.72, '#5a3a26', [w, 0.29, z], undefined, 0.1).rond(0.92, 0.26, 0.64, '#5a3a26', [w - 0.06, 0.52, z], undefined, 0.1).rond(0.78, 0.17, 0.66, '#14191f', [w - 0.06, 0.53, z], undefined, 0.05).rond(0.94, 0.17, 0.5, '#14191f', [w - 0.06, 0.53, z], undefined, 0.05);
      for (const a of [-0.5, 0.5]) for (const b of [-0.34, 0.34]) m.tube(0.16, 0.16, 0.12, '#0f1012', [w + a, 0.16, z + b], [Math.PI / 2, 0, 0]).tube(0.08, 0.08, 0.13, '#7a8086', [w + a, 0.16, z + b], [Math.PI / 2, 0, 0]);
      for (const b of [-0.23, 0.23]) m.boule(0.06, '#8f8a78', [w + 0.8, 0.31, z + b]).boite(0.04, 0.07, 0.12, '#5c1713', [w - 0.8, 0.32, z + b]);
    }
    if (quoi === 'camion') {
      const w = x + 0.5; m.rond(1.25, 0.8, 0.8, '#73767a', [w - 0.24, 0.58, z], undefined, 0.05).rond(0.5, 0.56, 0.76, '#3d4a62', [w + 0.62, 0.44, z], undefined, 0.1).rond(0.2, 0.2, 0.66, '#14191f', [w + 0.8, 0.55, z]).boite(1.27, 0.12, 0.82, '#3d4a62', [w - 0.24, 0.42, z]);
      for (const a of [-0.55, 0.55]) for (const b of [-0.36, 0.36]) m.tube(0.17, 0.17, 0.13, '#0f1012', [w + a, 0.17, z + b], [Math.PI / 2, 0, 0]);
      for (const b of [-0.25, 0.25]) m.boule(0.06, '#8f8a78', [w + 0.86, 0.32, z + b]);
    }
    if (quoi === 'transfo') m.rond(0.8, 1.0, 0.6, '#3f4d46', [x, 0.52, z], undefined, 0.05).rond(0.88, 0.08, 0.68, '#2b3631', [x, 1.05, z]).boite(0.02, 0.8, 0.02, '#1d2622', [x, 0.5, z + 0.305]).boite(0.3, 0.26, 0.02, '#a5823a', [x - 0.19, 0.4, z + 0.31]).os([x - 0.16, 0.49, z + 0.325], [x - 0.22, 0.4, z + 0.325], 0.014, NOIRCI).os([x - 0.22, 0.4, z + 0.325], [x - 0.15, 0.4, z + 0.325], 0.014, NOIRCI).os([x - 0.15, 0.4, z + 0.325], [x - 0.2, 0.31, z + 0.325], 0.014, NOIRCI).tube(0.05, 0.05, 0.16, '#8f8d88', [x - 0.2, 1.16, z]).tube(0.05, 0.05, 0.16, '#8f8d88', [x + 0.2, 1.16, z]);
  }
  for (const l of LAMPES) { const x = wx(l.x) - 0.4, z = wz(l.y) - 0.38; m.tube(0.09, 0.11, 0.12, '#15191a', [x, 0.06, z]).tube(0.032, 0.045, 1.45, '#23292a', [x, 0.75, z]).tube(0.05, 0.05, 0.05, '#454f4e', [x, 0.5, z]).tube(0.04, 0.13, 0.09, '#23292a', [x, 1.75, z]).tube(0.09, 0.05, 0.05, '#23292a', [x, 1.47, z]); }
  // petites touches : bancs, poubelles, abribus, plots
  for (const [x, y] of [[6, 7], [8.6, 5]]) { const X = wx(x), Z = wz(y) + 0.36; m.rond(0.62, 0.05, 0.16, '#5a4430', [X, 0.22, Z]).rond(0.62, 0.12, 0.04, '#5a4430', [X, 0.36, Z + 0.08]); for (const s of [-0.24, 0.24]) m.boite(0.05, 0.22, 0.14, '#15191a', [X + s, 0.11, Z]); }
  for (const [x, y] of [[4.38, 2.6], [10.4, 7.6], [15.4, 9.6]]) m.tube(0.11, 0.09, 0.3, '#2b3631', [wx(x), 0.15, wz(y)]).tube(0.125, 0.125, 0.04, '#454f4e', [wx(x), 0.31, wz(y)]);
  let g = 11; const alea = () => (g = (g * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 150; i++) { // gravats, planches, papiers, sacs, le long des murs et sur la chaussée
    const x = -7.8 + alea() * 15.6, z = -5.8 + alea() * 11.6, k = alea();
    if (k < 0.45) m.ajoute(new THREE.DodecahedronGeometry(0.02 + alea() * 0.035, 0), alea() > 0.5 ? '#4a4642' : '#2f3133', [x, 0.015, z], [alea() * 3, alea() * 3, 0]);
    else if (k < 0.65) m.boite(0.05, 0.012, 0.22 + alea() * 0.22, '#46362a', [x, 0.012, z], [0, alea() * 3, 0]);
    else if (k < 0.92) m.boite(0.09, 0.004, 0.12, '#7d796c', [x, 0.006, z], [0, alea() * 3, 0]);
    else m.boule(0.1, '#17181a', [x, 0.07, z], [1, 0.8, 0.9]).cone([x, 0.13, z], [x + 0.02, 0.2, z], 0.03, 0.015, '#17181a');
  }
  for (const [x, y, a] of [[4.4, 6.2, 1.5], [10.45, 2.3, 0.2], [15.3, 8.4, 1.3]]) { const X = wx(x), Z = wz(y), c = Math.cos(a), t = Math.sin(a); for (let i = 0; i < 3; i++) m.cone([X - c * 0.4, 0.12 + i * 0.14, Z + t * 0.4], [X + c * 0.4, 0.16 + i * 0.13, Z - t * 0.4], 0.03, 0.03, i % 2 ? '#4f3c2c' : '#3a2c21', 0.5); }
  m.tube(0.03, 0.03, 1.2, '#6f7478', [wx(11.4), 0.6, wz(10.42)]).rond(0.36, 0.3, 0.05, '#a5823a', [wx(11.4), 1.2, wz(10.42)]).boite(0.2, 0.1, 0.06, '#23303d', [wx(11.4), 1.22, wz(10.42)]);
  return { solide: m.fini(), verre: verre.fini() };
}

export function bus() {
  const m = new Moule(), w = 0;
  m.rond(3.8, 0.42, 0.86, '#23303d', [w, 0.36, 0], undefined, 0.09).rond(3.8, 0.62, 0.84, '#8a8371', [w, 0.82, 0], undefined, 0.1).boite(3.82, 0.07, 0.88, '#6b2f22', [w, 0.56, 0]);
  for (let i = 0; i < 6; i++) m.rond(0.46, 0.32, 0.87, '!#c98f45', [w - 1.5 + i * 0.54, 0.84, 0], undefined, 0.03);
  m.rond(0.06, 0.4, 0.7, '!#c98f45', [w + 1.89, 0.8, 0], undefined, 0.02).rond(0.7, 0.16, 0.05, NOIRB, [w + 0.3, 1.08, -0.42]).rond(0.42, 0.78, 0.03, '!#d9a55a', [w - 0.52, 0.6, -0.44]).rond(0.42, 0.78, 0.03, '!#d9a55a', [w + 0.5, 0.6, -0.44]).boite(0.03, 0.78, 0.04, NOIRB, [w - 0.52, 0.6, -0.445]).boite(0.03, 0.78, 0.04, NOIRB, [w + 0.5, 0.6, -0.445]).rond(2.4, 0.08, 0.5, '#5f5a4e', [w - 0.2, 1.16, 0]);
  for (const a of [-1.25, 1.25]) for (const b of [-0.4, 0.4]) m.tube(0.2, 0.2, 0.14, '#0f1012', [w + a, 0.2, b], [Math.PI / 2, 0, 0], 18).tube(0.1, 0.1, 0.15, '#7a8086', [w + a, 0.2, b], [Math.PI / 2, 0, 0]);
  for (const b of [-0.28, 0.28]) m.boule(0.075, '#8f8a78', [w + 1.9, 0.36, b]).boite(0.04, 0.1, 0.12, '#5c1713', [w - 1.9, 0.4, b]);
  return m.fini();
}
const NOIRB = '#0f1012';

// Plaques des boutiques, posées au-dessus d'une porte : lisibles des deux côtés.
export function enseignes(materiau: (t: THREE.Texture) => THREE.Material) {
  const groupe = new THREE.Group(), faites = new Set<string>();
  for (const [x, y, u, v] of PORTES) {
    const k = zone(x, y);
    if (!ENSEIGNES[k] || faites.has(k) || x !== u) continue;
    faites.add(k);
    const [c, g] = toile(320, 72);
    g.fillStyle = '#8a8371'; g.fillRect(0, 0, 320, 72); g.fillStyle = TEINTES[k].mur; g.fillRect(6, 6, 308, 60);
    g.fillStyle = '#a8a69e'; g.font = '600 44px "Saira Extra Condensed", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(ENSEIGNES[k], 160, 39, 290);
    const mat = materiau(texture(c));
    for (const s of [0, Math.PI]) { const p = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 0.34), mat); p.position.set(wx(x), 1.24, (wz(y) + wz(v)) / 2 + (s ? -0.04 : 0.04)); p.rotation.y = s; groupe.add(p); }
    const dos = new THREE.Mesh(new THREE.BoxGeometry(1.54, 0.38, 0.06), new THREE.MeshBasicMaterial({ color: '#0f1012' })); dos.position.set(wx(x), 1.24, (wz(y) + wz(v)) / 2); groupe.add(dos);
  }
  return groupe;
}
