// Page d'essai : une petite cour pour juger le style « figurine peinte ». N'applique aucune règle du jeu.
import * as THREE from 'three';
import { MapControls } from 'three/examples/jsm/controls/MapControls.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { clone } from 'three/examples/jsm/utils/SkeletonUtils.js';
import { Figure, type Modele } from './modeles';
import { imageFinale } from './image';
import { cielReflets } from './matieres';
import { peau, peinture, sculpte } from './sculpture';
import { creerTroupe, type Geste } from './troupe';

const rond = () => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d')!, d = x.createRadialGradient(32, 32, 0, 32, 32, 32); d.addColorStop(0, '#fff'); d.addColorStop(0.25, '#ffffff66'); d.addColorStop(1, '#ffffff00'); x.fillStyle = d; x.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); };
/** `troupe` : remplace les anciennes figurines par les 16 personnages des Éteints, avec leurs gestes et leurs effets. */
export async function creerCour(toile: HTMLCanvasElement, troupe = false) {
  const rendu = new THREE.WebGLRenderer({ canvas: toile, antialias: false, powerPreference: 'high-performance' }); rendu.shadowMap.enabled = true; rendu.shadowMap.type = THREE.PCFShadowMap; rendu.setClearColor('#0a1319');
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(32, 1, 0.5, 60); scene.fog = new THREE.Fog('#0c1820', 13, 34);
  scene.add(new THREE.HemisphereLight('#7d9cb2', '#3a2c20', 1.0)); scene.environment = cielReflets(rendu); scene.environmentIntensity = 0.55;
  const face = new THREE.DirectionalLight('#ffe2c0', 0.7); face.position.set(-2, 5, 9); scene.add(face);
  const lune = new THREE.DirectionalLight('#a8cbe6', 1.75); lune.position.set(6, 11, 5); lune.castShadow = true; lune.shadow.mapSize.setScalar(4096); lune.shadow.radius = 4; lune.shadow.bias = -0.0004; lune.shadow.normalBias = 0.02; Object.assign(lune.shadow.camera, { left: -8, right: 8, top: 8, bottom: -8, near: 1, far: 28 }); scene.add(lune);
  const lampe = (col: string, i: number, d: number, x: number, y: number, z: number, ombre = false) => { const l = new THREE.PointLight(col, i, d, 1.7); l.position.set(x, y, z); if (ombre) { l.castShadow = true; l.shadow.mapSize.setScalar(1024); l.shadow.bias = -0.004; l.shadow.normalBias = 0.03; l.shadow.radius = 5; } scene.add(l); return l; };
  const feu = lampe('#ffa468', 9.5, 7, -2.2, 1.35, -1.45, true); lampe('#ffc68a', 4.6, 4.5, 1.6, 1.1, -2.05); const rue = lampe('#ffcc92', 6.5, 6, 3.45, 2.0, 1.5), epave = lampe('#ff8a45', 0, 6, 3.1, 1.25, -2.2);

  // --- décor fabriqué par le PC ---
  const ch = new GLTFLoader(), mat = peinture(), matRue = peinture(), charge = (n: string) => ch.loadAsync(`/horde/3d/decor/${n}.glb`);
  const paix = new THREE.Group(), guerre = new THREE.Group(), tout = new THREE.Group(); scene.add(paix, guerre, tout); // avant la bataille, après, commun aux deux
  type Place = [x: number, z: number, tour?: number, taille?: number, penche?: [number, number, number]]; // penche : hauteur, bascule avant, bascule côté
  const moules = new Map<string, Promise<THREE.BufferGeometry>>(), moule = (n: string) => { if (!moules.has(n)) moules.set(n, charge(n).then((g) => sculpte(g.scene))); return moules.get(n)!; };
  const pose = async (n: string, ou: Place[], dans = tout, m = mat) => { const g = await moule(n); for (const [x, z, a = 0, k = 1, [y, rx, rz] = [0, 0, 0]] of ou) { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.rotation.set(rx, a, rz, 'YXZ'); o.scale.setScalar(k); o.castShadow = !/-sol$|brasero|debris/.test(n); o.receiveShadow = true; dans.add(o); } };
  const decor = Promise.all([pose('cour-etabli', [[1.2, -2.25, 0.05]]), pose('cour-brasero', [[-2.2, -1.45]]), pose('cour-malle', [[-0.35, -2.35, -0.12]]), pose('cour-feuillage', [[-4.5, 2.1, 0, 1.15], [-3.6, 3.6, 1.2, 1.3], [5, 0.6, 3, 1.25], [-4.7, -3.6, 4, 1.5]]),
    pose('cour-mur', [[0, 0]], paix), pose('cour-sol', [[0, 0]], paix), pose('cour-caisses', [[-3.05, -2.2, 0.35], [3.5, 3.1, -1.9]], paix), pose('cour-tonneau', [[-3.35, -0.75], [2.7, -2.2, 1], [0.2, 2.35, 2]], paix), pose('cour-feuillage', [[4.4, -2.5, 2, 1.1]], paix), pose('reverbere', [[3.45, 1.5]], paix),
    pose('guerre-mur', [[0, 0]], guerre), pose('guerre-sol', [[0, 0]], guerre), pose('guerre-debris', [[0, 0]], guerre), pose('suie-vivante', [[0, 0]], guerre), troupe ? null : pose('guerre-barricade', [[-0.9, 1.62]], guerre), pose('voiture', [[2.75, -3.05, 0.25, 1, [0.12, 0.09, 0.1]]], guerre), pose('cour-caisses', [[-3.05, -2.2, 0.35], [3.6, 3.15, -1.2, 1, [0.36, 0, 1.45]]], guerre), pose('cour-tonneau', [[-3.35, -0.75], [1.75, 2.75, 0.5, 1, [0.27, 1.571, 0]]], guerre), pose('banc', [[-3.45, 1.35, 1.2, 1, [0.25, 1.5, 0]]], guerre), pose('reverbere', [[3.5, 1.5, 0.3, 1, [-0.02, 0.05, 0.3]]], guerre, matRue)]);
  const nuit = new THREE.Mesh(new THREE.CircleGeometry(30, 40).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#1d261f', roughness: 1 })); nuit.position.y = -0.31; nuit.receiveShadow = true; scene.add(nuit);

  // --- figurines ---
  const places: [THREE.Group, [number, number, number] | null, [number, number, number]][] = [];
  const figures: Figure[] = [], anneaux: THREE.MeshStandardMaterial[] = [], profil = (p: [number, number][]) => new THREE.LatheGeometry(p.map(([x, y]) => new THREE.Vector2(x, y)), 48), gris = new THREE.MeshStandardMaterial({ color: '#4b4f52', roughness: 0.62, metalness: 0.35 }), dessus = new THREE.MeshStandardMaterial({ color: '#57534c', roughness: 0.95 });
  const pied = profil([[0.40, 0], [0.415, 0.012], [0.415, 0.038], [0.40, 0.05], [0.375, 0.054]]), bande = profil([[0.376, 0.05], [0.372, 0.082], [0.36, 0.094], [0.345, 0.096]]), plat = profil([[0.346, 0.096], [0.335, 0.108], [0.322, 0.108], [0.314, 0.098], [0, 0.098]]);
  const socle = (col: string, vif: boolean) => { const g = new THREE.Group(), c = new THREE.MeshStandardMaterial({ color: col, roughness: 0.4, metalness: 0.2, emissive: col, emissiveIntensity: vif ? 2.4 : 0.05 }); if (vif) anneaux.push(c); for (const [a, b] of [[pied, gris], [bande, c], [plat, dessus]] as const) { const m = new THREE.Mesh(a, b); m.castShadow = m.receiveShadow = true; g.add(m); } return g; };
  const pion = async (url: string, nom: Modele, k: number, col: string, ou: [number, number, number] | null, apres: [number, number, number], actif = false) => {
    const o = clone((await ch.loadAsync(url)).scene); let corps!: THREE.SkinnedMesh; o.traverse((q: any) => { if (q.isMesh) corps = q; }); corps.material = peau(corps.material as THREE.MeshStandardMaterial); corps.castShadow = corps.receiveShadow = true; corps.frustumCulled = false;
    const f = new Figure(o, nom, corps.userData as any), os = (n: string, v: number) => o.getObjectByName(n)?.scale.setScalar(v); os('head', 1.24); os('hand_l', 1.14); os('hand_r', 1.14); os('foot_l', 1.16); os('foot_r', 1.16); // proportions de figurine : tête, mains et pieds un peu forts
    o.scale.set(k * 1.12, k, k * 1.12); o.position.y = 0.112; const g = new THREE.Group(); g.add(o, socle(col, actif)); g.position.y = 0.005; scene.add(g); figures.push(f); places.push([g, ou, apres]);
  };
  const halo = new THREE.SpriteMaterial({ map: rond(), color: new THREE.Color('#ffb45a').multiplyScalar(1.6), transparent: true, opacity: 0.34, depthWrite: false, blending: THREE.AdditiveBlending }), haloSuie = halo.clone(); haloSuie.color.set('#6a35ff').multiplyScalar(1.6);
  const gens = troupe ? (await Promise.all([creerTroupe({ scene, ch, socle, halo, haloSuie }), decor]))[0] : undefined;
  if (!troupe) await Promise.all([decor, pion('/horde/3d/decor/heros-essai.glb', 'tiago', 0.76, '#e8a531', [0, 0, 0.35], [0, 0, 0.5], true), pion('/horde/3d/marcel-sl05.glb', 'marcel', 0.76, '#2f86a8', [-1, 1, 0.6], [-1, 1, 0.15]), pion('/horde/3d/soline-braise.glb', 'soline', 0.75, '#2f86a8', [-2, 0, 0.7], [-2, 0, 0.2]), pion('/horde/3d/decor/zombie-essai.glb', 'vigile', 0.76, '#9c2f26', [2, 1, -1.35], [2, 1, -1.2]), pion('/horde/3d/trainard.glb', 'trainard', 0.7, '#9c2f26', [1, 2, -2.2], [0, 3, -2.8]), pion('/horde/3d/trainard.glb', 'trainard', 0.7, '#9c2f26', null, [-3, 2.0, 2.4]), pion('/horde/3d/cavaleur.glb', 'cavaleur', 0.69, '#9c2f26', [3, -1, -1.5], [3, -1, -1.3])]);

  // --- cases atteignables, braises ---
  const zone = new THREE.Group(), tq = new THREE.MeshBasicMaterial({ color: new THREE.Color('#35d6c4').multiplyScalar(1.5), transparent: true, opacity: 0.9 }), voile = new THREE.MeshBasicMaterial({ color: '#2cc7b8', transparent: true, opacity: 0.1, depthWrite: false });
  { const pts: [number, number][] = [[-1.5, -1.5], [2.5, -1.5], [2.5, 0.5], [1.5, 0.5], [1.5, 1.5], [-0.5, 1.5], [-0.5, 0.5], [-1.5, 0.5]], ch2 = new THREE.CurvePath<THREE.Vector3>(), v = (p: number[]) => new THREE.Vector3(p[0], 0.03, p[1]), entre = (a: number[], b: number[], r: number) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [a[0] + (b[0] - a[0]) * r / l, a[1] + (b[1] - a[1]) * r / l]; }, forme = new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(x, -y)));
    pts.forEach((p, i) => { const av = pts[(i + 7) % 8], ap = pts[(i + 1) % 8]; ch2.add(new THREE.QuadraticBezierCurve3(v(entre(p, av, 0.16)), v(p), v(entre(p, ap, 0.16)))); ch2.add(new THREE.LineCurve3(v(entre(p, ap, 0.16)), v(entre(ap, p, 0.16)))); });
    const f = new THREE.Mesh(new THREE.ShapeGeometry(forme).rotateX(-Math.PI / 2), voile); f.position.y = 0.024; zone.add(new THREE.Mesh(new THREE.TubeGeometry(ch2 as any, 400, 0.014, 6, true), tq), f); scene.add(zone); }
  const NB = 70, gb = new THREE.BufferGeometry(), alea = Float32Array.from({ length: NB * 3 }, () => Math.random()); gb.setAttribute('position', new THREE.BufferAttribute(alea, 3)); const temps = { value: 0 };
  const braises = new THREE.Points(gb, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { t: temps }, vertexShader: 'uniform float t; varying float a; void main(){ float v = fract(position.y + t * (.12 + position.z * .16)); a = (1. - v) * smoothstep(0., .1, v); vec3 p = vec3(-2.2 + (position.x - .5) * (.3 + v * 1.4) + sin(t * 1.3 + position.z * 30.) * .12 * v, .7 + v * 2.2, -1.45 + (position.z - .5) * (.3 + v)); vec4 q = viewMatrix * vec4(p, 1.); gl_Position = projectionMatrix * q; gl_PointSize = 26. / -q.z; }', fragmentShader: 'varying float a; void main(){ float d = length(gl_PointCoord - .5); gl_FragColor = vec4(vec3(4., 1.5, .4) * a * smoothstep(.5, .1, d), 1.); }' })); braises.frustumCulled = false; scene.add(braises);

  const flammes = braises.clone(); flammes.position.y = 0; const matF = (braises.material as THREE.ShaderMaterial).clone(); matF.uniforms.t = temps; matF.vertexShader = matF.vertexShader.replace('vec3(-2.2 +', 'vec3(3.0 +').replace('.7 + v * 2.2, -1.45', '.75 + v * 2.6, -2.35'); flammes.material = matF; guerre.add(flammes);
  const gf = new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(Float32Array.from({ length: 480 }, () => Math.random()), 3));
  const fumee = new THREE.Points(gf, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { t: temps }, vertexShader: 'uniform float t; varying float a, g; void main(){ float v = fract(position.y + t * .055), c = step(.45, position.x); a = smoothstep(0., .12, v) * pow(1. - v, 1.4); g = position.z; vec3 b = mix(vec3(-4.1, .5, -2.9), vec3(3.0, .8, -2.7), c); vec3 p = b + vec3(v * v * 1.5 + (g - .5) * (.3 + v), v * 3.6, (fract(position.x * 17.) - .5) * (.3 + v)); vec4 q = viewMatrix * vec4(p, 1.); gl_Position = projectionMatrix * q; gl_PointSize = (380. + 1500. * v) * mix(.8, 1.2, g) / -q.z; }', fragmentShader: 'varying float a, g; void main(){ float d = length(gl_PointCoord - .5); gl_FragColor = vec4(mix(vec3(.075, .088, .105), vec3(.42, .19, .08), pow(a, 4.)), a * .13 * pow(max(0., 1. - d * 2.), 1.6) * 1.5); }' })); fumee.frustumCulled = false; guerre.add(fumee);
  let enGuerre = true; const foyers = [[2.85, 0.7, -3.0, 1.75], [2.9, 0, 0.1, 1.3], [-2.6, 0, 2.9, 1.2], [-4, 0.9, -2.9, 1.0], [-4, 0.5, 0.5, 0.9], [-1.0, 1.25, -3.0, 0.75]];
  for (const m of [mat, matRue]) foyers.forEach((f, i) => m.userData.u.foyers.value[i].fromArray(f));
  function etat(oui: boolean) { enGuerre = oui; paix.visible = !oui; guerre.visible = oui; for (const m of [mat, matRue]) m.userData.u.guerre.value = +oui; for (const [g, a, b] of places) { const p = oui ? b : a; g.visible = !!p; if (p) { g.position.x = p[0]; g.position.z = p[1]; g.rotation.y = p[2]; } } lune.intensity = oui ? 1.45 : 1.75; rue.position.x = oui ? 2.95 : 3.45; rue.intensity = 6.5; epave.intensity = 0; }
  const final = imageFinale(rendu, scene, camera);

  // --- caméra, boucle ---
  const cam = new MapControls(camera, toile); cam.enableDamping = true; cam.minDistance = 2.5; cam.maxDistance = 20; cam.maxPolarAngle = 1.35;
  const VUES = { cour: [[0.1, 0.3, -0.35], [3.3, 7.8, 9.6]], heros: [[0, 0.62, 0], [0.75, 1.5, 3.5]], zombie: [[1.9, 0.6, 1.05], [0.3, 1.45, 4.3]], objets: [[-0.9, 0.55, -2.2], [0.5, 2.6, 2.7]], breche: [[2.6, 0.5, -2.2], [0.4, 2.7, 3.1]], barricade: [[-0.8, 0.5, 1.5], [1.6, 1.9, 5.4]] } as const;
  function vue(k: keyof typeof VUES) { const [a, b] = VUES[k]; cam.target.set(...a); camera.position.set(...b); if (camera.aspect < 1.3) camera.position.sub(cam.target).multiplyScalar(1.3 / camera.aspect).add(cam.target); cam.update(); zone.visible = k === 'cour'; }
  /** Cadre un personnage face à son adversaire, seul, ou un groupe ; les autres sont cachés. */
  function montre(k: string) {
    if (!gens) return; gens.choisit(k); cadre(k);
  }
  function cadre(k: string) {
    zone.visible = false; const a = gens!.haut1(), e = gens!.ecart(), h = gens!.haut(), [c, d, y] = e ? [h * 0.53, 1.9 + e * 0.7 + h * 0.75, h * 0.5 + 0.7] : a ? [a * 0.5, 1.5 + a * 1.65, a * 0.72] : k === 'tous' ? [0.6, 9.2, 5] : k === 'boss' ? [0.95, 6.8, 1.7] : [0.7, 7.2, 1.7]; cam.target.set(0, c, k === 'tous' ? 0.3 : 0.6); camera.position.set(e ? 0.5 : 0, y, cam.target.z + d); if (camera.aspect < 1.5 && (e || !a)) camera.position.sub(cam.target).multiplyScalar(1.5 / camera.aspect).add(cam.target); cam.update();
  }
  const taille = () => { const w = toile.clientWidth, h = toile.clientHeight; if (!w || !h) return; const r = Math.min(2, devicePixelRatio), W = Math.round(w * r), H = Math.round(h * r); rendu.setPixelRatio(r); rendu.setSize(w, h, false); final.taille(W, H); camera.aspect = w / h; camera.updateProjectionMatrix(); };
  const veille = new ResizeObserver(taille); veille.observe(toile); taille(); vue('cour'); etat(true); if (gens) { gens.prepare(rendu, camera); montre('tous'); }
  // les ombres sont refaites une image sur deux, une lampe à la fois : même aspect, deux fois moins de travail
  if (gens) lune.shadow.autoUpdate = feu.shadow.autoUpdate = false; let paire = false; const forces = [lune, face, ...scene.children.filter((l): l is THREE.PointLight => (l as THREE.PointLight).isPointLight && (l as THREE.PointLight).intensity > 0)].map((l) => [l, l.intensity] as const), ambiance = scene.children.find((l) => (l as THREE.HemisphereLight).isHemisphereLight) as THREE.HemisphereLight;
  const bouge = new THREE.Vector3(), mesure = { ips: 0 }; let id = 0, avant = 0, images = 0, depuis = 0;
  const image = (t: number) => { id = requestAnimationFrame(image); const dt = Math.min(0.1, (t - avant) / 1000), s = (temps.value += dt); avant = t; feu.intensity = 9.5 + Math.sin(s * 9) * 1.2 + Math.sin(s * 23) * 0.9; if (enGuerre) { const v = Math.sin(s * 31) * Math.sin(s * 7.3) + Math.sin(s * 1.7) > 0.95 ? 0.15 : 1; matRue.userData.u.eclat.value = v; rue.intensity = 5.5 * v; epave.intensity = 4.5 + Math.sin(s * 11) * 1.3 + Math.sin(s * 19) * 0.9; } for (const a of anneaux) a.emissiveIntensity = 2.1 + Math.sin(s * 2.6) * 0.5; for (const f of figures) f.maj(dt); cam.update();
    if (gens) { gens.image(dt); const n = gens.nuit, c = gens.choc; feu.intensity *= n; rue.intensity *= n; epave.intensity *= n; for (const [l, i] of forces) if (l !== feu && l !== rue && l !== epave) l.intensity = (l === lune ? 1.45 : i) * (0.3 + 0.7 * Math.min(n, 1.15)); ambiance.intensity = 0.35 + 0.65 * Math.min(n, 1.15); scene.environmentIntensity = 0.55 * (0.3 + 0.7 * Math.min(n, 1.15));
      paire = !paire; lune.shadow.needsUpdate = paire; feu.shadow.needsUpdate = !paire; bouge.set(Math.sin(s * 71) * c, Math.sin(s * 83 + 1) * c, 0); camera.position.add(bouge); camera.updateMatrixWorld(); }
    final.rend(); if (gens) camera.position.sub(bouge);
    images++; if (t - depuis > 1000) { mesure.ips = Math.round(images * 1000 / (t - depuis)); images = 0; depuis = t; } };
  id = requestAnimationFrame(image);
  return { vue, etat, mesure, montre, equipe: gens?.equipe, geste: (q: Geste) => gens?.geste(q), tourne: (oui: boolean) => gens?.tourne(oui), adversaire(oui: boolean, k: string) { gens?.adversaire(oui); cadre(k); }, zone(oui: boolean) { zone.visible = oui; }, detruire() { cancelAnimationFrame(id); veille.disconnect(); cam.dispose(); gens?.detruire(); scene.traverse((o: any) => { o.geometry?.dispose(); }); final.detruire(); rendu.dispose(); } };
}
