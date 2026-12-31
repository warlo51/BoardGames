// Exécuter depuis la racine du jeu. Sections mesurées sur les planches 167 à 172.
// X et Y sont en pixels de la planche, Z mesure le relief. L'origine exportée est le centre de prise.
import fs from 'node:fs';
import * as T from 'three';
const dir = 'public/horde/3d/arsenal';
fs.mkdirSync(dir,{recursive:true});
const V=T.Vector3;
function piece(id, cadre, poignee, hauteur, sculpte) {
 const [x,y,w,h]=cadre, [cx,cy]=poignee, k=hauteur/h, positions=[],uv=[],index=[];
 function vertex(px,py,pz) {
   positions.push((px-cx)*k,(cy-py)*k,pz*k);
   uv.push(T.MathUtils.clamp((px-x)/w,.002,.998),T.MathUtils.clamp((py-y)/h,.002,.998));
 }
 function anneaux(nb,n,point) {
   const debut=positions.length/3;
   for(let j=0;j<nb;j++) for(let i=0;i<n;i++) {
     point(j,i*2*Math.PI/n);
     if(!j)continue;
     const a=debut+(j-1)*n+i,b=debut+(j-1)*n+(i+1)%n;
     index.push(a,b,a+n,b,b+n,a+n);
   }
   for(let i=1;i<n-1;i++){
     const a=debut,b=debut+(nb-1)*n;
     index.push(a,a+i+1,a+i,b,b+i,b+i+1);
   }
 }
 // Sections du haut vers le bas. Profil elliptique ou à facettes.
 function profil(rows,n=12) {
   anneaux(rows.length,n,(j,t)=>{
     const [a,r,d=r,u=cx,z=0]=rows[j];
     vertex(u+r*Math.cos(t),a,z+d*Math.sin(t));
   });
 }
 function tube(coords,r,steps=18,n=8){
   const path=new T.CatmullRomCurve3(coords.map(([a,b,c=0])=>new V(a,b,c)));
   const f=path.computeFrenetFrames(steps,false);
   anneaux(steps+1,n,(j,t)=>{
     const a=j/steps,rayon=typeof r==='function'?r(a):r;
     const p=path.getPointAt(a).addScaledVector(f.normals[j],rayon*Math.cos(t)).addScaledVector(f.binormals[j],rayon*Math.sin(t));
     vertex(p.x,p.y,p.z);
   });
 }
 sculpte(profil,tube);
 const geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));
 geo.setIndex(index);geo.computeVertexNormals();geo.computeBoundingBox();
 const box=geo.boundingBox;
 const parts=[],bufferViews=[],accessors=[];let size=0;
 function add(bytes){
   const data=Buffer.from(bytes.buffer,bytes.byteOffset,bytes.byteLength);
   const v=bufferViews.push({buffer:0,byteOffset:size,byteLength:data.length})-1;
   const pad=Buffer.alloc((-data.length)&3);parts.push(data,pad);size+=data.length+pad.length;
   return v;
 }
 function attribute(a,n,type,extras={}){
   return accessors.push({bufferView:add(a),componentType:n===1?5123:5126,count:a.length/n,type,...extras})-1;
 }
 const primitive={attributes:{
   POSITION:attribute(geo.attributes.position.array,3,'VEC3',{min:box.min.toArray(),max:box.max.toArray()}),
   NORMAL:attribute(geo.attributes.normal.array,3,'VEC3'),TEXCOORD_0:attribute(new Float32Array(uv),2,'VEC2')
 },indices:attribute(new Uint16Array(index),1,'SCALAR'),material:0};
 const img=add(fs.readFileSync('public/horde/eteints/armes/'+id+'.webp'));
 const ext='EXT_texture_webp';
 const gltf={asset:{version:'2.0',generator:'Saint-Loup / 20 bis'},scene:0,scenes:[{nodes:[0]}],
   nodes:[{name:id,mesh:0}],meshes:[{primitives:[primitive]}],buffers:[{byteLength:size}],bufferViews,accessors,
   extensionsUsed:[ext],extensionsRequired:[ext],images:[{bufferView:img,mimeType:'image/webp'}],
   textures:[{extensions:{[ext]:{source:0}}}],
   materials:[{doubleSided:true,pbrMetallicRoughness:{baseColorTexture:{index:0},metallicFactor:.18,roughnessFactor:.66}}]};
 const json=JSON.stringify(gltf),chunk=Buffer.from(json.padEnd(Math.ceil(json.length/4)*4));
 const hdr=(...nums)=>Buffer.from(new Uint32Array(nums).buffer);
 fs.writeFileSync(dir+'/'+id+'.glb',Buffer.concat([hdr(0x46546c67,2,28+chunk.length+size,chunk.length,0x4e4f534a),chunk,hdr(size,0x004e4942),...parts]));
 console.log(id,index.length/3,'triangles');
}

