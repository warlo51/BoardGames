import fs from 'node:fs'
import path from 'node:path'
import {createHash} from 'node:crypto'
import {pathToFileURL} from 'node:url'
export const recettes=['forge55-test','forge55-salle']
export const lire=f=>JSON.parse(fs.readFileSync(f,'utf8'))
export const hash=b=>createHash('sha256').update(b).digest('hex')
export const empreinte=f=>hash(fs.readFileSync(f))
export function controle(dir,nom,rapport){
 const x=rapport??lire(path.join(dir,'controle.json'))
 if(x.revision!==1||x.recette!==nom||x.taille!==(nom===recettes[0]?192:384)||x.ilots!==9||!(x.saturation<.01&&x.maximum>0))throw Error('Rapport Cycles invalide')
 const b=fs.readFileSync(path.join(dir,'modele.glb'))
 const pos=20+b.readUInt32LE(12),doc=JSON.parse(b.subarray(20,pos)),meta=doc.extras.forge55
 if(b.readUInt32LE(8)!==b.length||b.toString('ascii',0,4)!=='glTF'||meta.uv!==1||!doc.meshes[0].primitives.every(p=>Number.isInteger(p.attributes.TEXCOORD_1)))throw Error('GLB ou UV absent')
 const v=doc.bufferViews[meta.bufferView],offset=pos+8+v.byteOffset
 const png=b.subarray(offset,offset+v.byteLength)
 if(png.length!==v.byteLength||png.readUInt32BE(0)!==0x89504e47||png.readUInt32BE(16)!==x.taille||png.readUInt32BE(20)!==x.taille||png[25]!==6||png.toString('ascii',png.length-8,png.length-4)!=='IEND')throw Error('Atlas incomplet')
 return png
}
export function verifier(dir,nom,somme){
 const r=lire(path.join(dir,'rapport.json'))
 if(!r.ok||r.hash!==somme||r.moteur!=='PC')throw Error('Rapport de transfert incorrect')
 for(const f of ['modele.blend','apercu.png'])if(!fs.statSync(path.join(dir,f)).size)throw Error('Transfert incomplet')
 return controle(dir,nom,r)
}
export function etape(data,envoyer=false,reprise=envoyer){
 const base=path.join(data,'blender')
 for(const nom of recettes){
  const raw=JSON.stringify({personnage:nom}),somme=hash(raw)
  for(let n=1;n<=10;n++){
   const id=nom+'-v1-'+n,etat=path.join(base,'etats',id+'.json'),demande=path.join(base,'demandes',id+'.json')
   if(fs.existsSync(etat)){
    const j=lire(etat)
    if(j.hash!==somme||j.model!==id)throw Error('Conflit de demande '+id)
    if(j.state==='error'){
     if(!reprise&&!fs.existsSync(path.join(base,'demandes',nom+'-v1-'+(n+1)+'.json'))&&!fs.existsSync(path.join(base,'etats',nom+'-v1-'+(n+1)+'.json')))return {id,etat:'erreur',detail:j.error}
     if(n===10)throw Error('Limite de reprises atteinte')
     continue
    }
    if(j.state!=='done')return {id,etat:j.state}
    const dir=path.join(base,'resultats',id)
    const png=verifier(dir,nom,somme)
    if(envoyer){
      const f=path.join(dir,'forge55-rgba.png')
      if(!fs.existsSync(f)){fs.writeFileSync(f+'.tmp',png);fs.renameSync(f+'.tmp',f)}
      if(empreinte(f)!==hash(png))throw Error('Atlas différent, vérifier '+f)
    }
    break
   }
   if(fs.existsSync(demande)){
    if(empreinte(demande)!==somme)throw Error('Identifiant déjà pris')
    return {id,etat:'transmise'}
   }
   if(!envoyer)return {id,etat:'à lancer'}
   const tmp=demande+'.'+process.pid+'.tmp'
   fs.writeFileSync(tmp,raw,{flag:'wx'})
   fs.renameSync(tmp,demande)
   return {id,etat:'transmise'}
  }
 }
 return {etat:'terminé'}
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
 const data=path.resolve(import.meta.dirname,'../../../../IllustrationLab/data')
 console.log(etape(data))
}
