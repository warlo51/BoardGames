"""Sépare les bras du corps là où la sculpture les a soudés, pour que les gestes n'étirent pas la peau. Sans Blender, sur le GLB fini.
python3 coutures.py <entree.glb> <sortie.glb> [cercles]   (« cercles » : les pièces centrées sur le tronc ne suivent plus les bras)"""
import json, struct, sys
import numpy as np
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components
src, dst, *opt = sys.argv[1:]
b = open(src, 'rb').read(); n = struct.unpack('<I', b[12:16])[0]; j = json.loads(b[20:20 + n]); d = bytearray(b[28 + n:])
def acc(i):
    a = j['accessors'][i]; v = j['bufferViews'][a['bufferView']]; t = np.dtype({5121: np.uint8, 5123: np.uint16, 5125: np.uint32, 5126: np.float32, 5122: np.int16, 5120: np.int8}[a['componentType']]); k = {'SCALAR': 1, 'VEC3': 3, 'VEC4': 4, 'VEC2': 2}[a['type']]
    return np.ndarray((a['count'], k), t, d, v.get('byteOffset', 0) + a.get('byteOffset', 0), (v.get('byteStride') or k * t.itemsize, t.itemsize)), a
p = j['meshes'][0]['primitives'][0]; V, _ = acc(p['attributes']['POSITION']); J, _ = acc(p['attributes']['JOINTS_0']); W, wa = acc(p['attributes']['WEIGHTS_0']); I, ia = acc(p['indices'])
noms = [j['nodes'][k]['name'] for k in j['skins'][0]['joints']]; ech = 1 if W.dtype == np.float32 else np.iinfo(W.dtype).max
M = np.zeros((len(V), len(noms))); np.add.at(M, (np.arange(len(V))[:, None], J.astype(int)), W / ech); G = lambda *m: [i for i, x in enumerate(noms) if any(q in x for q in m)]
BAS, HAUT, CORPS, FLANC = G('lowerarm', 'hand'), G('upperarm'), G('pelvis', 'thigh', 'calf', 'foot', 'ball', 'spine_01'), G('spine_02'); BRAS = BAS + HAUT
T = np.asarray(I).reshape(-1, 3).astype(int); _, inv = np.unique(np.round(V.astype(float) * 2000).astype(int), axis=0, return_inverse=True); inv = inv.ravel(); S = inv[T]
_, piece = connected_components(coo_matrix((np.ones(len(S) * 2), (np.r_[S[:, 0], S[:, 1]], np.r_[S[:, 1], S[:, 2]])), (inv.max() + 1,) * 2), False); piece = piece[inv]
if 'cercles' in opt:
    for q in np.unique(piece):
        s = piece == q; c = V[s].astype(float)
        if abs(c[:, 0].mean()) < .08 and .35 < np.ptp(c[:, 0]) < 1.0 and np.ptp(c[:, 1]) < .5: # bandes et manteau posés sur le tronc
            m = M[s]; part = .25 if c[:, 1].mean() > 1.5 else 0; perdu = m[:, BRAS].sum(1) * (1 - part); m[:, BRAS] *= part; y = c[:, 1]; k = G('spine_03')[0] if y.mean() > 1.35 else G('spine_02')[0] if y.mean() > 1.15 else G('spine_01')[0]; m[:, k] += perdu; M[s] = m
# un sommet partagé entre bras et corps, sous l'aisselle, choisit son camp
bas, corps = M[:, BRAS].sum(1), M[:, CORPS].sum(1); mele = (bas > .02) & (corps > .02) | (M[:, BAS].sum(1) > .02) & (M[:, FLANC].sum(1) + M[:, G('spine_03')].sum(1) > .02) & (M[:, HAUT].sum(1) < .3)
aubras = M[:, BRAS].sum(1) >= M[:, [i for i in range(len(noms)) if i not in BRAS]].sum(1); aut = [i for i in range(len(noms)) if i not in BRAS]
M[np.ix_(mele & aubras, aut)] = 0; M[np.ix_(mele & ~aubras, BRAS)] = 0; M /= np.maximum(M.sum(1, keepdims=True), 1e-9)
b1, c1 = M[:, BRAS].sum(1) > .98, M[:, BRAS].sum(1) < .02; bas1 = M[:, BAS].sum(1) > .5; loin = M[:, CORPS].sum(1) + M[:, FLANC].sum(1) > .5
coupe = b1[T].any(1) & (c1 & loin)[T].any(1) | bas1[T].any(1) & c1[T].any(1); garde = T[~coupe]
o = np.argsort(-M, 1)[:, :4]; w = np.take_along_axis(M, o, 1); w /= w.sum(1, keepdims=True); J[:] = o
if ech == 1: W[:] = w
else: q = np.round(w * ech).astype(int); q[:, 0] += ech - q.sum(1); W[:] = q
I[:len(garde) * 3] = garde.reshape(-1, 1); ia['count'] = len(garde) * 3
t = json.dumps(j, separators=(',', ':')).encode(); t += b' ' * (-len(t) % 4); open(dst, 'wb').write(struct.pack('<4sII', b'glTF', 2, 28 + len(t) + len(d)) + struct.pack('<I4s', len(t), b'JSON') + t + struct.pack('<I4s', len(d), b'BIN\0') + bytes(d))
print(src.split('/')[-1], 'sommets départagés', int(mele.sum()), '| triangles coupés', int(coupe.sum()), 'sur', len(T))
