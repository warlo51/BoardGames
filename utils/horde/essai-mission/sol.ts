// Le sol des plateaux : un plan d'ensemble (allées, trottoirs, cercles, jardin) posé en rangées continues, jamais au hasard.
import * as THREE from 'three';
import { sculpte } from '../sculpture';
import type { Biome } from './biomes';
import type { Plateau as Plan, Pose } from './plateaux';
/** Le sol ne couvre que la rue : les étages rangés à droite de la grille ont leur propre plancher. */
type Plateau = Plan & { lg: number };

type Zone = 'cour' | 'allee' | 'alleeNS' | 'trottoir' | 'bois' | 'carreau' | 'herbe' | 'eau' | Nature;
/** Terrains sans pavés : ils se fondent les uns dans les autres (voir `terrain`). */
type Nature = 'pre' | 'mousse' | 'rive' | 'roche' | 'friche' | 'sentier' | 'lac';
const NATURE: Record<Nature, string> = { pre: '5C6B34', mousse: '3A4A2C', rive: '7A7350', roche: '77726A', friche: '59594A', sentier: '7C6648', lac: '5A5440' }, MILIEU: Record<Exclude<Biome, 'ville'>, Nature> = { foret: 'mousse', lac: 'rive', campagne: 'pre', carriere: 'roche', ruines: 'friche' };
const nature = (q?: Zone): q is Nature => !!q && q in NATURE;
/** Sols intérieurs et jardin : de vrais objets, posés par `decor()`. */
export const SOLS: Record<string, Zone> = { 'sol-plancher': 'bois', 'sol-carrelage': 'carreau', 'sol-herbe': 'herbe' };
const TEINTE: Record<Exclude<Zone, 'eau' | Nature> | 'bordure' | 'rond', string> = { cour: '636A6B', allee: '7F7767', alleeNS: '7F7767', trottoir: '767C7B', bois: '6B4224', carreau: '9C9281', herbe: '5E6440', bordure: '938C7D', rond: '7A7469' };
const dans = (r: number[], x: number, z: number) => x > r[0] && x < r[2] && z > r[1] && z < r[3];

function zones(P: Plateau, poses: Pose[]) {
  const Z: Zone[] = []; for (let z = 0; z < P.h; z++) for (let x = 0; x < P.lg; x++) { const a = P.sol.allees.find((r) => dans(r, x + 0.5, z + 0.5)); Z.push(a ? (a[3] - a[1] > a[2] - a[0] ? 'alleeNS' : 'allee') : P.sol.trottoirs.some((r) => dans(r, x + 0.5, z + 0.5)) ? 'trottoir' : 'cour'); }
  for (const { biome, r } of P.sol.milieux ?? []) for (let z = r[1]; z < r[3]; z++) for (let x = r[0]; x < r[2]; x++) { const i = z * P.lg + x; Z[i] = Z[i].startsWith('allee') ? 'sentier' : MILIEU[biome as Exclude<Biome, 'ville'>]; }
  for (const [x, z] of P.sol.lac ?? []) Z[z * P.lg + x] = 'lac';
  for (const [g, l] of [['bois', P.sol.parquets], ['carreau', P.sol.carreaux], ['eau', P.sol.eau]] as const) for (const [a, b, c, d] of l ?? []) for (let z = b; z < d; z++) for (let x = a; x < c; x++) Z[z * P.lg + x] = g;
  for (const [id, x, z] of poses) if (SOLS[id]) for (const a of [-1, 0]) for (const b of [-1, 0]) Z[(z + b) * P.lg + x + a] = SOLS[id];
  return (x: number, z: number): Zone | undefined => (x < 0 || z < 0 || x >= P.lg || z >= P.h ? undefined : Z[Math.floor(z) * P.lg + Math.floor(x)]);
}
/** Rassemble les pierres de même taille et de même teinte en un seul dessin. */
function lots(mat: THREE.Material, fin: THREE.Material) {
  const L = new Map<string, { f: () => THREE.BufferGeometry; m: THREE.Matrix4[] }>(), o = new THREE.Object3D(); let n = 0;
  return {
    pierre(genre: keyof typeof TEINTE, long: number, large: number, x: number, z: number, y = 0, tour = 0, nuance = (n = (n * 7 + 3) % 5) % 3, matiere = 8) {
      const cle = [genre, long.toFixed(3), large.toFixed(3), nuance, matiere].join();
      if (!L.has(cle)) L.set(cle, { m: [], f: () => {
        const g0 = new THREE.Group(), nb = genre === 'bois' ? 3 : 1; for (let i = 0; i < nb; i++) { const b = new THREE.Mesh(new THREE.BoxGeometry(long, 0.12, large / nb - (nb > 1 ? 0.008 : 0)), new THREE.MeshBasicMaterial({ name: genre === 'bois' ? TEINTE.bois : '6E706C' })); b.position.set(0, -0.06, (i - (nb - 1) / 2) * large / nb); g0.add(b); }
        const g = sculpte(g0), t = g.attributes.teinte, c = new THREE.Color(`#${TEINTE[genre]}`).multiplyScalar(0.92 + nuance * 0.08); if (genre !== 'bois') for (let i = 0; i < t.count; i++) t.setXYZW(i, c.r, c.g, c.b, matiere); return g;
      } });
      o.position.set(x, y, z); o.rotation.y = tour; o.updateMatrix(); L.get(cle)!.m.push(o.matrix.clone());
    },
    dessine() { return [...L.values()].flatMap(({ f, m }) => { const g = f(), a = new THREE.InstancedMesh(g, mat, m.length); m.forEach((q, i) => a.setMatrixAt(i, q)); a.computeBoundingSphere(); a.receiveShadow = true; const b = new THREE.InstancedMesh(g, fin, m.length); b.instanceMatrix = a.instanceMatrix; b.boundingSphere = a.boundingSphere; b.renderOrder = -1; return [a, b] as THREE.Object3D[]; }); },
  };
}

