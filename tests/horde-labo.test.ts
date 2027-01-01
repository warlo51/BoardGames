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
