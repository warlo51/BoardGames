// La ville : sol peint, murs, meubles, bus. Tout est fusionné pour rester léger sur téléphone.
import * as THREE from 'three';
import { Moule } from './figurines';
import { ARRET, H, L, LAMPES, MEUBLES, PORTES, interieur, mur, zone } from './regles';

export const wx = (x: number) => x - (L - 1) / 2;
export const wz = (y: number) => y - (H - 1) / 2;
export const HAUT = 0.82; // hauteur des murs
const TEINTES: Record<string, { mur: string; haut: string; bois: string; fait: 1 | 2; sol: [string, string]; motif: 'damier' | 'planches' | 'dalle' }> = {
  a: { mur: '#7c5748', haut: '#4c4a46', bois: '#5b2a20', fait: 1, sol: ['#6d6558', '#3b362f'], motif: 'damier' },
  b: { mur: '#6f6a5c', haut: '#45484a', bois: '#22392f', fait: 2, sol: ['#4e3a2b', '#3d2c20'], motif: 'planches' },
  c: { mur: '#5d666e', haut: '#44494d', bois: '#33404c', fait: 1, sol: ['#4a4d50', '#3d4144'], motif: 'dalle' },
  d: { mur: '#667269', haut: '#474d4a', bois: '#24443c', fait: 2, sol: ['#6d7672', '#424b48'], motif: 'damier' },
  e: { mur: '#7a6548', haut: '#4b4840', bois: '#57401d', fait: 1, sol: ['#5f5c55', '#4e4b45'], motif: 'dalle' },
  f: { mur: '#5f6c78', haut: '#454b50', bois: '#2c3c4e', fait: 2, sol: ['#666f75', '#3e474f'], motif: 'damier' },
  g: { mur: '#6c4b48', haut: '#4a4442', bois: '#43262a', fait: 1, sol: ['#523f2f', '#413022'], motif: 'planches' },
};
const ENSEIGNES: Record<string, string> = { a: 'BOULANGERIE', b: 'CAFÉ DES SPORTS', c: 'GARAGE', d: 'PHARMACIE', e: 'SUPÉRETTE', f: 'LAVERIE', g: 'QUINCAILLERIE' };

