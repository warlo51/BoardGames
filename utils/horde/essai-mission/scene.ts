// Scène 3D de la mission d'essai : la cour, les figurines, et l'animation des faits renvoyés par regles.ts. Aucune règle ici.
import { filmDe, type Film } from './films';
import * as THREE from 'three';
import { MapControls } from 'three/examples/jsm/controls/MapControls.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { clone } from 'three/examples/jsm/utils/SkeletonUtils.js';
import { Acteur, type Cle, type Infos } from '../acteur';
import { imageFinale, nettete } from '../image';
import { cercleDeCraie, joueCarte } from './uniques3d';
import { creerMagie, AZUR, FEU, OR, VIOLET } from '../magie';
import { cielReflets } from '../ciel';
import { ambianceDe, partSuie, palierSuie, PROFILS, surveille, type Ambiance, type Appareil, type Reglages } from '../graphismes';
import { creerIndirect } from '../indirect';
import { creerAtmosphere } from '../atmosphere';
import { PEINT } from '../sculpture';
import { enEssaim, peau, peinture, profondeur, reglagePeau, sculpte } from '../sculpture';
import { CHUTE_CHAUDIERE, CHUTE_ESSAIM, CHUTE_ETEINT, CHUTE_HEROS, FICHES, RECRUE, TOUCHE, TOUCHE_ESSAIM, type Scene3 } from '../sorts';
import { creerDes, type Lancer } from './des';
import type { Pose } from './plateaux';
import { arsenal, priseGauche, type ElementArme } from '../arsenal';
import { element, secondeAttaque } from '../sorts';
import { PERSOS } from './equipement';
import { creerAttirail } from './attirail';
import { SOLS, plancher, solDalles, solPave } from './sol';
import { HAUTEUR } from './quartiers';
import { SUIE_MAX, explore, suiviBonus, pvMax, CIVILS, arme, enMain, onde, voisines, PAROIS, PORTES, type Bord, BOUCHES, CACHES, CHEMINEES, ecart, ENNEMIS, H, HEROS, L, LAMPES, LG, NIVEAU, P, REEL, VAGUES, X, Z, caseReelle, cl, etageDe, interieur, libreDecor, lumiere, voit, type Etat, type Fait, type Intention } from './regles';
import { EVENEMENTS, ouie } from './evenements';
import { INDICES, niveauLieu } from './interieurs';
import { objetPorte, sitesVus } from './missions';