/** Sol normal : rangées décalées comme de vrais pavés, bordures entre les zones, cercles autour des points forts. */
export function solPave(P0: Plan, poses: Pose[], mat: THREE.Material, fin: THREE.Material) {
  const P = { ...P0, lg: P0.lg ?? P0.l }, Z = zones(P, poses), S = lots(mat, fin), J = 0.02, rond = (x: number, z: number, marge = 0) => P.sol.ronds.some((r) => Math.hypot(x - r.x, z - r.z) < r.r + marge);
  // [longueur, largeur] d'une pierre ; `droit` : les rangées suivent l'axe nord-sud
  const pose = (genre: Exclude<Zone, 'eau' | Nature>, long: number, large: number, droit: boolean) => {
    const U = droit ? P.h : P.lg, V = droit ? P.lg : P.h, ou = (u: number, v: number): [number, number] => (droit ? [v, u] : [u, v]), d = long / 2, nu = Math.round(U / d), nv = Math.round(V / large), ici = (i: number, j: number) => { if (i < 0 || i >= nu) return false; const [x, z] = ou((i + 0.5) * d, (j + 0.5) * large); return Z(x, z) === genre; };
    for (let j = 0; j < nv; j++) for (let i = -(j % 2); i < nu; i += 2) {
      const a = ici(i, j), b = ici(i + 1, j); if (!a && !b) continue; const c = a && b ? i + 1 : a ? i + 0.5 : i + 1.5, l = a && b ? long : d, [x, z] = ou(c * d, (j + 0.5) * large);
      if (!rond(x, z, -0.35)) S.pierre(genre, l - J, large - J, x, z, 0, droit ? Math.PI / 2 : 0, (i * 3 + j * 5 + 99) % 7 % 3);
    }
  };
  pose('cour', 0.5, 1 / 3, false); pose('allee', 1 / 3, 0.25, true); pose('alleeNS', 1 / 3, 0.25, false); pose('trottoir', 1, 0.5, false); if (P.sol.parquets) { pose('bois', 1.5, 0.5, false); pose('carreau', 0.5, 0.25, false); }
  const dedans = (q?: Zone) => !q || q === 'bois' || q === 'carreau', borde = (a: Zone | undefined, b: Zone | undefined) => a !== b && !(nature(a) && nature(b)) && !(nature(a) && !b) && !(nature(b) && !a) && !dedans(a) && !dedans(b) && !(a!.startsWith('allee') && b!.startsWith('allee'));
  for (let z = 0; z < P.h; z++) for (let x = 0; x < P.lg; x++) { const q = Z(x, z); if (borde(q, Z(x + 1, z)) && !rond(x + 1, z + 0.5, -0.2)) S.pierre('bordure', 1 - J, 0.15, x + 1, z + 0.5, 0.012, Math.PI / 2); if (borde(q, Z(x, z + 1)) && !rond(x + 0.5, z + 1, -0.2)) S.pierre('bordure', 1 - J, 0.15, x + 0.5, z + 1, 0.012); }
  for (const { x, z, r } of P.sol.ronds) {
    const rangs = Math.round((r - 0.3) / 0.3), cercle = (genre: 'rond' | 'bordure', ra: number, long: number, large: number, y: number, k: number) => { const n = Math.round(2 * Math.PI * ra / long); for (let i = 0; i < n; i++) { const a = (i + (k % 2) / 2) * 2 * Math.PI / n; S.pierre(genre, 2 * Math.PI * (ra - large / 2) / n - J * 0.6, large - J, x + Math.cos(a) * ra, z + Math.sin(a) * ra, y, -a + Math.PI / 2, genre === 'rond' ? (k % 2 ? 0 : 2) : 1); } };
    for (let k = 0; k < rangs; k++) cercle('rond', r - 0.15 - k * 0.3, 0.36, 0.3, 0.014, k); cercle('bordure', r + 0.09, 0.5, 0.2, 0.02, 0);
  }
  const lit = new THREE.Mesh(new THREE.PlaneGeometry(P.lg, P.h).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#23282a', roughness: 1 })); lit.position.set(P.lg / 2, P.sol.lac?.length ? -0.38 : -0.03, P.h / 2); lit.receiveShadow = true;
  return [...S.dessine(), ...terrain(P, Z, mat), lit];
}

/** Terre, herbe, roche et rives : une seule nappe souple dont les couleurs se fondent d'un milieu à l'autre, creusée sous le lac. Elle déborde un peu du plateau. `eauSeule` : sous les dalles du quadrillage, on ne garde que le lac. */
function terrain(P: Plateau, Z: ReturnType<typeof zones>, mat: THREE.Material, eauSeule = false): THREE.Object3D[] {
  const N = 3, M = 2, LX = (P.lg + 2 * M) * N + 1, h2 = (x: number, z: number) => { const s = Math.sin(x * 127.1 + z * 311.7) * 43758.5453; return s - Math.floor(s); }, bruit = (x: number, z: number) => { const i = Math.floor(x), j = Math.floor(z), f = x - i, g = z - j, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g); return (h2(i, j) * (1 - u) + h2(i + 1, j) * u) * (1 - v) + (h2(i, j + 1) * (1 - u) + h2(i + 1, j + 1) * u) * v; };
  const ici = (x: number, z: number) => Z(Math.max(0.01, Math.min(P.lg - 0.01, x)), Math.max(0.01, Math.min(P.h - 0.01, z))), teintes = Object.fromEntries(Object.entries(NATURE).map(([k, v]) => [k, new THREE.Color(`#${v}`)])) as Record<Nature, THREE.Color>, pos: number[] = [], nor: number[] = [], tei: number[] = [], loc: number[] = [], index: number[] = [], sommet = new Map<number, number>();
  const AUTOUR = [[0, 0], [0.42, 0.1], [-0.42, -0.1], [0.1, -0.42], [-0.1, 0.42]], creux = (x: number, z: number) => { let n = 0; for (const [a, b] of AUTOUR) n += +(ici(x + a * 1.1, z + b * 1.1) === 'lac'); return n / 5; }, haut = (x: number, z: number) => (bruit(x * 1.7, z * 1.7) - 0.5) * 0.034 - 0.006 - 0.34 * creux(x, z) ** 1.5;
  const point = (i: number, j: number) => {
    const k = j * LX + i, deja = sommet.get(k); if (deja !== undefined) return deja; const x = i / N - M, z = j / N - M, dx = (bruit(x * 1.3 + 9, z * 1.3) - 0.5) * 0.9, dz = (bruit(x * 1.3, z * 1.3 + 5) - 0.5) * 0.9, c = new THREE.Color(0, 0, 0); let n = 0;
    for (const [a, b] of AUTOUR) { const q = ici(x + a + dx, z + b + dz); if (nature(q)) { c.add(teintes[q]); n++; } } if (!n) { const q = ici(x, z); c.copy(teintes[nature(q) ? q : 'friche']); n = 1; } c.multiplyScalar(1 / n); const d = Math.hypot(Math.max(0, -x, x - P.lg), Math.max(0, -z, z - P.h)); if (d > 0) c.lerp(new THREE.Color(0.002, 0.003, 0.004), Math.min(1, Math.max(0, d - 0.35 - bruit(x * 2, z * 2) * 0.5) / 0.9));
    const e = 0.2, v = new THREE.Vector3(haut(x - e, z) - haut(x + e, z), 2 * e, haut(x, z - e) - haut(x, z + e)).normalize(); pos.push(x, haut(x, z), z); nor.push(v.x, v.y, v.z); tei.push(c.r, c.g, c.b, 10); loc.push(x, z, 0); sommet.set(k, pos.length / 3 - 1); return pos.length / 3 - 1;
  };
  const dehors = (x: number, z: number) => x < 0 || z < 0 || x >= P.lg || z >= P.h;
  for (let j = 0; j < (P.h + 2 * M) * N; j++) for (let i = 0; i < LX - 1; i++) { const x = (i + 0.5) / N - M, z = (j + 0.5) / N - M, q = ici(x, z); if (!nature(q) || (eauSeule && creux(x, z) < 0.2)) continue; if (dehors(x, z)) { const d = Math.hypot(Math.max(0, -x, x - P.lg), Math.max(0, -z, z - P.h)); if (d > 1.9) continue; } const a = point(i, j), b = point(i + 1, j), c = point(i, j + 1), d = point(i + 1, j + 1); index.push(a, c, b, b, c, d); }
  if (!index.length) return []; const nappe = (p: number[], n: number[], t: number[], l: number[], ix: number[]) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); g.setAttribute('teinte', new THREE.Float32BufferAttribute(t, 4)); g.setAttribute('loc', new THREE.Float32BufferAttribute(l, 3)); g.setIndex(ix); const m = new THREE.Mesh(g, mat); m.receiveShadow = true; return m; };
  const R: THREE.Object3D[] = [nappe(pos, nor, tei, loc, index)];
  // l'eau : un plan sous le niveau de la berge, clair au bord et sombre au large
  const E = { p: [] as number[], n: [] as number[], t: [] as number[], l: [] as number[], i: [] as number[] }, vus = new Map<string, number>(), eau = (x: number, z: number) => { const k = `${x},${z}`; if (!vus.has(k)) { const c = creux(x, z); E.p.push(x, -0.055, z); E.n.push(0, 1, 0); const d = Math.max(0, -x, x - P.lg, -z, z - P.h), f = 1 - Math.min(1, d / 1.2); E.t.push((0.10 - c * 0.05) * f, (0.24 - c * 0.08) * f, (0.27 - c * 0.06) * f, 11); E.l.push(x, z, 0); vus.set(k, E.p.length / 3 - 1); } return vus.get(k)!; };
  for (let z = -M; z < P.h + M; z += 0.5) for (let x = -M; x < P.lg + M; x += 0.5) if (creux(x + 0.25, z + 0.25) > 0 && !(dehors(x + 0.25, z + 0.25) && Math.max(-x, x + 0.5 - P.lg, -z, z + 0.5 - P.h) > 1) && nature(ici(x + 0.25, z + 0.25))) { const a = eau(x, z), b = eau(x + 0.5, z), c = eau(x, z + 0.5), d = eau(x + 0.5, z + 0.5); E.i.push(a, c, b, b, c, d); }
  if (E.i.length) R.push(nappe(E.p, E.n, E.t, E.l, E.i)); if (eauSeule) return R;
  // touffes d'herbe et cailloux, semés selon le terrain
  const o = new THREE.Object3D(), brins: [THREE.Matrix4, THREE.Color][] = [], pierres: [THREE.Matrix4, THREE.Color][] = [], dose: Record<Nature, [number, number]> = { pre: [7, 0.3], mousse: [5, 0.4], rive: [3, 1.2], roche: [0.3, 3], friche: [3, 1], sentier: [0.5, 0.8], lac: [0, 0] };
  for (let z = -1; z < P.h + 1; z++) for (let x = -1; x < P.lg + 1; x++) { const q = ici(x + 0.5, z + 0.5); if (!nature(q)) continue; for (const [s, l] of [[0, brins], [1, pierres]] as const) for (let k = 0; k < dose[q][s]; k++) { if (k + 1 > dose[q][s] && h2(x + 3.1, z + s * 7.7) > dose[q][s] - k) continue; const a = h2(x * 3.7 + k, z * 1.9 + s), b = h2(x * 1.3 + s, z * 4.1 + k), c = h2(a * 91, b * 57); if (creux(x + a, z + b) > 0) continue; o.position.set(x + a, haut(x + a, z + b) - 0.005, z + b); o.rotation.set(0, c * 6.3, 0); o.scale.setScalar(s ? 0.03 + c * 0.05 : 0.7 + c * 0.7); if (s) o.scale.y *= 0.6; o.updateMatrix(); l.push([o.matrix.clone(), teintes[q === 'sentier' && !s ? 'pre' : q].clone().multiplyScalar(s ? 1.1 + c * 0.5 : 1 + c * 0.7)]); } }
  const touffe = new THREE.BufferGeometry(), f: number[] = []; for (let i = 0; i < 5; i++) { const a = i * 1.26, r = 0.05, x = Math.cos(a), z = Math.sin(a), t = 0.10 + (i % 3) * 0.03; f.push(x * r - z * 0.014, 0, z * r + x * 0.014, x * r + z * 0.014, 0, z * r - x * 0.014, x * (r + 0.05), t, z * (r + 0.05)); f.push(...f.slice(-9, -6), ...f.slice(-3), ...f.slice(-6, -3)); } touffe.setAttribute('position', new THREE.Float32BufferAttribute(f, 3)); touffe.setAttribute('normal', new THREE.Float32BufferAttribute(f.map((_, i) => (i % 3 === 1 ? 1 : 0)), 3));
  const caillou = new THREE.IcosahedronGeometry(1, 0);
  // une teinte par objet : les couleurs vont dans la géométrie, en quelques tons, pour garder la même matière
  for (const [g, l, m] of [[touffe, brins, 10], [caillou, pierres, 8]] as const) { const tons = new Map<string, THREE.Matrix4[]>(); for (const [w, c] of l) { const k = [c.r, c.g, c.b].map((v) => Math.round(v * 24) / 24 || 0.02).join(); tons.get(k)?.push(w) ?? tons.set(k, [w]); } for (const [k, w] of tons) { const q = g.clone(), n = q.attributes.position.count, [r, v, b] = k.split(',').map(Number); q.setAttribute('teinte', new THREE.Float32BufferAttribute(Array.from({ length: n }, () => [r, v, b, m]).flat(), 4)); q.setAttribute('loc', q.attributes.position.clone()); const a = new THREE.InstancedMesh(q, mat, w.length); w.forEach((e, i) => a.setMatrixAt(i, e)); a.computeBoundingSphere(); a.receiveShadow = true; R.push(a); } }
  return R;
}

