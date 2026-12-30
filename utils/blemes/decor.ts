// La ville : sol peint, murs, meubles, bus. Tout est fusionné pour rester léger sur téléphone.
import * as THREE from 'three';
import { Moule } from './figurines';
import { ARRET, H, L, LAMPES, MEUBLES, PORTES, interieur, mur, zone } from './regles';

export const wx = (x: number) => x - (L - 1) / 2;
export const wz = (y: number) => y - (H - 1) / 2;
const TEINTES: Record<string, { mur: string; haut: string; sol: [string, string]; motif: 'damier' | 'planches' | 'dalle' }> = {
  a: { mur: '#d9694a', haut: '#ffd9a0', sol: ['#e8cfa4', '#d3b07d'], motif: 'damier' },
  b: { mur: '#3f8f6b', haut: '#d8f0c0', sol: ['#a8693f', '#8d5432'], motif: 'planches' },
  c: { mur: '#5670b8', haut: '#c9d8ff', sol: ['#8e93a8', '#7b8098'], motif: 'dalle' },
  d: { mur: '#4fa88a', haut: '#e6fff0', sol: ['#e6f0ee', '#bcdcd4'], motif: 'damier' },
  e: { mur: '#d99a2b', haut: '#fff0b8', sol: ['#e5dcd0', '#d3c6b6'], motif: 'dalle' },
  f: { mur: '#6f8fd6', haut: '#dfeaff', sol: ['#d6e4f7', '#9dbbe4'], motif: 'damier' },
  g: { mur: '#a4506b', haut: '#ffd0d8', sol: ['#b98a5a', '#9c7046'], motif: 'planches' },
};
const ENSEIGNES: Record<string, string> = { a: 'BOULANGERIE', b: 'CAFÉ DES SPORTS', c: 'GARAGE', d: 'PHARMACIE', e: 'SUPÉRETTE', f: 'LAVERIE', g: 'QUINCAILLERIE' };