function toile(w: number, h: number) { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')!] as const; }
export function texture(c: HTMLCanvasElement) { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; }

// Le sol : une image de couleur et une image de relief (rouge et vert = pente, bleu = nature : 0 intérieur, 0,25 bitume, 0,75 pavé).
export function sol() {
  const P = 112, Q = 56, [c, g] = toile(L * P, H * P), [ch, h] = toile(L * Q, H * Q), [cn, n] = toile(L * Q, H * Q);
  let s = 7; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  g.scale(P, P); h.scale(Q, Q); n.scale(Q, Q);
  const gris = (v: number) => `rgb(${v},${v},${v})`;
  g.fillStyle = '#33363a'; g.fillRect(0, 0, L, H); h.fillStyle = gris(110); h.fillRect(0, 0, L, H); n.fillStyle = gris(64); n.fillRect(0, 0, L, H);
  // une dalle : teinte à elle, bords usés, un peu bombée ou enfoncée
  const dalle = (x: number, y: number, w: number, l: number, teintes: string[], joint = 0.022) => {
    g.fillStyle = teintes[Math.floor(r() * teintes.length)]; g.fillRect(x + joint, y + joint, w - 2 * joint, l - 2 * joint); g.fillStyle = `rgba(0,0,0,${r() * 0.22})`; g.fillRect(x + joint, y + joint, w - 2 * joint, l - 2 * joint);
    const v = 140 + r() * 34; h.fillStyle = gris(v); h.fillRect(x + joint, y + joint, w - 2 * joint, l - 2 * joint);
    if (r() < 0.1) { g.strokeStyle = '#0c0d0e'; g.lineWidth = 0.012; h.strokeStyle = gris(90); h.lineWidth = 0.02; const a = x + r() * w, b = x + r() * w; for (const k of [g, h]) { k.beginPath(); k.moveTo(a, y + joint); k.lineTo((a + b) / 2 + 0.03, y + l / 2); k.lineTo(b, y + l - joint); k.stroke(); } }
  };
  const PIERRE = ['#5d5e5c', '#55585a', '#63615b', '#4e5254'];
  const trottoir = (x: number, y: number, w: number, l: number) => {
    g.fillStyle = '#1a1c1e'; g.fillRect(x, y, w, l); h.fillStyle = gris(96); h.fillRect(x, y, w, l); n.fillStyle = gris(192); n.fillRect(x, y, w, l);
    const lon = w >= l, bord = 0.09; // bordure de granit côté chaussée, puis dalles
    for (let i = 0; i < (lon ? w : l); i += 0.5) { if (lon) { dalle(x + i, y + l - bord, 0.5, bord, ['#7c7a73', '#706f6a'], 0.008); if (l > 1) dalle(x + i, y, 0.5, bord, ['#7c7a73', '#706f6a'], 0.008); } else { dalle(x, y + i, bord, 0.5, ['#7c7a73', '#706f6a'], 0.008); dalle(x + w - bord, y + i, bord, 0.5, ['#7c7a73', '#706f6a'], 0.008); } }
    const X0 = lon ? x : x + bord, X1 = lon ? x + w : x + w - bord, Y0 = lon ? (l > 1 ? y + bord : y) : y, Y1 = lon ? y + l - bord : y + l, k = 0.32;
    for (let a = Y0, m = 0; a < Y1 - 0.02; a += k, m++) for (let b = X0 - (m % 2) * k * 0.6; b < X1 - 0.02; b += k * 1.5) { const u = Math.max(X0, b), v = Math.min(X1, b + k * 1.5); if (v - u > 0.05) dalle(u, a, v - u, Math.min(k, Y1 - a), PIERRE, 0.01); }
  };
  trottoir(0, 3, 4, 0.4); trottoir(5, 3, 5, 0.4); trottoir(11, 3, 5, 0.4); trottoir(0, 8, 4, 0.4); trottoir(12, 8, 4, 0.4); trottoir(0, 9.6, 4, 0.4); trottoir(5, 9.6, 4, 0.4);
  trottoir(9, 10, 7, 2); trottoir(4, 0, 0.35, 3); trottoir(10, 0, 0.3, 3);
  // caniveaux, réparations du bitume
  g.fillStyle = '#00000050'; for (const [x, y, w] of [[0, 3.4, 4], [5, 3.4, 5], [11, 3.4, 5], [0, 7.9, 4], [12, 7.9, 4], [0, 9.5, 4], [5, 9.5, 4], [5, 4.9, 5]]) g.fillRect(x, y, w, 0.1);
  for (const [x, y, w, l] of [[5.6, 3.7, 1.1, 0.5], [1.2, 8.7, 1.4, 0.6], [10.7, 5.6, 0.6, 1.3], [4.2, 6.1, 0.55, 0.9], [12.4, 3.8, 0.8, 0.7]]) { g.fillStyle = '#1d1f22'; g.fillRect(x, y, w, l); h.strokeStyle = gris(84); h.lineWidth = 0.03; h.strokeRect(x, y, w, l); g.strokeStyle = '#0b0c0d'; g.lineWidth = 0.02; g.strokeRect(x, y, w, l); }
  // marquage usé : chaque bande est mangée par endroits
  const bande = (x: number, y: number, w: number, l: number) => { g.save(); g.beginPath(); g.rect(x, y, w, l); g.clip(); g.fillStyle = '#8e8c84'; g.fillRect(x, y, w, l); g.fillStyle = '#33363a'; for (let i = 0; i < w * l * 420 + 12; i++) { g.globalAlpha = 0.35 + r() * 0.5; g.beginPath(); g.arc(x + r() * w, y + r() * l, 0.006 + r() * r() * 0.05, 0, 7); g.fill(); } g.restore(); };
  for (let x = 0.3; x < L; x += 1.1) if (!(x > 3.8 && x < 5) && !(x > 9.6 && x < 11.8)) { bande(x, 4.2, 0.5, 0.05); bande(x, 8.98, 0.5, 0.05); }
  for (const x of [4, 10.5]) for (let i = 0; i < 5; i++) { bande(x + 0.05 + i * 0.2, 3.5, 0.11, 1.35); bande(x + 0.05 + i * 0.2, 8.5, 0.11, 1); }
  // la place : terre et herbe détrempées, allées de pierre, rosace autour de la fontaine
  g.save(); h.save(); for (const k of [g, h]) { k.beginPath(); k.rect(5, 5, 5, 3); k.clip(); }
  g.fillStyle = '#20251b'; g.fillRect(5, 5, 5, 3); n.fillStyle = gris(192); n.fillRect(5, 5, 5, 3);
  for (let i = 0; i < 60; i++) { g.fillStyle = i % 2 ? '#2b241b50' : '#2d361f60'; g.beginPath(); g.ellipse(5 + r() * 5, 5 + r() * 3, 0.1 + r() * 0.4, 0.08 + r() * 0.25, r() * 3, 0, 7); g.fill(); }
  for (let i = 0; i < 5200; i++) { const x = 5 + r() * 5, y = 5 + r() * 3, a = r() * 6; g.strokeStyle = ['#39422a', '#2a331f', '#474a30', '#171c13'][i % 4]; g.lineWidth = 0.012; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * 0.05, y + Math.sin(a) * 0.05); g.stroke(); if (i % 3 === 0) { h.strokeStyle = gris(100 + r() * 70); h.lineWidth = 0.02; h.beginPath(); h.moveTo(x, y); h.lineTo(x + Math.cos(a) * 0.06, y + Math.sin(a) * 0.06); h.stroke(); } }
  for (const [x, y, w, l] of [[5, 6.12, 5, 0.76], [7.12, 5, 0.76, 3]]) { g.fillStyle = '#17181a'; g.fillRect(x, y, w, l); for (let a = y; a < y + l - 0.02; a += 0.19) for (let b = x; b < x + w - 0.02; b += 0.19) dalle(b, a, 0.19, 0.19, ['#57534a', '#4a4841', '#615c50'], 0.01); }
  g.fillStyle = '#17181a'; g.beginPath(); g.arc(7.5, 6.5, 1.07, 0, 7); g.fill(); h.fillStyle = gris(96); h.beginPath(); h.arc(7.5, 6.5, 1.07, 0, 7); h.fill();
  for (const [q0, q1, m] of [[0.5, 0.67, 22], [0.67, 0.86, 28], [0.86, 1.05, 34]]) for (let a = 0; a < m; a++) { const u = ((a + 0.06) / m) * 6.283, v = ((a + 0.94) / m) * 6.283; for (const [k, t] of [[g, ['#57534a', '#4a4841', '#615c50'][Math.floor(r() * 3)]], [h, gris(140 + r() * 34)]] as const) { k.fillStyle = t; k.beginPath(); k.arc(7.5, 6.5, q1 - 0.012, u, v); k.arc(7.5, 6.5, q0 + 0.008, v, u, true); k.fill(); } }
  g.restore(); h.restore(); for (let i = 0; i < 5; i += 0.5) { dalle(5 + i, 4.95, 0.5, 0.1, ['#6b6962', '#5d5c57'], 0.008); dalle(5 + i, 7.95, 0.5, 0.1, ['#6b6962', '#5d5c57'], 0.008); } for (let i = 0; i < 3; i += 0.5) { dalle(4.95, 5 + i, 0.1, 0.5, ['#6b6962', '#5d5c57'], 0.008); dalle(9.95, 5 + i, 0.1, 0.5, ['#6b6962', '#5d5c57'], 0.008); }
  // sols des boutiques
  for (let y = 0; y < H; y++) for (let x = 0; x < L; x++) {
    if (!interieur(x, y)) continue;
    const t = TEINTES[zone(x, y)]; n.fillStyle = '#000'; n.fillRect(x, y, 1, 1); g.fillStyle = '#0e0f10'; g.fillRect(x, y, 1, 1); h.fillStyle = gris(108); h.fillRect(x, y, 1, 1);
    if (t.motif === 'damier') for (let i = 0; i < 4; i++) for (let k = 0; k < 4; k++) dalle(x + i / 4, y + k / 4, 0.25, 0.25, [t.sol[(i + k) % 2]], 0.006);
    if (t.motif === 'planches') for (let k = 0; k < 6; k++) { const u = (k * 0.37 + y * 0.21) % 1; dalle(x, y + k / 6, u, 1 / 6, t.sol, 0.005); dalle(x + u, y + k / 6, 1 - u, 1 / 6, t.sol, 0.005); }
    if (t.motif === 'dalle') for (const a of [0, 0.5]) for (const b of [0, 0.5]) dalle(x + a, y + b, 0.5, 0.5, t.sol, 0.008);
  }
  for (let i = 0; i < 260; i++) { g.fillStyle = i % 3 ? '#0a0b0c26' : '#4a3c2a22'; g.beginPath(); g.ellipse(r() * L, r() * H, 0.05 + r() * 0.4, 0.04 + r() * 0.22, r() * 3, 0, 7); g.fill(); }
  // fissures, traces de pneus, sang séché
  for (let i = 0; i < 80; i++) { let x = r() * L, y = r() * H, a = r() * 6; const pts: [number, number][] = [[x, y]]; for (let k = 0; k < 14; k++) { a += (r() - 0.5) * 1.6; x += Math.cos(a) * 0.07; y += Math.sin(a) * 0.07; pts.push([x, y]); } for (const [k, t, w] of [[g, '#08090ac0', 0.012], [h, gris(80), 0.025]] as const) { k.strokeStyle = t; k.lineWidth = w; k.beginPath(); pts.forEach(([u, v]) => k.lineTo(u, v)); k.stroke(); } }
  for (const [x, y, l, a] of [[5, 4.5, 4, 0.12], [8, 9.2, 5, -0.1], [10.6, 5, 3, 1.5]]) for (const d of [0, 0.42]) { g.save(); g.translate(x, y + d); g.rotate(a); g.fillStyle = '#0709094a'; g.fillRect(0, 0, l, 0.1); g.restore(); }
  for (const [x, y, q] of [[6.4, 3.6, 0.5], [2.6, 6.5, 0.38], [12.6, 6.6, 0.45], [9.6, 9.3, 0.42], [2.2, 1.5, 0.35], [4.5, 9.4, 0.4]]) for (let k = 0; k < 46; k++) { const a = r() * 6.28, d = r() * r() * q * 1.3; g.fillStyle = k % 2 ? '#2a090780' : '#3a0d0a66'; g.beginPath(); g.ellipse(x + Math.cos(a) * d, y + Math.sin(a) * d, Math.max(0.008, (q - d) * r() * 0.3), Math.max(0.006, (q - d) * r() * 0.2), a, 0, 7); g.fill(); }
  // bouches d'égout en fonte, arrêt de bus
  for (const [x, y] of [[5.7, 4.55], [2.4, 9.3], [13.2, 8.7]]) { g.fillStyle = '#0c0d0e'; g.beginPath(); g.arc(x, y, 0.23, 0, 7); g.fill(); g.fillStyle = '#2f3134'; g.beginPath(); g.arc(x, y, 0.2, 0, 7); g.fill(); h.fillStyle = gris(70); h.beginPath(); h.arc(x, y, 0.23, 0, 7); h.fill(); h.fillStyle = gris(130); h.beginPath(); h.arc(x, y, 0.2, 0, 7); h.fill(); for (let i = -3; i <= 3; i++) for (let k = -3; k <= 3; k++) if (Math.hypot(i, k) < 3.4) { h.fillStyle = gris(200); h.fillRect(x + i * 0.052 - 0.016, y + k * 0.052 - 0.016, 0.032, 0.032); g.fillStyle = '#45484b'; g.fillRect(x + i * 0.052 - 0.014, y + k * 0.052 - 0.014, 0.028, 0.028); } }
  g.fillStyle = '#8f7134'; g.font = '600 0.42px "Saira Extra Condensed", sans-serif'; g.textAlign = 'center'; g.fillText('BUS', 13, 10.42);
  g.strokeStyle = '#8f7134'; g.lineWidth = 0.055; g.setLineDash([0.2, 0.12]); g.strokeRect(ARRET[0].x + 0.06, 10.06, 1.88, 0.88); g.setLineDash([]);
  // quadrillage discret, pour lire les cases
  g.strokeStyle = '#0a0c0e4a'; g.lineWidth = 0.018;
  for (let x = 1; x < L; x++) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, H); g.stroke(); }
  for (let y = 1; y < H; y++) { g.beginPath(); g.moveTo(0, y); g.lineTo(L, y); g.stroke(); }
  // hauteurs converties en pentes
  const W = ch.width, T = ch.height, a = h.getImageData(0, 0, W, T), b = n.getImageData(0, 0, W, T), z = new Uint8ClampedArray(W * T * 4), v = a.data;
  for (let y = 0; y < T; y++) for (let x = 0; x < W; x++) { const i = (y * W + x) * 4, k = (u: number, w: number) => v[(Math.min(T - 1, Math.max(0, w)) * W + Math.min(W - 1, Math.max(0, u))) * 4]; z[i] = 128 + (k(x - 1, y) - k(x + 1, y)) * 1.1; z[i + 1] = 128 + (k(x, y + 1) - k(x, y - 1)) * 1.1; z[i + 2] = b.data[i]; z[i + 3] = 255; }
  h.setTransform(1, 0, 0, 1, 0, 0); h.putImageData(new ImageData(z, W, T), 0, 0);
  const relief = new THREE.CanvasTexture(ch); relief.flipY = false; relief.anisotropy = 4;
  return { couleur: texture(c), relief };
}

