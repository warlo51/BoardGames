"""Étude sur la topologie SL-03, sans cuisson Blender. Z vertical dans les fonctions de sculpture."""
import hashlib
import json
from pathlib import Path
import struct
import numpy as np
from volumes_sl04 import sculpter

root = Path(__file__).resolve().parents[2] / 'public/horde/3d'
raw = bytearray((root / 'tiago-saint-loup.glb').read_bytes())
if hashlib.sha256(raw).hexdigest() != 'db4e761ca2a11614e3b5ba97f824ef5c65736e5e4d5e67559ab63f26c0d6d5a6':
    raise ValueError('Topologie différente de SL-03')
size = struct.unpack_from('<I', raw, 12)[0]
g = json.loads(raw[20:20+size])
def vue(i, dtype, n):
    offset = 28 + size + g['bufferViews'][i]['byteOffset']
    return np.frombuffer(raw, dtype, count=g['accessors'][i]['count']*n, offset=offset).reshape(-1,n)
v = vue(0,'<f4',3)
norm = vue(1,'i1',4)[:,:3]
def blender(a):
    return a[:,[0,2,1]] * [1,-1,1]
def jeu(a):
    return a[:,[0,2,1]] * [1,1,-1]

# Les normales suivent la déformation par l'inverse transposée de sa jacobienne.
def deforme(a, b, fonction):
    x = blender(v[a:b])
    d = .0001
    jac = np.stack([(fonction(x+e) - fonction(x-e))/(2*d) for e in np.eye(3)*d],axis=1)
    if np.min(np.linalg.det(jac)) <= 0:
        raise ValueError('Retournement de surface')
    n = np.linalg.solve(jac, blender(norm[a:b])[...,None])[...,0]
    n /= np.maximum(np.linalg.norm(n,axis=1,keepdims=True),1e-8)
    norm[a:b] = np.rint(jeu(n)*127)
    v[a:b] = jeu(fonction(x))

for a,b,part in [(0,3227,'corps'),(3227,4778,'chemise'),(4778,5995,'tablier'),
                 (6219,7319,'cheveux'),(7319,7996,'barbe')]:
    deforme(a,b,lambda x: sculpter(x,part))

axe = -blender(np.array([next(o['extras']['axe_r'] for o in g['nodes'] if 'extras' in o)]))[0]
axe /= np.linalg.norm(axe)
plateau = blender(v[8615:])
epaisseur = np.linalg.svd(plateau-plateau.mean(0),full_matrices=False)[2][-1]
largeur = np.cross(epaisseur,axe)
largeur /= np.linalg.norm(largeur)
centre = np.mean(blender(v[8497:8563]) @ largeur)
bout = max(plateau @ axe)
manche = blender(v[8497:8563]) @ axe
rallonge = 1.50 - (bout - min(manche))
largeur_initiale = np.ptp(plateau @ largeur)
deforme(8497,8563,lambda x: x - np.outer(np.maximum(0, 1 - (x@axe-min(manche))/.30)*rallonge,axe))
deforme(8615,8671,lambda x: x + np.outer((x@largeur-centre)*(.32/largeur_initiale-1),largeur)
        + np.outer((x@axe-bout)*(.38/.385-1),axe))
assert np.isfinite(v).all()
for key,op in [('min',np.min),('max',np.max)]:
    g['accessors'][0][key] = op(v,axis=0).tolist()
next(o for o in g['nodes'] if 'extras' in o)['extras']['taille'] = round(float(v[:,1].max()),3)
js = json.dumps(g,separators=(',',':'),ensure_ascii=False).encode()
js += b' '*(-len(js)%4)
raw = raw[:20] + js + raw[20+size:]
struct.pack_into('<II',raw,8,len(raw),len(js))
(root / 'tiago-etude-sl04.glb').write_bytes(raw)
print('Pelle', np.ptp(blender(v[8497:])@axe), 'largeur', np.ptp(blender(v[8615:])@largeur))