function toile(w: number, h: number) { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')!] as const; }
export function texture(c: HTMLCanvasElement) { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; }

export function sol() {
  const P = 112, [c, g] = toile(L * P, H * P);
  let s = 7; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  g.fillStyle = '#4d5680'; g.fillRect(0, 0, c.width, c.height);
  for (let i = 0; i < 5000; i++) { g.fillStyle = r() > 0.5 ? '#ffffff14' : '#10143022'; g.fillRect(r() * c.width, r() * c.height, 2 + r() * 4, 2 + r() * 3); }
  // chaussée, trottoirs
  const trottoir = (x: number, y: number, w: number, h: number) => {
    g.fillStyle = '#8089ad'; g.fillRect(x * P, y * P, w * P, h * P);
    g.strokeStyle = '#4d5680'; g.lineWidth = 3;
    for (let i = 0; i <= w * 2; i++) { g.beginPath(); g.moveTo((x + i / 2) * P, y * P); g.lineTo((x + i / 2) * P, (y + h) * P); g.stroke(); }
    for (let i = 0; i <= h * 2; i++) { g.beginPath(); g.moveTo(x * P, (y + i / 2) * P); g.lineTo((x + w) * P, (y + i / 2) * P); g.stroke(); }
    g.strokeStyle = '#1d2145'; g.lineWidth = 7; g.strokeRect(x * P, y * P, w * P, h * P);
  };
  trottoir(0, 3, 4, 0.4); trottoir(5, 3, 5, 0.4); trottoir(11, 3, 5, 0.4); trottoir(0, 8, 4, 0.4); trottoir(12, 8, 4, 0.4); trottoir(0, 9.6, 4, 0.4); trottoir(5, 9.6, 4, 0.4);
  trottoir(9, 10, 7, 2); trottoir(4, 0, 0.35, 3); trottoir(10, 0, 0.3, 3);
  g.fillStyle = '#f4f0ff'; for (let x = 0.3; x < L; x += 1.1) if (!(x > 3.8 && x < 5) && !(x > 9.6 && x < 11.8)) { g.fillRect(x * P, 4.2 * P, 0.5 * P, 6); g.fillRect(x * P, 8.98 * P, 0.5 * P, 6); }
  for (const x of [4, 10.5]) for (let i = 0; i < 5; i++) { g.fillRect((x + 0.05 + i * 0.2) * P, 3.5 * P, 0.11 * P, 1.35 * P); g.fillRect((x + 0.05 + i * 0.2) * P, 8.5 * P, 0.11 * P, 1.0 * P); }
  // la place : gazon, allées, rosace autour de la fontaine
  g.save(); g.beginPath(); g.rect(5 * P, 5 * P, 5 * P, 3 * P); g.clip();
  g.fillStyle = '#4c8a5c'; g.fillRect(5 * P, 5 * P, 5 * P, 3 * P);
  for (let i = 0; i < 900; i++) { g.strokeStyle = r() > 0.5 ? '#6db36f' : '#35694c'; g.lineWidth = 3; const x = (5 + r() * 5) * P, y = (5 + r() * 3) * P; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 3, y - 10); g.stroke(); }
  g.fillStyle = '#c4b79d'; g.fillRect(5 * P, 6.12 * P, 5 * P, 0.76 * P); g.fillRect(7.12 * P, 5 * P, 0.76 * P, 3 * P);
  g.beginPath(); g.arc(7.5 * P, 6.5 * P, 1.05 * P, 0, 7); g.fill();
  g.strokeStyle = '#8f8069'; g.lineWidth = 3; for (const q of [0.62, 0.84, 1.05]) { g.beginPath(); g.arc(7.5 * P, 6.5 * P, q * P, 0, 7); g.stroke(); }
  for (let a = 0; a < 24; a++) { g.beginPath(); g.moveTo((7.5 + Math.cos(a / 3.82) * 0.62) * P, (6.5 + Math.sin(a / 3.82) * 0.62) * P); g.lineTo((7.5 + Math.cos(a / 3.82) * 1.05) * P, (6.5 + Math.sin(a / 3.82) * 1.05) * P); g.stroke(); }
  g.restore(); g.strokeStyle = '#1d2145'; g.lineWidth = 8; g.strokeRect(5 * P, 5 * P, 5 * P, 3 * P);
  // sols des boutiques
  for (let y = 0; y < H; y++) for (let x = 0; x < L; x++) {
    if (!interieur(x, y)) continue;
    const t = TEINTES[zone(x, y)];
    g.fillStyle = t.sol[0]; g.fillRect(x * P, y * P, P, P); g.fillStyle = t.sol[1];
    if (t.motif === 'damier') for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { if ((i + j) % 2) g.fillRect((x + i / 4) * P, (y + j / 4) * P, P / 4, P / 4); }
    if (t.motif === 'planches') { for (let j = 0; j < 4; j++) { if (r() > 0.45) g.fillRect(x * P, (y + j / 4) * P, P, P / 4); g.fillStyle = '#4b2a22'; g.fillRect(x * P, (y + j / 4) * P, P, 3); g.fillRect((x + ((j * 0.37) % 1)) * P, (y + j / 4) * P, 3, P / 4); g.fillStyle = t.sol[1]; } }
    if (t.motif === 'dalle') { g.strokeStyle = t.sol[1]; g.lineWidth = 5; g.strokeRect(x * P, y * P, P / 2, P / 2); g.strokeRect((x + 0.5) * P, (y + 0.5) * P, P / 2, P / 2); }
  }
  // taches, bouche d'égout, arrêt de bus
  for (let i = 0; i < 16; i++) { g.fillStyle = '#1d214530'; g.beginPath(); g.ellipse(r() * c.width, r() * c.height, 10 + r() * 34, 8 + r() * 20, r() * 3, 0, 7); g.fill(); }
  for (const [x, y] of [[7.5, 4.6], [2.4, 9.3], [13.2, 8.7]]) { g.fillStyle = '#2b3054'; g.beginPath(); g.arc(x * P, y * P, 24, 0, 7); g.fill(); g.strokeStyle = '#7d86ad'; g.lineWidth = 3; for (const q of [8, 15, 22]) { g.beginPath(); g.arc(x * P, y * P, q, 0, 7); g.stroke(); } }
  g.fillStyle = '#ffd23f'; g.font = `700 ${0.42 * P}px "Barlow Condensed", sans-serif`; g.textAlign = 'center'; g.fillText('BUS', 13 * P, 10.42 * P);
  g.strokeStyle = '#ffd23f'; g.lineWidth = 7; g.setLineDash([22, 14]); g.strokeRect((ARRET[0].x + 0.06) * P, 10.06 * P, 1.88 * P, 0.88 * P); g.setLineDash([]);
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
  m.boite(L + 0.3, 0.16, H + 0.3, '#2b3054', [0, -0.12, 0]).boite(L + 0.1, 0.5, H + 0.1, '#6b4a4f', [0, -0.45, 0]).boite(L - 0.2, 0.3, H - 0.2, '#48344a', [0, -0.85, 0]);
  for (let i = 0; i < 26; i++) { const x = -7.6 + ((i * 3.7) % 15.2), y = -0.35 - ((i * 0.13) % 0.4); m.boule(0.07 + (i % 4) * 0.025, i % 3 ? '#9a8a92' : '#c9b9a8', [x, y, i % 2 ? 6.04 : -6.04], [1.4, 0.9, 0.5]); }
  m.tube(0.12, 0.12, 1.2, '#7f8bb8', [3.4, -0.5, 6.0], [0, 0, Math.PI / 2]).tube(0.17, 0.17, 0.12, '#a9b4d8', [2.8, -0.5, 6.0], [0, 0, Math.PI / 2]);

  // murs : une arête = un pan
  const pan = (x: number, z: number, long: boolean, k: string, vitrine: boolean, haut: number) => {
    const t = TEINTES[k], b = (w: number, h: number, d: number, col: string, dy: number, dl = 0) => long ? m.boite(w, h, d, col, [x + dl, dy, z]) : m.boite(d, h, w, col, [x, dy, z + dl]);
    if (vitrine) {
      b(1.02, 0.26, 0.13, t.mur, 0.13); b(1.02, 0.1, 0.13, t.mur, haut - 0.05); b(0.07, haut, 0.12, t.mur, haut / 2, -0.47); b(0.07, haut, 0.12, t.mur, haut / 2, 0.47); b(0.03, haut - 0.3, 0.06, '#f7f2ff', haut / 2 + 0.05);
      if (long) verre.boite(0.88, haut - 0.35, 0.02, '#bfefff', [x, haut / 2 + 0.08, z]); else verre.boite(0.02, haut - 0.35, 0.88, '#bfefff', [x, haut / 2 + 0.08, z]);
    } else { b(1.08, haut, 0.12, t.mur, haut / 2); b(1.09, 0.12, 0.135, NOIRCI, 0.06); }
    b(1.1, 0.06, 0.18, t.haut, haut + 0.03);
  };
  const NOIRCI = '#2a2646', HAUT = 0.82;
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
        m.boite(dy ? 0.8 : 0.34, 0.015, dy ? 0.34 : 0.8, '#3a2f55', [px, 0.012, pz]);
      }
    }
  }
  // stores rayés au-dessus des vitrines
  for (const [x0, x1, col] of [[0, 1.5, '#e4572e'], [7, 9.5, '#2f7d5a']] as const) for (let x = x0, i = 0; x <= x1; x += 0.25, i++) m.boite(0.25, 0.03, 0.34, i % 2 ? '#fff6e4' : col, [wx(x) - 0.25, 0.84, wz(2) + 0.67], [0.45, 0, 0]);

  for (const { x: cx, y: cy, quoi } of MEUBLES) {
    const x = wx(cx), z = wz(cy);
    if (quoi === 'comptoir') {
      m.rond(0.96, 0.46, 0.5, '#8a5434', [x, 0.23, z + 0.1]).rond(1.02, 0.06, 0.58, '#f3e3c3', [x, 0.49, z + 0.1]).boite(0.9, 0.05, 0.2, '#8a5434', [x, 0.95, z - 0.38]);
      if (zone(cx, cy) === 'a') for (let i = 0; i < 5; i++) { m.os([x - 0.3 + i * 0.14, 0.55, z], [x - 0.24 + i * 0.14, 0.55, z + 0.26], 0.04, '#e0a050'); m.boule(0.07, '#d08a3c', [x - 0.36 + i * 0.18, 1.02, z - 0.38], [1.2, 0.7, 1]); }
      else for (let i = 0; i < 5; i++) m.tube(0.035, 0.045, 0.2, ['#e4572e', '#3fae7a', '#ffd23f', '#5a7bd6', '#e58ac0'][i], [x - 0.36 + i * 0.18, 1.07, z - 0.38]).tube(0.015, 0.015, 0.08, '#f7f2ff', [x - 0.36 + i * 0.18, 1.2, z - 0.38]);
      if (cx === 7) m.rond(0.24, 0.24, 0.2, '#c9d3ea', [x + 0.2, 0.64, z]).tube(0.04, 0.035, 0.07, '#ffffff', [x - 0.15, 0.55, z + 0.2]);
    }
    if (quoi === 'etabli') { m.rond(0.96, 0.08, 0.6, '#c98f4e', [x, 0.46, z]); for (const s of [-0.4, 0.4]) m.boite(0.08, 0.44, 0.5, '#6b4a3a', [x + s, 0.22, z]); m.rond(0.34, 0.16, 0.2, '#e4572e', [x - 0.18, 0.58, z]).tube(0.03, 0.03, 0.2, '#c9d3ea', [x - 0.18, 0.7, z], [0, 0, Math.PI / 2]).os([x + 0.1, 0.53, z - 0.1], [x + 0.36, 0.53, z + 0.12], 0.025, '#c9d3ea').boite(0.9, 0.5, 0.03, '#f0a94e', [x, 0.98, z - 0.42]).os([x - 0.2, 0.85, z - 0.38], [x - 0.2, 1.15, z - 0.38], 0.02, '#c9d3ea').os([x + 0.15, 0.85, z - 0.38], [x + 0.05, 1.15, z - 0.38], 0.02, '#e4572e'); }
    if (quoi === 'rayon') { m.boite(0.9, 0.82, 0.1, '#f2ecff', [x, 0.41, z]); for (let e = 0; e < 3; e++) { m.boite(0.9, 0.04, 0.46, '#c3bde0', [x, 0.08 + e * 0.27, z]); for (let i = 0; i < 6; i++) for (const s of [-1, 1]) m.rond(0.1, 0.13 + ((i * 7 + e) % 3) * 0.02, 0.1, ['#e4572e', '#ffd23f', '#3fae7a', '#5a7bd6', '#e58ac0', '#fff6e4'][(i * 5 + e * 2 + cx) % 6], [x - 0.36 + i * 0.145, 0.18 + e * 0.27, z + s * 0.14], undefined, 0.015); } }
    if (quoi === 'machines') m.rond(0.86, 0.74, 0.66, '#f4f1ff', [x, 0.37, z + 0.05]).tube(0.23, 0.23, 0.06, '#8fa3cf', [x, 0.36, z - 0.29], [Math.PI / 2, 0, 0], 20).tube(0.17, 0.17, 0.08, '#3a5f9e', [x, 0.36, z - 0.3], [Math.PI / 2, 0, 0], 20).boite(0.6, 0.08, 0.03, '#5a7bd6', [x, 0.66, z - 0.29]);
    if (quoi === 'fontaine') m.tube(0.46, 0.5, 0.24, '#b8b0c8', [x, 0.12, z], undefined, 20).tube(0.38, 0.38, 0.03, '#58b8e0', [x, 0.245, z], undefined, 20).tour([[0, 0.24], [0.1, 0.24], [0.06, 0.5], [0.22, 0.6], [0.22, 0.65], [0, 0.65]], '#d3cce0', [x, 0, z]).boule(0.09, '#d3cce0', [x, 0.74, z]);
    if (quoi === 'arbre') { m.os([x, 0, z], [x + 0.04, 0.8, z], 0.08, '#6b4632'); for (const [a, b, d, q] of [[0, 1.15, 0, 0.36], [-0.24, 0.98, 0.1, 0.25], [0.26, 1.0, -0.08, 0.26], [0.05, 1.4, 0.05, 0.24]]) m.ajoute(new THREE.IcosahedronGeometry(q, 1), b > 1.1 ? '#6fae5e' : '#4f8f55', [x + a, b, z + d]); }
    if (quoi === 'voiture') {
      const w = x + 0.5; m.rond(1.62, 0.26, 0.72, '#e4b23a', [w, 0.29, z], undefined, 0.1).rond(0.92, 0.26, 0.64, '#e4b23a', [w - 0.06, 0.52, z], undefined, 0.1).rond(0.78, 0.17, 0.66, '#2a3a63', [w - 0.06, 0.53, z], undefined, 0.05).rond(0.94, 0.17, 0.5, '#2a3a63', [w - 0.06, 0.53, z], undefined, 0.05);
      for (const a of [-0.5, 0.5]) for (const b of [-0.34, 0.34]) m.tube(0.16, 0.16, 0.12, '#1d1b33', [w + a, 0.16, z + b], [Math.PI / 2, 0, 0]).tube(0.08, 0.08, 0.13, '#c9d3ea', [w + a, 0.16, z + b], [Math.PI / 2, 0, 0]);
      for (const b of [-0.23, 0.23]) m.boule(0.06, '#fff6c8', [w + 0.8, 0.31, z + b]).boite(0.04, 0.07, 0.12, '#e4372e', [w - 0.8, 0.32, z + b]);
    }
    if (quoi === 'camion') {
      const w = x + 0.5; m.rond(1.25, 0.8, 0.8, '#eef0ff', [w - 0.24, 0.58, z], undefined, 0.05).rond(0.5, 0.56, 0.76, '#5a7bd6', [w + 0.62, 0.44, z], undefined, 0.1).rond(0.2, 0.2, 0.66, '#2a3a63', [w + 0.8, 0.55, z]).boite(1.27, 0.12, 0.82, '#5a7bd6', [w - 0.24, 0.42, z]);
      for (const a of [-0.55, 0.55]) for (const b of [-0.36, 0.36]) m.tube(0.17, 0.17, 0.13, '#1d1b33', [w + a, 0.17, z + b], [Math.PI / 2, 0, 0]);
      for (const b of [-0.25, 0.25]) m.boule(0.06, '#fff6c8', [w + 0.86, 0.32, z + b]);
    }
    if (quoi === 'transfo') m.rond(0.8, 1.0, 0.6, '#5f8f7c', [x, 0.52, z], undefined, 0.05).rond(0.88, 0.08, 0.68, '#3f6858', [x, 1.05, z]).boite(0.02, 0.8, 0.02, '#2f4d44', [x, 0.5, z + 0.305]).boite(0.3, 0.26, 0.02, '#ffd23f', [x - 0.19, 0.4, z + 0.31]).os([x - 0.16, 0.49, z + 0.325], [x - 0.22, 0.4, z + 0.325], 0.014, NOIRCI).os([x - 0.22, 0.4, z + 0.325], [x - 0.15, 0.4, z + 0.325], 0.014, NOIRCI).os([x - 0.15, 0.4, z + 0.325], [x - 0.2, 0.31, z + 0.325], 0.014, NOIRCI).tube(0.05, 0.05, 0.16, '#d9d4ee', [x - 0.2, 1.16, z]).tube(0.05, 0.05, 0.16, '#d9d4ee', [x + 0.2, 1.16, z]);
  }
  for (const l of LAMPES) { const x = wx(l.x) - 0.4, z = wz(l.y) - 0.38; m.tube(0.09, 0.11, 0.12, '#2f3d3a', [x, 0.06, z]).tube(0.032, 0.045, 1.45, '#3f5a52', [x, 0.75, z]).tube(0.05, 0.05, 0.05, '#7fa395', [x, 0.5, z]).tube(0.04, 0.13, 0.09, '#3f5a52', [x, 1.75, z]).tube(0.09, 0.05, 0.05, '#3f5a52', [x, 1.47, z]); }
  // petites touches : bancs, poubelles, abribus, plots
  for (const [x, y] of [[6, 7], [8.6, 5]]) { const X = wx(x), Z = wz(y) + 0.36; m.rond(0.62, 0.05, 0.16, '#c98f4e', [X, 0.22, Z]).rond(0.62, 0.12, 0.04, '#c98f4e', [X, 0.36, Z + 0.08]); for (const s of [-0.24, 0.24]) m.boite(0.05, 0.22, 0.14, '#2f3d3a', [X + s, 0.11, Z]); }
  for (const [x, y] of [[4.38, 2.6], [10.4, 7.6], [15.4, 9.6]]) m.tube(0.11, 0.09, 0.3, '#3f6858', [wx(x), 0.15, wz(y)]).tube(0.125, 0.125, 0.04, '#7fa395', [wx(x), 0.31, wz(y)]);
  m.tube(0.03, 0.03, 1.2, '#e8ecff', [wx(11.4), 0.6, wz(10.42)]).rond(0.36, 0.3, 0.05, '#ffd23f', [wx(11.4), 1.2, wz(10.42)]).boite(0.2, 0.1, 0.06, '#27408b', [wx(11.4), 1.22, wz(10.42)]);
  return { solide: m.fini(), verre: verre.fini() };
}

