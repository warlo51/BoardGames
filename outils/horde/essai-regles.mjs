// Essai chiffré des règles des Éteints : plateau 22 x 24 simplifié, robot simple. node outils/horde/essai-regles.mjs [parties] [réglages JSON]
import { Worker, isMainThread, parentPort, workerData } from 'worker_threads';
const L=22,H=24;
export const P={bruit:3,vague:2,suieMax:20,ba:2,bp:1,d0:4,d1:3,lampe:3,actions:3,libre:0,lent:0,calme:0,...(workerData?.P??{})};
const EN={ // pv armure pas degats portee valeur, résistances feu eau air terre
 mouche:[3,0,2,1,1,1,[-20,15,-30,10]],escarbille:[4,0,5,2,1,2,[40,-45,15,-15]],cireux:[6,3,2,2,1,3,[-50,20,30,-10]],eteigneur:[7,1,3,2,1,3,[-35,35,-15,20]],filandiere:[5,0,2,2,5,3,[-30,-10,25,15]],conduit:[10,1,2,4,1,4,[25,-20,-10,35]],nuee:[6,0,4,1,1,2,[-15,15,-45,40]]};
const HE={odalie:[9,4,4,2,1],fournaud:[12,3,5,1,1],isaure:[7,4,4,5,1],grimaud:[8,4,4,1,1],aubeline:[8,4,4,2,1],ambroise:[10,4,4,1,2]};// coeurs pas degats portee bruit
const V=[['traine',['mouche','mouche','mouche']],['etincelle',['escarbille','mouche']],['veillee',['cireux','mouche']],['etouffoir',['eteigneur','nuee','mouche']],['toile',['filandiere','mouche','mouche']],['ramonage',['conduit','escarbille']]];
export function partie(noms,mode,seed,stats){let s=seed>>>0;const r=()=>{s=(s+0x6D2B79F5)>>>0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296},d6=()=>1+Math.floor(r()*6),ri=n=>Math.floor(r()*n);
 const mur=new Uint8Array(L*H);for(let k=0;k<26;k++){const x=1+ri(L-4),y=1+ri(H-4),v=r()<.5;for(let i=0;i<3;i++)mur[(y+(v?i:0))*L+x+(v?0:i)]=1}
 for(let x=9;x<13;x++)for(let y=10;y<14;y++)mur[y*L+x]=0;
 const lampes=[[11,12,1],[4,4,0],[17,4,0],[4,19,0],[17,19,0],[11,5,0],[11,19,0]].map(([x,y,a])=>({x,y,a}));lampes.forEach(l=>mur[l.y*L+l.x]=0);
 const caches=[[3,3],[18,3],[3,20],[18,20]].sort(()=>r()-.5).slice(0,3).map(([x,y])=>({x,y,etat:0}));caches.forEach(c=>mur[c.y*L+c.x]=0);
 const bouches=[[0,12],[21,11],[11,0],[10,23]];bouches.forEach(([x,y])=>mur[y*L+x]=0);
 const champ=(x,y,occ)=>{const d=new Int16Array(L*H).fill(999),q=[y*L+x];d[q[0]]=0;for(let i=0;i<q.length;i++){const c=q[i],cx=c%L;for(const n of[cx>0?c-1:-1,cx<L-1?c+1:-1,c-L,c+L])if(n>=0&&n<L*H&&!mur[n]&&d[n]===999){d[n]=d[c]+1;if(!occ||!occ.has(n))q.push(n)}}return d};
 let suie=0,suieHaut=0,ronde=0,E=[],nid=0,attente=null;const D=(a,b)=>Math.abs(a.x-b.x)+Math.abs(a.y-b.y),K=a=>a.y*L+a.x;
 const lum=a=>lampes.some(l=>l.a&&D(l,a)<=P.lampe)?1:(suieHaut>=10?-1:0);
 const heros=noms.map((id,i)=>{const h=HE[id];return{id,x:10+i%2,y:11+(i>>1),pv:h[0],max:h[0],pas:h[1],deg:h[2],por:h[3],br:h[4],terre:0,mort:0,xp:0,usure:0,el:r()<.6?-1:ri(4)}});
 const spawn=(t,x,y)=>{if(E.length>=24)return;const e=EN[t];E.push({t,x,y,pv:e[0],ar:e[1],pas:e[2],deg:e[3],por:e[4],val:e[5],res:e[6].map(v=>Math.max(-50,Math.min(50,v-5+ri(11)))),fait:0,id:nid++,par:new Set()})};
 for(let i=0;i<P.d0+P.d1*noms.length;i++){let x,y;do{x=ri(L);y=ri(H)}while(mur[y*L+x]||D({x,y},{x:11,y:12})<7);spawn(i%4==3?'escarbille':'mouche',x,y)}
 const occ=()=>new Set([...E.map(K),...heros.filter(h=>!h.mort).map(K)]);
 const va=(a,cible,pas,portee,o)=>{const d=champ(cible.x,cible.y);let n=0;o.delete(K(a));while(n<pas&&d[K(a)]>portee){let b=-1,bd=d[K(a)];for(const[c,ok]of[[K(a)-1,a.x>0],[K(a)+1,a.x<L-1],[K(a)-L,a.y>0],[K(a)+L,a.y<H-1]])if(ok&&!mur[c]&&!o.has(c)&&d[c]<bd){bd=d[c];b=c}if(b<0)break;a.x=b%L;a.y=(b/L)|0;n++}o.add(K(a));return n};
 const rallume=(h,l)=>{l.a=1;suie=Math.max(0,suie-1);if(h.xr!==ronde){h.xr=ronde;h.xp++}if(P.voies&&h.id==='odalie'&&h.lr!==ronde){h.lr=ronde;heros.forEach(x=>{if(!x.mort&&!x.terre&&D(x,l)<=3){const v=Math.min(x.max,x.pv+3);stats.soinO+=v-x.pv;x.pv=v}})}};
 const blesse=(h,n)=>{h.pv-=n;stats.recu+=n;if(h.pv<=0){h.pv=0;h.terre=3;suie++;stats.terre++}};
 const agit=(e,but)=>{e.fait=1;const V=heros.filter(h=>!h.mort&&!h.terre);if(!V.length)return;const o=occ();let pas=Math.max(1,e.pas-(lum(e)>0?1:0));
  if(e.t==='eteigneur'){const l=lampes.filter(l=>l.a).sort((a,b)=>D(a,e)-D(b,e))[0];if(l){va(e,l,pas,1,o);if(D(e,l)<=1){l.a=0;suie++;stats.eteintes++;return}}}
  else{let c=V.slice().sort((a,b)=>D(a,e)-D(b,e))[0];if(D(c,e)<=6||!but)but=D(c,e)<=6?c:null;if(!but)but=c;va(e,but,pas,e.por,o)}
  const c=V.filter(h=>D(h,e)<=e.por).sort((a,b)=>a.pv-b.pv)[0];if(!c)return;const j=d6(),t=j===6||(j!==1&&j-lum(c)>=4);if(t)blesse(c,e.deg*(j===6?2:1))};
 const frappe=(h,e,deg,mod)=>{let force=0,j,ok;const t=()=>{j=d6();ok=j===6||(j!==1&&j+lum(e)>=4);stats.jets++;if(ok)stats.touches++};t();if(!ok&&h.usure<3){h.usure++;force=1;stats.force++;t()}
  if(ok){let n=(deg+(mod??0)-(h.usure>=3?1:0))*(j===6?2:1);n=Math.max(0,n-e.ar);if(h.el===0&&e.ar&&e.t==='cireux')e.ar--;n*=(100-(h.el<0?0:e.res[h.el]))/100;e.pv-=n;e.par.add(h);if(e.pv<=0.0001){E.splice(E.indexOf(e),1);h.xp+=e.val;e.par.forEach(p=>p!==h&&p.xp++);stats.tues++}}return force};
 const vague=()=>{const p=Math.min(4,Math.floor(suieHaut/5)),n=V.length>0?(p===0?3:6):3;return V[ri(p===0?3:6)]};
 let tenu=0;
 while(ronde<60){ronde++;let pot=noms.length*3,faces=null;stats.max=Math.max(stats.max,E.length);
  if(mode==='des'){faces=[0,0,0,0];for(let i=0;i<pot;i++)faces[[0,0,1,1,2,3][ri(6)]]++}// pas, arme, main, lueur
  E.forEach(e=>e.fait=0);let gros=null;
  for(const h of heros){if(h.mort)continue;if(h.terre){h.terre--;if(!h.terre){h.mort=1}continue}
   let a=mode==='des'?4:P.actions,bruit=0,pouv=1,gratuit=P.libre,utile=0;const paie=f=>{if(f)utile=1;if(f===0){stats.marches++;if(gratuit){gratuit=0;return true}}if(a<=0)return false;if(mode==='des'){const tot=faces.reduce((x,y)=>x+y,0);if(!tot)return false;if(faces[f])faces[f]--;else if(f===0){faces[faces.indexOf(Math.max(...faces))]--}else{const g=faces.indexOf(Math.max(...faces));faces[g]--;bruit++;stats.convertis++}}a--;stats.actions++;return true};
   while(a>0||gratuit){const tombe=heros.find(x=>x.terre&&!x.mort&&D(x,h)<=1);const pres=E.filter(e=>D(e,h)<=h.por).sort((x,y)=>x.pv-y.pv||D(x,h)-D(y,h));
    if(tombe){if(!paie(2))break;tombe.terre=0;tombe.pv=3;if(h.xt!==ronde){h.xt=ronde;h.xp++}continue}
    if(h.id==='aubeline'&&pouv){const b=heros.filter(x=>!x.mort&&!x.terre&&D(x,h)<=4&&x.pv<=x.max-3).sort((x,y)=>x.pv/x.max-y.pv/y.max)[0];if(b){if(!paie(3))break;pouv=0;h.xp++;{const v=Math.min(b.max,b.pv+(P.voies?5:3));stats.soinA+=v-b.pv;b.pv=v}continue}}
    if(h.id==='odalie'&&pouv){const l=lampes.find(l=>!l.a&&D(l,h)<=6);if(l&&lum(h)>=0){if(!paie(3))break;pouv=0;rallume(h,l);stats.rallumees++;continue}}
    if(h.id==='isaure'&&pouv&&pres.length>1){if(!paie(1))break;pouv=0;bruit+=1;pres.slice(0,3).forEach((e,i)=>frappe(h,e,i?2:4));continue}
    if(pres.length){if(!paie(1))break;bruit+=h.br+frappe(h,pres[0],h.deg);continue}
    const l=lampes.find(l=>!l.a&&D(l,h)<=1);if(l){if(!paie(2))break;rallume(h,l);stats.rallumees++;continue}
    const c=caches.find(c=>c.etat===0&&D(c,h)<=1);if(c){if(!paie(2))break;c.p=(c.p??0)+1;if(c.p>=2){c.etat=1;stats.obj++}continue}
    if(h.pv<h.max&&h.pv<=3&&!h.soin){if(!paie(2))break;h.soin=1;h.pv=Math.min(h.max,h.pv+4);continue}
    // but : un allié à terre, un objet, une lampe, ou la place
    const T=heros.filter(x=>x.terre&&!x.mort).sort((x,y)=>D(x,h)-D(y,h))[0];const reste=caches.filter(c=>c.etat===0);let but;const i=heros.indexOf(h);
    if(T&&D(T,h)<10)but=T;else if(reste.length){const eq=noms.length>=3?(i%2):0;but=reste[Math.min(eq,reste.length-1)];const lp=lampes.filter(l=>!l.a&&D(l,h)<=6)[0];if(lp)but=lp}else but={x:11,y:12};
    const o=occ();if(!paie(0))break;const n=va(h,but,h.pas+(P.calme&&!E.some(e=>D(e,h)<=6)?P.calme:0),1,o);if(!n&&!E.some(e=>D(e,h)<=h.por))break}
   // la ville répond
   if(bruit&&(!gros||bruit>gros.b))gros={b:bruit,x:h.x,y:h.y};stats.bruit+=bruit;stats.tours++;if(!utile)stats.vides++;const d=champ(h.x,h.y);
   for(const e of E.slice())if(!e.fait&&bruit&&d[K(e)]<=bruit*P.bruit){agit(e,h);stats.reponses++}
   if(h.terre)continue}
  for(const e of E.slice())agit(e,gros);
  // filandière
  for(const e of E.slice())if(e.t==='filandiere'&&ronde%2===0){const[x,y]=[e.x,e.y];const o=occ();for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]]){const X=x+a,Y=y+b;if(X>=0&&Y>=0&&X<L&&Y<H&&!mur[Y*L+X]&&!o.has(Y*L+X)){spawn('mouche',X,Y);break}}}
  if(attente){let b=Math.round(noms.length*(P.ba+P.bp*Math.min(3,Math.floor(suieHaut/5))));const t=V.find(v=>v[0]===attente)[1];const o=occ();let i=0;const [bx,by]=bouches[ri(4)];const libres=[];for(let x=0;x<L;x++)for(let y=0;y<H;y++)if(!mur[y*L+x]&&!o.has(y*L+x)&&Math.abs(x-bx)+Math.abs(y-by)<=4)libres.push([x,y]);libres.sort((p,q)=>Math.abs(p[0]-bx)+Math.abs(p[1]-by)-Math.abs(q[0]-bx)-Math.abs(q[1]-by));while(b>0&&libres.length){let k=t[i++%t.length];if(EN[k][5]>b)k='mouche';b-=EN[k][5];const[x,y]=libres.shift();spawn(k,x,y)}attente=null;stats.vagues++}
  if(!P.lent||ronde%P.lent)suie++;const av=suieHaut;suieHaut=Math.max(suieHaut,suie);if(Math.floor(suieHaut/P.vague)>Math.floor(av/P.vague))attente=vague()[0];
  const viv=heros.filter(h=>!h.mort);if(viv.every(h=>h.terre)||viv.length===0)return{g:0,ronde,cause:'equipe',xp:heros.map(h=>h.xp)};if(suie>=P.suieMax)return{g:0,ronde,cause:'suie',xp:heros.map(h=>h.xp)};
  if(caches.every(c=>c.etat===1)&&viv.every(h=>D(h,{x:11,y:12})<=4)){tenu++;if(tenu>=(P.tenir??3))return{g:1,ronde,xp:heros.map(h=>h.xp)}}}
 return{g:0,ronde,cause:'long',xp:heros.map(h=>h.xp)}}
