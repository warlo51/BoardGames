<script setup lang="ts">
import {ref,onMounted,onBeforeUnmount,reactive,shallowRef,watch} from 'vue'
import {reference,brut,styles,profil,proposition,ambiances,ordre,resume,type Trame,type Labo,type VueLab} from '~/utils/horde/labo'
import {nouvelle,libre,X,Z,installe} from '~/utils/horde/essai-mission/regles'
import type {creerScene} from '~/utils/horde/essai-mission/scene'
useHead({title:'Les Éteints · Laboratoire graphique',meta:[{name:'robots',content:'noindex'}]})
const toile=ref<HTMLCanvasElement>(),calque=ref<HTMLElement>()
let scene:Awaited<ReturnType<typeof creerScene>>|undefined,parti=false
const mode=ref<VueLab>('AB'), coupe=ref(50), reg=reactive(proposition()),vue=ref(0), foule=ref(false)
const vues=['Figurines','Place centrale','Vue du ciel'], modes=['A','AB','B'] as const
const effets=[['ombres','Ombres de contact'],['halo','Halo lumineux'],['couleurs','Étalonnage'],['vignette','Vignette']] as const
const etat=ref('Préparation du plateau…'),info=ref(''),dernier=shallowRef<Trame>(),fps=ref(0),etape=ref(-1)
const labo:Labo={mode:'AB',effets:reg,separation:.5,verrou:false,trame}
const resultats=shallowRef<ReturnType<typeof rapport>>()
const charge=ref(0),bande=ref(0)
let courant:Trame|undefined,initial=0
let depart=0,avant=0,ancien:VueLab='AB',cadre='',debut=0,compteur=0
type Cote='A'|'B'
let series:Record<Cote,number[]>={A:[],B:[]},stats:Partial<Record<Cote,Trame>>={}
function cle(t:Trame){return [t.largeur,t.hauteur,...t.camera.map(n=>n.toFixed(5))].join('/')}
function rapport(){
  const ligne=(id:Cote)=>({...resume(series[id]),appels:stats[id]!.appels,triangles:stats[id]!.triangles,textures:stats[id]!.textures})
  return {version:'54.2',base:'47c31ea',profilB:styles[reg.style],lumiereB:{...ambiances[reg.ambiance],ibl:reg.ibl},date:new Date().toISOString(),plateau:'cour',graine:53,figurines:scene?.pions.size,vue:vues[vue.value],camera:stats.A!.camera,largeur:stats.A!.largeur,hauteur:stats.A!.hauteur,ratio:window.devicePixelRatio,ordre,reference:reference(),essai:{...reg},A:ligne('A'),B:ligne('B'),intervallesMs:series}
}
function trame(t:Trame){
  courant=t
  compteur++
  if(!debut||t.temps-debut>=650){
    if(debut)fps.value=Math.round(compteur*1000/(t.temps-debut))
    debut=t.temps;compteur=0;dernier.value=t
    if(resultats.value&&cle(t)!==cadre)resultats.value=undefined
  }
  if(etape.value<0)return
  if(document.hidden||cle(t)!==cadre){stop('Cadrage ou onglet modifié. Relancez la mesure.');return}
  const cote=ordre[etape.value]
  if(!depart){initial=series[cote].length;depart=t.temps;avant=0;return}
  const temps=t.temps-depart
  if(temps<750)return
  if(avant && t.temps>avant)series[cote].push(t.temps-avant)
  avant=t.temps
  const p=stats[cote]
  if(!p||t.appels>p.appels)stats[cote]=t
  bande.value=Math.min(100,Math.round((etape.value+Math.min(1,temps/3250))*25))
  if(temps<3250||series[cote].length-initial<2)return
  if(etape.value===3){resultats.value=rapport();stop('');return}
  depart=0;labo.mode=ordre[++etape.value]
}
function stop(message:string){
  if(etape.value<0)return
  labo.verrou=false;scene?.verrouille(false);etape.value=-1;labo.mode=ancien;info.value=message
}
function mesurer(){
  if(!scene||!courant||etat.value||etape.value>=0)return
  info.value='';resultats.value=undefined;series={A:[],B:[]};stats={}
  cadre=cle(courant);ancien=mode.value;depart=0;bande.value=0
  scene.verrouille(true);labo.mode='A';labo.verrou=true;etape.value=0
}
function exporte(){
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(resultats.value,null,2)],{type:'application/json'}))
 a.download='Horde-54-v2-mesures.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)
}
watch([mode,coupe],()=>{if(etape.value<0){labo.mode=mode.value;labo.separation=coupe.value/100}})
watch(reg,()=>{resultats.value=undefined;if(mode.value==='A')mode.value='AB'})
function cadrer(n:number){
  vue.value=n;resultats.value=undefined
  const [x,z,r]=[[7.5,6.6,.38],[7.5,6.5,.65],[7,5.3,1.08]][n]
  scene?.cadrage(x,z,r)
}
function peupler(){
  const E=nouvelle('cour',['isaure','fournaud','grimaud','aubeline'],53)
  installe(E)
  E.heros.forEach((h,i)=>h.c=[90,92,89,93][i])
  if(foule.value){
    const places=Array.from({length:14*10},(_,i)=>i).filter(c=>libre(E,c))
    places.sort((a,b)=>Math.hypot(X(a)-7,Z(a)-5)-Math.hypot(X(b)-7,Z(b)-5))
    const types=E.ennemis.slice()
    for(const [i,c] of places.slice(0,20).entries())E.ennemis.push({...types[i%types.length],c,n:1000+i})
  }
  charge.value=E.heros.length+E.ennemis.length
  scene?.synchro(E,null);resultats.value=undefined
}
function glisse(e:PointerEvent){
 const trait=e.currentTarget as HTMLElement
 if(e.type==='pointerdown')trait.setPointerCapture(e.pointerId)
 if(!trait.hasPointerCapture(e.pointerId))return
 const zone=trait.parentElement!.getBoundingClientRect()
 coupe.value=Math.round(Math.max(0,Math.min(100,(e.clientX-zone.left)*100/zone.width)))
}
function cache(){if(document.hidden)stop('Mesure interrompue en arrière-plan.')}
onMounted(async()=>{
 document.addEventListener('visibilitychange',cache)
 try{
   nouvelle('cour',['isaure','fournaud'],53)
   const moteur=await import("~/utils/horde/essai-mission/scene")
   if(parti)return
   const s=await moteur.creerScene(toile.value!,calque.value!,(n,total)=>etat.value='Chargement · '+Math.round(n/total*100)+' %',labo)
   if(parti){s.detruire();return}
   scene=s;peupler();cadrer(0);etat.value=''
 }catch(e){console.error(e);etat.value='Échec du chargement. Vérifiez WebGL 2 puis rechargez.'}
})
onBeforeUnmount(()=>{parti=true;scene?.detruire();document.removeEventListener('visibilitychange',cache)})
</script>
<template>
<main class="lab" :class="{pret:!etat}">
  <header><div><b>✦ &nbsp; LES ÉTEINTS</b> <span> / </span> Laboratoire graphique</div><small>54.2 &nbsp; · &nbsp; WEBGL 2</small></header>
  <div class="zone">
    <section class="cadre">
      <div class="rendu">
        <canvas ref="toile" aria-label="Cour du fournil en trois dimensions"></canvas><div ref="calque" hidden></div>
        <div v-if="etat" class="attente">{{ etat }}</div>
        <template v-else-if="etape<0">
          <span v-if="mode!=='B'" class="badge a">A &nbsp; ACES</span>
          <span v-if="mode!=='A'" class="badge b">B &nbsp; {{ styles[reg.style].nom }}</span>
          <div v-if="mode==='AB'" class="separe" @pointerdown="glisse" @pointermove="glisse" :style="{left:coupe+'%'}"><i>‹ ›</i></div>
          <input v-if="mode==='AB'" class="curseur" type="range" min="0" max="100" v-model.number="coupe" aria-label="Séparation des rendus">
        </template>
        <span v-else class="badge a">Mesure {{ ordre[etape] }} · {{ etape+1 }} / 4</span>
      </div>
      <footer><span><b>{{ fps || '…' }}</b> i/s</span><span>{{ dernier?.largeur }} × {{ dernier?.hauteur }}</span><span>{{ charge }} figurines</span><span>{{ dernier?.appels }} appels</span><span>{{ ((dernier?.triangles??0)/1000).toFixed(0) }} k triangles</span></footer>
    </section>
    <aside>
      <fieldset :disabled="!!etat||etape>=0">
        <small>01 &nbsp; / &nbsp; SCÈNE</small>
        <h1>Cour du fournil</h1>
        <div class="ligne"><select aria-label="Cadrage" :value="vue" @change="cadrer(Number(($event.target as HTMLSelectElement).value))"><option v-for="(nom,i) in vues" :key="i" :value="i">{{ nom }}</option></select><button @click="cadrer(vue)">Recentrer</button></div>
        <label>Grande vague · +20<input v-model="foule" type="checkbox" @change="peupler"></label>
        <hr>
        <small>02 &nbsp; / &nbsp; COMPARAISON</small>
        <nav><button v-for="m in modes" :key="m" :aria-pressed="mode===m" @click="mode=m">{{m==='AB'?'A | B':m==='A'?'A seul':'B seul'}}</button></nav>
        <div class="ligne titre"><strong>Réglages B</strong><button class="texte" @click="Object.assign(reg,reference())">Copier A</button><button class="texte" @click="Object.assign(reg,brut())">Sans effets</button></div>
        <div class="styles"><button v-for="(style,id) in styles" :key="id" :aria-pressed="reg.style===id" @click="Object.assign(reg,profil(id))">{{ style.nom }}</button></div>
        <details><summary>Lumière et reflets</summary>
        <label>Lumière<select aria-label="Lumière" v-model="reg.ambiance" @change="reg.ibl=ambiances[reg.ambiance].ibl"><option v-for="(a,id) in ambiances" :value="id">{{ a.nom }}</option></select></label>
        <label for="ibl">Reflets ambiants · IBL <b>× {{ reg.ibl.toFixed(2) }}</b></label>
        <input id="ibl" class="expo" type="range" min="0" max="1.6" step=".01" v-model.number="reg.ibl">
        <label>Sortie sRGB exacte<input type="checkbox" v-model="reg.srgb"></label>
        </details>
        <details><summary>Effets et exposition</summary>
        <label v-for="[k,nom] in effets" :key="k">{{ nom }}<input type="checkbox" v-model="reg[k]"></label>
        <label>Exposition <b>× {{ reg.exposition.toFixed(2) }}</b></label><input class="expo" type="range" aria-label="Exposition B" v-model.number="reg.exposition" min=".5" max="2" step=".05">
        </details>
        <p v-if="mode==='AB' && (reg.style==='peint'||reg.ambiance!=='cour'||reg.ibl!==.55)">La vue divisée calcule deux images. Mesurez A et B pour comparer les performances.</p>
      </fieldset>
      <hr>
      <small>03 &nbsp; / &nbsp; PERFORMANCES</small>
      <template v-if="etape>=0"><progress max="100" :value="bande"/><button class="action" @click="stop('Mesure annulée.')">Annuler · {{ bande }} %</button></template>
      <template v-else>
        <button class="action" @click="mesurer" :disabled="!!etat||!dernier">Mesurer A et B · ≈ 13 s</button>
        <p v-if="info">{{info}}</p>
        <template v-if="resultats">
          <table><thead><tr><th></th><th>i/s</th><th>Moy.</th><th>P95</th></tr></thead><tbody><tr v-for="k in (['A','B'] as const)" :key="k"><th>{{ k }}</th><td>{{resultats[k].ips}}</td><td>{{resultats[k].moyenne}} ms</td><td>{{resultats[k].p95}} ms</td></tr></tbody></table>
          <button class="export" @click="exporte">Exporter en JSON ↓</button>
          <p>Le P95 indique le temps sous lequel passent 95 % des images. Plus il est bas, mieux c’est.</p>
        </template>
        <p v-else>Glissez la ligne pour comparer. A conserve le rendu actuel. La mesure alterne A, B, B, A à caméra fixe.</p>
      </template>
    </aside>
  </div>
