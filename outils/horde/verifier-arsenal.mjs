import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';

function glb(fichier) {
  const b = readFileSync('public/horde/3d/' + fichier + '.glb');
  assert.equal(b.toString('ascii', 0, 4), 'glTF');
  assert.equal(b.readUInt32LE(4), 2);
  assert.equal(b.readUInt32LE(8), b.length);
  const fin = 20 + b.readUInt32LE(12);
  const doc = JSON.parse(b.toString('utf8', 20, fin));
  const bin = b.subarray(fin + 8);
  const vue = i => {
    const v = doc.bufferViews[i], debut = v.byteOffset || 0;
    assert.ok(debut + v.byteLength <= bin.length);
    return bin.subarray(debut, debut + v.byteLength);
  };
  const primitive = doc.meshes[0].primitives[0];
  const index = doc.accessors[primitive.indices], data = vue(index.bufferView);
  const taille = {5123:2,5125:4}[index.componentType];
  assert.ok(taille);
  const points = doc.accessors[primitive.attributes.POSITION];
  let h = 2166136261;
  for (let i=0; i<index.count; i++) {
    const n = data.readUIntLE((index.byteOffset || 0) + i*taille, taille);
    assert.ok(n < points.count, fichier);
    h = Math.imul(h ^ n, 16777619);
  }
  assert.equal(index.count % 3, 0);
  return { doc, vue, points, empreinte:h>>>0, triangles:index.count/3 };
}

// Si une figurine change, contrôler la séparation visuellement avant de recalibrer.
for (const [id, arme, empreinte] of [
  ['odalie','fouet-meches',3486740324],
  ['fournaud','tisonnier-crochets',854829517],
  ['isaure','coupe-verre',1272127119],
  ['grimaud','corde-suie',3176430001],
  ['aubeline','dard-ruches',3271081225],
  ['ambroise','diapason-fendu',618276217]
]) {
  const hero = glb('eteints/'+id);
  assert.equal(hero.empreinte, empreinte, id);
  const {doc, vue, points, triangles} = glb('arsenal/'+arme);
  assert.equal(doc.nodes[0].name, arme);
  assert.ok(points.min.every((x,i) => x < 0 && points.max[i] > 0), arme);
  assert.deepEqual(vue(doc.images[0].bufferView), readFileSync('public/horde/eteints/armes/'+arme+'.webp'));
  console.log(id, arme, triangles, 'triangles');
}