const estPorte = (x: number, y: number, u: number, v: number) => PORTES.find(([a, b, p, q]) => (a === x && b === y && p === u && q === v) || (p === x && q === y && a === u && b === v));

// Arbre mort : le tronc se divise jusqu'aux brindilles.
function arbreMort(m: Moule, x: number, z: number, graine: number) {
  let s = graine * 97 + 13; const r = () => (s = (s * 16807) % 2147483647) / 2147483647 - 0.5;
  m.sorte = 3;
  const branche = (a: [number, number, number], d: THREE.Vector3, long: number, e: number, n: number) => {
    const b: [number, number, number] = [a[0] + d.x * long, a[1] + d.y * long, a[2] + d.z * long]; m.cone(a, b, e, e * 0.68, '#5a4a3e');
    if (n) for (let i = 0; i < (n > 4 ? 1 : n === 1 ? 2 : 2 + (r() > 0.2 ? 1 : 0)); i++) branche(b, new THREE.Vector3(d.x * 0.9 + (n > 4 ? r() * 0.3 : (i - 0.6) * 0.75 + r() * 0.5), d.y * 0.85 + 0.2 + r() * 0.35, d.z * 0.9 + (n > 4 ? r() * 0.3 : r() * 1.6)).normalize(), long * (0.8 + r() * 0.25), e * 0.64, n - 1);
  };
  for (let i = 0; i < 5; i++) { const a = i * 1.26 + r(); m.cone([x + Math.cos(a) * 0.17, 0.0, z + Math.sin(a) * 0.17], [x, 0.16, z], 0.02, 0.05, '#4c3f35'); }
  branche([x, 0, z], new THREE.Vector3(0.08, 1, 0.04).normalize(), 0.4, 0.085, 5); m.sorte = 0;
}
// Berline abandonnée : carrosserie tendue entre des profils, vitres, passages de roue, feux éteints.
function voiture(m: Moule, w: number, z: number) {
  const X = [-0.81, -0.79, -0.7, -0.52, -0.34, -0.1, 0.1, 0.3, 0.46, 0.62, 0.75, 0.8], CEINTURE = [0.25, 0.38, 0.425, 0.43, 0.425, 0.42, 0.415, 0.405, 0.385, 0.355, 0.31, 0.22], TOIT = [0.25, 0.39, 0.45, 0.6, 0.655, 0.665, 0.64, 0.5, 0.4, 0.37, 0.325, 0.22], LARGE = [0.29, 0.325, 0.345, 0.355, 0.36, 0.36, 0.36, 0.355, 0.35, 0.34, 0.31, 0.27];
  const lit = (t: number[], f: number) => { const i = Math.min(t.length - 2, Math.floor(f)), k = f - i, a = t[Math.max(0, i - 1)], b = t[i], c = t[i + 1], d = t[Math.min(t.length - 1, i + 2)]; return b + 0.5 * k * (c - a + k * (2 * a - 5 * b + 4 * c - d + k * (3 * (b - c) + d - a))); };
  const N = 66, V: number[][] = [], profil: THREE.Vector3[][] = [];
  for (let i = 0; i <= N; i++) { const f = (i / N) * (X.length - 1), x = lit(X, f), c = lit(CEINTURE, f), t = Math.max(c + 0.004, lit(TOIT, f)), l = lit(LARGE, f), cab = Math.min(1, (t - c) / 0.2), e = l * (0.94 - 0.24 * cab); V.push([x, c, t]); const demi = [[0, t + 0.008], [e * 0.6, t + 0.004], [e, t - 0.014 * cab], [l * 0.965, c], [l, c - 0.045], [l * 0.985, 0.24], [l * 0.95, 0.15], [l * 0.8, 0.12]]; profil.push([...demi.map(([y, h]) => new THREE.Vector3(x, h, y)), ...demi.slice(1).reverse().map(([y, h]) => new THREE.Vector3(x, h, -y))]); }
  const K = profil[0].length, pos = profil.flat().flatMap((p) => [p.x, p.y, p.z]), tole: number[] = [], vitre: number[] = [], bas: number[] = [];
  for (let i = 0; i < N; i++) for (let k = 0; k < K; k++) {
    const q = (k + 1) % K, a = i * K + k, b = i * K + q, c = a + K, d = b + K, bande = Math.min(k, K - 1 - k), x = (V[i][0] + V[i + 1][0]) / 2, h = V[i][2] - V[i][1], pente = Math.abs(V[i + 1][2] - V[i][2]) / (V[i + 1][0] - V[i][0]);
    const cote = bande === 2 && h > 0.09 && Math.abs(x + 0.13) > 0.022 && x > -0.56 && x < 0.27, parebrise = bande < 2 && pente > 0.55 && h > 0.03 && x > -0.68 && x < 0.44;
    (cote || parebrise ? vitre : bande >= 6 ? bas : tole).push(a, c, b, b, c, d);
  }
  const morceau = (ix: number[], col: string, sorte: number) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(ix); g.computeVertexNormals(); m.sorte = sorte; m.ajoute(g, col, [w, 0, z]); };
  morceau(tole, '#74402e', 7); morceau(vitre, '#0c1115', 7); morceau(bas, '#101113', 0); m.sorte = 0;
  for (const a of [-0.5, 0.5]) for (const s of [-1, 1]) { m.tube(0.172, 0.172, 0.05, '#08090a', [w + a, 0.175, z + s * 0.338], [Math.PI / 2, 0, 0], 22); m.ajoute(new THREE.TorusGeometry(0.105, 0.042, 8, 22), '#141517', [w + a, a > 0 && s > 0 ? 0.13 : 0.145, z + s * 0.345]).tube(0.082, 0.082, 0.05, '#6e757a', [w + a, 0.145, z + s * 0.342], [Math.PI / 2, 0, 0], 18).tube(0.02, 0.02, 0.06, '#2a2d30', [w + a, 0.145, z + s * 0.345], [Math.PI / 2, 0, 0], 8); }
  for (const s of [-1, 1]) {
    m.sorte = 7; m.boite(0.05, 0.05, 0.12, '#a9a698', [w + 0.765, 0.285, z + s * 0.225], [0, -s * 0.35, 0.25]).boite(0.03, 0.09, 0.09, '#4a0f0c', [w - 0.795, 0.335, z + s * 0.255], [0, s * 0.25, 0]).boite(0.05, 0.035, 0.06, '#3c2018', [w + 0.22, 0.45, z + s * 0.385]); m.sorte = 0;
    for (const x of [-0.13, 0.33, -0.52]) m.boite(0.006, 0.2, 0.004, '#120c0a', [w + x, 0.29, z + s * 0.3595]); for (const x of [-0.08, -0.44]) m.boite(0.05, 0.01, 0.012, '#8d9196', [w + x, 0.375, z + s * 0.358]);
  }
  m.rond(0.05, 0.07, 0.6, '#191b1d', [w + 0.8, 0.185, z], undefined, 0.02).rond(0.05, 0.07, 0.62, '#191b1d', [w - 0.8, 0.2, z], undefined, 0.02).boite(0.01, 0.045, 0.16, '#b0aa90', [w - 0.828, 0.21, z]).boite(0.012, 0.05, 0.26, '#0a0b0c', [w + 0.8, 0.27, z]);
}

