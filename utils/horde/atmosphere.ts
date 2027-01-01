// L'air autour des lampes : un faisceau qui descend, des poussières qui flottent dedans. Deux dessins en tout, quel que soit le nombre de lampes.
import * as THREE from 'three';

export function creerAtmosphere(scene: THREE.Scene, lampes: { x: number; z: number }[], temps: { value: number }, parLampe = 34) {
  const n = Math.max(1, lampes.length), forces = new Float32Array(n), carte = new THREE.DataTexture(forces, n, 1, THREE.RedFormat, THREE.FloatType); carte.needsUpdate = true;
  const u = { forces: { value: carte }, teinte: { value: new THREE.Color('#ffb673') }, t: temps, dose: { value: 1 }, pixel: { value: 700 } };
  const cone = new THREE.InstancedBufferGeometry(), base = new THREE.CylinderGeometry(0.1, 0.92, 1.62, 28, 1, true).translate(0, 0.86, 0); cone.index = base.index; for (const k of ['position', 'normal', 'uv']) cone.setAttribute(k, base.attributes[k]); cone.instanceCount = lampes.length;
  cone.setAttribute('ou', new THREE.InstancedBufferAttribute(new Float32Array(lampes.flatMap((l, i) => [l.x, l.z, i])), 3));
  const mCone = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: u,
    vertexShader: 'attribute vec3 ou; uniform sampler2D forces; uniform float t; varying float h, f, a; varying vec3 vn, vv; void main(){ f = texelFetch(forces, ivec2(int(ou.z + .5), 0), 0).r; h = uv.y; a = uv.x * 6.283 + ou.z; vec4 p = viewMatrix * vec4(position + vec3(ou.x, 0., ou.y), 1.); vn = normalize(mat3(viewMatrix) * normal); vv = -p.xyz; gl_Position = f < .01 ? vec4(2., 2., 2., 1.) : projectionMatrix * p; }',
    fragmentShader: 'varying float h, f, a; varying vec3 vn, vv; uniform vec3 teinte; uniform float t, dose; void main(){ float b = pow(abs(dot(normalize(vn), normalize(vv))), 2.4), r = .8 + .2 * sin(a * 3. + t * .35) * sin(a * 7. - t * .22); gl_FragColor = vec4(teinte * f * dose * b * r * (.02 + .17 * h * h), 1.); }' });
  const faisceaux = new THREE.Mesh(cone, mCone); faisceaux.frustumCulled = false; faisceaux.renderOrder = 4;
  // poussières : chacune tourne lentement autour de sa lampe et ne se voit que dans sa lumière
  const N = lampes.length * parLampe, p = new Float32Array(N * 3), q = new Float32Array(N * 2), h = (k: number) => { const s = Math.sin(k * 127.1) * 43758.5453; return s - Math.floor(s); };
  // rangées par tour : réduire le nombre de points en enlève à toutes les lampes à la fois
  for (let j = 0, i = 0; j < parLampe; j++) lampes.forEach((l, k) => { const a = h(i + 0.3) * 6.283, r = 0.2 + Math.sqrt(h(i + 0.7)) * 1.5; p.set([l.x + Math.cos(a) * r, 0.15 + h(i + 0.1) * 1.9, l.z + Math.sin(a) * r], i * 3); q.set([k, h(i + 0.9)], i * 2); i++; });
  const gP = new THREE.BufferGeometry(); gP.setAttribute('position', new THREE.BufferAttribute(p, 3)); gP.setAttribute('q', new THREE.BufferAttribute(q, 2));
  const mP = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: u,
    vertexShader: 'attribute vec2 q; uniform sampler2D forces; uniform float t, pixel; varying float a; void main(){ float g = q.y * 40.; vec3 p = position + vec3(sin(t * .21 + g) * .22, sin(t * .16 + g * 1.7) * .16, cos(t * .19 + g * 2.3) * .22); float f = texelFetch(forces, ivec2(int(q.x + .5), 0), 0).r; vec4 e = viewMatrix * vec4(p, 1.); a = f * (.35 + .65 * pow(.5 + .5 * sin(t * (.5 + q.y) + g * 5.), 3.)); gl_Position = a < .02 ? vec4(2., 2., 2., 1.) : projectionMatrix * e; gl_PointSize = clamp((.010 + .014 * q.y) * pixel / -e.z, 1.2, 9.); }',
    fragmentShader: 'varying float a; uniform vec3 teinte; uniform float dose; void main(){ float d = length(gl_PointCoord - .5) * 2.; gl_FragColor = vec4(teinte * a * dose * .75 * max(0., 1. - d * d), 1.); }' });
  const poussieres = new THREE.Points(gP, mP); poussieres.frustumCulled = false; poussieres.renderOrder = 4; scene.add(faisceaux, poussieres);
  return {
    teinte: u.teinte.value,
    regle(cone: boolean, parL: number) { faisceaux.visible = cone && lampes.length > 0; poussieres.visible = parL > 0 && N > 0; gP.setDrawRange(0, Math.min(N, parL * lampes.length)); },
    /** `hauteur` de l'image calculée, en pixels : la taille des poussières la suit. */
    image(f: (i: number) => number, hauteur: number, dose = 1) { let neuf = false; for (let i = 0; i < lampes.length; i++) { const x = Math.fround(f(i)); if (forces[i] !== x) { forces[i] = x; neuf = true; } } if (neuf) carte.needsUpdate = true; u.pixel.value = hauteur * 1.7; u.dose.value = dose; },
    detruire() { carte.dispose(); for (const o of [faisceaux, poussieres]) { o.removeFromParent(); o.geometry.dispose(); o.material.dispose(); } base.dispose(); },
  };
}
