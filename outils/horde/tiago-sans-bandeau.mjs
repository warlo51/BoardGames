// Adaptation de l'export actuel uniquement, sans toucher à ses poids ni au squelette.
import fs from 'node:fs'
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
const dossier = new URL('../../public/horde/3d/', import.meta.url)
const fichier = fs.readFileSync(new URL('tiago-fournil.glb', dossier))
assert.equal(createHash('sha256').update(fichier).digest('hex'), '92311836fc01ca0c85d36945e061917361dee2033544e6767d4cd1238e390be8', 'Nouvel export : repérer à nouveau les composantes')
const taille = fichier.readUInt32LE(12)
const json = JSON.parse(fichier.toString('utf8', 20, 20 + taille))
const indices = json.accessors[5], vue = json.bufferViews[indices.bufferView]
const debut = 28 + taille + vue.byteOffset
let n = 0
for (let i = 0; i < indices.count; i += 3) {
  const triangle = [0,1,2].map(k => fichier.readUInt16LE(debut + 2 * (i + k)))
  const bandeau = triangle.filter(k => k >= 5995 && k <= 6218)
  assert.ok(!bandeau.length || bandeau.length === 3)
  if (!bandeau.length) for (const k of triangle) fichier.writeUInt16LE(k, debut + 2 * n++)
}
assert.ok(n < indices.count)
console.log((indices.count - n) / 3, 'triangles retirés,', n / 3, 'restants')
indices.count = n
const texte = Buffer.from(JSON.stringify(json))
assert.ok(texte.length <= taille)
fichier.fill(32, 20, 20 + taille)
texte.copy(fichier, 20)
fs.writeFileSync(new URL('tiago-saint-loup.glb', dossier), fichier)
