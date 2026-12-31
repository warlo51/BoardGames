// Le sol des plateaux : un plan d'ensemble (allées, trottoirs, cercles, jardin) posé en rangées continues, jamais au hasard.
import * as THREE from 'three';
import { sculpte } from '../sculpture';
import type { Plateau, Pose } from './plateaux';

type Zone = 'cour' | 'allee' | 'alleeNS' | 'trottoir' | 'bois' | 'carreau' | 'herbe';
/** Sols intérieurs et jardin : de vrais objets, posés par `decor()`. */
export const SOLS: Record<string, Zone> = { 'sol-plancher': 'bois', 'sol-carrelage': 'carreau', 'sol-herbe': 'herbe' };
const TEINTE: Record<Zone | 'bordure' | 'rond', string> = { cour: '636A6B', allee: '7F7767', alleeNS: '7F7767', trottoir: '767C7B', bois: '6B4224', carreau: '9C9281', herbe: '5E6440', bordure: '938C7D', rond: '7A7469' };
const dans = (r: number[], x: number, z: number) => x > r[0] && x < r[2] && z > r[1] && z < r[3];

function zones(P: Plateau, poses: Pose[]) {
  const Z: Zone[] = []; for (let z = 0; z < P.h; z++) for (let x = 0; x < P.l; x++) { const a = P.sol.allees.find((r) => dans(r, x + 0.5, z + 0.5)); Z.push(a ? (a[3] - a[1] > a[2] - a[0] ? 'alleeNS' : 'allee') : P.sol.trottoirs.some((r) => dans(r, x + 0.5, z + 0.5)) ? 'trottoir' : 'cour'); }
  for (const [id, x, z] of poses) if (SOLS[id]) for (const a of [-1, 0]) for (const b of [-1, 0]) Z[(z + b) * P.l + x + a] = SOLS[id];
  return (x: number, z: number): Zone | undefined => (x < 0 || z < 0 || x >= P.l || z >= P.h ? undefined : Z[Math.floor(z) * P.l + Math.floor(x)]);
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
export function solPave(P: Plateau, poses: Pose[], mat: THREE.Material, fin: THREE.Material) {
  const Z = zones(P, poses), S = lots(mat, fin), J = 0.02, rond = (x: number, z: number, marge = 0) => P.sol.ronds.some((r) => Math.hypot(x - r.x, z - r.z) < r.r + marge);
  // [longueur, largeur] d'une pierre ; `droit` : les rangées suivent l'axe nord-sud
  const pose = (genre: Zone, long: number, large: number, droit: boolean) => {
    const U = droit ? P.h : P.l, V = droit ? P.l : P.h, ou = (u: number, v: number): [number, number] => (droit ? [v, u] : [u, v]), d = long / 2, nu = Math.round(U / d), nv = Math.round(V / large), ici = (i: number, j: number) => { if (i < 0 || i >= nu) return false; const [x, z] = ou((i + 0.5) * d, (j + 0.5) * large); return Z(x, z) === genre; };
    for (let j = 0; j < nv; j++) for (let i = -(j % 2); i < nu; i += 2) {
      const a = ici(i, j), b = ici(i + 1, j); if (!a && !b) continue; const c = a && b ? i + 1 : a ? i + 0.5 : i + 1.5, l = a && b ? long : d, [x, z] = ou(c * d, (j + 0.5) * large);
      if (!rond(x, z, -0.35)) S.pierre(genre, l - J, large - J, x, z, 0, droit ? Math.PI / 2 : 0, (i * 3 + j * 5 + 99) % 7 % 3);
    }
  };
  pose('cour', 0.5, 1 / 3, false); pose('allee', 1 / 3, 0.25, true); pose('alleeNS', 1 / 3, 0.25, false); pose('trottoir', 1, 0.5, false);
  const dedans = (q?: Zone) => !q || q === 'bois' || q === 'carreau', borde = (a: Zone | undefined, b: Zone | undefined) => a !== b && !dedans(a) && !dedans(b) && !(a!.startsWith('allee') && b!.startsWith('allee'));
  for (let z = 0; z < P.h; z++) for (let x = 0; x < P.l; x++) { const q = Z(x, z); if (borde(q, Z(x + 1, z)) && !rond(x + 1, z + 0.5, -0.2)) S.pierre('bordure', 1 - J, 0.15, x + 1, z + 0.5, 0.012, Math.PI / 2); if (borde(q, Z(x, z + 1)) && !rond(x + 0.5, z + 1, -0.2)) S.pierre('bordure', 1 - J, 0.15, x + 0.5, z + 1, 0.012); }
  for (const { x, z, r } of P.sol.ronds) {
    const rangs = Math.round((r - 0.3) / 0.3), cercle = (genre: 'rond' | 'bordure', ra: number, long: number, large: number, y: number, k: number) => { const n = Math.round(2 * Math.PI * ra / long); for (let i = 0; i < n; i++) { const a = (i + (k % 2) / 2) * 2 * Math.PI / n; S.pierre(genre, 2 * Math.PI * (ra - large / 2) / n - J * 0.6, large - J, x + Math.cos(a) * ra, z + Math.sin(a) * ra, y, -a + Math.PI / 2, genre === 'rond' ? (k % 2 ? 0 : 2) : 1); } };
    for (let k = 0; k < rangs; k++) cercle('rond', r - 0.15 - k * 0.3, 0.36, 0.3, 0.014, k); cercle('bordure', r + 0.09, 0.5, 0.2, 0.02, 0);
  }
  const lit = new THREE.Mesh(new THREE.PlaneGeometry(P.l, P.h).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#23282a', roughness: 1 })); lit.position.set(P.l / 2, -0.03, P.h / 2); lit.receiveShadow = true;
  return [...S.dessine(), lit];
}

/** Sol « quadrillage » : une dalle par case, aux couleurs du même plan. Les joints SONT le quadrillage, aucune ligne n'est dessinée par-dessus. */
export function solDalles(P: Plateau, poses: Pose[], mat: THREE.Material, fin: THREE.Material) {
  const Z = zones(P, poses), S = lots(mat, fin); for (let z = 0; z < P.h; z++) for (let x = 0; x < P.l; x++) { const q = Z(x, z)!, c = q === 'herbe' ? 0.975 : 0.96; S.pierre(q, c, c, x + 0.5, z + 0.5, 0, 0, (x * 2 + z) % 3, 7); }
  return S.dessine();
}
