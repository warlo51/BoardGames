"""Nadia SL-06. Finition sur le GLB PC de nadia-sl06-01, en mètres, axe Y vertical, visage vers +Z.
python outils/horde/finition/nadia.py <modele.glb du PC> public/horde/3d/nadia-sl06.glb"""
from pathlib import Path
import hashlib, json, struct, sys
import numpy as np

raw = Path(sys.argv[1]).read_bytes()
if hashlib.sha256(raw).hexdigest() != '189cffb94b2dbbdcb8876cdb5cfabbc5c455854e3556b9715a8eab39f6a87216':
    raise ValueError('Export différent, vérifier les plages de sommets avant de poursuivre')
size = struct.unpack_from('<I', raw, 12)[0]
g = json.loads(raw[20:20 + size])
BIN = 28 + size
def bloc(i): b = g['bufferViews'][i]; return raw[BIN + b['byteOffset']:BIN + b['byteOffset'] + b['byteLength']]
def lire(i, t, n): return np.frombuffer(bloc(g['accessors'][i]['bufferView']), t).reshape(-1, n).copy()
v, norm, uv = lire(0, '<f4', 3).astype(float), lire(1, 'i1', 4), lire(2, '<u2', 2)
os_, poids, tri = lire(3, 'u1', 4), lire(4, 'u1', 4), lire(5, '<u2', 3).astype(int)
noms = [g['nodes'][j]['name'] for j in g['skins'][0]['joints']]
inv = lire(6, '<f4', 16).reshape(-1, 4, 4)
tete = {n: np.linalg.inv(m.T.astype(float))[:3, 3] for n, m in zip(noms, inv)}  # position de chaque os au repos

def lisse(u):
    t = np.clip(u, 0, 1)
    return t * t * (3 - 2 * t)

def deforme(a, b, f):
    """Déplace une plage de sommets et recalcule ses normales par la transformation inverse transposée."""
    p, d = v[a:b], .0001
    jac = np.stack([(f(p + e) - f(p - e)) / (2 * d) for e in np.eye(3) * d], axis=1)
    if np.min(np.linalg.det(jac)) <= 0: raise ValueError(f'Retournement de surface {a}-{b}')
    n = np.linalg.solve(jac, norm[a:b, :3, None].astype(float))[..., 0]
    norm[a:b, :3] = np.rint(n / np.maximum(np.linalg.norm(n, axis=1, keepdims=True), 1e-8) * 127)
    v[a:b] = f(p)

def manche(p):
    """Manches amples : le tissu s'écarte de l'axe du bras, poignets resserrés."""
    r = p.copy()
    for c in 'lr':
        a, b, e = tete['upperarm_' + c], tete['hand_' + c], tete['lowerarm_' + c]
        u = (b - a) / np.linalg.norm(b - a); t = (p - a) @ u; L = np.linalg.norm(b - a); s = 1 if c == 'l' else -1
        axe = a + np.clip(t, 0, L)[:, None] * u + (e - a - ((e - a) @ u) * u) * np.sin(np.pi * np.clip(t / L, 0, 1))[:, None]
        k = lisse((p[:, 0] * s - .17) / .11) * lisse(t / .14) * (1 - lisse((t - L + .10) / .09))
        r += (p - axe) * (k * .30)[:, None]
    return r

def parka(p):
    """Épaules carrées, taille marquée, pans évasés et rallongés."""
    q = manche(p); x, y, z = q.T
    corps = 1 - lisse((abs(p[:, 0]) - .20) / .14) * lisse((p[:, 1] - .92) / .10)
    bas = lisse((1.02 - y) / .38) * corps; haut = lisse((y - 1.10) / .16) * (1 - lisse((y - 1.36) / .06)) * corps
    vague = 1 + .10 * bas * np.sin(np.arctan2(x, z + .02) * 7)
    return np.column_stack((x * (1 + .34 * bas * vague + .08 * haut), y - .075 * bas, (z + .01) * (1 + .40 * bas * vague + .10 * haut) - .01 - .02 * bas))