export const EQ={2:[['fournaud','isaure'],['odalie','grimaud']],3:[['odalie','fournaud','aubeline'],['isaure','grimaud','ambroise']],4:[['odalie','fournaud','isaure','aubeline'],['grimaud','ambroise','isaure','aubeline'],['odalie','fournaud','grimaud','ambroise']]};
const mesure=(n,mode,N)=>{const st=new Proxy({},{get:(o,k)=>o[k]??0});let g=0,c={},R=[],xp=[];for(let i=0;i<N;i++){const e=EQ[n][i%EQ[n].length],p=partie(e,mode,i*7919+n,st);g+=p.g;if(p.cause)c[p.cause]=(c[p.cause]??0)+1;R.push(p.ronde);xp.push(...p.xp)}R.sort((a,b)=>a-b);const m=k=>+((st[k])/N).toFixed(1);xp.sort((a,b)=>a-b);
 return{heros:n,mode,gagne:Math.round(100*g/N)+'%',defaites:JSON.stringify(c),rondes:`${R[N*.1|0]}-${R[N>>1]}-${R[N*.9|0]}`,xpMed:xp[xp.length>>1],xp90:xp[xp.length*.9|0],tues:m('tues'),vagues:m('vagues'),terre:m('terre'),touche:Math.round(100*st.touches/st.jets)+'%',forces:m('force'),bruitTour:+(st.bruit/st.tours).toFixed(2),repTour:+(st.reponses/st.tours).toFixed(2),rall:m('rallumees'),eteintes:m('eteintes'),maxFig:st.max,convertis:m('convertis'),tours:m('tours'),actions:m('actions'),marches:m('marches'),vides:Math.round(100*st.vides/st.tours)+'%'}};
