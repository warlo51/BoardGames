import fs from 'node:fs'
import path from 'node:path'
import {execFileSync} from 'node:child_process'
import {setTimeout as attendre} from 'node:timers/promises'
import {pathToFileURL} from 'node:url'
import {recettes,etape,lire,empreinte,controle} from './lot.mjs'

const source=import.meta.dirname
const original='9d6a5eb276ddd2e3bcd4fa51ceb085f406c8ac84b401f923a3613ff665c3abe8'
function poser(f,b){
 const t=f+'.forge55-'+process.pid
 fs.writeFileSync(t,b,{flag:'wx'})
 try{fs.renameSync(t,f)}finally{fs.rmSync(t,{force:true})}
}
export function installer(local,exe,libre,retirer=false){
 const d=path.join(local,'personnages'),f=path.join(d,'fabrication-personnage.py'),liste=path.join(d,'liste.json')
 const sauvegarde=path.join(d,'fabrication-personnage-avant55.py'),script=path.join(d,'forge55.py')
 const route=path.join(source,'aiguillage.py'),calcul=path.join(source,'forge55.py')
 const actuel=empreinte(f),installe=actuel===empreinte(route)
 if(!installe&&actuel!==original)throw Error('Version du moteur inconnue. Aucun remplacement.')
 if(fs.existsSync(sauvegarde)&&empreinte(sauvegarde)!==original)throw Error('Sauvegarde différente')
 if(fs.existsSync(script)&&empreinte(script)!==empreinte(calcul))throw Error('Script existant différent')
 const avant=lire(liste)
 if(!Array.isArray(avant)||!avant.includes('tiago-sl04'))throw Error('Installation SL-04 absente')
 const noms=avant.filter(n=>!recettes.includes(n))
 if(!installe&&noms.length!==avant.length)throw Error('Conflit de noms')
 if(installe&&(!fs.existsSync(sauvegarde)||!fs.existsSync(script)))throw Error('Installation incomplète')
 if(installe&&!retirer&&recettes.every(n=>avant.includes(n)))return
 if(!installe&&retirer)return
 libre()
 if(!retirer){
  const temp=fs.mkdtempSync(path.join(local,'test55-'))
  try{
   for(const p of [route,calcul])fs.copyFileSync(p,path.join(temp,path.basename(p)))
   fs.writeFileSync(path.join(temp,'input.json'),JSON.stringify({personnage:recettes[0]}))
   console.log('Essai local Blender avant installation...')
   try{execFileSync(exe,['--background','--factory-startup','--disable-autoexec','--python-exit-code','1','--python',path.join(temp,'aiguillage.py'),'--',temp,temp],{timeout:420000,maxBuffer:33554432,stdio:'pipe'})}
   catch(e){fs.writeFileSync(path.join(local,'forge55-erreur.log'),String(e.stdout)+'\n'+String(e.stderr));throw Error('Échec Blender. Voir forge55-erreur.log dans IllustrationLab sur le PC')}
   controle(temp,recettes[0])
   if(empreinte(path.join(temp,'forge55.py'))!==empreinte(calcul)||empreinte(path.join(temp,'aiguillage.py'))!==empreinte(route))throw Error('Source modifiée pendant le test')
  }finally{fs.rmSync(temp,{recursive:true,force:true})}
 }
 libre()
 if(empreinte(f)!==actuel||JSON.stringify(lire(liste))!==JSON.stringify(avant))throw Error('Installation modifiée entre-temps')
 if(!fs.existsSync(sauvegarde))fs.copyFileSync(f,sauvegarde,fs.constants.COPYFILE_EXCL)
 if(empreinte(sauvegarde)!==original)throw Error('Copie de sauvegarde invalide')
 if(!fs.existsSync(script)&&!retirer)fs.copyFileSync(calcul,script,fs.constants.COPYFILE_EXCL)
 const liste0=fs.readFileSync(liste),entree=fs.readFileSync(f)
 try{
   poser(f,fs.readFileSync(retirer?sauvegarde:route))
   poser(liste,JSON.stringify(retirer?noms:[...noms,...recettes]))
 }catch(e){poser(f,entree);poser(liste,liste0);throw e}
 console.log('Sauvegarde conservée dans '+sauvegarde)
}
async function main(){
 if(process.platform!=='win32')throw Error('Sur le PC Windows uniquement')
 const local=process.cwd(),texte=n=>fs.readFileSync(path.join(local,n+'.txt'),'utf8').trim()
 const data=path.join(texte('nas'),'data'),exe=texte('blender')
 const etats=path.join(data,'blender','etats')
 const liaison=n=>path.join(data,'liaison',n+'.json')
 function pret(){
  const pc=lire(liaison('pc')),serveur=lire(liaison('serveur'))
  if(Math.abs(Date.now()-pc.at)>45000||pc.stopping||pc.personnages!==1||serveur.personnages!==1||pc.blender!==1||serveur.blender!==1)throw Error('Vérifier agent Windows et serveur 3D')
  if(lire(path.join(data,'studio.json')).paused)throw Error('File en pause. Reprendre dans IllustrationLab puis relancer.')
 }
 function libre(){
  pret()
  if(lire(liaison('pc')).busy||['request','stop'].some(n=>fs.existsSync(liaison(n)))||
    lire(path.join(data,'studio.json')).books.some(b=>b.pages.some(p=>['queued','running'].includes(p.state)))||
    fs.readdirSync(etats).some(f=>f.endsWith('.json')&&['queued','running'].includes(lire(path.join(etats,f)).state)))
    throw Error('File occupée. Attendre la fin avant installation.')
 }
 const retrait=process.argv[2]==='--retirer'
 installer(local,exe,libre,retrait)
 if(retrait){console.log('Recettes désactivées.');return}
 let dernier=''
 for(let i=0;i<720;i++){
   pret()
   const r=etape(data,true,i===0)
   if(r.etat==='erreur')throw Error(r.id+' '+r.detail+'. Corriger puis relancer.')
   if(JSON.stringify(r)!==dernier){console.log(r.id||'Lot',r.etat);dernier=JSON.stringify(r)}
   if(r.etat==='terminé'){console.log('Résultats : '+path.join(data,'blender','resultats'));return}
   await attendre(5000)
 }
 throw Error('Délai dépassé. La file est conservée. Relancer pour reprendre.')
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url)main().catch(e=>{console.error(e.message);process.exitCode=1})