piece('fouet-meches',[192,72,564,1388],[406,1180],.99,(p,t)=>{
 p([[815,38],[841,52],[876,91],[900,60],[917,59],[928,48],[1000,37],[1048,48],[1060,46],[1150,40],[1340,42],[1355,57],[1392,81],[1440,80],[1456,62]]);
 for(const [a,b,c] of [
  [[[390,838],[232,633],[226,531],[310,305],[306,240]],290,206],
  [[[407,835,12],[374,610,4],[433,426,12],[482,269],[467,164]],460,137],
  [[[425,842],[482,596,-6],[562,455],[697,289],[710,206]],712,183]
 ]){
  t(a,u=>18+5*Math.sin(Math.PI*u),27);
  p([[c-45,18,18,b],[c-33,33,33,b],[c+24,31,31,b],[c+38,26,26,b]],10);
  t([[b-17,c-40],[b,c-57],[b+16,c-38]],8,8,6);
 }
});
piece('tisonnier-crochets',[244,47,424,1445],[455,1230],1.22,(p,t)=>{
 p([[48,2],[232,42,30],[372,64,43],[435,76,45],[520,48],[532,31],[952,31],[964,64],[980,57],[1066,58],[1079,65],[1092,49],[1380,58],[1409,70],[1450,63],[1486,23]],10);
 for(const d of [-1,1])t([[455+d*42,435],[455+d*111,423],[455+d*168,456],[455+d*178,530],[455+d*141,668]],a=>44*(1-a**2)+1,19,8);
 for(const d of [-1,1])p([[1009,6,6,455+d*60],[1026,14,14,455+d*60],[1040,6,6,455+d*60]],8);
});
piece('coupe-verre',[173,56,539,1436],[443,1190],.79,(p,t)=>{
 p([[60,1,1,568],[221,48,20,509],[361,95,33,449],[542,104,45,441],[669,100,47,442],[800,106,43,443],[890,136,35],[915,124,27]],4);
 p([[895,135,52],[948,122,54],[1016,59],[1100,49],[1260,63],[1354,48],[1402,85],[1458,53],[1488,14]]);
 t([[181,971],[213,975],[345,960],[547,960],[672,972],[707,969]],a=>23+13*Math.abs(2*a-1)**6,18,10);
 for(const d of [1,-1])t([[443,968,d*24],[443,968,d*61],[443,968,d*82]],a=>a<.6?64:38,7,24);
});
piece('corde-suie',[148,66,571,1398],[430,1140],.77,(p,t)=>{
 p([[816,81],[894,91],[925,98],[983,96],[1000,74],[1139,75],[1155,91],[1217,89],[1232,74],[1310,77],[1327,97],[1372,98],[1444,50],[1461,17]]);
 for(let j=0;j<3;j++){
   const loop=[];
   for(let i=0;i<=60;i++){
    const a=2*Math.PI*i/60,b=14*a+j*2*Math.PI/3,r=26*Math.cos(b);
    loop.push([430+(213+r)*Math.sin(a),452+(325+r)*Math.cos(a),30*Math.sin(b)]);
   }
   t([[420+j*12,868],...loop,[424+j*9,858]],31,116,6);
 }
 t([[378,1037],[316,1080],[266,1090],[243,1057],[258,974]],a=>25-17*a,16);
});
piece('dard-ruches',[183,60,488,1416],[427,1180],.81,(p,t)=>{
 p([[61,1],[506,29],[789,51],[818,32]],6);
 p([[810,50],[820,61],[840,53],[850,63],[870,54],[887,64],[911,51],[1010,56],[1037,43],[1200,49],[1340,45],[1412,62],[1466,31],[1474,10]]);
 for(const d of [-1,1]){
  const wing=a=>a.map(([x,y])=>[427+d*x,y]);
  t(wing([[43,951],[150,877],[220,876],[236,918],[171,984],[48,1001]]),9,22);
  t(wing([[48,978],[124,931],[194,905],[232,893]]),5,14,6);
  t(wing([[148,987],[165,941],[122,892]]),5,10,6);
 }
});
piece('diapason-fendu',[260,67,480,1402],[493,1150],.91,(p,t)=>{
 p([[554,6],[584,31],[624,36],[741,14],[798,10],[818,31],[897,49],[932,77],[979,78],[998,53],[1190,44],[1330,53],[1345,64],[1382,95],[1408,92],[1460,40],[1468,14]]);
 t([[337,122],[338,689],[367,804],[493,866],[616,811],[650,705],[654,205]],53,42,10);
 for(const [x,y] of [[337,69],[654,177]])p([[y,11,11,x],[y+11,48,48,x],[y+33,70,70,x],[y+66,73,73,x]],14);
 for(const y of [420,501])t([[586,y+35,0],[602,y+15,55],[699,y-30,55],[716,y-47,0]],18,10);
});
