// Exemple de plateau composé avec la bibliothèque de décors, pour juger la densité et la fluidité. Aucune règle ici.
import * as THREE from 'three';
import { MapControls } from 'three/examples/jsm/controls/MapControls.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { imageFinale, nettete } from './image';
import { cielReflets } from './matieres';
import { peinture, profondeur, sculpte } from './sculpture';

export const LX = 20, LZ = 12;
type Pose = [id: string, x: number, z: number, tour?: number, y?: number];
const E = 1.74; // hauteur d'un étage
/** Le plan : cases d'un mètre, x vers l'est, z vers le sud, façades tournées vers le sud. */
export function plan(): Pose[] {
  const P: Pose[] = [], rang = (ids: string[], x: number, z: number, tour = 0, y = 0) => ids.forEach((id, i) => id && P.push(tour === 90 || tour === -90 ? [id, x, z + i, tour, y] : [id, x + i, z, tour, y]));
  const sols: Record<string, string> = { '1,0': 'sol-carrelage', '3,2': 'sol-petits-paves', '1,2': 'sol-petits-paves', '2,2': 'sol-petits-paves', '4,4': 'sol-cratere', '0,4': 'sol-suie', '1,3': 'sol-petits-paves', '2,3': 'sol-petits-paves', '9,4': 'sol-herbe', '9,5': 'sol-herbe', '8,5': 'sol-herbe', '7,0': 'sol-plancher', '8,0': 'sol-plancher', '9,0': 'sol-plancher', '2,0': 'sol-plancher', '3,0': 'sol-plancher', '0,0': 'sol-herbe' };
  for (let i = 0; i < LX / 2; i++) for (let j = 0; j < LZ / 2; j++) P.push([i === 6 ? 'sol-eau' : sols[`${i},${j}`] ?? 'sol-paves', i * 2 + 1, j * 2 + 1, sols[`${i},${j}`]?.startsWith('sol-pl') ? 0 : ((i * 7 + j * 3) % 4) * 90]);
  for (let j = 0; j < LZ / 2; j++) P.push(['quai-bord', 11.55, j * 2 + 1, 90], ['quai-bord', 14.45, j * 2 + 1, -90]);
  // fournil ouvert sur la rue
  rang(['mur-plein', 'mur-fenetre-brisee', 'mur-plein'], 1.5, 0.2); rang(['mur-plein', 'mur-perce', 'mur-abime'], 1, 0.6, 90); rang(['mur-plein', 'mur-plein'], 4, 0.6, 90); rang(['mur-abime', 'mur-porte-defoncee', 'mur-abime'], 1.5, 3.1);
  P.push(['four-pain', 1.95, 0.85], ['comptoir', 2.4, 2.05], ['etagere-pillee', 3.45, 0.62], ['tapis', 2.6, 1.6, 90], ['enseigne-pain', 4.1, 3.25, 0], ['cour-caisses', 3.4, 1.6, 20]);
  // maison à étage, toit posé
  rang(['mur-fenetre', 'mur-porte-barricadee', 'mur-fenetre', 'mur-plein'], 5.5, 3); rang(['mur-plein', 'mur-plein', 'mur-plein', 'mur-plein'], 5.5, 1); rang(['mur-plein', 'mur-plein'], 5, 1.5, 90); rang(['mur-plein', 'mur-plein'], 9, 1.5, 90);
  rang(['facade-bois-fenetre', 'facade-bois', 'facade-bois-fenetre', 'facade-bois-trouee'], 5.5, 3, 0, E); rang(['facade-bois', 'facade-bois', 'facade-bois', 'facade-bois'], 5.5, 1, 180, E); rang(['facade-bois', 'facade-bois'], 5, 1.5, 90, E); rang(['facade-bois', 'facade-bois-fenetre'], 9, 1.5, 90, E);
  P.push(['toit-tuiles', 6, 2, 0, E * 2 - 0.12], ['toit-creve', 8, 2, 0, E * 2 - 0.12], ['conduit-toit', 5.6, 1.5, 0, E * 2 + 0.35], ['enseigne-chope', 8.75, 3.2, 0, 0.5], ['pile-angle', 9.6, 1.0], ['grille', 10.3, 1.0], ['tas-gravats', 9.8, 2.1], ['lilas', 10.6, 0.5]);
  // marché
  P.push(['etal', 2.2, 5.3], ['etal-fromage', 4.8, 5.1, -4], ['etal-pille', 2.4, 7.4, 8], ['etal-tissus', 7.4, 5.2, 3], ['cageots', 3.5, 5.2], ['cageots', 0.7, 4.6, 60], ['guirlande', 4.6, 6.5], ['guirlande', 7.7, 6.4, 4], ['balance-publique', 6.1, 5.0], ['pilier-halle', 0.7, 6.2], ['pilier-halle', 6.0, 8.3], ['vivres', 5.3, 7.5, 24]);
  // rue
  P.push(['puits', 9.6, 4.6, 12], ['reverbere-crosse', 4.4, 3.9, -90], ['reverbere-crosse', 10.6, 6.6, 180], ['reverbere-crosse-eteint', 0.6, 10.9, 0], ['reverbere-tombe', 7.6, 9.1, 20], ['kiosque', 10.4, 8.4, -20], ['statue-brisee', 6.9, 7.9, -14], ['bouche-egout', 4.6, 9.2], ['boite-lettres', 9.5, 3.45, -8], ['charrette-renversee', 2.4, 9.5, 14], ['barricade-meubles', 4.5, 10.8, -6], ['sacs-sable', 3.0, 10.9, 6], ['lanternes-sol', 4.0, 8.5], ['tas-bagages', 5.7, 9.9, 30], ['velo', 10.7, 3.8, 70], ['drapeau-depart', 9.0, 8.0], ['suie-arche', 0.35, 8.7, 90], ['suie-nid', 1.4, 8.0], ['suie-flaque', 1.3, 10.4], ['bus-phare', 8.6, 10.9, 90]);
  // canal
  P.push(['pont-pierre', 13, 5.0, 90, 0.02], ['peniche', 13, 9.3, 0, -0.22], ['barque', 12.7, 2.0, 14, -0.16], ['ponton', 13.2, 0.9, 90, -0.08], ['filets', 15.1, 3.5, -30], ['grue-quai', 15.4, 8.6, 90], ['reverbere-crosse', 15.2, 6.7, 0], ['champignons', 11.2, 11.5]);
  // école ouverte
  rang(['mur-plein', 'mur-fenetre', 'mur-plein', 'mur-fenetre', 'mur-plein'], 15, 0.2); rang(['mur-plein', 'mur-perce', 'mur-abime'], 14.6, 0.7, 90); rang(['mur-plein', 'mur-plein', 'mur-abime'], 19.5, 0.7, 90); P.push(['mur-abime', 15.1, 3.2], ['mur-abime', 19.0, 3.2, 180], ['tableau-noir', 17.6, 0.75], ['bibliotheque', 15.9, 0.55], ['pupitres', 16.5, 2.0], ['pupitres', 18.0, 2.1, 6], ['globe', 18.8, 0.8], ['casiers', 19.0, 1.7, -90], ['cheval-bois', 15.6, 2.5, 30]);
  // jardin et rive est
  P.push(['tonnelle', 17.8, 9.4], ['potager', 18.7, 11.3], ['arbre-automne', 16.3, 11.0], ['arbre-mort', 19.3, 7.5], ['haie-ronces', 19.4, 4.3, 90], ['balancoire', 17.6, 7.0, -8], ['cloche-ecole', 16.4, 4.2], ['marelle', 18.2, 5.2, 90], ['souche', 15.1, 11.3], ['coffre-lueurs', 19.2, 8.6, -30], ['lampe-socle-allumee', 16.6, 5.8], ['jardiniere', 18.2, 3.7]);
  return P;
}

