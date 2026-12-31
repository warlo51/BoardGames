// Image finale du style « figurine peinte » : ombres de contact, halo des lumières, couleurs. Partagée par la cour et la bibliothèque.
import * as THREE from 'three';

export function imageFinale(rendu: THREE.WebGLRenderer, scene: THREE.Scene, camera: THREE.PerspectiveCamera) {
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
  const tire = (m: THREE.Material, c: THREE.WebGLRenderTarget | null) => { ecran.material = m; rendu.setRenderTarget(c); rendu.render(ecran, orth); };
  return {
    taille(W: number, H: number) { cible.setSize(W, H); occ.setSize(W >> 1, H >> 1); doux.setSize(W >> 1, H >> 1); u.taille.value.set(W >> 1, H >> 1); },
    rend() { rendu.setRenderTarget(cible); rendu.render(scene, camera); u.inv.value.copy(camera.projectionMatrixInverse); u.proj.value.copy(camera.projectionMatrix); u.o.value = doux.texture; tire(pOcc, occ); u.o.value = occ.texture; tire(pDoux, doux); u.o.value = doux.texture; tire(pFin, null); },
    detruire() { for (const c of [cible, occ, doux]) c.dispose(); },
  };
}