/** Sol « quadrillage » : une dalle par case, aux couleurs du même plan. Les joints SONT le quadrillage, aucune ligne n'est dessinée par-dessus. */
export function solDalles(P0: Plan, poses: Pose[], mat: THREE.Material, fin: THREE.Material) {
  const P = { ...P0, lg: P0.lg ?? P0.l }, Z = zones(P, poses), S = lots(mat, fin); for (let z = 0; z < P.h; z++) for (let x = 0; x < P.lg; x++) { const q = Z(x, z)!; if (q === 'eau' || q === 'lac') continue; if (nature(q)) { S.pierre(q === 'sentier' ? 'allee' : 'herbe', 0.96, 0.96, x + 0.5, z + 0.5, 0, 0, (x * 2 + z) % 3, 7); continue; } const c = q === 'herbe' ? 0.975 : 0.96; S.pierre(q, c, c, x + 0.5, z + 0.5, 0, 0, (x * 2 + z) % 3, 7); }
  return [...S.dessine(), ...(P.sol.lac?.length ? terrain(P, Z, mat, true) : [])];
}

/** Le plancher d'un étage, en lames décalées. */
export function plancher([x, z, l, h]: number[], y: number, mat: THREE.Material, fin: THREE.Material) {
  const S = lots(mat, fin); for (let j = 0; j < h * 2; j++) for (let i = -(j % 2) * 0.75; i < l; i += 1.5) { const a = Math.max(0, i), b = Math.min(l, i + 1.5); S.pierre('bois', b - a - 0.02, 0.48, x + (a + b) / 2, z + j * 0.5 + 0.25, y, 0, (Math.round(i * 2) + j * 5 + 99) % 7 % 3); } return S.dessine();
}