if(isMainThread&&process.argv[4]==='equipes'){const N=+process.argv[2],id=Object.keys(HE);const J=[];for(const voies of[0,1])for(const n of[2,3,4])J.push(new Promise((ok,ko)=>{const w=new Worker(new URL(import.meta.url),{workerData:{equipes:n,N,P:{...JSON.parse(process.argv[3]||'{}'),voies}}});w.on('message',ok);w.on('error',ko)}));const R=(await Promise.all(J)).flat(),m={};for(const x of R)(m[x.e]??={})[x.v]=x;console.log('équipe | sans voie | avec voies de soin | cœurs rendus Odalie, Aubeline');for(const[e,x]of Object.entries(m))console.log(e,'|',x[0].g+'%','|',x[1].g+'%','|',x[1].o,x[1].a,'| xp',x[1].xp)}
else if(isMainThread&&process.argv[4]==='actions'){// deux ou trois actions sur le grand plateau : réglages = tableau de { nom, ...P }
 const C=JSON.parse(process.argv[3]),J=C.flatMap(({nom,...X})=>[2,3,4].map(n=>new Promise((ok,ko)=>{const w=new Worker(new URL(import.meta.url),{workerData:{n,m:'fixe',N:+process.argv[2],P:X}});w.on('message',x=>ok({nom,heros:n,gagne:x.gagne,defaites:x.defaites,rondes:x.rondes,tours:x.tours,actions:x.actions,marches:x.marches,vides:x.vides,tues:x.tues,xp:x.xpMed}));w.on('error',ko)})));console.table(await Promise.all(J))}