export function ville() {
  const m = new Moule(), verre = new Moule();
  // le socle de la maquette : bitume, terre, cailloux
  m.boite(L + 0.3, 0.16, H + 0.3, '#17191c', [0, -0.12, 0]).boite(L + 0.1, 0.5, H + 0.1, '#2e2723', [0, -0.45, 0]).boite(L - 0.2, 0.3, H - 0.2, '#1f1b19', [0, -0.85, 0]);
  for (let i = 0; i < 26; i++) { const x = -7.6 + ((i * 3.7) % 15.2), y = -0.35 - ((i * 0.13) % 0.4); m.boule(0.07 + (i % 4) * 0.025, i % 3 ? '#4a443e' : '#5a534a', [x, y, i % 2 ? 6.04 : -6.04], [1.4, 0.9, 0.5]); }
  m.tube(0.12, 0.12, 1.2, '#4a4f54', [3.4, -0.5, 6.0], [0, 0, Math.PI / 2]).tube(0.17, 0.17, 0.12, '#5f656a', [2.8, -0.5, 6.0], [0, 0, Math.PI / 2]);

  // murs : une arête = un pan
  const pan = (x: number, z: number, long: boolean, k: string, vitrine: boolean, haut: number) => {
    const t = TEINTES[k], b = (w: number, h: number, d: number, col: string, dy: number, dl = 0, sorte = 0, av = 0) => { m.sorte = sorte; if (long) m.boite(w, h, d, col, [x + dl, dy, z + av]); else m.boite(d, h, w, col, [x + av, dy, z + dl]); m.sorte = 0; };
    if (vitrine) { // devanture en bois : soubassement à panneaux, montants, traverse, vitre
      b(1.02, 0.24, 0.12, t.bois, 0.12, 0, 3); b(1.04, 0.035, 0.17, t.bois, 0.255, 0, 3); b(1.02, 0.11, 0.13, t.bois, haut - 0.055, 0, 3); b(1.06, 0.03, 0.19, t.haut, haut + 0.01, 0, 4);
      for (const s of [-1, 1]) { b(0.075, haut, 0.15, t.bois, haut / 2, s * 0.47, 3); for (const f of [-1, 1]) { b(0.38, 0.13, 0.02, t.bois, 0.125, s * 0.215, 3, f * 0.065); } }
      b(0.028, haut - 0.34, 0.05, t.bois, haut / 2 + 0.06, 0, 3); b(0.9, 0.022, 0.05, t.bois, haut - 0.24, 0, 3);
      if (long) verre.boite(0.88, haut - 0.35, 0.012, '#8fa3a8', [x, haut / 2 + 0.08, z]); else verre.boite(0.012, haut - 0.35, 0.88, '#8fa3a8', [x, haut / 2 + 0.08, z]);
    } else { b(1.1, haut, 0.12, t.mur, haut / 2, 0, t.fait); b(1.11, 0.15, 0.145, '#5c5b57', 0.075, 0, 6); b(1.13, 0.035, 0.17, t.haut, haut + 0.017, 0, 4); }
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
        m.sorte = 3; for (const s of [-0.46, 0.46]) m.boite(0.09, 1.02, 0.13, t.bois, dy ? [px + s, 0.51, pz] : [px, 0.51, pz + s]);
        m.boite(dy ? 1.04 : 0.15, 0.09, dy ? 0.15 : 1.04, t.bois, [px, 1.05, pz]); m.sorte = 6;
        m.boite(dy ? 0.8 : 0.34, 0.015, dy ? 0.34 : 0.8, '#6a6963', [px, 0.012, pz]); m.sorte = 0;
      }
    }
  }
  // stores de toile au-dessus des vitrines : ils pendent, avec un lambrequin et deux bras de fer
  for (const [x0, x1, col] of [[0, 1.5, '#5a2219'], [7, 9.5, '#22382e']] as const) {
    for (let x = x0, i = 0; x <= x1; x += 0.25, i++) { const X = wx(x) - 0.25, Z = wz(2) + 0.55, t = i % 2 ? '#6d675b' : col, creux = 0.02 * Math.sin((i / ((x1 - x0) * 4)) * Math.PI * 3); let h = 0.95, q = Z + 0.02; for (let k = 0; k < 5; k++) { const a = 0.34 + k * 0.08 + creux; m.boite(0.252, 0.012, 0.098, t, [X, h - Math.sin(a) * 0.046, q + Math.cos(a) * 0.046], [a, 0, 0]); h -= Math.sin(a) * 0.092; q += Math.cos(a) * 0.092; } m.boite(0.25, 0.085, 0.012, t, [X, h - 0.036, q], [0.05, 0, (i % 3 - 1) * 0.03]); }
    for (const x of [x0 - 0.36, x1 - 0.14]) m.os([wx(x), 0.62, wz(2) + 0.56], [wx(x), 0.72, wz(2) + 0.98], 0.01, '#17191b');
  }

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
    if (quoi === 'arbre') arbreMort(m, x, z, cx * 7 + cy);
    if (quoi === 'voiture') voiture(m, x + 0.5, z);
    if (quoi === 'camion') {
      const w = x + 0.5; m.sorte = 7; m.rond(1.25, 0.8, 0.8, '#5c6064', [w - 0.24, 0.58, z], undefined, 0.05).rond(0.5, 0.56, 0.76, '#27344a', [w + 0.62, 0.44, z], undefined, 0.1).rond(0.2, 0.2, 0.66, '#14191f', [w + 0.8, 0.55, z]).boite(1.27, 0.12, 0.82, '#27344a', [w - 0.24, 0.42, z]);
      for (const a of [-0.55, 0.55]) for (const b of [-0.36, 0.36]) m.tube(0.17, 0.17, 0.13, '#0f1012', [w + a, 0.17, z + b], [Math.PI / 2, 0, 0]);
      for (const b of [-0.25, 0.25]) m.boule(0.06, '#8f8a78', [w + 0.86, 0.32, z + b]);
      m.sorte = 0;
    }
    if (quoi === 'transfo') m.rond(0.8, 1.0, 0.6, '#3f4d46', [x, 0.52, z], undefined, 0.05).rond(0.88, 0.08, 0.68, '#2b3631', [x, 1.05, z]).boite(0.02, 0.8, 0.02, '#1d2622', [x, 0.5, z + 0.305]).boite(0.3, 0.26, 0.02, '#a5823a', [x - 0.19, 0.4, z + 0.31]).os([x - 0.16, 0.49, z + 0.325], [x - 0.22, 0.4, z + 0.325], 0.014, NOIRCI).os([x - 0.22, 0.4, z + 0.325], [x - 0.15, 0.4, z + 0.325], 0.014, NOIRCI).os([x - 0.15, 0.4, z + 0.325], [x - 0.2, 0.31, z + 0.325], 0.014, NOIRCI).tube(0.05, 0.05, 0.16, '#8f8d88', [x - 0.2, 1.16, z]).tube(0.05, 0.05, 0.16, '#8f8d88', [x + 0.2, 1.16, z]);
  }
  for (const l of LAMPES) { // fonte moulurée, lanterne à quatre montants
    const x = wx(l.x) - 0.4, z = wz(l.y) - 0.38, f = '#1c2022'; m.sorte = 0;
    m.tour([[0, 0], [0.12, 0], [0.12, 0.05], [0.095, 0.07], [0.085, 0.16], [0.06, 0.2], [0.066, 0.23], [0.038, 0.27], [0.03, 0.6], [0.045, 0.63], [0.03, 0.66], [0.022, 1.3], [0.04, 1.34], [0.026, 1.37], [0.05, 1.42], [0.085, 1.45], [0.085, 1.465], [0, 1.465]], f, [x, 0, z]);
    for (let a = 0; a < 4; a++) { const u = a * 1.571 + 0.785; m.os([x + Math.cos(u) * 0.075, 1.46, z + Math.sin(u) * 0.075], [x + Math.cos(u) * 0.12, 1.75, z + Math.sin(u) * 0.12], 0.007, f); }
    m.ajoute(new THREE.CylinderGeometry(0.03, 0.155, 0.1, 8), f, [x, 1.8, z]).ajoute(new THREE.CylinderGeometry(0.006, 0.03, 0.08, 6), f, [x, 1.89, z]).os([x - 0.11, 1.3, z], [x + 0.11, 1.3, z], 0.009, f);
  }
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