def pantalon(p):
    """Le bas remonte et bouffe au-dessus des bottes."""
    x, y, z = p.T; cx = np.where(x > 0, 1, -1) * np.interp(y, [.14, .5, .9], [.171, .150, .10])
    cz = np.interp(y, [.14, .5], [-.012, .0]); m = lisse((.62 - y) / .30)
    y2 = np.where(y < .56, .56 - (.56 - y) * (.56 - .285) / (.56 - .143), y)
    bouffe = .20 * np.exp(-((y2 - .37) / .062) ** 2) - .10 * lisse((.325 - y2) / .04)
    return np.column_stack((cx + (x - cx) * (1 + bouffe * m), y2, cz + (z - cz) * (1 + bouffe * m)))

def bottes(p):
    """Tige à mi-mollet, bout et semelle plus massifs."""
    x, y, z = p.T; s = np.where(x > 0, 1, -1); h = lisse((y - .09) / .06)
    return np.column_stack((s * .171 + (x - s * .171) * (1.12 - .02 * h), np.where(y > .09, .09 + (y - .09) * 1.36, y), -.01 + (z + .01) * (1.09 + .03 * h)))

def casquette(p):
    c = np.array([0, 1.598, .005]); q = p - c; haut = lisse((q[:, 1] - .02) / .05)
    return c + np.array([0, .004, .002]) + np.column_stack((q[:, 0] * (1.07 + .14 * haut), q[:, 1] * 1.22, q[:, 2] * (1.06 + .10 * haut)))

def visiere(p): return (p - [0, 1.59, .06]) * [1.10, 1.1, 1.22] + [0, 1.594, .063]

def cheveux(p):
    """Masse bouclée rejetée derrière la nuque et les oreilles."""
    x, y, z = p.T; ar = lisse((.045 - z) / .12); bas = lisse((1.60 - y) / .10)
    return np.column_stack((x * (1 + .38 * ar * bas), y - .030 * ar * bas - .02 * ar * bas * (1.56 - y) / .15, z - (.055 * ar + .30 * np.maximum(0, -.02 - z)) * bas))

deforme(1687, 2337, pantalon)
deforme(2656, 5377, parka)
deforme(9135, 10095, bottes)
deforme(6698, 7037, casquette); deforme(7174, 7315, casquette)
deforme(7037, 7174, visiere)

# --- pièces ajoutées : une couleur prise dans la texture existante ---
os_de = lambda n: noms.index(n)
def ajoute(p, n, t, u, os_nom):
    global v, norm, uv, os_, poids, tri
    k = len(v); m = len(p); p = np.asarray(p, float); n = np.asarray(n, float)
    v = np.vstack((v, p)); norm = np.vstack((norm, np.column_stack((np.rint(n / np.linalg.norm(n, axis=1, keepdims=True) * 127), np.zeros(m))).astype('i1')))
    uv = np.vstack((uv, np.broadcast_to(u, (m, 2)).astype('<u2'))); o = np.zeros((m, 4), 'u1'); o[:, 0] = os_de(os_nom); w = np.zeros((m, 4), 'u1'); w[:, 0] = 255
    os_, poids, tri = np.vstack((os_, o)), np.vstack((poids, w)), np.vstack((tri, np.asarray(t) + k))
def tore(centre, R, r, plan, n=16, k=6, ry=None):
    """Anneau ; plan = deux axes du cercle."""
    A, B = map(np.asarray, plan); C = np.cross(A, B); P, N = [], []
    for i in range(n):
        a = 2 * np.pi * i / n; e = np.cos(a) * A + np.sin(a) * B; o = np.asarray(centre) + np.cos(a) * A * R + np.sin(a) * B * (ry or R)
        for j in range(k): b = 2 * np.pi * j / k; q = np.cos(b) * e + np.sin(b) * C; P.append(o + q * r); N.append(q)
    T = []
    for i in range(n):
        for j in range(k):
            a, b, c, d = i * k + j, ((i + 1) % n) * k + j, ((i + 1) % n) * k + (j + 1) % k, i * k + (j + 1) % k; T += [(a, b, c), (a, c, d)]
    if np.dot(np.cross(P[T[0][1]] - P[T[0][0]], P[T[0][2]] - P[T[0][0]]), N[0]) < 0: T = [(a, c, b) for a, b, c in T]
    return P, N, T
