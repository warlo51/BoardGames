// Page d'essai : une petite cour pour juger le style « figurine peinte ». N'applique aucune règle du jeu.
import * as THREE from 'three';
import { MapControls } from 'three/examples/jsm/controls/MapControls.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { clone } from 'three/examples/jsm/utils/SkeletonUtils.js';
import { Figure, type Modele } from './modeles';
import { cielReflets } from './matieres';
import { peau, peinture, sculpte } from './sculpture';

export async function creerCour(toile: HTMLCanvasElement) {
  const rendu = new THREE.WebGLRenderer({ canvas: toile, antialias: false, powerPreference: 'high-performance' }); rendu.shadowMap.enabled = true; rendu.shadowMap.type = THREE.PCFShadowMap; rendu.setClearColor('#0a1319');
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(32, 1, 0.5, 60); scene.fog = new THREE.Fog('#0c1820', 13, 34);
  scene.add(new THREE.HemisphereLight('#7d9cb2', '#3a2c20', 1.0)); scene.environment = cielReflets(rendu); scene.environmentIntensity = 0.55;
  const face = new THREE.DirectionalLight('#ffe2c0', 0.7); face.position.set(-2, 5, 9); scene.add(face);
  const lune = new THREE.DirectionalLight('#a8cbe6', 1.75); lune.position.set(6, 11, 5); lune.castShadow = true; lune.shadow.mapSize.setScalar(4096); lune.shadow.radius = 4; lune.shadow.bias = -0.0004; lune.shadow.normalBias = 0.02; Object.assign(lune.shadow.camera, { left: -8, right: 8, top: 8, bottom: -8, near: 1, far: 28 }); scene.add(lune);
  const lampe = (col: string, i: number, d: number, x: number, y: number, z: number, ombre = false) => { const l = new THREE.PointLight(col, i, d, 1.7); l.position.set(x, y, z); if (ombre) { l.castShadow = true; l.shadow.mapSize.setScalar(1024); l.shadow.bias = -0.004; l.shadow.normalBias = 0.03; l.shadow.radius = 5; } scene.add(l); return l; };
  const feu = lampe('#ffa468', 9.5, 7, -2.2, 1.35, -1.45, true); lampe('#ffc68a', 4.6, 4.5, 1.6, 1.1, -2.05); lampe('#ffcc92', 6.5, 6, 3.45, 2.0, 1.5);

  // --- décor fabriqué par le PC ---
  const ch = new GLTFLoader(), mat = peinture(), charge = (n: string) => ch.loadAsync(`/horde/3d/decor/${n}.glb`);
  const pose = async (n: string, ou: [number, number, number?, number?][]) => { const g = sculpte((await charge(n)).scene); for (const [x, z, a = 0, k = 1] of ou) { const o = new THREE.Mesh(g, mat); o.position.set(x, 0, z); o.rotation.y = a; o.scale.setScalar(k); o.castShadow = n !== 'cour-sol' && n !== 'cour-brasero'; o.receiveShadow = true; scene.add(o); } };
  const decor = Promise.all([pose('cour-mur', [[0, 0]]), pose('cour-sol', [[0, 0]]), pose('cour-caisses', [[-3.05, -2.2, 0.35], [3.5, 3.1, -1.9]]), pose('cour-etabli', [[1.2, -2.25, 0.05]]), pose('cour-brasero', [[-2.2, -1.45]]), pose('cour-tonneau', [[-3.35, -0.75], [2.7, -2.2, 1], [0.2, 2.35, 2]]), pose('cour-malle', [[-0.35, -2.35, -0.12]]), pose('cour-feuillage', [[-4.5, 2.1, 0, 1.15], [4.4, -2.5, 2, 1.1], [-3.6, 3.6, 1.2, 1.3], [5, 0.6, 3, 1.25], [-4.7, -3.6, 4, 1.5]]), pose('reverbere', [[3.45, 1.5]])]);
  const nuit = new THREE.Mesh(new THREE.CircleGeometry(30, 40).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#1d261f', roughness: 1 })); nuit.position.y = -0.31; nuit.receiveShadow = true; scene.add(nuit);

  // --- figurines ---
  const figures: Figure[] = [], anneaux: THREE.MeshStandardMaterial[] = [], profil = (p: [number, number][]) => new THREE.LatheGeometry(p.map(([x, y]) => new THREE.Vector2(x, y)), 48), gris = new THREE.MeshStandardMaterial({ color: '#4b4f52', roughness: 0.62, metalness: 0.35 }), dessus = new THREE.MeshStandardMaterial({ color: '#57534c', roughness: 0.95 });
  const pied = profil([[0.40, 0], [0.415, 0.012], [0.415, 0.038], [0.40, 0.05], [0.375, 0.054]]), bande = profil([[0.376, 0.05], [0.372, 0.082], [0.36, 0.094], [0.345, 0.096]]), plat = profil([[0.346, 0.096], [0.335, 0.108], [0.322, 0.108], [0.314, 0.098], [0, 0.098]]);
  const socle = (col: string, vif: boolean) => { const g = new THREE.Group(), c = new THREE.MeshStandardMaterial({ color: col, roughness: 0.4, metalness: 0.2, emissive: col, emissiveIntensity: vif ? 2.4 : 0.05 }); if (vif) anneaux.push(c); for (const [a, b] of [[pied, gris], [bande, c], [plat, dessus]] as const) { const m = new THREE.Mesh(a, b); m.castShadow = m.receiveShadow = true; g.add(m); } return g; };
  const pion = async (url: string, nom: Modele, k: number, col: string, x: number, z: number, tour: number, actif = false) => {
    const o = clone((await ch.loadAsync(url)).scene); let corps!: THREE.SkinnedMesh; o.traverse((q: any) => { if (q.isMesh) corps = q; }); corps.material = peau(corps.material as THREE.MeshStandardMaterial); corps.castShadow = corps.receiveShadow = true; corps.frustumCulled = false;
    const f = new Figure(o, nom, corps.userData as any), os = (n: string, v: number) => o.getObjectByName(n)?.scale.setScalar(v); os('head', 1.24); os('hand_l', 1.14); os('hand_r', 1.14); os('foot_l', 1.16); os('foot_r', 1.16); // proportions de figurine : tête, mains et pieds un peu forts
    o.scale.set(k * 1.12, k, k * 1.12); o.position.y = 0.112; const g = new THREE.Group(); g.add(o, socle(col, actif)); g.position.set(x, 0.005, z); g.rotation.y = tour; scene.add(g); figures.push(f);
  };
  await Promise.all([decor, pion('/horde/3d/decor/heros-essai.glb', 'tiago', 0.76, '#e8a531', 0, 0, 0.35, true), pion('/horde/3d/marcel-sl05.glb', 'marcel', 0.76, '#2f86a8', -1, 1, 0.6), pion('/horde/3d/soline-braise.glb', 'soline', 0.75, '#2f86a8', -2, 0, 0.7), pion('/horde/3d/decor/zombie-essai.glb', 'vigile', 0.76, '#9c2f26', 2, 1, -1.35), pion('/horde/3d/trainard.glb', 'trainard', 0.7, '#9c2f26', 1, 2, -2.2), pion('/horde/3d/cavaleur.glb', 'cavaleur', 0.69, '#9c2f26', 3, -1, -1.5)]);

  // --- cases atteignables, braises ---
  const zone = new THREE.Group(), tq = new THREE.MeshBasicMaterial({ color: new THREE.Color('#35d6c4').multiplyScalar(1.5), transparent: true, opacity: 0.9 }), voile = new THREE.MeshBasicMaterial({ color: '#2cc7b8', transparent: true, opacity: 0.1, depthWrite: false });
  { const pts: [number, number][] = [[-1.5, -1.5], [2.5, -1.5], [2.5, 0.5], [1.5, 0.5], [1.5, 1.5], [-0.5, 1.5], [-0.5, 0.5], [-1.5, 0.5]], ch2 = new THREE.CurvePath<THREE.Vector3>(), v = (p: number[]) => new THREE.Vector3(p[0], 0.03, p[1]), entre = (a: number[], b: number[], r: number) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [a[0] + (b[0] - a[0]) * r / l, a[1] + (b[1] - a[1]) * r / l]; }, forme = new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(x, -y)));
    pts.forEach((p, i) => { const av = pts[(i + 7) % 8], ap = pts[(i + 1) % 8]; ch2.add(new THREE.QuadraticBezierCurve3(v(entre(p, av, 0.16)), v(p), v(entre(p, ap, 0.16)))); ch2.add(new THREE.LineCurve3(v(entre(p, ap, 0.16)), v(entre(ap, p, 0.16)))); });
    const f = new THREE.Mesh(new THREE.ShapeGeometry(forme).rotateX(-Math.PI / 2), voile); f.position.y = 0.024; zone.add(new THREE.Mesh(new THREE.TubeGeometry(ch2 as any, 400, 0.014, 6, true), tq), f); scene.add(zone); }
  const NB = 70, gb = new THREE.BufferGeometry(), alea = Float32Array.from({ length: NB * 3 }, () => Math.random()); gb.setAttribute('position', new THREE.BufferAttribute(alea, 3)); const temps = { value: 0 };
  const braises = new THREE.Points(gb, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { t: temps }, vertexShader: 'uniform float t; varying float a; void main(){ float v = fract(position.y + t * (.12 + position.z * .16)); a = (1. - v) * smoothstep(0., .1, v); vec3 p = vec3(-2.2 + (position.x - .5) * (.3 + v * 1.4) + sin(t * 1.3 + position.z * 30.) * .12 * v, .7 + v * 2.2, -1.45 + (position.z - .5) * (.3 + v)); vec4 q = viewMatrix * vec4(p, 1.); gl_Position = projectionMatrix * q; gl_PointSize = 46. / -q.z; }', fragmentShader: 'varying float a; void main(){ float d = length(gl_PointCoord - .5); gl_FragColor = vec4(vec3(4., 1.5, .4) * a * smoothstep(.5, .1, d), 1.); }' })); braises.frustumCulled = false; scene.add(braises);

  // --- image finale : ombres de contact, halo des lumières, couleurs ---
  const cible = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: 4, generateMipmaps: true, magFilter: THREE.LinearFilter, minFilter: THREE.LinearMipmapLinearFilter }); cible.depthTexture = new THREE.DepthTexture(4, 4, THREE.UnsignedIntType);
  const occ = new THREE.WebGLRenderTarget(4, 4, { depthBuffer: false }), doux = occ.clone(), ecran = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)), orth = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), sv = 'varying vec2 v; void main(){ v = uv; gl_Position = vec4(position.xy, 0., 1.); }'; ecran.frustumCulled = false;
  const u = { c: { value: cible.texture }, z: { value: cible.depthTexture }, o: { value: occ.texture as THREE.Texture }, taille: { value: new THREE.Vector2() }, inv: { value: new THREE.Matrix4() }, proj: { value: new THREE.Matrix4() } }, passe = (fragmentShader: string) => new THREE.ShaderMaterial({ uniforms: u, vertexShader: sv, fragmentShader: `varying vec2 v; uniform sampler2D c, z, o; uniform vec2 taille; uniform mat4 inv, proj; vec3 lieu(vec2 q){ vec4 p = inv * vec4(vec3(q, texture2D(z, q).r) * 2. - 1., 1.); return p.xyz / p.w; }\n${fragmentShader}`, depthTest: false, depthWrite: false });
  const pOcc = passe(`void main(){ vec3 p = lieu(v), n = normalize(cross(dFdx(p), dFdy(p))); if (p.z < -45.) { gl_FragColor = vec4(1.); return; } float g = fract(52.9829 * fract(dot(gl_FragCoord.xy, vec2(.06711, .00584)))), s = 0.;
    for (int i = 0; i < 16; i++) { float f = (float(i) + g) / 16., a = f * 31.4 + g * 6.28, r = mix(.03, .34, f * f), y = fract(float(i) * .618 + g); vec3 d = normalize(vec3(cos(a), sin(a), y * 1.4 - .1)); vec3 t = normalize(abs(n.y) < .9 ? cross(n, vec3(0., 1., 0.)) : cross(n, vec3(1., 0., 0.))), b = cross(n, t); vec3 q = p + n * .012 + (t * d.x + b * d.y + n * max(d.z, .05)) * r; vec4 e = proj * vec4(q, 1.); float zz = lieu(e.xy / e.w * .5 + .5).z; s += step(q.z + .01, zz) * smoothstep(.7, .15, abs(p.z - zz)); }
    gl_FragColor = vec4(vec3(1. - s / 16.), 1.); }`);
  const pDoux = passe(`void main(){ float z0 = lieu(v).z, s = 0., w = 0.; for (int x = -2; x <= 2; x++) for (int y = -2; y <= 2; y++) { vec2 q = v + vec2(x, y) / taille; float k = exp(-abs(lieu(q).z - z0) * 14.); s += texture2D(o, q).r * k; w += k; } gl_FragColor = vec4(vec3(s / w), 1.); }`);
  const pFin = passe(`vec3 aces(vec3 x){ return clamp(x * (2.51 * x + .03) / (x * (2.43 * x + .59) + .14), 0., 1.); }
    void main(){ vec3 k = texture2D(c, v).rgb; float a = texture2D(o, v).r; k *= mix(vec3(.10, .09, .13), vec3(1.), pow(a, 1.6)); vec3 h = vec3(0.); vec2 e = 1. / taille; for (int i = 0; i < 28; i++) { float t = float(i) * 2.4, r = sqrt(float(i) + .5); vec2 d = vec2(cos(t), sin(t)) * r * e; vec3 b = textureLod(c, v + d * 5., 3.5).rgb * exp(-float(i) * .09); h += b * smoothstep(.85, 1.6, dot(b, vec3(.3, .59, .11))); } k += min(h / 10., vec3(2.)) * .26;
      k = aces(k * 1.2); float l = dot(k, vec3(.3, .59, .11)); k = mix(vec3(l), k, .93); k = mix(k, k * vec3(.86, 1.02, 1.12), (1. - smoothstep(0., .45, l)) * .6); vec2 q = v - .5; k *= 1. - dot(q, q) * 1.05; gl_FragColor = vec4(pow(k, vec3(1. / 2.2)), 1.); }`);

  // --- caméra, boucle ---
  const cam = new MapControls(camera, toile); cam.enableDamping = true; cam.minDistance = 2.5; cam.maxDistance = 20; cam.maxPolarAngle = 1.35;
  const VUES = { cour: [[0.1, 0.3, -0.35], [3.3, 7.8, 9.6]], heros: [[0, 0.62, 0], [0.75, 1.5, 3.5]], zombie: [[1.9, 0.6, 1.05], [0.3, 1.45, 4.3]], objets: [[-0.9, 0.55, -2.2], [0.5, 2.6, 2.7]] } as const;
  function vue(k: keyof typeof VUES) { const [a, b] = VUES[k]; cam.target.set(...a); camera.position.set(...b); if (camera.aspect < 1.3) camera.position.sub(cam.target).multiplyScalar(1.3 / camera.aspect).add(cam.target); cam.update(); zone.visible = k === 'cour'; }
  const taille = () => { const w = toile.clientWidth, h = toile.clientHeight; if (!w || !h) return; const r = Math.min(2, devicePixelRatio), W = Math.round(w * r), H = Math.round(h * r); rendu.setPixelRatio(r); rendu.setSize(w, h, false); cible.setSize(W, H); occ.setSize(W >> 1, H >> 1); doux.setSize(W >> 1, H >> 1); u.taille.value.set(W >> 1, H >> 1); camera.aspect = w / h; camera.updateProjectionMatrix(); };
  const veille = new ResizeObserver(taille); veille.observe(toile); taille(); vue('cour');
  const tire = (m: THREE.Material, c: THREE.WebGLRenderTarget | null) => { ecran.material = m; rendu.setRenderTarget(c); rendu.render(ecran, orth); };
  const mesure = { ips: 0 }; let id = 0, avant = 0, images = 0, depuis = 0;
  const image = (t: number) => { id = requestAnimationFrame(image); const dt = Math.min(0.1, (t - avant) / 1000), s = (temps.value += dt); avant = t; feu.intensity = 9.5 + Math.sin(s * 9) * 1.2 + Math.sin(s * 23) * 0.9; for (const a of anneaux) a.emissiveIntensity = 2.1 + Math.sin(s * 2.6) * 0.5; for (const f of figures) f.maj(dt); cam.update();
    rendu.setRenderTarget(cible); rendu.render(scene, camera); u.inv.value.copy(camera.projectionMatrixInverse); u.proj.value.copy(camera.projectionMatrix); u.o.value = doux.texture; tire(pOcc, occ); u.o.value = occ.texture; tire(pDoux, doux); u.o.value = doux.texture; tire(pFin, null);
    images++; if (t - depuis > 1000) { mesure.ips = Math.round(images * 1000 / (t - depuis)); images = 0; depuis = t; } };
  id = requestAnimationFrame(image);
  return { vue, mesure, zone(oui: boolean) { zone.visible = oui; }, detruire() { cancelAnimationFrame(id); veille.disconnect(); cam.dispose(); scene.traverse((o: any) => { o.geometry?.dispose(); }); for (const c of [cible, occ, doux]) c.dispose(); rendu.dispose(); } };
}
