// Le ciel de nuit que reflètent les figurines et le décor.
import * as THREE from 'three';

export function cielReflets(rendu: THREE.WebGLRenderer) {
  const s = new THREE.Scene(), g = new THREE.PMREMGenerator(rendu);
  s.add(new THREE.Mesh(new THREE.SphereGeometry(10, 24, 16), new THREE.ShaderMaterial({ side: THREE.BackSide, vertexShader: 'varying vec3 d; void main(){ d = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: 'varying vec3 d; void main(){ vec3 n = normalize(d); vec3 c = mix(vec3(.02, .026, .035), vec3(.1, .15, .22), smoothstep(-.1, .9, n.y)); c += vec3(.9, .45, .16) * pow(max(dot(n, normalize(vec3(-.7, .25, .6))), 0.), 26.) * 2.2; c += vec3(.35, .5, .7) * pow(max(dot(n, normalize(vec3(.6, .5, -.9))), 0.), 14.) * 1.6; gl_FragColor = vec4(c, 1.); }' })));
  const t = g.fromScene(s, 0.03).texture; g.dispose(); return t;
}
