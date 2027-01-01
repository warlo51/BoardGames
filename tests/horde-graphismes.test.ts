import assert from 'node:assert/strict';
import { ambianceDe, devine, lisGarde, MISSIONS_AMBIANCE, palierSuie, partSuie, plusLeger, profilDe, PROFILS, surveille, type Appareil } from '../utils/horde/graphismes';
const pc: Appareil = { carte: 'ANGLE (NVIDIA GeForce RTX 4070)', tactile: false, coeurs: 16, pixels: 1, cote: 1080 };
assert.equal(devine(pc), 'beau'); assert.equal(devine({ ...pc, carte: 'SwiftShader' }), 'leger'); assert.equal(devine({ ...pc, carte: 'Intel UHD 620' }), 'equilibre');
assert.equal(devine({ carte: 'Apple GPU', tactile: true, coeurs: 6, pixels: 3, cote: 393 }), 'equilibre'); assert.equal(devine({ carte: 'Adreno 505', tactile: true, coeurs: 4, pixels: 2, cote: 360 }), 'leger');
// choix gardé, valeurs abîmées, panne
assert.deepEqual(lisGarde(null), { choix: 'auto' }); assert.deepEqual(lisGarde('{'), { choix: 'auto' }); assert.deepEqual(lisGarde('{"choix":"toString"}'), { choix: 'auto' });
assert.equal(profilDe(lisGarde('{"choix":"maximum"}'), pc), 'maximum'); assert.equal(profilDe(lisGarde('{"choix":"auto","appris":"equilibre"}'), pc), 'equilibre'); assert.equal(profilDe(lisGarde('{"choix":"maximum","echec":true}'), pc), 'leger');
assert.equal(plusLeger('leger'), null); assert.equal(plusLeger('maximum'), 'beau');
// le mode automatique ne descend que sur une lenteur durable, à netteté déjà réduite
let n = 0; const s = surveille(() => { n++; }); for (let i = 0; i < 30; i++) s(25, 1); assert.equal(n, 0); for (let i = 0; i < 3; i++) s(25, 0.5); s(58, 0.5); for (let i = 0; i < 3; i++) s(25, 0.5); assert.equal(n, 0); s(25, 0.5); assert.equal(n, 1);
// suie : paliers à 25, 50, 75 et 100 %, et retour arrière
assert.deepEqual([0, 4, 5, 9, 10, 15, 19, 20].map((x) => palierSuie(x, 20)), [0, 0, 1, 1, 2, 3, 3, 4]); assert.equal(partSuie(0, 20), 0); assert.equal(partSuie(20, 20), 1); for (let i = 1; i <= 20; i++) assert.ok(partSuie(i, 20) > partSuie(i - 1, 20));
// une ambiance distincte par mission, et des couleurs lisibles
assert.equal(new Set(Object.values(MISSIONS_AMBIANCE).map((a) => a.nom)).size, 8); for (const a of Object.values(MISSIONS_AMBIANCE)) { for (const c of [a.ciel, a.sol, a.face, a.lune, a.lampe, a.fond, a.brume]) assert.match(c, /^#[0-9a-f]{6}$/i); assert.ok(a.force > 0.4 && a.force < 0.8 && a.epaisse < 0.6); }
assert.equal(ambianceDe('cour').nom, 'Feu de forge'); assert.equal(ambianceDe('cour', 7).nom, 'Nuit blanche'); assert.ok(PROFILS.leger.r.ombres < PROFILS.beau.r.ombres);
console.log('Graphismes : profils, choix gardé, allègement, suie et ambiances OK');