else if(isMainThread&&process.argv[1].endsWith('essai-regles.mjs')){const N=+process.argv[2]||60,X=process.argv[3]?JSON.parse(process.argv[3]):{};const J=[];for(const n of[2,3,4])for(const m of['fixe','des'])J.push(new Promise((ok,ko)=>{const w=new Worker(new URL(import.meta.url),{workerData:{n,m,N,P:X}});w.on('message',ok);w.on('error',ko)}));console.table(await Promise.all(J))}
else if(!isMainThread&&workerData.equipes){const id=Object.keys(HE),R=[];for(let k=0;k<64;k++){const e=id.filter((_,i)=>k>>i&1);if(e.length!==workerData.equipes)continue;const st=new Proxy({},{get:(o,k)=>o[k]??0});let g=0;const xp=e.map(()=>0);for(let i=0;i<workerData.N;i++){const p=partie(e,'fixe',i*7919+13,st);g+=p.g;p.xp.forEach((v,j)=>xp[j]+=v)}R.push({e:e.join(' + '),v:P.voies,g:Math.round(100*g/workerData.N),o:(st.soinO/workerData.N).toFixed(1),a:(st.soinA/workerData.N).toFixed(1),xp:xp.map(v=>Math.round(v/workerData.N)).join(' ')})}parentPort.postMessage(R)}
else if(!isMainThread)parentPort.postMessage(mesure(workerData.n,workerData.m,workerData.N));
