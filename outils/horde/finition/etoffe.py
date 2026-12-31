"""Finition des Éteints après l'export du PC : l'allègement de Blender écrase parfois les tissus minces (une coque de quelques millimètres).
Ces pièces sont reprises de la sculpture d'origine, allégées autrement, repeintes dans une bande ajoutée sous les images, puis remises dans le GLB.
Usage : MPFB=<anatomie> python3 etoffe.py <script> <entrée.glb> <sortie.glb> piece=triangles[,piece=triangles] [hauteur de bande]  (pip : xatlas fast_simplification)"""
import sans_blender, importlib, io, json, struct, sys
import numpy as np, xatlas, fast_simplification
from PIL import Image
from scipy.spatial import cKDTree
import vetements as V
from argile import normales

def lire(f):
    b = open(f, 'rb').read(); n = struct.unpack('<I', b[12:16])[0]; g = json.loads(b[20:20 + n]); B = b[28 + n:]
    def acc(i):
        a = g['accessors'][i]; v = g['bufferViews'][a['bufferView']]; t = np.dtype({5126: 'f4', 5120: 'i1', 5121: 'u1', 5123: 'u2', 5125: 'u4'}[a['componentType']]); k = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4, 'MAT4': 16}[a['type']]
        q = v.get('byteStride', t.itemsize * k) // t.itemsize; return np.frombuffer(B, t, a['count'] * q, v.get('byteOffset', 0)).reshape(-1, q)
    p = g['meshes'][0]['primitives'][0]; ims = []
    for x in g['images']: v = g['bufferViews'][x['bufferView']]; ims.append(Image.open(io.BytesIO(B[v['byteOffset']:v['byteOffset'] + v['byteLength']])).convert('RGB'))
    return g, {k: acc(i).copy() for k, i in p['attributes'].items()}, acc(p['indices']).reshape(-1, 3).astype(int), acc(g['skins'][0]['inverseBindMatrices']).copy(), ims

def ecrire(f, g, A, I, ibm, ims):
    blob, vues, accs = b'', [], []
    def ajoute(b, **k): nonlocal blob; vues.append({'buffer': 0, 'byteOffset': len(blob), 'byteLength': len(b), **k}); blob += b + bytes(-len(b) % 4); return len(vues) - 1
    p = g['meshes'][0]['primitives'][0]; anciens = g['accessors']
    def acces(a, vieux, cible=None, **k): o = {**vieux, 'bufferView': ajoute(a.tobytes(), **({'target': cible} if cible else {}), **k), 'count': len(a)}; o.pop('byteOffset', 0); accs.append(o); return len(accs) - 1
    at = {}
    for k, i in p['attributes'].items():
        o = dict(anciens[i]); o.update({'min': A[k].min(0).tolist(), 'max': A[k].max(0).tolist()} if k == 'POSITION' else {}); at[k] = acces(A[k], o, 34962, **({'byteStride': 4} if k == 'NORMAL' else {}))
    p['attributes'] = at; p['indices'] = acces(I.astype('u2').ravel(), {'componentType': 5123, 'type': 'SCALAR'}, 34963); g['skins'][0]['inverseBindMatrices'] = acces(ibm, {'componentType': 5126, 'type': 'MAT4'})
    for x, im, q in zip(g['images'], ims, (84, 86, 80)): b = io.BytesIO(); im.save(b, 'WEBP', quality=q, method=6); x['bufferView'] = ajoute(b.getvalue())
    g.update(accessors=accs, bufferViews=vues, buffers=[{'byteLength': len(blob)}]); j = json.dumps(g, separators=(',', ':')).encode(); j += b' ' * (-len(j) % 4)
    open(f, 'wb').write(struct.pack('<III', 0x46546C67, 2, 28 + len(j) + len(blob)) + struct.pack('<II', len(j), 0x4E4F534A) + j + struct.pack('<II', len(blob), 0x4E4942) + blob)