export function bus() {
  const m = new Moule(), w = 0;
  m.rond(3.8, 0.42, 0.86, '#27408b', [w, 0.36, 0], undefined, 0.09).rond(3.8, 0.62, 0.84, '#fff3d6', [w, 0.82, 0], undefined, 0.1).boite(3.82, 0.07, 0.88, '#e4572e', [w, 0.56, 0]);
  for (let i = 0; i < 6; i++) m.rond(0.46, 0.32, 0.87, '#33508f', [w - 1.5 + i * 0.54, 0.84, 0], undefined, 0.03);
  m.rond(0.06, 0.4, 0.7, '#33508f', [w + 1.89, 0.8, 0], undefined, 0.02).rond(0.7, 0.16, 0.05, NOIRB, [w + 0.3, 1.08, -0.42]).rond(0.42, 0.78, 0.03, '#7fd0ff', [w - 0.52, 0.6, -0.44]).rond(0.42, 0.78, 0.03, '#7fd0ff', [w + 0.5, 0.6, -0.44]).boite(0.03, 0.78, 0.04, NOIRB, [w - 0.52, 0.6, -0.445]).boite(0.03, 0.78, 0.04, NOIRB, [w + 0.5, 0.6, -0.445]).rond(2.4, 0.08, 0.5, '#d9cdb0', [w - 0.2, 1.16, 0]);
  for (const a of [-1.25, 1.25]) for (const b of [-0.4, 0.4]) m.tube(0.2, 0.2, 0.14, '#1d1b33', [w + a, 0.2, b], [Math.PI / 2, 0, 0], 18).tube(0.1, 0.1, 0.15, '#c9d3ea', [w + a, 0.2, b], [Math.PI / 2, 0, 0]);
  for (const b of [-0.28, 0.28]) m.boule(0.075, '#fff6c8', [w + 1.9, 0.36, b]).boite(0.04, 0.1, 0.12, '#e4372e', [w - 1.9, 0.4, b]);
  return m.fini();
}
const NOIRB = '#1d1b33';

