// Occlusion et lumière rebondie du décor, vues de dessus. Le relief des objets fixes est dessiné une fois ; on en tire une carte d'ombre
// des recoins (une fois), et une carte de la lumière que les lampes renvoient (à chaque lampe qui change). La matière du décor lit les deux.
// Les figurines, les lampes et les étages n'y sont pas. Un mur percé ou une barricade fait redessiner le relief.
import * as THREE from 'three';

const M = 1, MAX_LAMPES = 40;
/** Ce que lit la matière : `cadre` place une case dans les cartes, `dose` les coupe. */
export interface CartesIndirect { occ: { value: THREE.Texture | null }; reb: { value: THREE.Texture | null }; cadre: { value: THREE.Vector4 }; dose: { value: number } }
export const sansIndirect = (): CartesIndirect => ({ occ: { value: null }, reb: { value: null }, cadre: { value: new THREE.Vector4(0, 0, 1, 1) }, dose: { value: 0 } });

export function creerIndirect(rendu: THREE.WebGLRenderer, scene: THREE.Scene, lg: number, h: number, sortie: CartesIndirect) {
  const W = lg + 2 * M, H = h + 2 * M, pas = Math.min(12, 1024 / Math.max(W, H)), w = Math.round(W * pas), l = Math.round(H * pas);
  const cible = (type: THREE.TextureDataType, prof = false) => new THREE.WebGLRenderTarget(w, l, { type, depthBuffer: prof, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter });
  const relief = cible(THREE.HalfFloatType, true), occ = cible(THREE.UnsignedByteType), direct = cible(THREE.HalfFloatType), tmp = cible(THREE.HalfFloatType), reb = cible(THREE.HalfFloatType);
  const oeil = new THREE.OrthographicCamera(-W / 2, W / 2, H / 2, -H / 2, 0.1, 30); oeil.position.set(lg / 2, 12, h / 2); oeil.up.set(0, 0, -1); oeil.lookAt(lg / 2, 0, h / 2); oeil.layers.set(5); oeil.updateMatrixWorld();
  const mHaut = new THREE.ShaderMaterial({ side: THREE.DoubleSide, vertexShader: 'varying float y; void main(){ mat4 m = modelMatrix;\n#ifdef USE_INSTANCING\nm = m * instanceMatrix;\n#endif\nvec4 p = m * vec4(position, 1.); y = p.y; gl_Position = projectionMatrix * viewMatrix * p; }', fragmentShader: 'varying float y; void main(){ gl_FragColor = vec4(max(0., y), 0., 0., 1.); }' });
  const u = { r: { value: relief.texture }, e: { value: null as THREE.Texture | null }, taille: { value: new THREE.Vector2(W, H) }, axe: { value: new THREE.Vector2() }, n: { value: 0 }, lampes: { value: Array.from({ length: MAX_LAMPES }, () => new THREE.Vector4()) }, teinte: { value: new THREE.Color('#ffb673') } };
  const ecran = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)), orth = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); ecran.frustumCulled = false;
  const passe = (f: string) => new THREE.ShaderMaterial({ uniforms: u, depthTest: false, depthWrite: false, vertexShader: 'varying vec2 v; void main(){ v = uv; gl_Position = vec4(position.xy, 0., 1.); }', fragmentShader: `varying vec2 v; uniform sampler2D r, e; uniform vec2 taille, axe; uniform int n; uniform vec4 lampes[${MAX_LAMPES}]; uniform vec3 teinte; float haut(vec2 p){ return texture2D(r, p / taille).r; }\n${f}` });
  // pour deux hauteurs (le sol, et à mi-mur) : à quel point l'horizon est bouché, dans douze directions
  const pOcc = passe(`float ouvert(vec2 p, float y){ float s = 0.; for (int i = 0; i < 12; i++) { float a = float(i) * .5236 + .2, m = 0.; for (int j = 1; j <= 6; j++) { float d = .07 + float(j * j) * .034; float q = max(0., haut(p + vec2(cos(a), sin(a)) * d) - y - .03); m = max(m, q / sqrt(q * q + d * d) * (1. - d / 1.55)); } s += m; } return 1. - s / 12.; }
    void main(){ vec2 p = v * taille; gl_FragColor = vec4(ouvert(p, .02), ouvert(p, .75), 1., 1.); }`);
  // ce que chaque lampe éclaire, murs compris, avant d'être renvoyé tout autour
  const pDirect = passe(`void main(){ vec2 p = v * taille; vec3 s = vec3(0.); float y0 = min(haut(p), .6) + .15; for (int i = 0; i < n; i++) { vec4 q = lampes[i]; vec2 d = q.xy - p; float l = length(d); if (l > 6.5 || q.w < .004) continue; float o = 1.; for (int j = 1; j < 20; j++) { float t = float(j) / 20.; if (haut(p + d * t) > mix(y0, q.z, t) + .08) { o = .0; break; } } float f = 1. - pow(l / 6.5, 2.); s += teinte * q.w * o * f * f / (.7 + l * l * .55); } gl_FragColor = vec4(s, 1.); }`);
  // la lumière s'étale sur une case et demie, sans traverser les murs
  const pFlou = passe(`void main(){ vec2 p = v * taille; vec3 s = texture2D(e, v).rgb; float w = 1.; for (int c = -1; c <= 1; c += 2) for (int i = 1; i <= 9; i++) { float d = float(i) * .17; vec2 q = p + axe * d * float(c); if (haut(q) > 1.15) break; float k = exp(-d * d * 1.1); s += texture2D(e, q / taille).rgb * k; w += k; } gl_FragColor = vec4(s / w, 1.); }`);
  const tire = (m: THREE.Material, c: THREE.WebGLRenderTarget) => { ecran.material = m; rendu.setRenderTarget(c); rendu.render(ecran, orth); };
  sortie.occ.value = occ.texture; sortie.reb.value = reb.texture; sortie.cadre.value.set(M, M, W, H); sortie.dose.value = 1;
  return {
    taille: [w, l] as const,
    /** Redessine le relief et l'ombre des recoins. `decor` : les objets fixes. */
    dresse(decor: Iterable<THREE.Object3D>) {
      const vus: [THREE.Object3D, boolean][] = []; for (const o of decor) { o.layers.enable(5); vus.push([o, o.visible]); o.visible = true; }
      const fond = rendu.getClearColor(new THREE.Color()), a = rendu.getClearAlpha(), cible0 = rendu.getRenderTarget(), ombre = rendu.shadowMap.enabled, b = scene.background; rendu.shadowMap.enabled = false; scene.overrideMaterial = mHaut; scene.background = null; rendu.setClearColor(0, 1); rendu.setRenderTarget(relief); rendu.render(scene, oeil);
      scene.overrideMaterial = null; scene.background = b; rendu.shadowMap.enabled = ombre; rendu.setClearColor(fond, a); for (const [o, v] of vus) o.visible = v; tire(pOcc, occ); rendu.setRenderTarget(cible0);
    },
    /** `lampes` : position et force de chacune. */
    eclaire(lampes: { x: number; z: number; f: number }[], teinte: THREE.Color) {
      const c0 = rendu.getRenderTarget(), l = lampes.filter((q) => q.f > 0.004).slice(0, MAX_LAMPES); u.n.value = l.length; u.teinte.value.copy(teinte); l.forEach((q, i) => u.lampes.value[i].set(q.x + M, q.z + M, 1.75, q.f));
      tire(pDirect, direct); u.e.value = direct.texture; u.axe.value.set(1, 0); tire(pFlou, tmp); u.e.value = tmp.texture; u.axe.value.set(0, 1); tire(pFlou, reb); rendu.setRenderTarget(c0);
    },
    detruire() { for (const c of [relief, occ, direct, tmp, reb]) c.dispose(); for (const m of [mHaut, pOcc, pDirect, pFlou]) m.dispose(); ecran.geometry.dispose(); },
  };
}