</main>
</template>
<style scoped>
.lab,.lab *{box-sizing:border-box}
.lab{position:fixed;inset:0;z-index:10;background:#09121b;color:#ebe9de;font:16px/1.3 Saira,system-ui,sans-serif;display:flex;flex-direction:column;overflow:auto;--or:#f5c27c;--cyan:#86daca}
header,footer,.ligne,label,nav{display:flex;align-items:center;justify-content:space-between;gap:8px}
header{padding:16px 23px;border-bottom:1px solid #35404b;background:#101c27;font-size:19px}
header b,small{color:var(--or);letter-spacing:2px;font-weight:bold}header span{color:#697e8b;margin:0 10px}
small{font-size:13px}.zone{display:grid;grid-template-columns:1fr 320px;flex:1;min-height:0}
.cadre{display:flex;flex-direction:column;min-width:0;min-height:0}.rendu{position:relative;flex:1;min-height:0;overflow:hidden}
canvas,.attente{position:absolute;inset:0;width:100%;height:100%;display:block}
.attente{background:#0b1521;display:grid;place-items:center;color:var(--or)}
.badge{position:absolute;top:18px;border:1px solid currentColor;padding:6px 13px;border-radius:20px;background:#0c1823e8;font-weight:bold;pointer-events:none}
.a{left:18px;color:var(--or)}.b{right:18px;color:var(--cyan)}
.separe{position:absolute;top:0;bottom:0;background:#f2e6d3;width:2px;box-shadow:0 0 6px #000;touch-action:none;cursor:ew-resize}.separe::before{content:"";position:absolute;inset:0 -16px}
.separe i{position:absolute;top:50%;left:1px;transform:translate(-50%,-50%);background:#f9ecd4;border-radius:50%;width:40px;height:40px;text-align:center;color:#142332;line-height:38px;font-size:27px;font-weight:bold;font-style:normal;box-shadow:0 2px 8px #0009}
.curseur{position:absolute;top:calc(50% - 23px);left:0;width:100%;height:46px;pointer-events:none;opacity:0;margin:0}.curseur:focus-visible{opacity:1}
footer{padding:13px 20px;justify-content:space-around;flex-wrap:wrap;font-size:15px;color:#c5d5dc;background:#111e29;border-top:1px solid #35404b;font-variant-numeric:tabular-nums}
footer b,label b{color:var(--cyan)}
summary{cursor:pointer;color:var(--cyan);padding:7px 0}label select{flex:0 1 184px}aside{padding:17px;background:linear-gradient(148deg,#172634,#0d1822);border-left:1px solid #35404b;overflow:auto;scrollbar-width:thin}
fieldset{border:0;padding:0;margin:0;min-width:0}fieldset:disabled{opacity:.62}
h1{font-size:26px;margin:6px 0 13px;color:#ffefcf}hr{border:none;border-top:1px solid #364553;margin:11px 0}
button,select{font:600 15px Saira,system-ui;border-radius:6px;color:#eee8db;background:#21323f;border:1px solid #466071;padding:8px 10px;cursor:pointer}
select{flex:1;min-width:0}button:hover,select:hover{border-color:var(--or)}button:disabled,select:disabled{cursor:default}
label{min-height:33px;cursor:pointer}label input{width:18px;height:18px;accent-color:var(--cyan)}.ligne+label{margin-top:7px}
.styles{display:grid;grid-template-columns:1fr 1fr;gap:6px;margin:10px 0}
.styles button{padding:9px 2px;font-size:14px}
.styles button[aria-pressed=true]{color:#102328;background:var(--cyan);border-color:var(--cyan)}
@media(max-width:510px){.badge{font-size:12px;padding:4px 6px}.a{left:6px}.b{right:6px}}
nav{margin:9px 0 12px;gap:4px}nav button{flex:1}nav [aria-pressed=true],.action{color:#261e14;background:var(--or);border-color:#f6c074}
.texte{color:var(--cyan);padding:3px 0;border:none;background:none;font-weight:400}.texte:hover{text-decoration:underline}
.expo,.action,.export,progress{width:100%;accent-color:var(--cyan);margin:0}.action,.export,progress{margin-top:12px}.action{font-size:17px}
p{color:#b4cad3;font-size:14px;line-height:1.45;margin:12px 0}
table{width:100%;text-align:right;font-size:14px;margin-top:8px;font-variant-numeric:tabular-nums}th{color:var(--cyan)}
@media(max-width:850px){.zone{display:block}.cadre{height:51dvh;min-height:300px;position:sticky;top:0;z-index:1;background:#09121b}.lab{display:block}aside{padding:16px}header{font-size:16px;padding:12px}header small{display:none}footer{font-size:13px;padding:8px}.ligne{gap:12px}}
</style>
