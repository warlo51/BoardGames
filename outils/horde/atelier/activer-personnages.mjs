// Installe sur le PC de quoi fabriquer les personnages. À relancer après tout ajout ou changement dans outils/horde.
import fs from 'node:fs'
import path from 'node:path'
import {execFileSync} from 'node:child_process'
import {createHash} from 'node:crypto'
import {pathToFileURL} from 'node:url'
const here=import.meta.dirname,local=process.cwd()
const load=f=>JSON.parse(fs.readFileSync(f,'utf8'))
const sum=f=>createHash('sha256').update(fs.readFileSync(f)).digest('hex')
let temp
try{
 if(process.platform!=='win32')throw Error('Windows requis')
 for(const f of ['nas.txt','mode-nas.json','agent-pc.mjs','blender.txt'])if(!fs.existsSync(f))throw Error('Fichier '+f+' absent. Lance d’abord Activer-3D-PC.cmd')
 const root=fs.readFileSync('nas.txt','utf8').trim(),data=path.join(root,'data'),scripts=path.join(here,'..','BoardGames-horde','outils','horde')
 const idle=()=>{
  const pc=load(path.join(data,'liaison','pc.json')),states=path.join(data,'blender','etats')
  if(pc.busy||pc.stopping&&Math.abs(Date.now()-pc.at)<120000||fs.existsSync(path.join(data,'liaison','request.json'))||fs.existsSync(path.join(data,'liaison','stop.json'))||
   load(path.join(data,'studio.json')).books.some(b=>b.pages.some(p=>['queued','running'].includes(p.state)))||
   fs.readdirSync(states).some(f=>f.endsWith('.json')&&load(path.join(states,f)).state==='running'))throw Error('Attends la fin des travaux IllustrationLab puis relance ce fichier')
 }
 idle()
 const exe=fs.readFileSync('blender.txt','utf8').trim()
 if(path.basename(exe).toLowerCase()!=='blender.exe'||!fs.existsSync(exe))throw Error('Blender introuvable. Relance Activer-3D-PC.cmd')
 for(const line of fs.readFileSync(path.join(here,'paquets','sommes.txt'),'utf8').trim().split(/\r?\n/)){
  const [want,name]=line.trim().split(/\s+/)
  if(sum(path.join(here,'paquets',name))!==want)throw Error('Paquet abîmé : '+name)
 }
 temp=fs.mkdtempSync(path.join(local,'.essai-personnages-'))
 const pack=path.join(temp,'personnages')
 fs.mkdirSync(pack)
 const agent=['file-3d.mjs','blender-pc.mjs','liaison.mjs','agent-pc.mjs']
 for(const name of agent){fs.copyFileSync(path.join(root,name),path.join(temp,name));execFileSync(process.execPath,['--check',path.join(temp,name)])}
 console.log('1/3 Installation des bibliotheques et des scripts...')
 for(const f of ['preparer-personnages.py','fabrication-personnage.py'])fs.copyFileSync(path.join(here,f),path.join(pack,f))
 const blender=(...a)=>execFileSync(exe,['--background','--factory-startup','--disable-autoexec','--python-exit-code','1','--python',...a],{encoding:'utf8',maxBuffer:33554432,timeout:600000,stdio:['ignore','pipe','pipe']})
 try{blender(path.join(pack,'preparer-personnages.py'),'--',path.join(here,'paquets'),scripts,pack)}
 catch(e){fs.writeFileSync('blender-erreur.log',String(e.stdout||'')+'\n'+String(e.stderr||e.message));throw Error('Installation refusee par Blender, voir blender-erreur.log')}
 // Seuls les scripts qui fabriquent un personnage peuvent être demandés.
 const list=fs.readdirSync(path.join(pack,'scripts')).filter(f=>/^[a-z][a-z0-9_]{0,44}\.py$/.test(f)&&/^\s*rendu\('/m.test(fs.readFileSync(path.join(pack,'scripts',f),'utf8'))).map(f=>f.slice(0,-3).replaceAll('_','-')).sort()
 fs.writeFileSync(path.join(pack,'liste.json'),JSON.stringify(list))
 console.log('Personnages : '+list.join(', '))
 const {buildModel}=await import(pathToFileURL(path.join(temp,'blender-pc.mjs')))
 const {inspect}=await import(pathToFileURL(path.join(temp,'file-3d.mjs')))
 const sandbox=path.join(temp,'data','blender')
 for(const sub of ['demandes','resultats'])fs.mkdirSync(path.join(sandbox,sub),{recursive:true})
 const file=path.join(sandbox,'demandes','test.json'),begin=Date.now()
 fs.writeFileSync(file,JSON.stringify({personnage:'tiago-fournil'}))
 console.log('2/3 Fabrication de Tiago pour essai, quelques minutes...')
 try{await buildModel({kind:'blender',model:'test',hash:inspect(file).hash},temp,exe)}
 catch(e){if(fs.existsSync(path.join(temp,'blender-erreur.log')))fs.copyFileSync(path.join(temp,'blender-erreur.log'),'blender-erreur.log');throw e}
 const report=load(path.join(sandbox,'resultats','test','rapport.json')),seconds=Math.round((Date.now()-begin)/1000)
 if(!report.ok||report.os!==23||!report.triangles)throw Error('Essai incomplet')
 console.log('Tiago fabrique en '+seconds+' s, '+report.triangles+' triangles')
 idle()
 console.log('3/3 Mise en place...')
 const backup=fs.mkdtempSync(path.join(local,'avant-personnages-')),changed=agent.filter(f=>!fs.existsSync(f)||sum(f)!==sum(path.join(temp,f))),done=[]
 try{
  for(const name of changed){
   if(fs.existsSync(name))fs.copyFileSync(name,path.join(backup,name))
   fs.copyFileSync(path.join(temp,name),name+'.tmp3d');fs.renameSync(name+'.tmp3d',name);done.push(name)
  }
  if(fs.existsSync('personnages'))fs.renameSync('personnages',path.join(backup,'personnages'))
  done.push('personnages');fs.renameSync(pack,path.join(local,'personnages'))
  const verifier=path.join(temp,'verifier-agent.mjs')
  fs.writeFileSync(verifier,'const a=await import('+JSON.stringify(pathToFileURL(path.join(local,'agent-pc.mjs')).href)+');const b=await import('+JSON.stringify(pathToFileURL(path.join(local,'blender-pc.mjs')).href)+');if(typeof a.run!=="function"||!b.characters().length)throw Error("Agent incomplet")')
  execFileSync(process.execPath,[verifier],{cwd:local,timeout:15000})
 }catch(e){
  for(const f of done.reverse()){
   fs.rmSync(f,{recursive:true,force:true})
   if(fs.existsSync(path.join(backup,f)))fs.renameSync(path.join(backup,f),f)
  }
  throw e
 }
 fs.writeFileSync(path.join(here,'installation-personnages.json'),JSON.stringify({date:new Date(),personnages:list,blender:report.blender,triangles:report.triangles,secondes:seconds,scripts:Object.fromEntries(fs.readdirSync(path.join('personnages','scripts')).filter(f=>f.endsWith('.py')).map(f=>[f,sum(path.join('personnages','scripts',f))]))},null,1))
 fs.copyFileSync(path.join(sandbox,'resultats','test','apercu.png'),path.join(here,'apercu-essai-personnages.png'))
 console.log('\nC’est pret. Sauvegarde : '+backup)
 console.log(changed.length?'Redemarre Windows, puis le conteneur IllustrationLab sur le NAS.':'Rien a redemarrer, les scripts sont a jour.')
}catch(e){console.error('Echec, rien n’a ete change : '+e.message);process.exitCode=1}
finally{if(temp)fs.rmSync(temp,{recursive:true,force:true})}