export async function creerExemple(toile: HTMLCanvasElement, auto = true) {
  const rendu = new THREE.WebGLRenderer({ canvas: toile, antialias: false, powerPreference: 'high-performance' }); rendu.shadowMap.enabled = true; rendu.shadowMap.type = THREE.PCFShadowMap; rendu.setClearColor('#0a1319');
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(32, 1, 0.5, 120); scene.fog = new THREE.Fog('#0c1820', 26, 60); scene.add(new THREE.HemisphereLight('#86a6bc', '#3e2e22', 1.15)); scene.environment = cielReflets(rendu); scene.environmentIntensity = 0.55;
  const face = new THREE.DirectionalLight('#ffe2c0', 0.8); face.position.set(-3, 6, 10); scene.add(face);
  const lune = new THREE.DirectionalLight('#a8cbe6', 1.7); lune.position.set(LX / 2 + 8, 17, LZ / 2 + 9); lune.target.position.set(LX / 2, 0, LZ / 2); lune.castShadow = true; lune.shadow.mapSize.setScalar(4096); lune.shadow.radius = 4; lune.shadow.bias = -0.0005; lune.shadow.normalBias = 0.03; Object.assign(lune.shadow.camera, { left: -14, right: 14, top: 12, bottom: -12, near: 1, far: 45 }); scene.add(lune, lune.target);
  const lampe = (x: number, y: number, z: number, c = '#ffbf80', i = 7, d = 6) => { const l = new THREE.PointLight(c, i, d, 1.7); l.position.set(x, y, z); scene.add(l); return l; };
  const feux = [lampe(1.95, 0.9, 1.9, '#ff9a55', 8, 5)]; lampe(4.4, 1.5, 4.5); lampe(10.0, 1.5, 6.6); lampe(6.2, 1.5, 6.9, '#ffb070', 5); lampe(15.8, 1.5, 6.6); lampe(17.7, 1.5, 8.8, '#ffb070', 6); lampe(17.0, 1.6, 1.6, '#ffd09a', 5, 5); lampe(1.0, 0.9, 8.6, '#6a3cff', 7, 4);
  const socle = new THREE.Mesh(new THREE.BoxGeometry(LX + 0.5, 0.5, LZ + 0.5), new THREE.MeshStandardMaterial({ color: '#2b2624', roughness: 0.9 })); socle.position.set(LX / 2, -0.455, LZ / 2); socle.receiveShadow = true; const fond = new THREE.Mesh(new THREE.CircleGeometry(60, 40).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#1a2024', roughness: 1 })); fond.position.set(LX / 2, -0.71, LZ / 2); fond.receiveShadow = true; scene.add(socle, fond);

  // --- décor : un seul modèle par objet, répété sans recharger ---
  const mat = peinture(), fin = profondeur(); mat.userData.u.guerre.value = 1; [[8.6, 3.6, 3.0, 1.5], [9, 0, 9, 1.3], [1, 0.8, 1.6, 1.0], [14.6, 0.8, 1.7, 1.0], [1, 0, 9, 1.8], [2.5, 0.9, 3.1, 0.8]].forEach((f, i) => mat.userData.u.foyers.value[i].fromArray(f));
  const lots = new Map<string, Pose[]>(); for (const p of plan()) lots.get(p[0])?.push(p) ?? lots.set(p[0], [p]); const ch = new GLTFLoader(), m = new THREE.Object3D(), mesure = { ips: 0, part: 1, objets: 0, triangles: 0 };
  await Promise.all([...lots].map(async ([id, ou]) => { try { const g = sculpte((await ch.loadAsync(`/horde/3d/decor/${id}.glb`)).scene), o = new THREE.InstancedMesh(g, mat, ou.length); ou.forEach(([, x, z, tour = 0, y = 0], i) => { m.position.set(x, y, z); m.rotation.y = tour * Math.PI / 180; m.updateMatrix(); o.setMatrixAt(i, m.matrix); }); o.computeBoundingSphere(); o.castShadow = !id.startsWith('sol-'); o.receiveShadow = true; const cache = new THREE.InstancedMesh(g, fin, ou.length); cache.instanceMatrix = o.instanceMatrix; cache.boundingSphere = o.boundingSphere; cache.renderOrder = -1; scene.add(o, cache); mesure.objets += ou.length; mesure.triangles += g.attributes.position.count / 3 * ou.length; } catch (e) { console.error(id, e); } }));

  const cam = new MapControls(camera, toile); cam.enableDamping = true; cam.minDistance = 3; cam.maxDistance = 40; cam.maxPolarAngle = 1.35;
  const VUES = { plateau: [[LX / 2, 0, LZ / 2 + 0.3], [LX / 2 + 2, 17.5, LZ / 2 + 17.5]], marche: [[4.2, 0.5, 5.4], [6.5, 5.2, 12]], fournil: [[2.6, 0.6, 1.9], [4.2, 5, 7.4]], canal: [[13.2, 0.4, 6.4], [17.5, 5.6, 13.2]], ecole: [[17.1, 0.5, 2.2], [18.6, 5.2, 8.2]] } as const;
  const vue = (k: keyof typeof VUES) => { const [a, b] = VUES[k]; cam.target.set(...a); camera.position.set(...b); const r = 1.6 / camera.aspect; if (r > 1) camera.position.sub(cam.target).multiplyScalar(r).add(cam.target); cam.update(); };
  const final = imageFinale(rendu, scene, camera), taille = () => { const w = toile.clientWidth, h = toile.clientHeight; if (!w || !h) return; const r = Math.min(2, devicePixelRatio); rendu.setPixelRatio(r); rendu.setSize(w, h, false); final.taille(Math.round(w * r * mesure.part), Math.round(h * r * mesure.part)); camera.aspect = w / h; camera.updateProjectionMatrix(); }; const veille = new ResizeObserver(taille); veille.observe(toile); taille(); vue('plateau');
  const regle = nettete((p) => { mesure.part = p; taille(); });
  rendu.shadowMap.autoUpdate = false; rendu.shadowMap.needsUpdate = true; // décor immobile : les ombres sont calculées une seule fois
  let id = 0, images = 0, depuis = 0; const image = (t: number) => { id = requestAnimationFrame(image); feux[0].intensity = 8 + Math.sin(t * 0.009) * 1.2 + Math.sin(t * 0.023) * 0.8; cam.update(); final.rend(); images++; if (t - depuis > 1000) { mesure.ips = Math.round(images * 1000 / (t - depuis)); images = 0; depuis = t; if (auto) regle(mesure.ips); } }; id = requestAnimationFrame(image);
  return { vue, mesure, detruire() { cancelAnimationFrame(id); veille.disconnect(); cam.dispose(); scene.traverse((o: any) => o.geometry?.dispose()); final.detruire(); rendu.dispose(); } };
}
