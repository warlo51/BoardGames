// Bibliothèque de décors : tous les objets fabriqués par le PC, rangés par famille sur une grande table.
import * as THREE from 'three';
import { MapControls } from 'three/examples/jsm/controls/MapControls.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { imageFinale, nettete } from './image';
import { cielReflets } from './matieres';
import { peinture, sculpte } from './sculpture';
import fiches from './bibliotheque.json';

export interface Fiche { id: string; nom: string; famille: string; lot: number; etat: string; cases: string; texte: string }
export const FICHES = fiches as Fiche[];
export const FAMILLES = [...new Set(FICHES.map((f) => f.famille))].map((nom) => ({ nom, objets: FICHES.filter((f) => f.famille === nom) }));
const LARGE = 13;

export async function creerBibliotheque(toile: HTMLCanvasElement, choisi: (id: string) => void, avance: (n: number) => void) {
  const rendu = new THREE.WebGLRenderer({ canvas: toile, antialias: false, powerPreference: 'high-performance' }); rendu.shadowMap.enabled = true; rendu.shadowMap.type = THREE.PCFShadowMap; rendu.setClearColor('#0a1319');
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(32, 1, 0.5, 120); scene.fog = new THREE.Fog('#0c1820', 34, 90);
  scene.add(new THREE.HemisphereLight('#9db6c6', '#4a3828', 1.35)); scene.environment = cielReflets(rendu); scene.environmentIntensity = 0.6;
  const face = new THREE.DirectionalLight('#ffe2c0', 1.0); face.position.set(-3, 5, 9); scene.add(face);
  const lune = new THREE.DirectionalLight('#c4dcee', 1.9); lune.castShadow = true; lune.shadow.mapSize.setScalar(4096); lune.shadow.radius = 4; lune.shadow.bias = -0.0005; lune.shadow.normalBias = 0.03; scene.add(lune, lune.target);
  const chaude = new THREE.PointLight('#ffb878', 0, 7, 1.7); scene.add(chaude);
  const sol = new THREE.Mesh(new THREE.PlaneGeometry(160, 160).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#4a4a46', roughness: 1 })); sol.position.y = -0.09; sol.receiveShadow = true; scene.add(sol);

  // --- rangement : une bande par famille, son nom peint sur la table ---
  const lieux = new Map<string, { x: number; z: number; l: number; p: number }>(), dalle = new THREE.MeshStandardMaterial({ color: '#77746c', roughness: 0.95 }), textures: THREE.Texture[] = []; let z = 0, bas = 0;
  const bas2 = [0, 0]; // deux colonnes de familles, la plus courte reçoit la suivante
  for (const { nom, objets } of FAMILLES) {
    const col = bas2[1] < bas2[0] ? 1 : 0, x0 = col * (LARGE + 1.6); z = bas2[col] + 1.5;
    const c = document.createElement('canvas'); c.width = 1024; c.height = 96; const g = c.getContext('2d')!; g.font = '700 64px Saira, system-ui, sans-serif'; g.fillStyle = '#f2d9a8'; g.textBaseline = 'middle'; g.fillText(nom, 8, 50); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; textures.push(t);
    let x = 0, haut = 0;
    for (const f of objets) { const [l, p] = f.cases.split(' x ').map(Number); if (x + l > LARGE) { x = 0; z += haut + 1.1; haut = 0; } lieux.set(f.id, { x: x0 + x + l / 2, z: z + p / 2, l, p }); const d = new THREE.Mesh(new THREE.BoxGeometry(l + 0.28, 0.08, p + 0.28), dalle); d.position.set(x0 + x + l / 2, -0.045, z + p / 2); d.receiveShadow = true; d.userData.id = f.id; scene.add(d); x += l + 0.75; haut = Math.max(haut, p); }
    const e = new THREE.Mesh(new THREE.PlaneGeometry(8, 0.75).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: t, transparent: true })); e.position.set(x0 + 3.8, -0.08, z + haut + 0.62); scene.add(e); // le nom est devant : un mur ne le cache pas
    bas2[col] = z + haut + 1.1; bas = Math.max(bas, bas2[col]);
  }
  const cadre = new THREE.Mesh(new THREE.BoxGeometry(1, 0.03, 1), new THREE.MeshBasicMaterial({ color: new THREE.Color('#ffbc37').multiplyScalar(1.4) })); cadre.position.y = -0.055; cadre.visible = false; scene.add(cadre);

  // --- caméra ---
  const cam = new MapControls(camera, toile), but = { cible: new THREE.Vector3(), place: new THREE.Vector3(), reste: 0 }; cam.enableDamping = true; cam.minDistance = 1.8; cam.maxDistance = 60; cam.maxPolarAngle = 1.4;
  const vise = (c: THREE.Vector3, p: THREE.Vector3, net = false) => { but.cible.copy(c); but.place.copy(p); but.reste = net ? 0 : 1; if (net) { cam.target.copy(c); camera.position.copy(p); cam.update(); } };
  function tout(net = false) { cadre.visible = false; chaude.intensity = 0; const c = new THREE.Vector3(LARGE + 0.8, 0, Math.min(bas / 2, 10)), k = Math.max(1, 1.6 / camera.aspect); vise(c, c.clone().add(new THREE.Vector3(0, 28 * k, 20 * k)), net); }
  function va(id: string, net = false) {
    const l = lieux.get(id); if (!l) return; const t = Math.max(l.l, l.p * 0.8, 1.35), c = new THREE.Vector3(l.x, 0.55 + t * 0.08, l.z), o = objets.get(id); if (o) { o.geometry.computeBoundingBox(); c.y = Math.max(0.3, o.geometry.boundingBox!.max.y * 0.48); }
    cadre.visible = true; cadre.scale.set(l.l + 0.42, 1, l.p + 0.42); cadre.position.set(l.x, -0.055, l.z); chaude.position.set(l.x - 0.9, 1.7, l.z + l.p / 2 + 0.9); chaude.intensity = 5; vise(c, c.clone().add(new THREE.Vector3(0.75, 0.95, 1.9).multiplyScalar(t * 1.45 * Math.max(1, 1.2 / camera.aspect))), net);
  }

  // --- chargement, quelques objets à la fois ---
  const ch = new GLTFLoader(), mat = peinture(), objets = new Map<string, THREE.Mesh>(), file = [...FICHES]; let fini = 0, mort = false;
  const ouvrier = async () => { for (let f = file.shift(); f && !mort; f = file.shift()) { try { const g = sculpte((await ch.loadAsync(`/horde/3d/decor/${f.id}.glb`)).scene); g.computeBoundingSphere(); g.computeBoundingBox(); const o = new THREE.Mesh(g, mat), l = lieux.get(f.id)!; o.position.set(l.x, Math.max(0, -g.boundingBox!.min.y - 0.01), l.z); // l'eau et les bateaux descendent sous le sol : ici on les remonte
      o.castShadow = o.receiveShadow = true; o.userData.id = f.id; scene.add(o); objets.set(f.id, o); } catch (e) { console.error(f.id, e); } avance(++fini); await new Promise((r) => setTimeout(r)); } };
  const charge = Promise.all([1, 2, 3, 4].map(ouvrier));

  // --- choix à la souris : un clic sans glisser ---
  const rayon = new THREE.Raycaster(), souris = new THREE.Vector2(); let bx = 0, by = 0;
  const presse = (e: PointerEvent) => { bx = e.clientX; by = e.clientY; but.reste = 0; };
  const lache = (e: PointerEvent) => { if (Math.hypot(e.clientX - bx, e.clientY - by) > 5) return; const r = toile.getBoundingClientRect(); souris.set((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2); rayon.setFromCamera(souris, camera); const id = rayon.intersectObjects(scene.children, false).find((h) => h.object.userData.id)?.object.userData.id; if (id) choisi(id); };
  const roule = () => { but.reste = 0; }; toile.addEventListener('pointerdown', presse); toile.addEventListener('pointerup', lache); toile.addEventListener('wheel', roule, { passive: true });

  let part = 1; const regle = nettete((p) => { part = p; taille(); });
  const final = imageFinale(rendu, scene, camera), taille = () => { const w = toile.clientWidth, h = toile.clientHeight; if (!w || !h) return; const r = Math.min(2, devicePixelRatio); rendu.setPixelRatio(r); rendu.setSize(w, h, false); final.taille(Math.round(w * r * part), Math.round(h * r * part)); camera.aspect = w / h; camera.updateProjectionMatrix(); };
  const veille = new ResizeObserver(taille); veille.observe(toile); taille(); tout(true);
  rendu.shadowMap.autoUpdate = false; let ombre = ''; // les ombres ne sont refaites que si la vue ou les objets changent
  const mesure = { ips: 0 }; let id = 0, avant = 0, images = 0, depuis = 0;
  const image = (t: number) => {
    id = requestAnimationFrame(image); const dt = Math.min(0.1, (t - avant) / 1000); avant = t;
    if (but.reste) { const k = 1 - Math.exp(-dt * 6); cam.target.lerp(but.cible, k); camera.position.lerp(but.place, k); if (camera.position.distanceTo(but.place) < 0.01) but.reste = 0; } cam.update();
    const r = Math.min(26, Math.max(5, camera.position.distanceTo(cam.target) * 0.75)), pas = r / 256, s = lune.shadow.camera; lune.target.position.set(Math.round(cam.target.x / pas) * pas, 0, Math.round(cam.target.z / pas) * pas); lune.position.copy(lune.target.position).add(new THREE.Vector3(14, 26, 12)); Object.assign(s, { left: -r, right: r, top: r, bottom: -r, near: 1, far: 70 }); s.updateProjectionMatrix();
    const cle = `${lune.target.position.x},${lune.target.position.z},${r.toFixed(2)},${objets.size}`; if (cle !== ombre) { ombre = cle; rendu.shadowMap.needsUpdate = true; }
    final.rend(); images++; if (t - depuis > 1000) { mesure.ips = Math.round(images * 1000 / (t - depuis)); images = 0; depuis = t; if (objets.size === FICHES.length) regle(mesure.ips); }
  };
  id = requestAnimationFrame(image);
  return { va, tout, mesure, charge, detruire() { mort = true; cancelAnimationFrame(id); veille.disconnect(); toile.removeEventListener('pointerdown', presse); toile.removeEventListener('pointerup', lache); toile.removeEventListener('wheel', roule); cam.dispose(); scene.traverse((o: any) => o.geometry?.dispose()); textures.forEach((t) => t.dispose()); final.detruire(); rendu.dispose(); } };
}
