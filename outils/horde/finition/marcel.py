"""Marcel SL-05. Finition sur le GLB PC de marcel-sl05-01, en mètres, axe Y vertical."""
from pathlib import Path
import hashlib, json, struct, sys
import numpy as np

source = Path(sys.argv[1])
raw = bytearray(source.read_bytes())
if hashlib.sha256(raw).hexdigest() != '12f67ba0094a41a2cb85ae253ca210363176a17a635b877caba624851c1ff8a0':
    raise ValueError('Export différent, vérifier les plages de sommets avant de poursuivre')
size = struct.unpack_from('<I', raw, 12)[0]
g = json.loads(raw[20:20+size])
def vue(i, dtype, n):
    a = g['accessors'][i]
    offset = 28 + size + g['bufferViews'][a['bufferView']]['byteOffset']
    return np.frombuffer(raw, dtype, count=a['count']*n, offset=offset).reshape(-1,n)
v = vue(0,'<f4',3)
norm = vue(1,'i1',4)[:,:3]

def deforme(a,b,fonction):
    p = v[a:b].astype(float)
    d = .0001
    jac = np.stack([(fonction(p+e)-fonction(p-e))/(2*d) for e in np.eye(3)*d],axis=1)
    if np.min(np.linalg.det(jac)) <= 0:
        raise ValueError('Retournement de surface')
    n = np.linalg.solve(jac,norm[a:b,...,None].astype(float))[...,0]
    n /= np.maximum(np.linalg.norm(n,axis=1,keepdims=True),1e-8)
    norm[a:b] = np.rint(n*127)
    v[a:b] = fonction(p)

def lisse(u):
    t = np.clip(u,0,1)
    return t*t*(3-2*t)

def habit(p):
    x,y,z = p.T
    # Sangle, bandes, écusson et drapé restent sur la même enveloppe.
    zone = (1-lisse((abs(x)-.245)/.22))*lisse((y-.61)/.30)*(1-lisse((y-1.36)/.15))
    taille = np.exp(-((y-1.06)/.215)**2)
    ventre = lisse((z+.02)/.16)*np.exp(-(x/.235)**2)
    return np.column_stack((x*(1+zone*(.20+.12*taille)),y,
                            z*(1+.18*zone)+.078*ventre*zone*taille))

def moustache(p):
    x,y,z = p.T
    aile = lisse((abs(x)-.009)/.052)*(1-lisse((y-1.56)/.04))
    return np.column_stack((x*(1+.27*aile), y-.021*aile, z+.007*aile))

# Chaque plage correspond à une pièce de cet export, bornes de fin exclusives.
deforme(2546,5398,habit)
deforme(5398,5768,lambda p:(p-[.262,.86,.01])*[1.05,1,1.20]+[.317,.86,.015])
deforme(5768,6171,lambda p:(p-[0,1.663,0])*[1.20,1.12,1.18]+[0,1.663,.003])
deforme(6660,7200,moustache)
assert np.isfinite(v).all()
for key,op in [('min',np.min),('max',np.max)]:
    g['accessors'][0][key] = op(v,axis=0).tolist()
next(o for o in g['nodes'] if 'extras' in o)['extras']['taille'] = round(float(v[:,1].max()),3)
js = json.dumps(g,separators=(',',':'),ensure_ascii=False).encode()
js += b' '*(-len(js)%4)
raw = raw[:20] + js + raw[20+size:]
struct.pack_into('<II',raw,8,len(raw),len(js))
Path(sys.argv[2]).write_bytes(raw)