def tranches(C, P):
    """Les pièces se suivent dans le fichier, dans l'ordre du script : on retrouve les limites de chacune par la distance à la sculpture."""
    D = np.minimum(np.stack([cKDTree(p['v']).query(C)[0] for p in P.values()], 1), .02); n, k = D.shape; S = np.full((n + 1, k), np.inf); S[0, 0] = 0; B = np.zeros((n + 1, k), int)
    for i in range(n):
        d = S[i] + D[i]; B[i + 1] = np.arange(k); S[i + 1] = d
        for j in range(1, k):
            if S[i + 1, j - 1] < S[i + 1, j]: S[i + 1, j] = S[i + 1, j - 1]; B[i + 1, j] = B[i + 1, j - 1]
    j = k - 1; lab = np.zeros(n, int)
    for i in range(n, 0, -1): j = B[i, j]; lab[i - 1] = j
    return lab

def cuire(piece, cible, L, H):
    """Allège la pièce, la déplie dans une bande L x H et relit la couleur de la sculpture point par point."""
    v, t = piece['v'].astype('f4'), piece['t'].astype('i4'); lv, lt = fast_simplification.simplify(v, t, target_count=cible, agg=6); lt = lt[(np.linalg.norm(np.cross(lv[lt[:, 1]] - lv[lt[:, 0]], lv[lt[:, 2]] - lv[lt[:, 0]]), axis=1) > 1e-9)]
    at = xatlas.Atlas(); at.add_mesh(lv, lt.astype('u4')); o = xatlas.PackOptions(); o.padding = 3; c = xatlas.ChartOptions(); c.normal_deviation_weight = 1.; c.max_cost = 4.
    surf = np.linalg.norm(np.cross(lv[lt[:, 1]] - lv[lt[:, 0]], lv[lt[:, 2]] - lv[lt[:, 0]]), axis=1).sum() / 2; o.texels_per_unit = np.sqrt(L * H * .6 / surf); o.resolution = 0
    for _ in range(12):   # place dans la bande : densité baissée tant que ça déborde
        o.resolution = L; at = xatlas.Atlas(); at.add_mesh(lv, lt.astype('u4')); at.generate(c, o)
        vm, ti, uv = at[0]; px = uv * [at.width, at.height]
        if px[:, 0].max() < L - 2 and px[:, 1].max() < H - 2 and at.atlas_count == 1: break
        o.texels_per_unit *= .9
    n = normales(v, t); arbre = cKDTree(np.c_[v, n * .03]); pos = lv[vm]; nm = normales(lv, lt)[vm]; C = np.clip(piece['C'], 0, 1); im = np.zeros((H, L, 3)); plein = np.zeros((H, L), bool)
    for f in ti:
        q = px[f]; lo = np.floor(q.min(0)).astype(int).clip(0); hi = np.ceil(q.max(0)).astype(int) + 1; X, Y = np.meshgrid(np.arange(lo[0], min(hi[0], L)), np.arange(lo[1], min(hi[1], H))); G = np.c_[X.ravel() + .5, Y.ravel() + .5]
        M = np.array([q[1] - q[0], q[2] - q[0]]).T; de = np.linalg.det(M)
        if abs(de) < 1e-9: continue
        b = (G - q[0]) @ np.linalg.inv(M).T; w = np.c_[1 - b.sum(1), b]; k = (w > -.02).all(1) if len(w) else []
        if not np.any(k): continue
        w = w[k]; P = w @ pos[f]; N = w @ nm[f]; N /= np.linalg.norm(N, axis=1)[:, None] + 1e-9; d, i = arbre.query(np.c_[P, N * .03], 3); e = 1 / (d + 1e-4); im[Y.ravel()[k], X.ravel()[k]] = (C[i] * (e / e.sum(1)[:, None])[..., None]).sum(1); plein[Y.ravel()[k], X.ravel()[k]] = True
    from scipy.ndimage import distance_transform_edt
    im = im[tuple(distance_transform_edt(~plein, return_distances=False, return_indices=True))]; _, i = arbre.query(np.c_[pos, nm * .03]); no = nm * .5 + n[i] * .5; no /= np.linalg.norm(no, axis=1)[:, None]
    return pos, no, px, ti.astype(int), im

