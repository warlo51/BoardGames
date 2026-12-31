import fs from 'node:fs'
import assert from 'node:assert/strict'
function load(name){
 const f=fs.readFileSync('public/horde/3d/'+name+'.glb')
 assert.equal(f.readUInt32LE(8),f.length)
 const l=f.readUInt32LE(12),j=JSON.parse(f.toString('utf8',20,20+l)),b=f.subarray(28+l)
 const bones=j.skins[0].joints.map(i=>j.nodes[i])
 // Les exports Blender et NumPy peuvent utiliser deux signes différents pour zéro.
 for(const bone of bones)bone.translation=bone.translation.map(n=>Object.is(n,-0)?0:n)
 const view=j.bufferViews[j.accessors[j.skins[0].inverseBindMatrices].bufferView]
 const matrices=b.subarray(view.byteOffset,view.byteOffset+view.byteLength)
 const {axe_l,axe_r,paume_l,paume_r}=j.nodes.find(n=>n.extras).extras
 const primitive=j.meshes[0].primitives[0],tris=j.accessors[primitive.indices].count/3
 assert.equal(bones.length,23);assert(tris<=12000); assert.equal(j.images.length,3)
 console.log(name,tris,'triangles',bones.length,'os')
 return {bones,matrices,axe_l,axe_r,paume_l,paume_r}
}
const old=load('tiago-etude-sl04'),model=load('tiago-sl04-pc')
for(const k in old)console.log(k,JSON.stringify(old[k])===JSON.stringify(model[k]))
assert.deepEqual(old,model)