// Plaques des boutiques, posées au-dessus d'une porte : lisibles des deux côtés.
export function enseignes(materiau: (t: THREE.Texture) => THREE.Material) {
  const groupe = new THREE.Group(), faites = new Set<string>();
  for (const [x, y, u, v] of PORTES) {
    const k = zone(x, y);
    if (!ENSEIGNES[k] || faites.has(k) || x !== u) continue;
    faites.add(k);
    const [c, g] = toile(320, 72);
    g.fillStyle = '#fff3d6'; g.fillRect(0, 0, 320, 72); g.fillStyle = TEINTES[k].mur; g.fillRect(6, 6, 308, 60);
    g.fillStyle = '#ffffff'; g.font = '700 44px "Barlow Condensed", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(ENSEIGNES[k], 160, 39, 290);
    const mat = materiau(texture(c));
    for (const s of [0, Math.PI]) { const p = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 0.34), mat); p.position.set(wx(x), 1.24, (wz(y) + wz(v)) / 2 + (s ? -0.04 : 0.04)); p.rotation.y = s; groupe.add(p); }
    const dos = new THREE.Mesh(new THREE.BoxGeometry(1.54, 0.38, 0.06), new THREE.MeshBasicMaterial({ color: '#1d1b33' })); dos.position.set(wx(x), 1.24, (wz(y) + wz(v)) / 2); groupe.add(dos);
  }
  return groupe;
}
