import assert from 'node:assert/strict'
import {reference,brut,ordre,resume} from '../utils/horde/labo'
assert.deepEqual(ordre,['A','B','B','A'])
const b=brut()
b.exposition=2
assert.equal(reference().exposition,1.2)
assert.equal(brut().exposition,1.2)
assert.equal(reference().ombres,true)
assert.equal(brut().ombres,false)
assert.deepEqual(resume([10,30]),{images:2,ips:50,moyenne:20,p95:30})
const serie=Array.from({length:20},(_,i)=>20-i)
assert.equal(resume(serie).p95,19)
assert.equal(serie[0],20)
for (const x of [[],[NaN],[Infinity],[0],[-1]]) assert.throws(()=>resume(x))
console.log('Horde 53 — réglages, ordre ABBA, cadence, p95 et valeurs invalides OK')

import {ambiances,proposition,styles,profil} from '../utils/horde/labo'
assert.deepEqual(proposition(),{...reference(),style:'peint'})
assert.deepEqual({...reference(),...profil('actuel')},reference())
assert.equal(profil('agx').courbe,'agx')
assert.equal(Object.keys(styles).length,4)
for(const s of Object.values(styles)){
 assert.ok(s.sat>=1 && s.gain>=1 && s.contraste>=1)
}
assert.equal(reference().ibl,ambiances.cour.ibl)
assert.equal(reference().srgb,false)
assert.equal(reference().ambiance,'cour')
for (const a of Object.values(ambiances)){
  assert.ok(a.ibl>=0 && a.ibl<=1.6)
  for(const couleur of [a.sol,a.ciel,a.face])assert.match(couleur,/^#[a-f0-9]{6}$/i)
}
console.log('Horde 54 — référence stable, quatre styles, profils lumière OK')