def main(script, entree, sortie, pieces, bande_=0):
    from types import SimpleNamespace as E
    from personnages import corps, mac
    c, P, _ = importlib.import_module(script).sculpte(corps, mac); g, A, I, ibm, ims = lire(entree); yup = lambda a: np.stack([a[:, 0], a[:, 2], -a[:, 1]], 1)
    zup = lambda a: np.stack([a[:, 0], -a[:, 2], a[:, 1]], 1); noms = list(P); lab = tranches(zup(A['POSITION'][:, :3].astype(float))[I].mean(1), P); print({n: int((lab == i).sum()) for i, n in enumerate(noms)})
    garde = I[~np.isin(lab, [noms.index(n) for n in pieces])]; H0 = 1024; B = bande_ or 128 * int(np.ceil(1.3 * len(pieces))); L = 1024 // len(pieces); H = H0 + B; bande = np.zeros((B, 1024, 3)); mat = np.zeros((B, 1024, 3)); N = {k: [v] for k, v in A.items()}; N['TEXCOORD_0'] = [np.c_[A['TEXCOORD_0'][:, 0], np.round(A['TEXCOORD_0'][:, 1].astype(float) * H0 / H)].astype('u2')]; F = [garde]; base = len(A['POSITION'])
    class O(dict): pass
    V.pts = lambda o: o.v
    for q, (n, cible) in enumerate(pieces.items()):
        p = P[n]; pos, no, px, ti, im = cuire(p, cible, L, B); bande[:, q * L:(q + 1) * L] = im; mat[:, q * L:(q + 1) * L] = [0, p.get('rug', .8), p.get('metal', 0.)]; o = O({k: p[k] for k in ('os', 'source', 'jupe', 'sansmain') if k in p}); o.v = pos; W = V.poids(c, o); w = np.zeros((len(W), 23))
        for j, m in enumerate(c.noms): w[:, V.OS.index(m if m in V.OS else 'hand_' + m[-1])] += W[:, j]
        J = np.argsort(-w, 1)[:, :4]; w4 = np.take_along_axis(w, J, 1); w4 /= w4.sum(1)[:, None]; w8 = np.round(w4 * 255).astype(int); w8[:, 0] += 255 - w8.sum(1)
        N['POSITION'].append(yup(pos).astype('f4')); N['NORMAL'].append(np.c_[np.round(yup(no) * 127), np.zeros(len(no))].astype('i1')); N['TEXCOORD_0'].append(np.round(np.c_[(px[:, 0] + q * L) / 1024, (px[:, 1] + H0) / H] * 65535).astype('u2')); N['JOINTS_0'].append(J.astype('u1')); N['WEIGHTS_0'].append(w8.astype('u1')); F.append(ti + base); base += len(pos); print(n, len(ti), 'triangles')
    I = np.concatenate(F); A = {k: np.concatenate(v) for k, v in N.items()}; u, inv = np.unique(I, return_inverse=True); I = inv.reshape(-1, 3); A = {k: v[u] for k, v in A.items()}; assert len(u) < 65536
    R = []
    for im, x in zip(ims, (bande, np.full((B, 1024, 3), [.5, .5, 1.]), mat)): k = im.width / 1024; b = Image.fromarray((x * 255 + .5).astype('u1')).resize((im.width, round(B * k)), Image.LANCZOS); t = Image.new('RGB', (im.width, im.height + b.height)); t.paste(im, (0, 0)); t.paste(b, (0, im.height)); R.append(t)
    ecrire(sortie, g, A, I, ibm, R); print(sortie, len(I), 'triangles', R[0].size)

if __name__ == '__main__': main(*sys.argv[1:4], {k: int(v) for k, v in (x.split('=') for x in sys.argv[4].split(","))}, *map(int, sys.argv[5:6]))