OR, BORDEAUX = uv[7190], uv[3600]
# boucles d'oreilles
for s in (-1, 1): ajoute(*tore((s * .083, 1.497, .012), .017, .0042, ((0, 0, 1), (0, 1, 0)), 14, 5, .022), OR, 'head')
# bandeau bordeaux de la casquette, posé sur le bandeau existant
q = v[6698:7037]; zone = q[(q[:, 1] > 1.603) & (q[:, 1] < 1.632)]; a, b = abs(zone[:, 0]).max(), (zone[:, 2].max() - zone[:, 2].min()) / 2; cz = (zone[:, 2].max() + zone[:, 2].min()) / 2
n = 36; P, N, T = [], [], []
for i in range(n):
    t = 2 * np.pi * i / n; e = np.array([np.cos(t), 0, np.sin(t)])
    for y in (1.608, 1.629): P.append([e[0] * (a + .003), y, cz + e[2] * (b + .003)]); N.append(e)
    c, d = i * 2, ((i + 1) % n) * 2; T += [(c, c + 1, d), (d, c + 1, d + 1)]
ajoute(P, N, T, BORDEAUX, 'head')

# boucles supplémentaires : la masse de la nuque est recopiée plus bas, de chaque côté
dep, fin = 7315, 8077
tr = tri[((tri >= dep) & (tri < fin)).all(1)]
deforme(dep, fin, cheveux)
src, sn, su, so, sw = v[dep:fin].copy(), norm[dep:fin].copy(), uv[dep:fin], os_[dep:fin], poids[dep:fin]
garde = src[:, 2] < -.075; t_ = tr[garde[tr - dep].all(1)] - dep; idx = np.unique(t_); rang = np.full(len(src), -1); rang[idx] = np.arange(len(idx))
for s in (-1, 1):
    c = src[idx].mean(0); k = len(v); v = np.vstack((v, (src[idx] - c) * [.95, 1.0, .95] + c + [s * .060, -.045, .018]))
    norm, uv, os_, poids = np.vstack((norm, sn[idx])), np.vstack((uv, su[idx])), np.vstack((os_, so[idx])), np.vstack((poids, sw[idx])); tri = np.vstack((tri, rang[t_] + k))

assert np.isfinite(v).all() and len(v) < 65536 and len(tri) <= 12000
# --- réécriture du fichier ---
v = v.astype('<f4'); data = b''; vues = g['bufferViews']
neuf = {g['accessors'][i]['bufferView']: x.tobytes() for i, x in enumerate((v, norm, uv, os_, poids, tri.astype('<u2')))}
for i, b in enumerate(vues):
    x = neuf.get(i, bloc(i)); b['byteOffset'], b['byteLength'] = len(data), len(x); data += x + b'\0' * (-len(x) % 4)
for i in range(5): g['accessors'][i]['count'] = len(v)
g['accessors'][5]['count'] = tri.size; g['accessors'][0].update(min=v.min(0).tolist(), max=v.max(0).tolist())
for k in ('min', 'max'): g['accessors'][5].pop(k, None)
g['buffers'][0]['byteLength'] = len(data)
next(o for o in g['nodes'] if 'extras' in o)['extras']['taille'] = round(float(v[:, 1].max()), 3)
js = json.dumps(g, separators=(',', ':'), ensure_ascii=False).encode(); js += b' ' * (-len(js) % 4)
Path(sys.argv[2]).write_bytes(struct.pack('<4sIIII', b'glTF', 2, 28 + len(js) + len(data), len(js), 0x4E4F534A) + js + struct.pack('<II', len(data), 0x004E4942) + data)
print(len(v), 'sommets', len(tri), 'triangles')
