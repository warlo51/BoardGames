// Dés physiques : le résultat vient des règles, le lancer est une vraie chute calculée (gravité, rebonds, frottement),
// puis les faces sont numérotées pour que la bonne finisse au-dessus. Plusieurs lancers sont essayés d'avance, pour rouler sur un sol dégagé.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { H, L, X, Z, caseReelle, libreDecor, voisines } from './regles';
import { HAUTEUR } from './quartiers';

const COTE = 0.62, A = COTE / 2, SOL = 0.02, PAS = 1 / 240, G = 13;
export interface Lancer { cle: string | number; de: THREE.Vector3; vers: THREE.Vector3; face: number; heros: boolean; bien: boolean }
interface Trace { p: Float32Array; q: Float32Array; n: number; haut: THREE.Vector3; prix: number }
interface De { l: Lancer; o: THREE.Group; m: THREE.MeshStandardMaterial[]; trace: Trace; t: number; retard: number; pose: boolean; part: number; fini: () => void }

const COINS = [-1, 1].flatMap((x) => [-1, 1].flatMap((y) => [-1, 1].map((z) => new THREE.Vector3(x * A, y * A, z * A))));
/** Une chute complète, image par image (60 par seconde). `null` si le dé ne finit pas à plat. */
export function chute(depart: THREE.Vector3, v: THREE.Vector3, w: THREE.Vector3, q0: THREE.Quaternion): Omit<Trace, 'prix'> | null {
  const p = depart.clone(), q = q0.clone(), P: number[] = [], Q: number[] = [], r = new THREE.Vector3(), c = new THREE.Vector3(), j = new THREE.Vector3(), dq = new THREE.Quaternion(), I = COTE * COTE / 6; let calme = 0;
  v = v.clone(); w = w.clone();
  for (let i = 0; i < 640; i++) {
    if (i % 4 === 0) { P.push(p.x, p.y, p.z); Q.push(q.x, q.y, q.z, q.w); }
    v.y -= G * PAS; let fond = 0;
    for (const k of COINS) {
      r.copy(k).applyQuaternion(q); const y = p.y + r.y - SOL; if (y >= 0) continue; fond = Math.min(fond, y); c.crossVectors(w, r).add(v); if (c.y >= 0) continue;
      const kn = 1 + (r.x * r.x + r.z * r.z) / I, n = -(1 + (c.y < -0.7 ? 0.38 : 0)) * c.y / kn, g = Math.hypot(c.x, c.z), f = g > 1e-5 ? Math.min(0.42 * n, g / (1 + r.lengthSq() / I)) / g : 0;
      j.set(-c.x * f, n, -c.z * f); v.add(j); w.add(c.crossVectors(r, j).divideScalar(I));
    }
    p.addScaledVector(v, PAS); p.y -= fond * 0.35; const a = w.length(); if (a > 1e-6) q.premultiply(dq.setFromAxisAngle(r.copy(w).divideScalar(a), a * PAS)).normalize();
    if (fond < 0) { v.multiplyScalar(0.9985); w.multiplyScalar(0.997); } calme = v.lengthSq() < 0.02 && w.lengthSq() < 0.12 ? calme + 1 : 0; if (calme > 24) break;
  }
  let haut = new THREE.Vector3(), mieux = -1; for (const e of [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]]) { const x = new THREE.Vector3(...e as [number, number, number]), y = x.clone().applyQuaternion(q).y; if (y > mieux) { mieux = y; haut = x; } }
  if (mieux < 0.985 || calme < 1) return null; const net = q.clone().premultiply(new THREE.Quaternion().setFromUnitVectors(haut.clone().applyQuaternion(q), new THREE.Vector3(0, 1, 0))); P.push(p.x, SOL + A, p.z); Q.push(net.x, net.y, net.z, net.w);
  return { p: new Float32Array(P), q: new Float32Array(Q), n: P.length / 3, haut };
}
/** Ce que coûte un trajet : décor, murs, figurines et autres dés traversés, ou arrivée cachée. */
function prix(t: Omit<Trace, 'prix'>, gens: THREE.Vector3[], des: THREE.Vector3[], vers: THREE.Vector3, niveau: number): number {
  let s = 0, avant = -1; const n = t.n - 1, x = t.p[3 * n], z = t.p[3 * n + 2];
  for (let i = 0; i < t.n; i += 2) { const a = t.p[3 * i], b = t.p[3 * i + 1], d = t.p[3 * i + 2]; if (caseReelle(a - 0.35, d - 0.35, niveau) < 0 || caseReelle(a + 0.35, d + 0.35, niveau) < 0) return 1e4; const c = caseReelle(a, d, niveau); if (b < 1 && !libreDecor(c)) s += 6; if (b < 1.5 && avant >= 0 && c !== avant && (X(c) === X(avant) || Z(c) === Z(avant)) && !voisines(avant).includes(c)) s += 60; avant = c; if (i > 6 && b < 0.9) for (const g of gens) if (Math.hypot(g.x - a, g.z - d) < 0.55) s += 1.5; }
  for (const g of gens) { const e = Math.hypot(g.x - x, g.z - z); if (e < 0.72) s += 40; if (g.z > z && g.z - z < 1.5 && Math.abs(g.x - x) < 0.5) s += 9; } for (const g of des) if (Math.hypot(g.x - x, g.z - z) < COTE * 1.45) s += 45;
  const c = caseReelle(x, z, niveau); if (!libreDecor(c)) s += 60; if (Z(c) + 1 < H && !libreDecor(c + L)) s += 30; return s + Math.hypot(x - vers.x, z - vers.z) * 1.2;
}
/** Points peints sur les six faces. L'axe +x porte 2, -x 5, +y 1, -y 6, +z 3, -z 4 : les faces opposées font sept. */
const VALEURS = [2, 5, 1, 6, 3, 4], AXES: Record<number, THREE.Vector3> = { 2: new THREE.Vector3(1, 0, 0), 5: new THREE.Vector3(-1, 0, 0), 1: new THREE.Vector3(0, 1, 0), 6: new THREE.Vector3(0, -1, 0), 3: new THREE.Vector3(0, 0, 1), 4: new THREE.Vector3(0, 0, -1) };
function peintFace(n: number, heros: boolean) {
  const t = 128, dessin = (lueur: boolean) => { const k = document.createElement('canvas'); k.width = k.height = t; const x = k.getContext('2d')!; x.fillStyle = lueur ? '#000' : heros ? '#e6d3ab' : '#1d1a26'; x.fillRect(0, 0, t, t);
    if (!lueur) { for (let i = 0; i < 260; i++) { x.fillStyle = heros ? (i % 2 ? '#fff3d024' : '#7a552822') : (i % 2 ? '#5d517a26' : '#0000002e'); x.beginPath(); x.ellipse(Math.random() * t, Math.random() * t, 3 + Math.random() * 14, 2 + Math.random() * 4, Math.random() * 3, 0, 7); x.fill(); } x.strokeStyle = heros ? '#9a7038' : '#4a3a78'; x.lineWidth = 7; x.strokeRect(5, 5, t - 10, t - 10); }
    const B = 32, C = 64, D = 96, P: Record<number, [number, number][]> = { 1: [[C, C]], 2: [[B, B], [D, D]], 3: [[B, B], [C, C], [D, D]], 4: [[B, B], [D, B], [B, D], [D, D]], 5: [[B, B], [D, B], [C, C], [B, D], [D, D]], 6: [[B, B], [B, C], [B, D], [D, B], [D, C], [D, D]] };
    for (const [a, b] of P[n]) { x.beginPath(); x.arc(a, b, n === 1 ? 17 : 12.5, 0, 7); x.fillStyle = heros ? (n === 6 ? '#c96a08' : '#251a12') : '#b99cff'; x.fill(); } const m = new THREE.CanvasTexture(k); m.colorSpace = THREE.SRGBColorSpace; m.anisotropy = 4; return m; };
  return { map: dessin(false), lueur: dessin(true) };
}
export function creerDes(scene: THREE.Scene) {
  const forme = new RoundedBoxGeometry(COTE, COTE, COTE, 4, 0.085), faces = [true, false].map((h) => VALEURS.map((n) => peintFace(n, h))), vivants = new Set<De>(), a = new THREE.Vector3(), q1 = new THREE.Quaternion(), q2 = new THREE.Quaternion();
  const retire = (d: De) => { scene.remove(d.o); d.m.forEach((m) => m.dispose()); vivants.delete(d); if (!d.pose) d.fini(); };
  return {
    /** Lance une poignée de dés. Se termine quand le dernier est immobile. */
    async lance(lots: Lancer[], gens: THREE.Vector3[]) {
      const arrivees = [...vivants].map((d) => d.o.position.clone()), H0 = Math.random;
      await Promise.all(lots.map((l, i) => new Promise<void>((fini) => {
        const dir = Math.atan2(l.vers.x - l.de.x, l.vers.z - l.de.z), milieu = l.de.clone().lerp(l.vers, 0.6); let mieux: Trace | null = null; const niveau = Math.round(Math.min(l.de.y, l.vers.y) / HAUTEUR);
        for (let k = 0; k < 70 && !(mieux && mieux.prix < 3); k++) {
          const ecart = (H0() - 0.5) * Math.min(6.28, 1 + k * 0.12), f = 1.1 + H0() * 2.2, s = Math.sin(dir + ecart), c = Math.cos(dir + ecart), t = chute(a.set(l.de.x + s * 0.3, 1.15, l.de.z + c * 0.3), new THREE.Vector3(s * f, 1.7 + H0(), c * f), new THREE.Vector3(c * (6 + H0() * 8), (H0() - 0.5) * 9, -s * (6 + H0() * 8)), q1.set(H0() - 0.5, H0() - 0.5, H0() - 0.5, H0() - 0.5).normalize());
          if (t) { const p = prix(t, gens, arrivees, milieu, niveau); if (!mieux || p < mieux.prix) mieux = { ...t, prix: p }; }
        }
        if (!mieux) return fini(); const n = mieux.n - 1; arrivees.push(new THREE.Vector3(mieux.p[3 * n], 0, mieux.p[3 * n + 2]));
        const m = faces[l.heros ? 0 : 1].map((x) => new THREE.MeshStandardMaterial({ map: x.map, emissiveMap: l.heros ? x.map : x.lueur, emissive: '#ffffff', emissiveIntensity: l.heros ? 0.3 : 0.55, roughness: 0.55 })), corps = new THREE.Mesh(forme, m), o = new THREE.Group(); corps.castShadow = corps.receiveShadow = true;
        corps.quaternion.setFromUnitVectors(AXES[l.face], mieux.haut); o.add(corps); o.visible = false; scene.add(o); if (mieux.prix < 1e4) o.userData.y = niveau * HAUTEUR; vivants.add({ l, o, m, trace: mieux, t: 0, retard: i * 0.07, pose: false, part: 0, fini });
      })));
    },
    ou: (cle: string | number) => { const d = [...vivants].find((x) => x.l.cle === cle && !x.part); return d ? d.o.position.clone() : null; },
    /** Ramasse un dé, ou tous. */
    ramasse(cle?: string | number) { for (const d of vivants) if (cle === undefined || d.l.cle === cle) d.part ||= 0.001; },
    maj(dt: number) {
      for (const d of [...vivants]) {
        if (d.retard > 0) { d.retard -= dt; continue; } d.o.visible = true; d.t += dt; const T = d.trace, x = d.t * 60, i = Math.min(T.n - 1, Math.floor(x)), k = Math.min(T.n - 1, i + 1), f = Math.min(1, x - i);
        d.o.position.fromArray(T.p, 3 * i).lerp(a.fromArray(T.p, 3 * k), f); d.o.position.y += d.o.userData.y ?? 0; d.o.quaternion.copy(q1.fromArray(T.q, 4 * i)).slerp(q2.fromArray(T.q, 4 * k), f);
        if (!d.pose && x >= T.n - 1) { d.pose = true; if (d.l.bien) d.m.forEach((m) => m.emissive.set(d.l.heros ? '#ffd27a' : '#ffffff')); d.fini(); }
        if (d.pose) { const s = Math.min(1, (x - T.n) / 14), base = d.l.heros ? 0.3 : 0.55; for (const m of d.m) m.emissiveIntensity = base + (d.l.bien ? 0.75 : -0.14) * Math.sin(Math.max(0, s) * Math.PI / 2); }
        if (d.part) { d.part += dt * 4; d.o.scale.setScalar(Math.max(0.01, 1 - d.part)); if (d.part >= 1) retire(d); }
      }
    },
    vide() { for (const d of [...vivants]) retire(d); }, vivants,
    detruire() { this.vide(); forme.dispose(); faces.flat().forEach((f) => { f.map.dispose(); f.lueur.dispose(); }); },
  };
}