type V3 = THREE.Vector3; type C3 = [number, number, number];
const K = 0.74, SOL = 0.005, DESSUS = 0.107, TEINTE: Record<string, C3> = { neutre: OR, feu: FEU, eau: AZUR, air: [1.25, 2.4, 2.2], terre: [0.78, 1.35, 0.24] };
interface Pion { c: number; cle: string | number; id: string; heros: boolean; g: THREE.Group; o: THREE.Object3D; socle: THREE.Object3D; corps: THREE.SkinnedMesh; normal: THREE.Material; efface: THREE.Material; u: ReturnType<typeof reglagePeau>; a: Acteur; haut: number; ou: V3; tour: number; vise: number; recul: V3; tombe: boolean; lueurs: THREE.Sprite[]; bande: THREE.MeshStandardMaterial; pv: number; max: number; el: HTMLElement; occupe: Promise<void>; ars?: Awaited<ReturnType<typeof arsenal>>; tenue?: string; mise?: ReturnType<ReturnType<typeof creerAttirail>['habille']> }
/** Comparateur : A est l'image de la production du 01/01/2027, B la nouvelle. `verrou` fige le temps pendant une mesure. */
export interface Trame { temps: number; largeur: number; hauteur: number; appels: number; triangles: number; textures: number; camera: number[] }
export interface Labo { mode: 'A' | 'AB' | 'B'; separation: number; verrou: boolean; trame: (t: Trame) => void }
export async function creerScene(toile: HTMLCanvasElement, calque: HTMLElement, avance: (n: number, sur: number) => void, options: { /** La cadence reste basse à netteté réduite : le mode automatique peut alléger. */ lent?: () => void; labo?: Labo } = {}) {
  const rendu = new THREE.WebGLRenderer({ canvas: toile, antialias: false, powerPreference: 'high-performance' }); rendu.shadowMap.enabled = true; rendu.shadowMap.type = THREE.PCFShadowMap; rendu.setClearColor('#0a1319');
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(32, 1, 0.5, 200); const grand = Math.max(1, H / 10, LG * 0.055), vaste = LG * H > 600; // au-delà de quatre quartiers : on ne dessine, n'éclaire et n'ombre que ce qui est près de la caméra
  scene.fog = new THREE.Fog('#0c1820', 24 * grand, 52 * grand); const ciel = new THREE.HemisphereLight('#86a6bc', '#3e2e22', 1.05); scene.add(ciel); scene.environment = cielReflets(rendu); scene.environmentIntensity = 0.55;
  const face = new THREE.DirectionalLight('#ffe2c0', 0.75); face.position.set(3, 6, 14); scene.add(face);
  const lune = new THREE.DirectionalLight('#a8cbe6', 1.6); const eclaire = (x: number, z: number) => { lune.position.set(x + 7 * Math.min(1.6, grand), 15 * Math.min(1.6, grand), z + 7 * Math.min(1.6, grand)); lune.target.position.set(x, 0, z); lune.target.updateMatrixWorld(); }; eclaire(LG / 2, H / 2); lune.castShadow = true; lune.shadow.mapSize.setScalar(4096); lune.shadow.radius = 4; lune.shadow.bias = -0.0005; lune.shadow.normalBias = 0.03; Object.assign(lune.shadow.camera, LG > 14 ? { left: -17, right: 17, top: 15, bottom: -15, near: 1, far: 50 } : { left: -10, right: 10, top: 9, bottom: -9, near: 1, far: 34 }); scene.add(lune, lune.target);
  const M = creerMagie(scene), D = creerDes(scene), ch = new GLTFLoader(), pions = new Map<string | number, Pion>(), morts = new Set<Pion>(), modeles = new Map<string, THREE.Object3D>(), mesure = { ips: 0, part: 1 };

  // --- décor ---
  const reg: Reglages = { ...PROFILS.beau.r };
  const mat = peinture(), fin = profondeur(); mat.userData.u.guerre.value = 1; P.foyers.forEach((f, i) => mat.userData.u.foyers.value[i].fromArray(f));
  const lots = new Map<string, Pose[]>(); for (const p of P.decor()) lots.get(p[0])?.push(p) ?? lots.set(p[0], [p]); const objets = new Map<string, Promise<THREE.BufferGeometry>>(), m0 = new THREE.Object3D(), moule = (id: string) => { if (!objets.has(id)) objets.set(id, ch.loadAsync(`/horde/3d/decor/${id}.glb`).then((g) => { const o = sculpte(g.scene); o.computeBoundingBox(); const t = o.attributes.teinte; if (o.boundingBox!.max.y < 0.6) for (let i = 0; i < t.count; i++) if (t.getW(i) === 4) t.setW(i, 6); return o; })); /* le feuillage ras n'est pas dans l'ombre de lui-même */ return objets.get(id)!; };
  const lieu = (c: number, y = 0) => new THREE.Vector3(REEL[c][0] + 0.5, REEL[c][2] + y, REEL[c][1] + 0.5);
  // chaque étage est un groupe à part, qu'on montre ou qu'on retire pour voir dessous
  const hauts = (P.etages ?? []).map((e) => { const g = new THREE.Group(); g.visible = false; scene.add(g); return { e, g, vue: 0, sur: null as THREE.Mesh | null }; });
  const seul = async (id: string, c: number, tour = 0) => { const g = new THREE.Mesh(await moule(id), mat), e = etageDe(c); g.position.copy(lieu(c)); g.rotation.y = tour * Math.PI / 180; g.castShadow = g.receiveShadow = true; (e < 0 ? scene : hauts[e].g).add(g); return g; };
  const bois = (f: (b: (l: number, h: number, p: number, x: number, y: number, z: number, rx?: number) => void) => void) => { const g = new THREE.Group(), m = [new THREE.MeshStandardMaterial({ name: '8A5A32' }), new THREE.MeshStandardMaterial({ name: '6B4224' })]; let n = 0; f((l, h, p, x, y, z, rx = 0) => { const o = new THREE.Mesh(new THREE.BoxGeometry(l, h, p), m[n++ % 2]); o.position.set(x, y, z); o.rotation.x = rx; g.add(o); }); return sculpte(g); };
  const echelle = hauts.length ? bois((b) => { for (const x of [-0.24, 0.24]) b(0.07, HAUTEUR + 0.5, 0.07, x, HAUTEUR / 2 + 0.25, -0.36); for (let i = 1; i <= 7; i++) b(0.44, 0.05, 0.05, 0, i * HAUTEUR / 7.4, -0.36); }) : null, trappe = hauts.length ? bois((b) => { b(0.86, 0.07, 0.07, 0, 0.03, 0.4); b(0.86, 0.07, 0.07, 0, 0.03, -0.43); b(0.07, 0.07, 0.86, -0.43, 0.03, 0); b(0.07, 0.07, 0.86, 0.43, 0.03, 0); b(0.8, 0.72, 0.05, 0, 0.38, -0.47, -0.12); }) : null;
  const batit = async ({ e, g }: (typeof hauts)[number]) => {
    const [x0, z0, l, h] = e.r, y = e.niveau * HAUTEUR, lot = new Map<string, [number, number, number][]>(), met = (id: string, x: number, z: number, t = 0) => { lot.get(id)?.push([x, z, t]) ?? lot.set(id, [[x, z, t]]); }, vitre = (x: number, z: number, s: string) => e.fenetres.some((f) => f[0] === e.g[0] + x && f[1] === e.g[1] + z && f[2] === s);
    for (let x = 0; x < l; x++) { met((x + z0) % 2 ? 'mur-fenetre' : 'mur-plein', x0 + x + 0.5, z0); met(vitre(x, h - 1, 's') ? 'mur-fenetre-brisee' : 'mur-abime', x0 + x + 0.5, z0 + h); } for (let z = 0; z < h; z++) { met('mur-abime', x0, z0 + z + 0.5, 90); met(vitre(l - 1, z, 'e') ? 'mur-fenetre-brisee' : 'mur-abime', x0 + l, z0 + z + 0.5, 90); }
    for (const [x, z] of [[0, 0], [l, 0], [0, h], [l, h]]) met('pile-angle', x0 + x, z0 + z); for (const [id, x, z, t = 0] of e.decor) met(id, x0 + x, z0 + z, t);
    g.add(...plancher(e.r, y, mat, fin)); for (const [id, l] of lot) { const o = new THREE.InstancedMesh(await moule(id), mat, l.length); l.forEach(([x, z, t], i) => { m0.position.set(x, y, z); m0.rotation.y = t * Math.PI / 180; m0.updateMatrix(); o.setMatrixAt(i, m0.matrix); }); o.computeBoundingSphere(); o.castShadow = o.receiveShadow = true; g.add(o); }
    const t = new THREE.Mesh(trappe!, mat), k = new THREE.Mesh(echelle!, mat), sous = etageDe(e.marche[1]); t.position.copy(lieu(e.marche[0])); k.position.copy(lieu(e.marche[1])); for (const o of [t, k]) o.castShadow = o.receiveShadow = true; g.add(t); (sous < 0 ? scene : hauts[sous].g).add(k);
  };
  const tous = [...Object.keys(HEROS), ...Object.keys(ENNEMIS).filter((t) => !ENNEMIS[t].boss || P.boss?.includes(t))], sur = lots.size + 3 + tous.length + LAMPES.length + CACHES.length + hauts.length; let faits = 0; const compte = <T>(p: Promise<T>) => p.then((v) => { avance(++faits, sur); return v; });
  const poseesPar = new Map<string, { o: THREE.InstancedMesh; i: number; m: THREE.Matrix4; pont: boolean }>(), coin = (x: number, z: number) => `${x.toFixed(2)},${z.toFixed(2)}`;
  const reliefs: THREE.Object3D[] = [], morceaux: { o: THREE.InstancedMesh; p?: THREE.InstancedMesh; q: number[] }[] = [];
  const lampes: { oui: THREE.Mesh; non: THREE.Mesh; l: THREE.PointLight | null; force: number }[] = [], caches: THREE.Mesh[] = [];
  const poses = [...lots.values()].flat(), ancien: THREE.Object3D[] = solPave(P, poses, mat, fin), dalles = solDalles(P, poses, mat, fin); scene.add(...ancien, ...dalles);
  await Promise.all([
    ...[...lots].flatMap(([id, ou]): [string, Pose[]][] => { if (!vaste) return [[id, ou]]; const q = new Map<string, Pose[]>(); for (const p of ou) { const k = `${Math.floor(p[1] / 11)},${Math.floor(p[2] / 12)}`; q.set(k, [...(q.get(k) ?? []), p]); } return [...q.values()].map((l) => [id, l]); }).map(([id, ou]) => compte(moule(id).then((g) => { const o = new THREE.InstancedMesh(g, mat, ou.length); ou.forEach(([, x, z, tour = 0, y = 0], i) => { m0.position.set(x, y, z); m0.rotation.y = tour * Math.PI / 180; m0.updateMatrix(); o.setMatrixAt(i, m0.matrix); if (id.startsWith('mur-') || id === 'pont-pierre') poseesPar.set(coin(x, z), { o, i, m: m0.matrix.clone(), pont: id === 'pont-pierre' }); }); o.computeBoundingSphere(); if (SOLS[id]) ancien.push(o); else reliefs.push(o); if (vaste) morceaux.push({ o, q: [Math.floor(ou[0][1] / 11), Math.floor(ou[0][2] / 12)] }); o.castShadow = !id.startsWith('sol-'); o.receiveShadow = true; const p = new THREE.InstancedMesh(g, fin, ou.length); p.instanceMatrix = o.instanceMatrix; p.boundingSphere = o.boundingSphere; p.renderOrder = -1; if (vaste) morceaux.find((m) => m.o === o)!.p = p; if (SOLS[id]) ancien.push(p); scene.add(o, p); }))),
    ...['mur-porte-barricadee', 'mur-perce', 'reverbere-tombe'].map((id) => compte(moule(id))),
    ...tous.map((id) => compte(ch.loadAsync(`/horde/3d/eteints/${id}.glb`).then((g) => { modeles.set(id, g.scene); }))),
    ...LAMPES.map((q, i) => compte(Promise.all((P.lampes[i].modele === 'socle' ? ['lampe-socle-allumee', 'lampe-socle'] : ['reverbere-crosse', 'reverbere-crosse-eteint']).map((m) => seul(m, q.c, P.lampes[i].tour))).then(([oui, non]) => { const l = vaste ? null : new THREE.PointLight('#ffbf80', 0, 6.5, 1.6); if (l) { l.position.set(X(q.c) + 0.5, 1.75, Z(q.c) + 0.5); scene.add(l); } lampes[i] = { oui, non, l, force: 0 }; }))),
    ...hauts.map((h) => compte(batit(h))),
    ...CACHES.map((c, i) => compte(seul(P.caches[i].modele, c, P.caches[i].tour).then((o) => { o.position.x += P.caches[i].dx ?? 0; caches[i] = o; }))),
  ]);
  const fond = new THREE.Mesh(new THREE.CircleGeometry(90, 40).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#1a2024', roughness: 1 })); fond.position.set(LG / 2, -0.2, H / 2); fond.receiveShadow = true; scene.add(fond);

  // --- lumière rebondie et ombre des recoins : les objets fixes seulement, redessinés quand un mur ou une porte change ---
  const ind = creerIndirect(rendu, scene, LG, H, mat.userData.u); let releveDe = '', rebondi = ''; ind.dresse(reliefs);

  // --- ce qui se casse : l'état du décor devient des objets posés, et cache le mur ou la porte d'origine ---
  const lieuBord = (b: Bord): [number, number, number] => (b.d === 's' ? [X(b.a) + 0.5, Z(b.a) + 1, 0] : [X(b.a) + 1, Z(b.a) + 0.5, Math.PI / 2]), refaits = new Map<string, THREE.Object3D>();
  const planches = (() => { const g = new THREE.Group(), m = new THREE.MeshStandardMaterial({ name: '8A5A32' }), n = new THREE.MeshStandardMaterial({ name: '6B4224' }); [[0.22, 0.05], [0.5, -0.07], [0.8, 0.09]].forEach(([y, r], i) => { const p = new THREE.Mesh(new THREE.BoxGeometry(1.02, 0.17, 0.06), i % 2 ? n : m); p.position.set(0, y, 0.02 * i); p.rotation.z = r; g.add(p); }); const v = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.98, 0.06), n); v.position.set(-0.3, 0.5, 0.09); v.rotation.z = 0.06; g.add(v); return sculpte(g); })();
  const pose1 = (g: THREE.BufferGeometry, x: number, z: number, tour: number, y = 0) => { const o = new THREE.Mesh(g, mat); o.position.set(x, y, z); o.rotation.y = tour; o.castShadow = o.receiveShadow = true; scene.add(o); return o; };
  async function refait(D: Etat['decor']) {
    const veut = new Map<string, () => Promise<THREE.Object3D>>(), cache = new Set<string>(); const bord = (b: Bord, id: string, k: string) => { const [x, z, t] = lieuBord(b); cache.add(coin(x, z)); veut.set(k, async () => pose1(await moule(id), x, z, t)); };
    for (const [i] of D.barres) bord(PORTES[i], 'mur-porte-barricadee', `b${i}`); for (const i of D.trous) bord(PAROIS[i], 'mur-perce', `t${i}`);
    for (const { i, cases } of D.chutes) veut.set(`l${i}`, async () => { const dx = X(cases[0]) - X(LAMPES[i].c), dz = Z(cases[0]) - Z(LAMPES[i].c); return pose1(await moule('reverbere-tombe'), X(LAMPES[i].c) + 0.5 + dx * 1.45, Z(LAMPES[i].c) + 0.5 + dz * 1.45, Math.atan2(-dz, dx), 0.12); });
    for (const i of D.bouchees) veut.set(`c${i}`, async () => { const c = CHEMINEES[i], v = voisines(c).sort((a, b) => Math.abs(X(a) - X(c)) - Math.abs(X(b) - X(c))).find((q) => libreDecor(q))!, dx = X(v) - X(c), dz = Z(v) - Z(c); return pose1(planches, X(c) + 0.5 + dx * 0.4, Z(c) + 0.5 + dz * 0.4, Math.atan2(dx, dz)); });
    // un pont qui a sauté laisse sa ruine, une péniche à la dérive ouvre sa passerelle
    for (const [k, q] of poseesPar) { const [x, z] = k.split(',').map(Number); if (q.pont && D.bloques?.includes(cl(Math.floor(x), Math.floor(z)))) { cache.add(k); veut.set(`p${k}`, async () => pose1(await moule('pont-rompu'), x, z, 0)); } }
    if (D.ouvertes?.length) { const c = D.ouvertes[0]; veut.set('passerelle', async () => pose1(await moule('ponton'), X(c) + 0.5, Z(c) + 1, 0, 0.6)); }
    for (const [k, o] of refaits) if (!veut.has(k)) { scene.remove(o); refaits.delete(k); } const nul = new THREE.Matrix4().makeScale(0, 0, 0); for (const [k, q] of poseesPar) { q.o.setMatrixAt(q.i, cache.has(k) ? nul : q.m); q.o.instanceMatrix.needsUpdate = true; }
    for (const [k, f] of veut) if (!refaits.has(k)) { const o = await f(); if (refaits.has(k)) scene.remove(o); else refaits.set(k, o); } const cle = [...refaits.keys()].join(); if (cle !== releveDe) { releveDe = cle; ind.dresse([...reliefs, ...refaits.values()]); rebondi = ''; }
    LAMPES.forEach((_, i) => { if (D.chutes.some((q) => q.i === i)) { lampes[i].oui.visible = lampes[i].non.visible = false; } });
  }

  // --- cases : lumière, noir, choix possibles ---
  const donnees = new Uint8Array(L * H * 4), cases = new THREE.DataTexture(donnees, L, H); cases.magFilter = cases.minFilter = THREE.NearestFilter; const uSol = { d: { value: cases }, t: { value: 0 }, vu: { value: new THREE.Vector2(-9, -9) }, on: { value: new THREE.Vector2() }, trait: { value: 0.3 } };
  const quadrille = (d: boolean) => { dalles.forEach((o) => { o.visible = d; }); ancien.forEach((o) => { o.visible = !d; }); uSol.trait.value = d ? 0 : 0.3; }; quadrille(false);
  const sol = new THREE.Mesh(new THREE.PlaneGeometry(LG, H).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { ...uSol, dec: { value: new THREE.Vector2() } }, vertexShader: 'varying vec2 p; uniform vec2 dec; void main(){ vec4 w = modelMatrix * vec4(position, 1.); p = w.xz + dec; gl_Position = projectionMatrix * viewMatrix * w; }',
    fragmentShader: `varying vec2 p; uniform sampler2D d; uniform float t, trait; uniform vec2 vu, on; const vec2 S = vec2(${L}., ${H}.);
      vec4 lit(vec2 c){ return c.x < 0. || c.y < 0. || c.x >= S.x || c.y >= S.y ? vec4(0.) : texture2D(d, (c + .5) / S); }
      float bord(float v, vec2 c, vec2 f, int k, float e){ float b = 0.; vec2 V[4]; V[0] = vec2(1., 0.); V[1] = vec2(-1., 0.); V[2] = vec2(0., 1.); V[3] = vec2(0., -1.); for (int i = 0; i < 4; i++) { vec4 q = lit(c + V[i]); float w = k == 0 ? q.r : k == 1 ? q.g : q.a; if (abs(w - v) > .02) { float x = i == 0 ? 1. - f.x : i == 1 ? f.x : i == 2 ? 1. - f.y : f.y; b = max(b, smoothstep(e, e * .45, x)); } } return b; }
      void main(){ vec2 c = floor(p), f = fract(p); if (c.x < 0. || c.y < 0. || c.x >= S.x || c.y >= S.y) discard; vec4 q = lit(c); float g = min(min(f.x, 1. - f.x), min(f.y, 1. - f.y)), libre = step(.5, q.b); if (q.b > .1 && q.b < .4) discard; vec3 col = vec3(.75, .85, .9); float a = 0., sg = step(.05, q.g) * trait * smoothstep(.022, .008, g);
        if (q.r > .9) { a = max(a, .085); col = vec3(1.6, .85, .3); float b = bord(q.r, c, f, 0, .05); a = mix(a, .2, b); col = mix(col, vec3(1.9, 1.05, .4), b); }
        else if (q.r < .1) { col = vec3(.012, .012, .035); a = .56; }
        if (q.a < .5) { vec3 k = vec3(.25, .95, 1.9); float b = bord(q.a, c, f, 2, .06), z = .13 + .05 * sin(t * 4. - length(p - on) * 2.2); col = mix(col * a, k, max(z, b)) / max(a + z, .001); a = max(a, max(z * libre, b * .9)); col = mix(col, k, b); }
        float s = floor(q.g * 255. / 20. + .5);
        if (s > 4.5 || (s > .5 && s < 1.5)) { // déplacement : une seule couleur. 1 et 5 à 7 la zone (le trait pâlit avec le coût), 9 à 11 le tracé, 12 l'arrêt devant un danger
          bool route = s > 8.5; float n = route ? s - 8. : max(1., s - 4.); vec3 k = route && n > 3.5 ? vec3(2.2, .35, .2) : vec3(.2, 1.7, 1.5);
          float pt = route ? 1. - smoothstep(.1, .15, length(f - .5)) : 0., z = route ? .46 : .03 + (n < 1.5 ? .55 : .26) * bord(q.g, c, f, 1, n < 1.5 ? .06 : .04) + sg * .25; col = mix(col * a, k, z) / max(a + z, .001); a = max(a, z); col = mix(col, vec3(2.), pt); a = max(a, pt); }
        else if (s > .5) { vec3 k = s < 1.5 ? vec3(.2, 1.7, 1.5) : s < 2.5 ? vec3(2.4, 1.1, .2) : s < 3.5 ? vec3(2.4, .35, .2) : vec3(.9, 1.9, .5); float b = bord(q.g, c, f, 1, .07), z = (.16 + .05 * sin(t * 3.)) * (q.r < .1 ? .5 : 1.); z += sg; col = mix(col * a, k, max(z, b)) / max(a + z, .001) * step(.001, a + z); a = max(a, max(z, b * .95)); col = mix(col, k, max(b, q.r < .1 ? .1 + sg : .7)); }
        if (distance(c, vu) < .1 && libre > .5) { float o = smoothstep(.09, .05, g); a = max(a, .06 + .6 * o); col = mix(col, vec3(1.5, 1.6, 1.5), o * .8); }
        gl_FragColor = vec4(col, a); }` })); sol.position.set(LG / 2, 0.034, H / 2); sol.renderOrder = 1; scene.add(sol);
  // la même couleur de cases, posée sur chaque étage et sur les ponts
  const decale = (g: THREE.BufferGeometry, x: number, z: number) => { const m = (sol.material as THREE.ShaderMaterial).clone(); m.uniforms = { ...uSol, dec: { value: new THREE.Vector2(x, z) } }; const o = new THREE.Mesh(g, m); o.renderOrder = 1; return o; };
  for (const h of hauts) { const { r, g, niveau } = h.e; h.sur = decale(new THREE.PlaneGeometry(r[2], r[3]).rotateX(-Math.PI / 2), g[0] - r[0], g[1] - r[1]); h.sur.position.set(r[0] + r[2] / 2, niveau * HAUTEUR + 0.034, r[1] + r[3] / 2); h.g.add(h.sur); }
  for (const [x, z, y] of P.hauteurs ?? []) { const a = P.hauteurs!.find((q) => q[0] === x && q[1] === z - 1)?.[2], b = P.hauteurs!.find((q) => q[0] === x && q[1] === z + 1)?.[2], g = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), q = g.attributes.position, n = a === undefined ? 2 * y - (y + b!) / 2 : (a + y) / 2, s = b === undefined ? 2 * y - (y + a!) / 2 : (b + y) / 2; for (let i = 0; i < 4; i++) q.setY(i, (q.getZ(i) < 0 ? n : s) + 0.05); const o = decale(g, 0, 0); o.position.set(x + 0.5, 0, z + 0.5); scene.add(o); }
  let trace = new Set<number>(), zone = new Set<number>(), choix = new Map<number, number>(), tir = new Map<number, number>(), parcours = new Map<number, number>(), dernier: Etat | null = null;
  const eaux = new Set([...(P.sol.lac ?? []).map(([x, z]) => cl(x, z)), ...(P.sol.eau ?? []).flatMap(([a, b, c, d]) => Array.from({ length: (c - a) * (d - b) }, (_, i) => cl(a + (i % (c - a)), b + Math.floor(i / (c - a)))))]); // jamais de teinte de case sur l'eau
  const peintCases = (E: Etat) => { for (let c = 0; c < L * H; c++) { const l = lumiere(E, c); donnees[c * 4] = l > 0 ? 255 : l < 0 ? 0 : 128; donnees[c * 4 + 1] = (trace.has(c) ? 3 : tir.get(c) ?? parcours.get(c) ?? choix.get(c) ?? (feux.includes(c) ? 3 : 0)) * 20; donnees[c * 4 + 2] = libreDecor(c) ? 255 : eaux.has(c) ? 64 : 0; donnees[c * 4 + 3] = zone.has(c) && !tir.has(c) ? 0 : 255; } cases.needsUpdate = true; };

  // --- figurines ---
  const halo = new THREE.SpriteMaterial({ map: (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d')!, d = x.createRadialGradient(32, 32, 0, 32, 32, 32); d.addColorStop(0, '#fff'); d.addColorStop(0.25, '#ffffff66'); d.addColorStop(1, '#ffffff00'); x.fillStyle = d; x.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); })(), transparent: true, opacity: 0.34, depthWrite: false, blending: THREE.AdditiveBlending });
  const attirail = creerAttirail(ch, halo, M);
  // un chef sort du noir : une lueur de braise le suit partout
  const braises = P.boss ? new THREE.PointLight('#ff8a52', 0, 4.2, 1.5) : null; if (braises) { braises.position.set(0.5, 1.9, 1.1); scene.add(braises); }
  // sans ombres de contact calculées, une tache douce sous chaque socle : jamais les deux à la fois
  const tacheG = new THREE.PlaneGeometry(1.5, 1.5).rotateX(-Math.PI / 2), tacheM = new THREE.MeshBasicMaterial({ map: halo.map, color: '#000', transparent: true, opacity: 0.85, depthWrite: false }), taches = new Set<THREE.Mesh>(), p2 = new Map<THREE.Object3D, THREE.Mesh>();
  const tournee = (p: [number, number][]) => new THREE.LatheGeometry(p.map(([x, y]) => new THREE.Vector2(x, y)), 40), pied = tournee([[0.40, 0], [0.415, 0.012], [0.415, 0.038], [0.40, 0.05], [0.375, 0.054]]), anneau = tournee([[0.376, 0.05], [0.372, 0.082], [0.36, 0.094], [0.345, 0.096]]), plat = tournee([[0.346, 0.096], [0.335, 0.108], [0.322, 0.108], [0.314, 0.098], [0, 0.098]]), gris = new THREE.MeshStandardMaterial({ color: '#4b4f52', roughness: 0.62, metalness: 0.35 }), dessus = new THREE.MeshStandardMaterial({ color: '#57534c', roughness: 0.95 });
  const etiquette = (classe: string, texte = '') => { const e = document.createElement('div'); e.className = classe; e.textContent = texte; calque.append(e); return e; };
  /** Un symbole sur le plateau : presque pas de texte, le nom vient au survol (ou toujours, si le joueur le demande). */
  const symbole = (e: HTMLElement, icone: string, nom: string, texte = '') => { e.dataset.i = icone; e.dataset.nom = nom; if (e.textContent !== texte) e.textContent = texte; return e; };
  function pion(cle: string | number, id: string, c: number, pv: number): Pion {
    const o = clone(modeles.get(id)!), h = id in HEROS, vole = id === 'nuee'; let corps!: THREE.SkinnedMesh; o.traverse((q: any) => { if (q.isMesh) corps = q; }); const u = reglagePeau(), brut = corps.material as THREE.MeshStandardMaterial; if (h) u.bord.value.set(4, 1.8, 0.4);
    const normal = peau(brut, true, u, false, vole), efface = peau(brut, true, u, true, vole); if (vole) corps.geometry = enEssaim(corps.geometry); corps.material = normal; corps.castShadow = corps.receiveShadow = true; const infos = corps.userData as Infos & { lueurs?: { os: string; p: C3 }[] }; corps.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, infos.taille / 2, 0), infos.taille * 0.62 + 0.5);
    const chef = ENNEMIS[id]?.boss, ech = id === 'chaudiere' || id === 'mere-suie' ? 1.22 * K : K; o.scale.setScalar(ech); const f = FICHES[id], a = new Acteur(o, infos, f.allure, f.garde); a.pied(DESSUS); const lueurs: THREE.Sprite[] = []; for (const l of infos.lueurs ?? []) { const s = new THREE.Sprite(halo.clone()); s.material.color.set(h ? '#ffb45a' : '#6a35ff').multiplyScalar(1.6); s.position.set(...l.p); s.scale.setScalar(0.34); o.getObjectByName(l.os)?.add(s); lueurs.push(s); }
    const couleur = h ? '#e8a531' : chef ? '#d8401e' : '#4b2a9c', bande = new THREE.MeshStandardMaterial({ color: couleur, roughness: 0.4, metalness: 0.2, emissive: couleur, emissiveIntensity: 0.1 }), socle = new THREE.Group(); for (const [x, y] of [[pied, gris], [anneau, bande], [plat, dessus]] as const) { const q = new THREE.Mesh(x, y); q.castShadow = q.receiveShadow = true; socle.add(q); }
    const g = new THREE.Group(), ou = lieu(c, SOL), t2 = new THREE.Mesh(tacheG, tacheM); t2.position.y = 0.033; t2.renderOrder = 1; t2.visible = !reg.contact; taches.add(t2); g.add(o, socle, t2); p2.set(g, t2); g.position.copy(ou); scene.add(g); const el = etiquette(`vie ${h ? 'heros' : 'ennemi'}`), tour = h ? 0 : Math.atan2(LG / 2 - ou.x, H / 2 - ou.z);
    const p: Pion = { c, cle, id, heros: h, g, o, socle, corps, normal, efface, u, a, haut: infos.taille * ech + 0.11, ou, tour, vise: tour, recul: new THREE.Vector3(), tombe: false, lueurs, bande, pv, max: h ? HEROS[id].pv : ENNEMIS[id].pv, el, occupe: Promise.resolve() }; g.rotation.y = tour; pions.set(cle, p); ecritVie(p); if (chef && braises) { bande.emissiveIntensity = 0.9; g.add(braises); braises.intensity = 7; }
    if (h) void arsenal(id, corps, ch, M).then((a) => { if (pions.get(cle) !== p) return a.detruire(); p.ars = a; p.mise = attirail.habille(o, corps, p.a, priseGauche(id)); p.tenue = undefined; if (dernier) arme3d(p, dernier); }).catch((e) => console.error(e)); return p;
  }
  /** Ce que le héros tient et porte se voit sur la figurine : les deux mains, le rang, l'élément, le plastron. */
  function arme3d(p: Pion, E: Etat) { const h = E.heros.find((q) => q.id === p.id); if (!h || !p.ars) return; const ars = p.ars, l = [...h.perso, ...h.sac], de = (n: number) => l.find((q) => q.n === n); p.mise?.met(de(h.gauche), de(h.corps), async (id) => ars.copie(PERSOS[id].genre === 'autre'));
    const m = enMain(h), propre = !!PERSOS[m.id], cle = `${m.id}${m.rang}${m.el}`; if (p.tenue === cle) return; p.tenue = cle; const alternative = propre && PERSOS[m.id].genre === 'autre', etat = { alternative, rang: m.rang, element: (m.el[0].toUpperCase() + m.el.slice(1)) as ElementArme };
    if (propre) ars.equipe(etat); else void attirail.commun(m.id).then((o) => { if (p.tenue === cle && p.ars === ars) ars.equipe({ ...etat, commun: o }); }).catch((e) => console.error(e)); p.a.directionArme = !propre ? [-0.36, 0.92, 0.1, 1] : alternative ? (p.id === 'fournaud' ? [-0.21, 0.93, 0.32, 1] : [-0.34, 0.83, 0.44, 1]) : undefined; }
  const ecritVie = (p: Pion) => { p.el.innerHTML = ''; const b = document.createElement('i'); b.style.width = `${Math.max(0, 100 * p.pv / p.max)}%`; p.el.append(b); p.el.classList.toggle('blesse', p.pv < p.max); };
  const retire = (p: Pion) => { if (braises?.parent === p.g) { braises.intensity = 0; scene.add(braises); } p.mise?.retire(); p.ars?.detruire(); scene.remove(p.g); taches.delete(p2.get(p.g)!); p2.delete(p.g); p.el.remove(); p.normal.dispose(); p.efface.dispose(); p.bande.dispose(); morts.delete(p); if (p.id === 'nuee') p.corps.geometry.dispose(); };

  // --- temps du jeu : les attentes suivent les images, une page cachée se met en pause ---
  let vite = 1; const attentes: { t: number; f: () => void }[] = [], attends = (t: number) => new Promise<void>((f) => { attentes.push({ t, f }); });
  const tete = (p: Pion) => p.g.position.clone().setY(p.ou.y + p.haut + 0.1);
  const flottants = new Set<{ el: HTMLElement; ou: V3; t: number }>(), ecrit = (ou: V3, texte: string, classe = '') => { flottants.add({ el: etiquette(`flotte ${classe}`, texte), ou, t: 0 }); };
  const regarde = (p: Pion, v: V3) => { const d = v.clone().sub(p.g.position); if (d.lengthSq() > 0.01) p.vise = Math.atan2(d.x, d.z); };
  const nombre = (n: number) => String(Math.round(n * 10) / 10).replace('.', ',');
  async function glisse(p: Pion, chemin: number[], vitesse: number) { for (let i = 1; i < chemin.length; i++) { const a = p.ou.clone(), b = lieu(chemin[i], SOL); regarde(p, b); if (NIVEAU[p.c] !== NIVEAU[chemin[i]]) { p.c = chemin[i]; etages(); } p.c = chemin[i]; await new Promise<void>((ok) => M.vie(1 / vitesse, (k) => p.ou.lerpVectors(a, b, k), ok)); p.ou.copy(b); } M.fumee(p.ou.clone().setY(p.ou.y + 0.05), 3, 0.1); }
  /** Une attaque ou un pouvoir, vers une figurine ou vers un point. `effet` part au moment du coup. */
  async function agit(p: Pion, quoi: 'attaque' | 'pouvoir', l: Pion | null, point: V3, effet: () => void, teinte?: C3, crit = false) {
    const f = FICHES[p.id], act = quoi === 'attaque' && p.ars?.etat.alternative ? secondeAttaque(p.id, p.ars.couleur) : f[quoi]; regarde(p, point); await attends(0.16); const vers = point.clone().sub(p.ou).setY(0); const loin = Math.max(0.8, vers.length()); if (vers.lengthSq() < 0.01) vers.set(Math.sin(p.vise), 0, Math.cos(p.vise)); vers.normalize(); const cote = new THREE.Vector3(vers.z, 0, -vers.x); p.tour = p.vise; let fait = false; const coup = () => { if (!fait) { fait = true; effet(); } };
    const s: Scene3 = { M, vers, cote, loin, taille: p.haut, but: (h = 0.5) => (l ? l.g.position.clone() : point.clone()).setY((l ? l.ou.y : point.y) + (h ? DESSUS + (l ? l.haut : 0.6) * h : 0.03)), sol: (d = 0, x = 0) => p.g.position.clone().addScaledVector(vers, d).addScaledVector(cote, x).setY(p.ou.y + 0.03), os: (n, q) => p.a.lieu(n, q), arme: (c = 'r', part = 1) => c === 'r' && p.ars?.etat.alternative ? p.ars.bout(part) : p.a.lieu(`hand_${c}`, f.bout[c].map((x) => x * part)), touche: coup, attire: () => {}, lampes: () => {}, secousse: (x) => { choc = Math.max(choc, x * 0.5); }, ralenti: () => {}, meute: () => {}, cachesocle: (oui) => { p.socle.visible = !oui; } };
    const cles = act.cles.map(([t, q, e]) => (q?.va && q.va[1] >= 9 ? [t, { ...q, va: [q.va[0], q.va[1] === 99 ? loin + 0.4 : loin + (p.id === 'nuee' ? -0.12 : 0.3)] }, e] : [t, q, e]) as Cle);
    const el = quoi === 'attaque' && teinte && teinte !== OR ? (Object.keys(TEINTE).find((k) => TEINTE[k] === teinte) as 'feu' | 'eau' | 'air' | 'terre' | undefined) : undefined; if (el) element(s, el, act.duree, !!crit);
    if (quoi === 'attaque' && crit) { const c = teinte ?? OR, mains = [() => s.arme(), ...(p.mise?.bout() ? [() => p.mise!.bout() ?? s.arme()] : [])]; for (const m of mains) { M.seme(1, { ou: m(), c, forme: 4, taille: 0.3, vie: 0.5, vite: 0, cible: m, tire: 60, frein: 14 }); M.seme(14, { ou: m(), dans: 0.05, c, taille: 0.014, vie: 0.6, vite: 0.7, file: 0.03 }); } }
    if (quoi === 'attaque' && p.mise?.bout()) M.trainee(() => p.mise?.bout() ?? s.arme(), () => p.mise?.bout(0.6) ?? s.arme(), { c: teinte ?? OR, duree: act.duree * 0.6 });
    if (teinte && teinte !== OR && quoi === 'attaque') M.trainee(() => s.arme(), () => s.arme('r', 0.72), { c: teinte, duree: act.duree * 0.7 });
    p.a.joue(cles, act.duree, act.faits.map(([t, h]) => [t, () => h(s)]), false, () => { p.socle.visible = true; }); await attends(act.duree * 0.78); coup(); await attends(act.duree * 0.16);
  }
  function encaisse(p: Pion, n: number, crit: boolean, de: V3, c: C3) { const v = p.g.position.clone().sub(de).setY(0).normalize(); p.u.coup.value.set(c[0], c[1], c[2], 0.34); M.impact(p.g.position.clone().setY(p.ou.y + p.haut * 0.55), c, crit ? 0.8 : 0.45, v); p.pv = Math.max(0, p.pv - n); ecritVie(p); ecrit(tete(p), `${crit ? 'Critique ! ' : ''}-${nombre(n)}`, p.heros ? 'mal' : 'bien'); if (!p.tombe) { p.recul.addScaledVector(v, 0.1); p.a.joue(p.id === 'nuee' ? TOUCHE_ESSAIM : TOUCHE, 0.7); } if (crit) choc = Math.max(choc, 0.04); }
  function meurt(p: Pion) { pions.delete(p.cle); morts.add(p); p.tombe = true; p.el.remove(); p.a.joue(p.id === 'nuee' ? CHUTE_ESSAIM : p.id === 'chaudiere' ? CHUTE_CHAUDIERE : CHUTE_ETEINT, 1.7, [[0.3, () => M.flaque(p.g.position.clone(), { r: 0.7, duree: 1.8 })], [0.4, () => { M.suie(p.g.position.clone().setY(p.ou.y + 0.5), 22, 0.26, 1); if (M.el.actif) M.el.nuage(p.g.position.clone().setY(p.ou.y + 0.45), { r: 0.55, duree: 1.2 }); M.jet(0.9, 50, () => ({ ou: p.a.lieu('spine_01'), dans: p.haut * 0.24, c: VIOLET, taille: 0.016, vie: 1.2, vite: 0.4, poids: -0.8 })); }]], true); void attends(1.9).then(() => retire(p)); }

  let choc = 0, dit: (t: string, fort: boolean, phase: boolean) => void = () => {}, film: (f: Film) => Promise<boolean> = async () => false;
  /** Dans une phase de la ville : les Éteints avancent, lancent leurs dés d'une seule poignée, puis frappent un par un. */
  type Coup = Extract<Fait, { t: 'coup' }>; const range = (F: Fait[]) => { const r: (Fait | Coup[])[] = []; let bloc: Fait[] = []; const pousse = () => { const c = bloc.filter((f): f is Coup => f.t === 'coup'); if (c.length) { const va = (f: Fait) => f.t === 'va' && typeof f.q === 'number'; r.push(...bloc.filter(va), c, ...bloc.filter((f) => !va(f))); } else r.push(...bloc); bloc = []; }; for (const f of F) { if (f.t === 'phase') { pousse(); r.push(f); } else bloc.push(f); } pousse(); return r; };
  async function jette(l: { cle: string | number; de?: Pion; vers?: Pion; face: number; il: number; critique?: number; heros: boolean; bien: boolean }[]) {
    const ok = l.filter((q) => q.de && q.vers); await Promise.all(ok.map((q) => q.de!.occupe)); await D.lance(ok.map((q): Lancer => ({ ...q, de: q.de!.ou.clone(), vers: q.vers!.ou.clone() })), [...pions.values()].map((p) => p.ou));
    for (const q of ok) { const ou = D.ou(q.cle); if (ou) ecrit(ou.setY(ou.y + 0.62), q.bien && q.face >= (q.critique ?? 6) ? `${q.face} ✦` : q.bien ? `${q.face} ✓` : `${q.face} ×`, q.bien ? (q.heros ? 'bien' : 'mal') : 'rate'); if (ou && q.bien && q.heros) M.onde(ou.setY(Math.round(ou.y / HAUTEUR) * HAUTEUR + 0.04), { c: OR, r: 0.7, duree: 0.5 }); } await attends(0.3);
  }
  /** Joue une suite de faits. Les Éteints avancent presque ensemble ; chaque coup se voit un par un. */
  async function joue(F: Fait[], E: Etat) {
    let rayons = false, bilan = ''; D.ramasse();
    for (const f of range(F)) {
      if (Array.isArray(f)) { const v = pions.get(f[0].vise); if (v) suis(v.c); await jette(f.map((c) => ({ cle: c.e, de: pions.get(c.e), vers: pions.get(c.vise), face: c.de, il: c.il, heros: false, bien: c.touche }))); continue; }
      if(f.t==='civil'){
        for(const c of f.chemin.slice(1)){
          const a=refugie.position.clone(),b=lieu(c,SOL);
          await new Promise<void>(ok=>M.vie(.16,k=>{refugie.position.lerpVectors(a,b,k);refugie.position.y+=.08*Math.sin(k*Math.PI);},ok));
        }
      } else if (f.t === 'va') { const p = pions.get(f.q); if (!p) continue; if (typeof f.q === 'number' && f.chemin.every(voilee)) { p.c = f.chemin[f.chemin.length - 1]; p.ou.copy(lieu(p.c, SOL)); continue; } const h = typeof f.q === 'string', q = glisse(p, f.chemin, h ? 4.2 : 5.5); if (h) { suis(f.chemin[f.chemin.length - 1]); await q; } else { p.occupe = q; await attends(0.13); } }
      else if (f.t === 'degagement') {
        const p = pions.get(f.h);
        if (!p) continue;
        suis(p.c);
        await jette([{ cle: f.h, de: p, vers: p, face: f.face, il: f.seuil, critique: 7, heros: true, bien: f.reussi }]);
        dit('Dégagement · ' + f.face + ' sur ' + f.seuil + '+ · ' +
          (f.reussi ? 'Passage libre, 2 actions dépensées' : 'Bloqué, 1 action dépensée'), true, false);
        await attends(0.55);
        D.ramasse(f.h);
      }
      else if (f.t === 'de') { const p = pions.get(f.h)!, l = pions.get(f.e); if (l) regarde(p, l.g.position); suis(caseReelle((p.ou.x + (l ?? p).ou.x) / 2, (p.ou.z + (l ?? p).ou.z) / 2)); D.ramasse();
        const touches = f.faces.filter(d => d >= f.il);
        const critiques = touches.filter(d => d >= f.critique).length;
        bilan = f.faces.join(' · ') + '  /  ' + f.il + '+  —  ' + touches.length + (touches.length > 1 ? ' touches' : ' touche')
          + (critiques ? ' dont ' + critiques + (critiques > 1 ? ' critiques' : ' critique') : '');
        dit(bilan, false, false);
        await jette(f.faces.map((face, i) => ({
          cle: f.h + ':' + i, de: p, vers: l, face, il: f.il, critique: f.critique,
          heros: true, bien: face >= f.il,
        }))); await attends(f.touche ? 0.3 : 0.5); }
      else if (f.t === 'jet') {
        if (bilan) dit(bilan + '  →  ' + String(f.degats).replace('.', ',') + ' dégâts', false, false);
        bilan = '';
        const p = pions.get(f.h)!, l = pions.get(f.e); if (!l) continue; const c = TEINTE[arme(E.heros.find((q) => q.id === f.h)!).el]; const effet = () => { if (f.touche && f.degats) encaisse(l, f.degats, f.crit, p.g.position, c); else ecrit(tete(l), f.touche ? 'Bloqué' : 'Raté', 'rate'); if (f.mort) meurt(l); };
        const duel = filmDe({ heros: f.h, ennemi: l.id, arme: arme(E.heros.find((q) => q.id === f.h)!).p.id, crit: f.crit && f.touche && f.degats > 0, mort: f.mort, pouvoir: f.pouvoir }); if (duel && !cache(l) && await film(duel)) { D.ramasse(); effet(); await attends(0.6); continue; }
        if (f.pouvoir && f.h === 'isaure') { const o = FICHES.isaure.pouvoir; if (!rayons) { rayons = true; regarde(p, l.g.position); p.a.joue(o.cles, o.duree, []); await attends(o.duree * 0.46); } const but = l.g.position.clone().setY(l.ou.y + l.haut * 0.6); M.ruban(() => p.a.lieu('hand_r'), () => but, { c, large: 0.06, duree: 0.6 }); await attends(0.14); effet(); await attends(0.3); } else await agit(p, 'attaque', l, l.g.position.clone(), effet, c, f.crit); D.ramasse(); }
      else if (f.t === 'coup') { const p = pions.get(f.e), l = pions.get(f.h)!, v = pions.get(f.vise)!; if (!p) continue; await p.occupe; const pare = f.vise !== f.h; D.ramasse(f.e); suis(l.c); await agit(p, 'attaque', l, v.g.position.clone(), () => { if (pare) { ecrit(tete(v), 'Fournaud protège', 'bien'); } if (f.degats) encaisse(l, f.degats, f.crit, p.g.position, VIOLET); else ecrit(tete(l), f.touche ? 'Bloqué' : 'Raté', 'rate'); }); }
      else if (f.t === 'tombe') { const p = pions.get(f.h)!; p.tombe = true; p.pv = 0; ecritVie(p); p.a.joue(CHUTE_HEROS, 1.8, [[0.6, () => M.seme(40, { ou: p.a.lieu('spine_03'), dans: 0.12, c: OR, taille: 0.018, vie: 1.6, vite: 0.35, poids: -0.5 })]], true); ecrit(tete(p), 'À terre !', 'mal'); await attends(1.1); }
      else if (f.t === 'releve') { const p = pions.get(f.h)!; regarde(pions.get(f.par)!, p.g.position); p.tombe = false; p.pv = 3; p.a.repose(); ecritVie(p); M.onde(p.g.position.clone(), { c: OR, r: 1, duree: 0.8 }); ecrit(tete(p), 'Debout !', 'bien'); await attends(0.7); }
      else if (f.t === 'soin') { const p = pions.get(f.par)!, l = pions.get(f.h)!, effet = () => { l.pv = Math.min(l.max, l.pv + f.n); ecritVie(l); M.seme(30, { ou: l.g.position.clone().setY(l.ou.y + 0.7), dans: 0.3, c: [0.9, 2.2, 0.7], taille: 0.02, vie: 1.1, vite: 0.3, poids: -0.5 }); ecrit(tete(l), `+${f.n}`, 'bien'); }; if (f.pouvoir) await agit(p, 'pouvoir', l === p ? null : l, l === p ? p.g.position.clone().add(new THREE.Vector3(0, 0, 1)) : l.g.position.clone(), effet); else { effet(); await attends(0.6); } }
      else if (f.t === 'lampe') { const p = pions.get(f.par), ou = lieu(LAMPES[f.i].c, 1.5); if (voilee(LAMPES[f.i].c)) continue; suis(LAMPES[f.i].c); if (!petit) await attends(0.25); const effet = () => { lampes[f.i].oui.visible = f.a; lampes[f.i].non.visible = !f.a; if (f.a) { M.flash(ou, OR, 22, 0.7); M.onde(ou.clone().setY(0.05), { c: OR, r: 3, duree: 1 }); M.seme(36, { ou, dans: 0.15, c: OR, taille: 0.018, vie: 1.1, vite: 1 }); } else { M.suie(ou, 26, 0.3, 0.9); if (f.casse) { lampes[f.i].non.rotation.z = 0.4; M.seme(40, { ou, dans: 0.2, c: OR, taille: 0.02, vie: 0.9, vite: 1.8, poids: 3 }); choc = Math.max(choc, 0.06); } } ecrit(ou.clone().setY(2.1), f.a ? 'Rallumée' : f.casse ? 'Cassée' : 'Éteinte', f.a ? 'bien' : 'mal'); etatLampes[f.i] = f.a; }; if (p) await p.occupe; if (p && (f.pouvoir || !f.a)) await agit(p, f.pouvoir ? 'pouvoir' : 'attaque', null, lieu(LAMPES[f.i].c), effet); else { if (p) regarde(p, ou); effet(); await attends(0.7); } }
      else if (f.t === 'pouvoir') { const p = pions.get(f.h)!, v = f.c === undefined ? p.g.position.clone().add(new THREE.Vector3(Math.sin(p.vise), 0, Math.cos(p.vise))) : lieu(f.c); await agit(p, 'pouvoir', null, v, () => {}); }
      else if (f.t === 'lueur') { await agit(pions.get(f.h)!, 'pouvoir', null, lieu(f.c), () => { M.onde(lieu(f.c, 0.04), { c: OR, r: 0.8, duree: 1 }); }); }
      else if (f.t === 'cheminee') { const p = pions.get(f.h)!; M.fumee(p.g.position.clone().setY(0.5), 16, 0.3); await new Promise<void>((ok) => M.vie(0.45, (k) => p.o.scale.setScalar(K * (1 - k * 0.96)), ok)); p.ou.copy(lieu(f.a, SOL)); M.fumee(p.ou.clone().setY(0.5), 16, 0.3); await new Promise<void>((ok) => M.vie(0.45, (k) => p.o.scale.setScalar(K * (0.04 + k * 0.96)), ok)); p.o.scale.setScalar(K); }
      else if (f.t === 'bruit') { for (const r of [1, 0.66, 0.33]) M.onde(lieu(f.c, 0.05), { c: [0.4, 1.1, 1.8], r: f.n * ouie(E) * r, duree: 0.9 }); ecrit(lieu(f.c, 1.6), `Bruit ${f.n}`, 'bruit'); await attends(0.55); }
      else if (f.t === 'entre') { const e = E.ennemis.find((q) => q.n === f.n); if (!e || pions.has(f.n)) continue; const p = pion(f.n, e.t, f.c, ENNEMIS[e.t].pv); M.flaque(p.ou.clone().setY(0.03), { r: 0.6, duree: 1 }); p.a.joue(RECRUE.filter(([, q]) => !q?.va).map(([t, q, e2]) => [t, q, e2] as Cle), 1.1); await attends(0.12); }
      else if (f.t === 'trouve') { const p = pions.get(f.h)!; M.onde(p.g.position.clone().setY(0.04), { c: OR, r: 1, duree: 0.7 }); if (f.perso) M.seme(44, { ou: p.g.position.clone().setY(0.6), dans: 0.3, c: OR, taille: 0.022, vie: 1.3, vite: 0.6, poids: -0.5 }); ecrit(tete(p), f.perso ? 'Trouvaille !' : f.pieces.length ? 'Trouvé' : 'Sac plein', 'bien'); await attends(0.5); }
      else if (f.t === 'main') { const p = pions.get(f.h)!; arme3d(p, E); M.onde(p.g.position.clone().setY(0.04), { c: OR, r: 0.6, duree: 0.4 }); }
      else if (f.t === 'unique') {
        const p = pions.get(f.h)!, au = (q: Pion) => q.g.position.clone().setY(q.ou.y), pres = new Set(f.cases); await p.occupe; suis(f.c); regarde(p, lieu(f.c));
        await joueCarte(f.id, { M, scene, objet: async (id) => new THREE.Mesh(await moule(id), mat), attends, secoue: (x) => { choc = Math.max(choc, x); }, moi: au(p), haut: p.haut, but: lieu(f.c, 0), cases: f.cases.map((c) => lieu(c)), heros: [...pions.values()].filter((q) => q.heros && q !== p && pres.has(q.c)).map(au), ennemis: [...pions.values()].filter((q) => !q.heros && pres.has(q.c) && !cache(q)).map(au) }); poseUniques(E);
      }
      else if (f.t === 'saut') {
        const l = [[pions.get(f.h)!, f.a], ...(f.avec ? [[pions.get(f.avec)!, E.heros.find((q) => q.id === f.avec)!.c]] : [])] as [Pion, number][]; if (!f.avec) M.fumee(l[0][0].ou.clone().setY(l[0][0].ou.y + 0.1), 10, 0.24);
        await Promise.all(l.map(async ([p, c]) => { const a = p.ou.clone(), b = lieu(c, SOL), d = a.distanceTo(b); regarde(p, b); p.c = c; if (f.avec) { M.el.pilier(a, { r: 0.5, h: 3, duree: 0.9 }); M.el.pilier(b, { r: 0.5, h: 3, duree: 0.9 }); await new Promise<void>((ok) => M.vie(0.3, (k) => p.o.scale.setScalar(K * (1 - k * 0.96)), ok)); p.ou.copy(b); await new Promise<void>((ok) => M.vie(0.35, (k) => p.o.scale.setScalar(K * (0.04 + k * 0.96)), ok)); p.o.scale.setScalar(K); } else await new Promise<void>((ok) => M.vie(0.45 + d * 0.05, (k) => { p.ou.lerpVectors(a, b, k); p.ou.y += Math.sin(k * Math.PI) * (1.8 + d * 0.16); }, ok)); p.ou.copy(b); }));
        if (!f.avec) { M.fumee(lieu(f.a, 0.1), 14, 0.28); M.onde(lieu(f.a, 0.04), { c: OR, r: 1, duree: 0.5 }); choc = Math.max(choc, 0.05); } etages(); await attends(0.2);
      }
      else if (f.t === 'piege') { await Promise.all([...pions.values()].map((p) => p.occupe)); suis(f.c); M.bris(lieu(f.c, 0.25), 22, [0.35, 0.33, 0.3]); M.impact(lieu(f.c, 0.35), OR, 0.5); poseUniques(E); }
      else if (f.t === 'brule') { const p = pions.get(f.e); if (!p) continue; await p.occupe; encaisse(p, f.degats, false, p.g.position.clone().add(new THREE.Vector3(0, 0, 0.5)), f.el && f.el !== 'neutre' ? M.el.COULEUR[f.el] : FEU); if (f.mort) meurt(p); await attends(0.35); }
      else if (f.t === 'feu') { const p = pions.get(f.h)!, ou = lieu(f.c, 0.1); regarde(p, ou); M.flash(ou, FEU, 18, 0.5); M.onde(ou, { c: FEU, r: 0.8, duree: 0.5 }); feux = [...feux, f.c]; peintCases(E); await attends(0.5); }
      else if (f.t === 'decor') {
        const b = f.quoi === 'bouche' ? null : f.quoi === 'perce' ? PAROIS[f.i] : PORTES[f.i], [x, z] = b ? lieuBord(b) : [X(CHEMINEES[f.i]) + 0.5, Z(CHEMINEES[f.i]) + 0.5], ou = new THREE.Vector3(x, 0.8, z), p = f.h ? pions.get(f.h) : f.e !== undefined ? pions.get(f.e) : undefined; if (p) await p.occupe; suis(cl(Math.min(L - 1, Math.floor(x)), Math.min(H - 1, Math.floor(z))));
        const effet = () => { void refait(E.decor); M.bris(ou, f.quoi === 'perce' ? 40 : 16, f.quoi === 'perce' ? [0.3, 0.28, 0.25] : [0.3, 0.18, 0.08]); M.fumee(ou.clone().setY(0.3), f.quoi === 'perce' ? 16 : 6, 0.26); if (f.quoi === 'perce' || f.quoi === 'cede') choc = Math.max(choc, 0.08); ecrit(ou.clone().setY(1.9), { barre: 'Barricadée', ote: 'Dégagée', cede: 'La barricade cède', perce: 'Mur percé', bouche: 'Cheminée bouchée' }[f.quoi], f.quoi === 'cede' || f.e !== undefined ? 'mal' : 'bien'); };
        if (p && f.quoi === 'perce') await agit(p, 'attaque', null, ou, effet); else { if (p) regarde(p, ou); await attends(0.2); effet(); } await attends(0.6);
      }
      else if (f.t === 'cogne') { const p = pions.get(f.e); if (!p) continue; await p.occupe; const [x, z] = lieuBord(PORTES[f.i]), ou = new THREE.Vector3(x, 0.8, z); suis(p.c); await agit(p, 'attaque', null, ou, () => { M.bris(ou, 14, [0.3, 0.18, 0.08]); choc = Math.max(choc, 0.03); ecrit(ou.clone().setY(1.8), `Barricade ${f.reste}/6`, 'mal'); }); }
      else if (f.t === 'chute') {
        const p = pions.get(f.h)!, c0 = LAMPES[f.i].c, dx = X(f.cases[0]) - X(c0), dz = Z(f.cases[0]) - Z(c0), q = lampes[f.i], axe = new THREE.Vector3(dz, 0, -dx); suis(f.cases[0]); await agit(p, 'attaque', null, lieu(c0), () => { M.bris(lieu(c0, 0.3), 14, [0.25, 0.25, 0.27]); });
        q.oui.visible = false; q.non.visible = true; const depart = q.non.quaternion.clone(), t = new THREE.Quaternion(); etatLampes[f.i] = false; await new Promise<void>((ok) => M.vie(0.6, (k) => { q.non.quaternion.copy(t.setFromAxisAngle(axe, 1.5 * k * k * k)).multiply(depart); }, ok)); q.non.quaternion.copy(depart);
        await refait(E.decor); choc = Math.max(choc, 0.14); for (const c of f.cases) { M.fumee(lieu(c, 0.15), 9, 0.26); M.bris(lieu(c, 0.2), 12, [0.3, 0.28, 0.25]); } const bout = lieu(f.cases[f.cases.length - 1], 0.3); M.flash(bout, OR, 24, 0.5); M.seme(50, { ou: bout, dans: 0.2, c: OR, taille: 0.02, vie: 1, vite: 2.2, poids: 4 }); ecrit(lieu(f.cases[0], 1.4), 'Réverbère abattu', 'bien'); await attends(0.5);
      }
      else if (f.t === 'protege') { const p = pions.get(f.h); if (p) ecrit(tete(p).setY(p.haut + 0.45), f.texte, 'bien'); await attends(0.3); }
      else if (f.t === 'signe') { const p = pions.get(f.e); if (!p || cache(p)) continue; await p.occupe; suis(p.c); ecrit(tete(p).setY(p.haut + 0.45), f.quoi === 'sonne' ? '✶ ✶' : f.texte, 'bien'); await attends(0.3); }
      else if (f.t === 'geste') { const p = pions.get(f.h)!, ou = lieu(f.c, 0.6); regarde(p, ou); M.onde(lieu(f.c, 0.05), { c: OR, r: 1.1, duree: 0.7 }); M.seme(36, { ou, dans: 0.25, c: OR, taille: 0.02, vie: 1.1, vite: 0.8, poids: -0.4 }); poseLieux(E); charges(E); await attends(0.5); }
      else if (f.t === 'sautePont') { const ou = lieu(f.c, 0.2).add(new THREE.Vector3(0.5, 0, 0.5)); suis(f.c); await attends(0.4); M.flash(ou, FEU, 40, 0.6); M.onde(ou, { c: FEU, r: 3.2, duree: 0.9 }); M.bris(ou, 70, [0.3, 0.28, 0.25]); M.fumee(ou, 26, 0.5); choc = Math.max(choc, 0.2); void refait(E.decor); poseLieux(E); await attends(1.1); }
      else if (f.t === 'passerelle') { suis(f.c); M.onde(lieu(f.c, 0.1), { c: AZUR, r: 2.2, duree: 1 }); choc = Math.max(choc, 0.06); void refait(E.decor); ecrit(lieu(f.c, 1.6), 'Nouveau passage', 'mal'); await attends(1); }
      else if (f.t === 'phase') { await Promise.all([...pions.values()].map((p) => p.occupe)); dit(f.nom, true, true); await attends(0.55); }
      else if (f.t === 'repris') { const q = P.quartiers![f.i], ou = new THREE.Vector3(q.ou[0] + 5.5, 0.05, q.ou[1] + 6); for (const l of q.lampes) { const a = lieu(LAMPES[l].c, 1.5); M.flash(a, OR, 26, 0.9); M.seme(40, { ou: a, dans: 0.2, c: OR, taille: 0.02, vie: 1.4, vite: 1.2, poids: -0.4 }); } M.onde(ou, { c: OR, r: 7, duree: 1.4 }); dit(`${q.nom} : quartier repris`, true, false); await attends(0.8); }
      else if (f.t === 'dit') { dit(f.texte, !!f.fort, false); if (f.fort) await attends(0.5); }
      else if (f.t === 'vague') dit(`Vague en préparation : ${VAGUES[f.id].nom}`, false, false);
      else if (f.t === 'contree') { const q = P.quartiers![f.i], p = pions.get(f.h); if (p) suis(p.c); dit(f.n ? `${q.nom} : ${f.n} Éteint${f.n > 1 ? 's' : ''} embusqué${f.n > 1 ? 's' : ''} !` : `${q.nom} : tout est calme.`, true, false); await attends(0.9); }
      else if (f.t === 'lieu') { const q = P.interieurs[f.i], p = pions.get(f.h); if (p) suis(p.c); dit(f.n ? `${HEROS[f.h].nom} découvre ${q.en} : ${f.n} Éteint${f.n > 1 ? 's' : ''} !` : `${HEROS[f.h].nom} découvre ${q.en} : personne.`, true, false); await attends(0.9); }
      else if (f.t === 'evenement') { const v = EVENEMENTS[f.id]; if (f.quoi === 'annonce') continue; dit(f.quoi === 'debut' ? `${v.nom} : ${v.texte}` : `Fin de l’événement : ${v.nom}`, true, false); await attends(0.9); }
    }
    await Promise.all([...pions.values()].map((p) => p.occupe)); await attends(0.12);
  }
  let feux: number[] = [], braise = 0;
  const etatLampes = LAMPES.map(() => false), panneaux: { el: HTMLElement; ou: V3; c?: number; montre?: boolean; but?: boolean }[] = []; let entrees: { el: HTMLElement; ou: V3 }[] = [];
  LAMPES.forEach((q) => panneaux.push({ el: etiquette('pic lampe-morte'), ou: lieu(q.c, 2.35), c: q.c })); CACHES.forEach((c) => panneaux.push({ el: etiquette('pic cache'), ou: lieu(c, 1.05), c }));
  const lieux = P.noires.map(([x0, z0, x1, z1]) => { const c = cl(x0, z0), q = { el: etiquette('pic lieu'), ou: lieu(c).add(new THREE.Vector3((x1 - x0) / 2, 1.5, (z1 - z0) / 2)), c, montre: true }; panneaux.push(q); return q; });
  const barres = PORTES.map((b) => { const [x, z] = lieuBord(b), q = { el: etiquette('pic barre'), ou: new THREE.Vector3(x, 2, z) }; q.el.hidden = true; panneaux.push(q); return q; });
  // --- coupe des bâtiments : quel étage de chaque maison est montré ---
  let coupe: 'auto' | 'tout' | 'bas' = 'auto', repere = ''; const force = new Map<number, number>(), marches = hauts.map((h) => { const el = etiquette('pic escalier'); el.onclick = () => { force.set(h.e.maison, h.vue === h.e.niveau ? h.e.niveau - 1 : h.e.niveau); etages(); }; return { el, h }; });
  const maisonDe = (c: number) => { const e = etageDe(c); return e < 0 ? interieur(c) : hauts[e].e.maison; }, montree = (c: number) => { const m = maisonDe(c), h = hauts.find((q) => q.e.maison === m); return !h || h.vue === NIVEAU[c]; };
  // --- intérieurs dans le noir tant qu'aucun héros n'y est entré : décor peint en noir, étiquettes et figurines cachées ---
  const nuits = new Float32Array(LG * H * 4), noirs = new THREE.DataTexture(nuits, LG, H, THREE.RGBAFormat, THREE.FloatType), voiles = P.noires.map(() => 1), sombres = new Set<number>(); let posts: number[] = [];
  const voile = (i: number) => { const [x0, z0, x1, z1] = P.noires[i]; for (let z = z0; z <= z1; z++) for (let x = x0; x <= x1 && x < LG; x++) nuits.set([x0 + voiles[i] * 0.499, z0, x1 + 1, z1 + 1], (z * LG + x) * 4); noirs.needsUpdate = true; }; P.noires.forEach((_, i) => voile(i)); mat.userData.u.noirs.value.dispose(); mat.userData.u.noirs.value = noirs;
  const assombrit = (E: Etat) => { const la = E.heros.filter((h) => !h.sorti); posts = la.filter((h) => !h.terre).map((h) => h.c); P.noires.forEach((_, i) => { if (E.lieux[i]?.vu || la.some((h) => maisonDe(h.c) === i)) sombres.delete(i); else sombres.add(i); }); };
  // --- le voile : ce que l'équipe n'a pas encore vu reste noir, puis se découvre en s'éloignant du héros ---
  let connu: string | undefined; const gaze = new Uint8Array(LG * H), cible2 = new Float32Array(LG * H), part = new Float32Array(LG * H), carte = new THREE.DataTexture(gaze, LG, H, THREE.RedFormat); carte.magFilter = carte.minFilter = THREE.LinearFilter; carte.unpackAlignment = 1; let bouge = true;
  const voilee = (c: number) => { if (!connu) return false; const [x, z] = REEL[c]; return connu[cl(x, z)] !== '1'; };
  /** `d` : d'où part la découverte ; sans lui, tout se montre d'un coup. */
  const devoile = (E: Etat, d?: number) => {
    const neuf = connu === undefined || d === undefined; connu = E.explore ?? '1'.repeat(L * H); const o = d === undefined ? [0, 0] : REEL[d]; for (let z = 0; z < H; z++) for (let x = 0; x < LG; x++) { const i = z * LG + x, oui = connu[cl(x, z)] === '1'; if (neuf) part[i] = cible2[i] = +oui; else if (oui && !cible2[i]) { cible2[i] = 1; part[i] = -Math.max(0, Math.hypot(x - o[0], z - o[1]) - 5) * 0.16; } } bouge = true;
    for (const m of morceaux) { let vu = false; for (let z = Math.max(0, m.q[1] * 12 - 1); z < Math.min(H, m.q[1] * 12 + 13) && !vu; z++) for (let x = Math.max(0, m.q[0] * 11 - 1); x < Math.min(LG, m.q[0] * 11 + 12) && !vu; x++) vu = connu[cl(x, z)] === '1'; m.o.visible = vu; if (m.p) m.p.visible = vu; } lune.shadow.needsUpdate = true;
  };
  const soupire = (dt: number) => { if (!bouge) return; bouge = false; for (let i = 0; i < part.length; i++) { if (part[i] < cible2[i]) { part[i] = Math.min(1, part[i] + dt * 1.7); bouge = true; } gaze[i] = Math.round(255 * Math.max(0, part[i])); } carte.needsUpdate = true; };
  /** Dans une pièce inexplorée. Un Éteint que l'un des héros voit par l'ouverture reste montré : il peut être visé. */
  const noye = (c: number) => sombres.has(maisonDe(c)), cache = (p: Pion) => !p.heros && (voilee(p.c) || (noye(p.c) && !posts.some((h) => voit(h, p.c))));
  function etages() {
    if (!hauts.length || !dernier) return; const a = dernier.actif ? pions.get(dernier.actif) : undefined, k = `${dernier.actif}${a ? NIVEAU[a.c] : ''}`; if (k !== repere) { repere = k; force.clear(); }
    for (const h of hauts) {
      const m = h.e.maison, max = Math.max(...hauts.filter((q) => q.e.maison === m).map((q) => q.e.niveau)), ici = (c: number) => maisonDe(c) === m; let v = 0;
      if (sombres.has(m) && ![...choix].some(([c, q]) => q > 1 && ici(c))) { h.vue = 0; h.g.visible = false; continue; }
      if (coupe === 'tout') v = max; else if (coupe === 'auto') { if (a && ici(a.c)) v = NIVEAU[a.c]; else for (const p of pions.values()) if (p.heros && ici(p.c)) v = Math.max(v, NIVEAU[p.c]); for (const [c, q] of choix) if (q > 1 && ici(c)) v = Math.max(v, NIVEAU[c]); } h.vue = force.get(m) ?? v; h.g.visible = h.e.niveau <= h.vue;
    }
    for (const { el, h } of marches) { const monte = h.vue === h.e.niveau - 1; el.hidden = sombres.has(h.e.maison) || (!monte && h.vue !== h.e.niveau); symbole(el, monte ? 'haut' : 'bas', monte ? h.e.nom : "Voir l'étage du dessous"); } lune.shadow.needsUpdate = true;
  }
  // --- lieux de la mission : l'objet posé, son étiquette, et ce que portent les héros ---
  const poses3 = new Map<number, { cle: string; o: THREE.Mesh | null; el: HTMLElement; ou: V3; c: number }>();
  function poseLieux(E: Etat) {
    const l = E.mission?.sites ?? [], vus = new Set(sitesVus(E)); for (const [i, q] of poses3) if (!l[i] || l[i].c !== q.c) { q.o?.removeFromParent(); q.el.remove(); panneaux.splice(panneaux.findIndex((p) => p.el === q.el), 1); poses3.delete(i); }
    l.forEach((s, i) => {
      let q = poses3.get(i); if (!q) { q = { cle: '', o: null, el: etiquette('pic but-ici'), ou: lieu(s.c, s.modele ? 1.9 : 1.2), c: s.c }; poses3.set(i, q); panneaux.push(Object.assign(q, { montre: true, but: true })); }
      q.el.hidden = !vus.has(s); symbole(q.el, '', `${s.nom} : ${s.verbe.toLowerCase()}`, s.signe); const id = (s.fait ? s.apres : s.modele) ?? ''; if (id === q.cle) return; q.cle = id; q.o?.removeFromParent(); q.o = null; const moi = q; if (id) void seul(id, s.c, s.tour).then((o) => { if (moi.cle === id && poses3.get(i) === moi) moi.o = o; else o.removeFromParent(); });
    });
  }
  const charge3 = new Map<string, { o: THREE.Object3D; el: HTMLElement }>(), MODELE_PORTE: Record<string, string> = { vivres: 'vivres', poudre: 'cour-tonneau', piece: 'caisse-fouille' };
  function charges(E: Etat) {
    for (const [id, q] of charge3) if (!objetPorte(E, id)) { q.o.removeFromParent(); q.el.remove(); charge3.delete(id); }
    for (const id of Object.keys(E.mission?.porte ?? {})) { const p = pions.get(id); if (!p || charge3.has(id)) continue; const q = { o: new THREE.Group(), el: symbole(etiquette('pic porte'), 'caisse', `Porte : ${objetPorte(E, id)!.nom}`) }; charge3.set(id, q); q.o.position.set(0, 0.55, -0.34); p.g.add(q.o); void moule(MODELE_PORTE[E.mission!.porte[id]]).then((g) => { const m = new THREE.Mesh(g, mat); m.scale.setScalar(0.42); m.castShadow = true; q.o.add(m); }); }
  }
  /** Remet la scène exactement dans l'état des règles. */
  // Pion de sauvetage et balise du refuge, indépendants du squelette des héros.
  const refugie = new THREE.Group(), refuge = new THREE.Group();
  scene.add(refugie,refuge);
  const pieceCivil=(g:THREE.Object3D,geo:THREE.BufferGeometry,color:number,x:number,y:number,z:number)=>{
    const m=new THREE.Mesh(geo,new THREE.MeshStandardMaterial({color,roughness:.72,flatShading:true}));
    m.position.set(x,y,z);m.castShadow=true;g.add(m);return m;
  };
  const boule=(r:number)=>new THREE.SphereGeometry(r,12,9);
  const or=0xffbd53, vert=0x218879;
  pieceCivil(refugie,new THREE.CylinderGeometry(.35,.38,.09,24),or,0,.05,0);
  pieceCivil(refugie,new THREE.CylinderGeometry(.32,.33,.06,24),0x293740,0,.11,0);
  for(const s of [-1,1]){
    pieceCivil(refugie,boule(.105),0x442d28,s*.12,.2,.05).scale.z=1.5;
    pieceCivil(refugie,boule(.085),0x935833,s*.25,.54,.04);
  }
  const cape=pieceCivil(refugie,new THREE.CylinderGeometry(.16,.29,.49,12),vert,0,.51,0);
  pieceCivil(refugie,new THREE.CylinderGeometry(.22,.24,.1,12),or,0,.73,0);
  pieceCivil(refugie,boule(.07),0xffd77b,0,.69,.22);
  const capuche=pieceCivil(refugie,boule(.3),vert,0,1,-.04);
  pieceCivil(refugie,boule(.228),0x38222c,0,.98,.088);
  for(const s of [-1,1]) pieceCivil(refugie,boule(.035),0xffedb1,s*.081,1,.294);
  pieceCivil(refugie,new THREE.BoxGeometry(.24,.23,.14),0x88442b,-.18,.44,.22);
  for(const r of [.32,.45]){
    const cercle=pieceCivil(refuge,new THREE.TorusGeometry(r,.024,6,36),0x43fcd3,0,.09,0);
    cercle.rotation.x=Math.PI/2;cercle.material.emissive.setHex(0x129d80);
  }
  for(const dir of [0,1]){
    const croix=pieceCivil(refuge,new THREE.BoxGeometry(.39,.045,.11),0x8fffe9,0,.085,0);
    croix.rotation.y=dir*Math.PI/2;croix.material.emissive.setHex(0x26be99);
  }
  const badge=etiquette('pnj'), abri=symbole(etiquette('pic abri'),'','Refuge : conduis le civil ici','✚'), cacheGuide=symbole(etiquette('pic abri'),'eclat','Cache repérée');
  refugie.visible=refuge.visible=false;
  badge.hidden=abri.hidden=cacheGuide.hidden=true;
  const reperes=['A','B'].map(marque=>{
    const el=etiquette('repere-bonus',marque);el.hidden=true;
    const anneau=pieceCivil(scene,new THREE.TorusGeometry(.35,.028,6,36),0xffbd53,0,.07,0);
    anneau.rotation.x=Math.PI/2;anneau.material.emissive.setHex(0xdb750e);anneau.visible=false;
    return {el,anneau};
  });
  function poseEscorte(E:Etat){
    const sites=E.bonus?suiviBonus(E).sites:[];
    reperes.forEach(({el,anneau},i)=>{
      const s=sites[i];
      anneau.visible=!!s&&!s.fait;
      el.hidden=!anneau.visible;
      if(s)anneau.position.copy(lieu(s.c,.07));
    });
    const p=E.escorte;
    refugie.visible=refuge.visible=p?.etat==='attente';
    badge.hidden=abri.hidden=!refugie.visible;cacheGuide.hidden=true;
    if(!p||!refugie.visible)return;
    const couleur={enfant:vert,panique:0xb74427,guide:0x435fbb,artisan:0xac5623,blesse:0x825a93}[p.profil];
    for(const m of [cape,capuche]) m.material.color.setHex(couleur);
    refugie.scale.setScalar(p.profil==='enfant'?.81:1);
    refugie.position.copy(lieu(p.c,SOL));refuge.position.copy(lieu(p.sortie,SOL));
    symbole(badge,'',CIVILS[p.profil].nom+(p.garde?', protégé':''),'♥'.repeat(p.pv)+(p.garde?' ◆':''));
    if(p.indice!==undefined && !E.caches[CACHES.indexOf(p.indice)]?.vu) cacheGuide.hidden=false;
  }
  // le héros qui joue : un anneau et un rai de lumière sous lui, son nom au-dessus, lisible même derrière un mur
  const marque = new THREE.Group(), cercle = new THREE.Mesh(new THREE.RingGeometry(0.47, 0.57, 48).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: new THREE.Color(2.6, 1.7, 0.5), transparent: true, depthWrite: false })), rai = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.5, 1.9, 40, 1, true).translate(0, 0.95, 0), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, vertexShader: 'varying float y; void main(){ y = position.y / 1.9; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: 'varying float y; void main(){ gl_FragColor = vec4(vec3(1.5, 1., .35) * .62 * pow(1. - y, 2.2), 1.); }' })), nomActif = etiquette('actif');
  cercle.renderOrder = 2; rai.renderOrder = 3; marque.add(cercle, rai); marque.visible = nomActif.hidden = false; scene.add(marque); let meneur: string | null = null;
  /** Ce que les cartes à usage unique laissent : clous, cercles de craie, parapluie au-dessus du héros, brume autour de lui. */
  const laisses = new Map<string, THREE.Object3D>(); let brumes: string[] = [], souffleB = 0;
  function poseUniques(E: Etat) {
    const veut = new Map<string, () => Promise<THREE.Object3D> | THREE.Object3D>(); for (const q of E.pieges ?? []) veut.set(`p${q.c}`, async () => { const o = new THREE.Mesh(await moule('unique-clous-toiture'), mat); o.scale.setScalar(0.6); o.position.copy(lieu(q.c, 0.2)); o.castShadow = true; return o; }); for (const q of E.craies ?? []) veut.set(`c${q.c}`, () => { const o = cercleDeCraie(); o.position.copy(lieu(q.c, 0.045)); return o; });
    for (const h of E.heros) if (h.parade && !h.sorti) veut.set(`h${h.id}`, async () => { const o = new THREE.Mesh(await moule('unique-parapluie-fer'), mat), p = pions.get(h.id)!; o.scale.setScalar(0.62); o.position.set(0.34, p.haut + 0.05, 0); o.rotation.z = -0.35; return o; });
    for (const [k, o] of laisses) if (!veut.has(k) || (k[0] === 'h' && !pions.get(k.slice(1)))) { o.removeFromParent(); laisses.delete(k); } for (const [k, f] of veut) if (!laisses.has(k)) { const g = new THREE.Group(); laisses.set(k, g); (k[0] === 'h' ? pions.get(k.slice(1))!.g : scene).add(g); void Promise.resolve(f()).then((o) => g.add(o)); } brumes = E.heros.filter((h) => h.brume && !h.sorti && !h.terre).map((h) => h.id);
  }
  function synchro(E: Etat, actif: string | null = E.actif) {
    meneur = actif; nomActif.dataset.i = 'bas'; const mi = E.mission?.id ?? 0; if (mi !== mission) { mission = mi; amb = ambianceDe(E.plateau, mi, nature); habille(true); } const pal = palierSuie(E.suie, SUIE_MAX); if (pal > palier && suieVue >= 0) for (const k of [...CHEMINEES, ...BOUCHES.map((b) => b.c)].filter((c) => !voilee(c)).slice(0, 8)) M.suie(lieu(k, 0.3), 14, 0.4, 0.8); palier = pal; suieVeut = partSuie(E.suie, SUIE_MAX); if (suieVue < 0) suieVue = suieVeut;
    poseEscorte(E); poseLieux(E);
    assombrit(E); dernier = E; const vus = new Set<string | number>(); for (const h of E.heros) { if (h.sorti) continue; vus.add(h.id); const p = pions.get(h.id) ?? pion(h.id, h.id, h.c, h.pv); p.max = pvMax(h); p.c = h.c; p.ou.copy(lieu(h.c, SOL)); p.pv = h.pv; ecritVie(p); if (!!h.terre !== p.tombe) { p.tombe = !!h.terre; if (h.terre) p.a.joue(CHUTE_HEROS, 0.1, [], true); else p.a.repose(); } p.bande.emissiveIntensity = h.id === actif ? 2.4 : 0.04; p.bande.color.set(h.id === actif ? '#e8a531' : '#6d5a3d'); p.el.classList.toggle('fini', h.joue); arme3d(p, E); }
    feux = E.feux.map((q) => q.c);
    for (const e of E.ennemis) { vus.add(e.n); const p = pions.get(e.n) ?? pion(e.n, e.t, e.c, e.pv); p.max = e.max ?? ENNEMIS[e.t].pv; p.el.classList.toggle('chef', !!ENNEMIS[e.t].boss); p.c = e.c; p.ou.copy(lieu(e.c, SOL)); p.pv = e.pv; ecritVie(p); } for (const p of [...pions.values()]) if (!vus.has(p.cle)) { pions.delete(p.cle); retire(p); } charges(E); poseUniques(E);
    E.lampes.forEach((a, i) => { etatLampes[i] = a; lampes[i].oui.visible = a; lampes[i].non.visible = !a; lampes[i].non.rotation.z = E.cassees[i] ? 0.4 : 0; panneaux[i].el.hidden = a; symbole(panneaux[i].el, 'lampe', E.cassees[i] ? 'Lampe cassée, à réparer' : 'Lampe à rallumer'); panneaux[i].el.classList.toggle('cassee', E.cassees[i]); }); E.caches.forEach((o, i) => { const e = panneaux[LAMPES.length + i].el; e.hidden = o.vu && !o.p.length; const b = E.cours.find((q) => q.cache === i && o.p.some((p) => q.pieces!.includes(p.n))); const n = `${o.p.length} objet${o.p.length > 1 ? 's' : ''}`; symbole(e, 'eclat', b ? `Ballot : ${n}` : o.vu ? `Déjà fouillée : ${n}` : 'Cachette à fouiller', b || o.vu ? String(o.p.length) : ''); });
    E.lieux.forEach((q, i) => { const e = lieux[i].el, n = niveauLieu(E, q); e.hidden = q.vu; e.className = e.className.replace(/ ?danger\d/, '') + (q.connu ? ` danger${n}` : ''); symbole(e, 'oreille', `${P.interieurs[i].nom} : ${q.connu ? INDICES[n] : 'inexploré' + (/^La |^L'(école)/.test(P.interieurs[i].nom) ? 'e' : '')}`, q.connu && n ? '!'.repeat(n) : ''); e.classList.toggle('muet', !q.connu); });
    E.decor.chutes.forEach((q) => { panneaux[q.i].el.hidden = true; }); void refait(E.decor); barres.forEach((q, i) => { const b = E.decor.barres.find((r) => r[0] === i); q.el.hidden = !b; if (b) symbole(q.el, 'bouclier', `Barricade, encore ${b[1]} dégâts`, String(b[1])); });
    for (const q of entrees) q.el.remove(); entrees = []; if (E.vague) { const n = new Map<number, number>(), bientot = E.vague.quand <= E.ronde; for (const q of E.vague.liste) n.set(q.par, (n.get(q.par) ?? 0) + 1); for (const [b, k] of n) for (const c of b < 0 ? CHEMINEES.filter((_, i) => !E.decor.bouchees.includes(i)) : [BOUCHES[b].c]) entrees.push({ el: symbole(etiquette(`pic vague-ici${bientot ? ' bientot' : ''}`), 'bas', `${VAGUES[E.vague.id].nom} : ${b < 0 ? `${k} par les cheminées` : `${k} arrivent ici`}${bientot ? ' en fin de ronde' : ', à la ronde prochaine'}`, b < 0 ? '' : String(k)), ou: lieu(c, b < 0 ? 1.9 : 0.9) }); } etages(); peintCases(E);
  }
  /** Ce que ferait un bruit : la zone où il s'entend, et les Éteints qui répondront. */
  const ecoute = (c: number, n: number, qui: Set<number>) => { zone = new Set(); if (n) { const d = onde(c); for (let k = 0; k < L * H; k++) if (d[k] <= n * (dernier ? ouie(dernier) : 3)) zone.add(k); uSol.on.value.set(X(c) + 0.5, Z(c) + 0.5); } for (const p of pions.values()) if (!p.heros) p.el.classList.toggle('alerte', qui.has(p.cle as number)); if (dernier) peintCases(dernier); };
  /** Les intentions : une étiquette sur chaque Éteint qui menace, et une sur chaque lampe en danger. */
  let signes: { p: Pion; el: HTMLElement }[] = [];
  const previens = (m: Map<number, Intention> | null) => {
    for (const q of signes) q.el.remove(); signes = []; if (dernier) dernier.lampes.forEach((a, i) => { if (a) { panneaux[i].el.hidden = true; panneaux[i].el.classList.remove('menace'); } }); if (!m) return;
    for (const [n, I] of m) {
      const p = pions.get(n); if (!p) continue; const ic: Record<string, [string, string, string]> = { frappe: ['lame', I.h ? `Va frapper ${HEROS[I.h].nom}, ${I.n} dégât${I.n! > 1 ? 's' : ''}` : '', `${I.n}`], eteint: ['lampe', "Va éteindre une lampe", ''], casse: ['lampe', 'Va casser une lampe', ''], cogne: ['bouclier', `Va frapper une barricade, ${I.n} dégâts`, `${I.n}`], dort: ['', 'Endormi', 'zZ'], sonne: ['', 'Étourdi, il ne fera rien', '✶✶'], noircit: ['lampe', 'Va noircir un réverbère', ''] };
      const q = ic[I.quoi]; if (q) { const el = symbole(etiquette(`pic intention ${I.quoi}`), q[0], q[1], q[2]); if (I.quoi === 'frappe') { const v = document.createElement('img'); v.src = `/horde/eteints/heros/${I.h}-visage.webp`; v.alt = ''; el.append(v); } signes.push({ p, el }); }
      if (I.reforme) signes.push({ p, el: symbole(etiquette(`pic intention reforme${q ? ' deux' : ''}`), '', 'Va reformer un Mouché', '+1') });
      if (I.i !== undefined && dernier?.lampes[I.i]) { const e = panneaux[I.i].el; e.hidden = false; e.classList.add('menace'); e.classList.remove('cassee'); symbole(e, 'lampe', I.quoi === 'casse' ? 'Cette lampe va être cassée' : "Cette lampe va s'éteindre"); }
    }
  };
  /** Le chemin d'un Éteint, dessiné sur le sol. */
  /** L'expérience qui vient de tomber s'écrit au-dessus du héros ; un niveau gagné éclaire la figurine. */
  const progresse = (id: string, n: number, niv = 0) => { const p = pions.get(id); if (!p) return; const ou = p.g.position.clone().setY(p.ou.y + p.haut + 0.45); ecrit(ou, `+${n} exp.`, 'exp'); if (niv) { ecrit(ou.clone().setY(ou.y + 0.5), `Niveau ${niv} !`, 'bien'); M.onde(p.g.position.clone(), { c: OR, r: 1.6, duree: 1.2 }); M.flash(p.g.position.clone().setY(p.ou.y + 0.9), OR, 22, 0.9); } };
  const chemine = (l: number[]) => { trace = new Set(l); if (dernier) peintCases(dernier); };
  /** Cases proposées au joueur : 1 avancer, 2 attaquer, 3 danger, 4 aider. */
  /** `ligne` colore une trajectoire par-dessus, sans rendre ses cases cliquables. */
  /** Le tracé du trajet survolé : chaque étape prend la couleur de son action. */
  const etapes = etiquette('etapes'); etapes.hidden = true; let bout = new THREE.Vector3();
  const itineraire = (t?: { etapes: number[][]; arret: string } | null, texte = '') => { etapes.hidden = !t || !texte; if (t && texte) { etapes.textContent = texte; etapes.classList.toggle('stop', !!t.arret); bout = lieu(t.etapes.at(-1)!.at(-1)!, 0.5); } parcours = new Map((t?.etapes ?? []).flatMap((l, i) => l.slice(1).map((c): [number, number] => [c, 9 + Math.min(i, 2)]))); if (t?.arret) parcours.set(t.etapes.at(-1)!.at(-1)!, 12); if (dernier) peintCases(dernier); };
  const propose = (m: Map<number, number>, ligne = new Map<number, number>()) => { choix = m; tir = ligne; if (dernier) { etages(); peintCases(dernier); } };

  // --- pointeur ---
  const rayon = new THREE.Raycaster(), souris = new THREE.Vector2(), planSol = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), pt = new THREE.Vector3(); let appui: [number, number] | null = null, clic: (c: number) => void = () => {}, survolee = -1, surCase: (c: number) => void = () => {};
  const caseSous = (e: { clientX: number; clientY: number }) => { const r = toile.getBoundingClientRect(); souris.set(((e.clientX - r.left) / r.width) * 2 - 1, 1 - ((e.clientY - r.top) / r.height) * 2); rayon.setFromCamera(souris, camera); let mieux = 1e9, c = -1, allie = false; for (const p of pions.values()) { if (!montree(p.c) || cache(p)) continue; const s = new THREE.Box3(new THREE.Vector3(p.g.position.x - 0.3, p.ou.y, p.g.position.z - 0.3), new THREE.Vector3(p.g.position.x + 0.3, p.ou.y + p.haut, p.g.position.z + 0.3)); if (rayon.ray.intersectBox(s, pt)) { const d = pt.distanceTo(camera.position); if (d < mieux) { mieux = d; c = p.c; allie = p.heros; } } } if (c >= 0 && !allie) return c; let sol = -1; for (const n of [2, 1, 0]) { planSol.constant = -n * HAUTEUR; if (sol < 0 && rayon.ray.intersectPlane(planSol, pt)) { const q = caseReelle(pt.x, pt.z, n); if (q >= 0 && (!n || montree(q))) sol = q; } } if (sol < 0) return c; /* une figurine d'allié ne cache pas la case offerte derrière elle */ return c >= 0 && (choix.has(c) || ![1, 4].includes(choix.get(sol) ?? 0)) ? c : sol; };
  /** Carte glissée : la cible sous le pointeur, ou la plus proche à moins de 46 pixels. -1 si rien ne convient ; sans pointeur, efface le repère. */
  const vise = (x?: number, y = 0) => { let c = x === undefined ? -1 : caseSous({ clientX: x, clientY: y }); if (x !== undefined && !choix.has(c)) { const r = toile.getBoundingClientRect(); let mieux = 46; c = -1; for (const k of choix.keys()) { pt.copy(lieu(k, 0.35)).project(camera); const d = Math.hypot(r.left + ((pt.x + 1) / 2) * r.width - x, r.top + ((1 - pt.y) / 2) * r.height - y); if (pt.z < 1 && d < mieux) { mieux = d; c = k; } } } uSol.vu.value.set(c < 0 ? -9 : X(c), c < 0 ? -9 : Z(c)); return c; };
  const bas = (e: PointerEvent) => { appui = [e.clientX, e.clientY]; }, hautP = (e: PointerEvent) => { if (appui && Math.hypot(e.clientX - appui[0], e.clientY - appui[1]) < 7) { const c = caseSous(e); if (c >= 0) clic(c); } appui = null; }, bulle = etiquette('bulle'), nomme = (e?: PointerEvent, c = -1) => { let nom = '', x = 0, y = 0, m = 15; if (e) { for (const q of calque.querySelectorAll<HTMLElement>('.pic:not([hidden])')) { if (q.style.visibility === 'hidden') continue; const b = q.getBoundingClientRect(); if (!b.width) continue; const d = Math.hypot(e.clientX - b.left - b.width / 2, e.clientY - b.top - b.height / 2); if (d < m + b.width / 2 - 8) { m = d; nom = q.dataset.nom ?? ''; x = b.left + b.width / 2; y = b.top; } } if (!nom && c >= 0) { const i = interieur(c); if (i >= 0 && !NIVEAU[c]) { nom = lieux[i].el.hidden ? P.interieurs[i].nom : lieux[i].el.dataset.nom ?? ''; x = e.clientX; y = e.clientY - 14; } } } bulle.hidden = !nom; if (nom) { const r = calque.getBoundingClientRect(); bulle.textContent = nom; bulle.style.transform = `translate(-50%,-100%) translate(${x - r.left}px,${y - r.top - 6}px)`; } }, survol = (e: PointerEvent) => { const c = e.pointerType === 'mouse' && !e.buttons ? caseSous(e) : -1; uSol.vu.value.set(c < 0 ? -9 : X(c), c < 0 ? -9 : Z(c)); if (e.pointerType === 'mouse') nomme(e.buttons ? undefined : e, c); if (c !== survolee) { survolee = c; surCase(c); } }; bulle.hidden = true;
  toile.addEventListener('pointerdown', bas); toile.addEventListener('pointerup', hautP); toile.addEventListener('pointermove', survol);

  // --- caméra et boucle ---
  const cam = new MapControls(camera, toile); cam.enableDamping = true; cam.minDistance = 5; cam.maxDistance = 38 * grand; cam.maxPolarAngle = 1.2; cam.target.set(LG / 2, 0, H / 2 + 0.2);
  /** Vue rapprochée sur une case, ou sur tout le plateau. Sur un petit plateau, les deux se confondent. */
  const but = new THREE.Vector3(), depuisCam = new THREE.Vector3(); let suit = false; const petit = LG <= 14 && H <= 12;
  /** Bords de l'image couverts par l'interface, en pixels : le plateau se cadre dans ce qui reste. */
  const bords = { g: 0, d: 0, h: 0, b: 0 }, utile = () => ({ w: Math.max(200, toile.clientWidth - bords.g - bords.d), h: Math.max(200, toile.clientHeight - bords.h - bords.b) });
  const place = (x: number, z: number, d: number) => { suit = false; cam.target.set(x, 0, z); camera.position.set(x + 0.7, 13.2, z + 12.8); const r = d * Math.max(1, 1.25 * utile().h / utile().w); camera.position.sub(cam.target).multiplyScalar(r).add(cam.target); cam.update(); };
  const recentre = (c?: number, tout = false) => { if (petit) place(LG / 2, H / 2 + 0.2, LG < 12 ? 1.08 : 1); else if (tout) place(LG / 2, H / 2 + 0.6, (H > 14 ? 1.8 : 1.3) * Math.max(1, H / 24, LG / (H > 14 ? 34 : 24))); else place(...borne(c ?? cl(LG >> 1, H >> 1)), 0.92); };
  const borne = (c: number): [number, number] => [Math.max(5, Math.min(LG - 5, REEL[c][0] + 0.5)), Math.max(4, Math.min(H - 3.5, REEL[c][1] + 0.5))];
  /** Fait glisser la caméra vers une case si elle sort du milieu de l'image. */
  const suis = (c: number, fort = false) => { if (petit) return; v0.copy(lieu(c, 0.4)).project(camera); const l = toile.clientWidth, o = toile.clientHeight, e = utile(); v0.x = (v0.x - (bords.g - bords.d) / l) * l / e.w; v0.y = (v0.y - (bords.b - bords.h) / o) * o / e.h; if (!fort && Math.abs(v0.x) < 0.62 && v0.y < 0.62 && v0.y > -0.7) return; const [x, z] = borne(c); but.set(x, 0, z); suit = true; }, v0 = new THREE.Vector3();
  cam.addEventListener('start', () => { suit = false; });
  const final = imageFinale(rendu, scene, camera, { carte, taille: new THREE.Vector2(LG, H), temps: uSol.t }), taille = () => { const w = toile.clientWidth, h = toile.clientHeight; if (!w || !h) return; const r = Math.min(reg.pixels, devicePixelRatio); rendu.setPixelRatio(r); rendu.setSize(w, h, false); final.taille(Math.round(w * r * mesure.part), Math.round(h * r * mesure.part)); camera.aspect = w / h; camera.fov = 2 * Math.atan(Math.tan(Math.PI * 16 / 180) * h / utile().h) * 180 / Math.PI; camera.setViewOffset(w, h, (bords.d - bords.g) / 2, (bords.b - bords.h) / 2, w, h); }, veille = new ResizeObserver(taille); veille.observe(toile); taille(); recentre(); const regle = nettete((p) => { mesure.part = p; taille(); });
  // --- réglages graphiques, ambiance de la mission, suie ---
  const air = creerAtmosphere(scene, LAMPES.map((q) => ({ x: REEL[q.c][0] + 0.5, z: REEL[q.c][1] + 0.5 })), uSol.t), nature = (P.sol.milieux ?? []).reduce((n, m) => n + (m.r[2] - m.r[0]) * (m.r[3] - m.r[1]), 0) > LG * H * 0.55;
  let mission = -1, amb: Ambiance = ambianceDe(P.nom, 0, nature), palier = 0, suieVeut = 0, suieVue = -1, tourO = 0, ardeur = 0.4; const lent = surveille(() => options.lent?.()), chaud = new THREE.Color();
  /** Pose l'ambiance. `neuf` faux rend l'image d'avant, pour comparer. */
  function habille(neuf: boolean) {
    ciel.color.set(amb.ciel); ciel.groundColor.set(amb.sol); ciel.intensity = neuf ? amb.force : 0; face.color.set(neuf ? amb.face : '#ffe2c0'); face.intensity = neuf ? amb.intensite : 0.75; scene.environmentIntensity = neuf ? amb.ibl : 0; lune.color.set(neuf ? amb.lune : '#a8cbe6'); lune.intensity = neuf ? amb.clair : 1.6;
    const f = scene.fog as THREE.Fog; f.color.set(amb.fond); f.near = neuf ? 24 * grand : 9e5; f.far = neuf ? 52 * grand : 1e6; rendu.setClearColor(neuf ? amb.fond : '#0a1319'); chaud.set(neuf ? amb.lampe : '#ffbf80'); for (const q of lampes) q.l?.color.copy(chaud); for (const q of pretees) q.l.color.copy(chaud); air.teinte.copy(chaud);
    PEINT.value = neuf ? 1 : 0; mat.userData.u.dose.value = neuf && reg.indirect ? 1 : 0; mat.userData.u.suie.value = neuf ? Math.max(0, suieVue) : 0; final.suie(neuf ? Math.max(0, suieVue) : 0); final.ambiance(neuf ? amb : undefined, reg.brume, { reb: mat.userData.u.reb, cadre: mat.userData.u.cadre }); air.regle(neuf && reg.faisceaux, neuf ? reg.poussieres : 0);
  }
  function regle2(r: Reglages) { Object.assign(reg, r); if (lune.shadow.mapSize.x !== r.ombres) { lune.shadow.mapSize.setScalar(r.ombres); lune.shadow.map?.dispose(); lune.shadow.map = null; } for (const t of taches) t.visible = !r.contact; mesure.part = 1; final.regle(r); taille(); habille(true); lune.shadow.needsUpdate = true; }
  /** La lumière renvoyée change avec les lampes, et avec la vue sur un grand plateau. */
  function rebondit() {
    if (!reg.indirect) return; const t = cam.target, cle = lampes.map((l) => Math.round(l.force * 24)).join() + (lampes.length > 40 ? `/${Math.round(t.x / 4)},${Math.round(t.z / 4)}` : '') + amb.nom; if (cle === rebondi) return; rebondi = cle;
    const l = LAMPES.map((q, i) => ({ x: REEL[q.c][0] + 0.5, z: REEL[q.c][1] + 0.5, f: lampes[i].force })); if (l.length > 40) l.sort((a, b) => b.f - a.f || Math.hypot(a.x - t.x, a.z - t.z) - Math.hypot(b.x - t.x, b.z - t.z)); ind.eclaire(l, new THREE.Color(amb.lampe));
  }
  lune.shadow.autoUpdate = false; let id = 0, avant = 0, images = 0, depuis = 0; const v = new THREE.Vector3(), secoue = new THREE.Vector3();
  /** Grand plateau : huit lumières seulement, prêtées aux lampes allumées les plus proches du centre de l'image, et l'ombre de la lune suit la caméra. */
  const pretees = vaste ? Array.from({ length: 8 }, () => { const l = new THREE.PointLight('#ffbf80', 0, 6.5, 1.6); scene.add(l); return { l, i: -1, k: 0 }; }) : [], vu = { x: 0, z: 0, e: 0 };
  const proches = (dt: number) => {
    const t = cam.target, d = (i: number) => (X(LAMPES[i].c) + 0.5 - t.x) ** 2 + (Z(LAMPES[i].c) + 0.5 - t.z) ** 2, veut = lampes.map((_, i) => i).filter((i) => lampes[i].force > 0.01).sort((a, b) => d(a) - d(b)).slice(0, pretees.length);
    for (const q of pretees) { const garde = veut.includes(q.i); q.k = Math.max(0, Math.min(1, q.k + (garde ? dt : -dt) * 4)); if (!garde && !q.k) { q.i = veut.find((i) => !pretees.some((p) => p.i === i)) ?? -1; if (q.i >= 0) q.l.position.set(X(LAMPES[q.i].c) + 0.5, 1.75, Z(LAMPES[q.i].c) + 0.5); } q.l.intensity = q.i < 0 ? 0 : 15 * lampes[q.i].force * q.k * (1 + Math.sin(uSol.t.value * 7 + q.i * 2) * 0.04); }
    const e = camera.position.distanceTo(t) > 34 ? 32 : 20; if (e !== vu.e) { vu.e = e; Object.assign(lune.shadow.camera, { left: -e, right: e, top: e * 0.9, bottom: -e * 0.9, near: 1, far: 80 }); lune.shadow.camera.updateProjectionMatrix(); vu.x = -99; } if (Math.hypot(t.x - vu.x, t.z - vu.z) > 3) { vu.x = t.x; vu.z = t.z; eclaire(t.x, t.z); lune.shadow.needsUpdate = true; }
  };
  const pose = (el: HTMLElement, ou: V3, dy = 0) => { v.copy(ou).project(camera); if (vaste && (Math.abs(v.x) > 1.15 || Math.abs(v.y) > 1.2)) { el.style.transform = 'translate(-999px,-999px)'; return; } el.style.transform = `translate(-50%,-50%) translate(${((v.x + 1) / 2 * toile.clientWidth).toFixed(1)}px,${((1 - v.y) / 2 * toile.clientHeight + dy).toFixed(1)}px)`; };
  const image = (t: number) => {
    id = requestAnimationFrame(image); const dt = options.labo?.verrou ? 0 : Math.min(0.1, (t - avant) / 1000) * vite; avant = t; uSol.t.value += dt;
    for (let i = attentes.length - 1; i >= 0; i--) if ((attentes[i].t -= dt) <= 0) attentes.splice(i, 1)[0].f(); choc *= Math.exp(-dt * 9);
    lampes.forEach((l, i) => { l.force += (+etatLampes[i] - l.force) * Math.min(1, dt * 5); if (l.l) l.l.intensity = 15 * l.force * (1 + Math.sin(uSol.t.value * 7 + i * 2) * 0.04); }); if (vaste) proches(dt);
    for (const q of [...pions.values(), ...morts]) { q.a.maj(dt); q.mise?.suit(dt, !q.tombe && q.g.visible); q.ars?.anime(dt, !q.tombe); const p = q.a.pose, s = Math.sin(q.tour), c = Math.cos(q.tour); let e = q.vise - q.g.rotation.y; e = Math.atan2(Math.sin(e), Math.cos(e)); q.g.rotation.y += e * Math.min(1, dt * 11); if (!q.a.occupe) { q.tour = q.vise; q.recul.multiplyScalar(Math.exp(-dt * 4)); }
      q.g.position.set(q.ou.x + q.recul.x + s * p.va[1] + c * p.va[0], q.ou.y - p.sombre[0] + p.saut[0] * K, q.ou.z + q.recul.z + c * p.va[1] - s * p.va[0]); const f = Math.max(0, p.f[0]), u = q.u; u.fond.value = f; u.essaim.value = p.e[0]; u.temps.value += dt; u.coup.value.w *= Math.exp(-dt * 7); q.corps.material = f > 0.002 ? q.efface : q.normal; q.corps.castShadow = f < 0.5; q.o.visible = f < 0.995; for (const l of q.lueurs) l.material.opacity = 0.34 * (1 - f) * (q.tombe ? 0.15 : 1); if (q.el.isConnected) pose(q.el, v.copy(q.g.position).setY(q.ou.y + q.haut + 0.16)); if (hauts.length) { const e = etageDe(q.c), oui = montree(q.c); q.g.visible = oui || e < 0 || hauts[e].g.visible; q.el.style.visibility = oui ? '' : 'hidden'; } const nuit = cache(q); if (nuit) { q.g.visible = false; q.el.style.visibility = 'hidden'; } else if (!hauts.length) { q.g.visible = true; q.el.style.visibility = ''; } }
    soupire(dt); voiles.forEach((x, i) => { const but = sombres.has(i) ? 1 : 0; if (x !== but) { voiles[i] = Math.abs(x - but) < 0.01 ? but : x + (but - x) * Math.min(1, dt * 2.2); voile(i); } });
    const mene = meneur ? pions.get(meneur) : undefined; marque.visible = !!mene && !mene.tombe && mene.g.visible; nomActif.hidden = !marque.visible; if (mene && marque.visible) { marque.position.set(mene.g.position.x, mene.ou.y + 0.03, mene.g.position.z); cercle.scale.setScalar(1 + 0.05 * Math.sin(uSol.t.value * 4)); pose(nomActif, v.copy(mene.g.position).setY(mene.ou.y + mene.haut + 0.16), charge3.has(meneur!) ? -40 : -22); nomActif.style.visibility = mene.el.style.visibility; } if (!etapes.hidden) pose(etapes, bout, -16);
    for(const r of reperes) if(r.anneau.visible) pose(r.el,r.anneau.position,-43);
    if(refugie.visible){
      pose(badge,refugie.position,-52);pose(abri,refuge.position,-25);
      if(!cacheGuide.hidden && dernier?.escorte?.indice!==undefined) pose(cacheGuide,lieu(dernier.escorte.indice,1));
    }
    for (const f of flottants) { f.t += dt; pose(f.el, f.ou, -34 * f.t); f.el.style.opacity = String(Math.min(1, (1.5 - f.t) * 3)); if (f.t > 1.5) { f.el.remove(); flottants.delete(f); } } for (const q of signes) { q.el.style.visibility = q.p.el.style.visibility; pose(q.el, v.copy(q.p.g.position).setY(q.p.ou.y + q.p.haut + 0.16), q.el.classList.contains('deux') ? -34 : -15); } for (const p of panneaux) if (!p.el.hidden) { pose(p.el, p.ou); if (p.c !== undefined) p.el.style.visibility = montree(p.c) && (p.but || !voilee(p.c)) && (p.montre || !noye(p.c)) ? '' : 'hidden'; } for (const { el, h } of marches) if (!el.hidden) pose(el, v.copy(lieu(h.e.marche[h.vue === h.e.niveau ? 0 : 1], 1.3))); for (const q of entrees) { pose(q.el, q.ou); q.el.style.visibility = voilee(caseReelle(q.ou.x, q.ou.z)) ? 'hidden' : ''; } for (const [id, q] of charge3) { const p = pions.get(id); if (p) { pose(q.el, v.copy(p.g.position).setY(p.ou.y + p.haut + 0.16), -18); q.el.style.visibility = p.el.style.visibility; } }
    if (brumes.length && (souffleB -= dt) <= 0) { souffleB = 0.35; for (const id of brumes) { const p = pions.get(id); if (p) M.fumee(p.g.position.clone().add(new THREE.Vector3((Math.random() - 0.5) * 0.6, 0.25 + Math.random() * 0.6, (Math.random() - 0.5) * 0.6)), 2, 0.3, [0.34, 0.38, 0.42]); } }
    // braises et fumée des foyers proches
    if (reg.poussieres && P.foyers.length && (ardeur -= dt) <= 0) { ardeur = 0.28; const f = P.foyers[Math.floor(Math.random() * P.foyers.length)]; if (Math.hypot(f[0] - cam.target.x, f[2] - cam.target.z) < 15 && !voilee(caseReelle(f[0], f[2]) < 0 ? 0 : caseReelle(f[0], f[2]))) { const ou = new THREE.Vector3(f[0], Math.max(0.1, f[1]), f[2]); M.seme(2, { ou, dans: 0.3, c: FEU, taille: 0.012, vie: 2, vite: 0.3, poids: -0.25, file: 0.02 }); if (Math.random() < 0.3) M.fumee(ou, 1, 0.3, [0.05, 0.05, 0.06]); } }
    if (suieVue >= 0 && Math.abs(suieVue - suieVeut) > 0.001) suieVue += (suieVeut - suieVue) * Math.min(1, dt * 0.9); mat.userData.u.suie.value = Math.max(0, suieVue); final.suie(Math.max(0, suieVue)); rebondit(); air.image((i) => lampes[i].force, toile.height * mesure.part);
    if (feux.length && (braise -= dt) <= 0) { braise = 0.25; for (const c of feux) if (M.el.actif) M.el.flamme(lieu(c, 0.02).add(new THREE.Vector3((Math.random() - 0.5) * 0.6, 0, (Math.random() - 0.5) * 0.6)), { l: 0.26, h: 0.55 + Math.random() * 0.45, duree: 1.3 }); for (const c of feux) M.seme(5, { ou: lieu(c, 0.06), dans: 0.36, c: FEU, taille: 0.075, vie: 0.6, vite: 0.35, poids: -1.6 }); } D.maj(dt); M.maj(dt); if (suit) { depuisCam.copy(but).sub(cam.target).setY(0); if (depuisCam.length() < 0.05) suit = false; depuisCam.multiplyScalar(1 - Math.exp(-dt * 4.5)); cam.target.add(depuisCam); camera.position.add(depuisCam); } cam.update(); if (++tourO >= reg.cadence) { tourO = 0; lune.shadow.needsUpdate = true; } secoue.set(Math.sin(t * 0.071) * choc, Math.sin(t * 0.083 + 1) * choc, 0); camera.position.add(secoue); camera.updateMatrixWorld(); const L2 = options.labo; if (!L2) final.rend(M.el.chocs); else {
      rendu.info.autoReset = false; rendu.info.reset(); if (L2.mode === 'A') { habille(false); final.rend(M.el.chocs); } else if (L2.mode === 'B') { habille(true); final.rend(M.el.chocs); } else { habille(false); final.rend(M.el.chocs, [0, L2.separation]); habille(true); final.rend(M.el.chocs, [L2.separation, 1]); }
      const { render, memory } = rendu.info; L2.trame({ temps: t, largeur: toile.width, hauteur: toile.height, appels: render.calls, triangles: render.triangles, textures: memory.textures, camera: [...camera.position.toArray(), ...cam.target.toArray(), camera.fov] });
    } camera.position.sub(secoue); images++; if (t - depuis > 1000) { mesure.ips = Math.round(images * 1000 / (t - depuis)); images = 0; depuis = t; if (!document.hidden && !L2) { regle(mesure.ips); lent(mesure.ips, mesure.part); } }
  }; habille(true); M.el.prepare(rendu, camera); M.vide(); id = requestAnimationFrame(image);
  const gl = rendu.getContext(), dbg = gl.getExtension('WEBGL_debug_renderer_info'), appareil: Appareil = { carte: String(gl.getParameter(dbg ? dbg.UNMASKED_RENDERER_WEBGL : gl.RENDERER) ?? ''), tactile: matchMedia('(pointer: coarse)').matches, coeurs: navigator.hardwareConcurrency || 4, memoire: (navigator as { deviceMemory?: number }).deviceMemory, pixels: devicePixelRatio, cote: Math.min(screen.width, screen.height) };
  return { appareil, regle: regle2, get ambiance() { return amb; }, get reglages() { return reg; }, get rendu() { return rendu; }, /** Comparateur : fige la caméra, ou la place. */ verrouille(oui: boolean) { cam.enabled = !oui; cam.enableDamping = false; cam.update(); cam.enableDamping = true; }, cadrage(x: number, z: number, zoom: number) { place(x, z, zoom); }, devoile, coupe(m: typeof coupe) { coupe = m; force.clear(); etages(); }, vise, marges(m: typeof bords) { Object.assign(bords, m); taille(); }, quadrille, joue, synchro, propose, itineraire, progresse, previens, chemine, ecoute, recentre, suis, mesure, pions, des: D, vide() { suieVue = -1; D.vide(); for (const q of charge3.values()) { q.o.removeFromParent(); q.el.remove(); } charge3.clear(); for (const o of laisses.values()) o.removeFromParent(); laisses.clear(); brumes = []; for (const p of [...pions.values(), ...morts]) retire(p); pions.clear(); choix.clear(); tir.clear(); parcours.clear(); trace.clear(); previens(null); }, surClic(f: (c: number) => void) { clic = f; }, surSurvol(f: (c: number) => void) { surCase = f; }, surDit(f: typeof dit) { dit = f; }, /** Joue le film d'un coup critique ; faux : l'attaque se joue en 3D. */ surFilm(f: typeof film) { film = f; }, vitesse(x: number) { vite = x; },
    detruire() { cancelAnimationFrame(id); veille.disconnect(); toile.removeEventListener('pointerdown', bas); toile.removeEventListener('pointerup', hautP); toile.removeEventListener('pointermove', survol); cam.dispose(); D.detruire(); M.detruire(); attirail.detruire(); ind.detruire(); air.detruire(); tacheG.dispose(); tacheM.dispose(); for (const p of [...pions.values(), ...morts]) retire(p); calque.replaceChildren(); scene.traverse((o: any) => o.geometry?.dispose()); cases.dispose(); final.detruire(); rendu.dispose(); } };
}
