import assert from 'node:assert/strict'
import fs from 'node:fs'
import {installer} from './activer.mjs'
import {etape,lire} from './lot.mjs'
import os from 'node:os'
import path from 'node:path'
import {pathToFileURL} from 'node:url'
const [studio,original,exe]=process.argv.slice(2)
if(!exe)throw Error('Arguments attendus : dossier des modules, fichier Python SL-04, Blender')
const root=fs.mkdtempSync(path.join(os.tmpdir(),'simulation-horde55-'))
const pc=path.join(root,'agent'),data=path.join(root,'data'),liste=path.join(pc,'personnages','liste.json')
fs.mkdirSync(path.dirname(liste),{recursive:true})
fs.copyFileSync(original,path.join(pc,'personnages','fabrication-personnage.py'))
for(const f of ['blender-pc.mjs','file-3d.mjs'])fs.copyFileSync(path.join(studio,f),path.join(pc,f))
const {queue3d}=await import(pathToFileURL(path.join(pc,'file-3d.mjs')))
const {buildModel,characters}=await import(pathToFileURL(path.join(pc,'blender-pc.mjs')))

fs.writeFileSync(liste,'["tiago-sl04"]')
const idle=()=>{}
installer(pc,exe,idle)
assert.equal(characters().length,3)
const queue=queue3d(data,()=>Date.now()+10000)
for(let i=0;i<3;i++){
 const r=etape(data,true)
 assert.equal(r.etat,'transmise')
 queue.scan()
 assert.equal(etape(data,true).etat,'queued')
 const job=queue.list()[0]
 if(i===1){queue.finish(job,'incident simulé');assert.equal(etape(data,true,false).etat,'erreur');continue}
 await buildModel({...job,kind:'blender'},root,exe)
 assert.ok(queue.finish(job))
 console.log(job.model,'OK')
}
assert.equal(etape(data,true).etat,'terminé')
assert.equal(etape(data,true).etat,'terminé')
installer(pc,exe,idle,true)
assert.deepEqual(lire(liste),['tiago-sl04'])
console.log('Reprise, idempotence et restauration OK')

fs.rmSync(root,{recursive:true,force:true})
