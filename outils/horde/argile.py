"""Horde, « Les Éteints » : sculpture en argile numérique, style figurine peinte.
Chaque pièce est un champ de distance (on ajoute, on creuse, on adoucit), transformé en surface puis peint d'après les planches de Maxime.
Tout ce fichier est du calcul pur (numpy, scipy, Pillow) : il se contrôle sans Blender. Blender ne sert qu'à la finition (vetements.finir)."""
import os
import numpy as np
from PIL import Image
from scipy.ndimage import map_coordinates
from scipy.spatial import cKDTree

ICI = os.path.dirname(os.path.abspath(__file__))
A = lambda *a: np.array(a, float)
teinte = lambda h: np.array([int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)])
doux = lambda t: np.clip(t, 0, 1) ** 2 * (3 - 2 * np.clip(t, 0, 1))
unit = lambda v: np.asarray(v, float) / np.maximum(np.linalg.norm(v, axis=-1, keepdims=True), 1e-9)

# --- bruits ---
def bruit(P, e, g=0, o=3):
    """Bruit doux entre -1 et 1 ; e = détails par mètre."""
    R = np.random.default_rng(g).uniform(-1, 1, (24, 24, 24)); s, k, t = 0, 1., 0
    for _ in range(o): s = s + k * map_coordinates(R, (P * e % 24).reshape(-1, 3).T, order=1, mode='grid-wrap').reshape(P.shape[:-1]); t += k; k *= .5; e *= 2.03
    return s / t * 1.6
def cailloux(P, taille, g=0):
    """Pavage irrégulier : (distance à la fissure la plus proche, numéro du caillou), pour la suie craquelée."""
    q = P.reshape(-1, 3); lo, hi = q.min(0) - 2 * taille, q.max(0) + 2 * taille; r = np.random.default_rng(g)
    G = np.stack(np.meshgrid(*[np.arange(a, b, taille) for a, b in zip(lo, hi)], indexing='ij'), -1).reshape(-1, 3); G = G + r.uniform(-.42, .42, G.shape) * taille
    d, i = cKDTree(G).query(q, 2, workers=-1); return ((d[:, 1] - d[:, 0]) * .5).reshape(P.shape[:-1]), i[:, 0].reshape(P.shape[:-1])

# --- formes ---
def capsule(P, a, b, ra, rb=None):
    a, b = np.asarray(a, float), np.asarray(b, float); u = b - a; t = np.clip(((P - a) @ u) / max(u @ u, 1e-12), 0, 1); return np.linalg.norm(P - a - t[..., None] * u, axis=-1) - (ra + ((ra if rb is None else rb) - ra) * t)
def chaine(P, pts, r, k=0.):
    """Capsules bout à bout."""
    r = r if hasattr(r, '__len__') else [r] * len(pts); d = 9.
    for i in range(len(pts) - 1): d = union(d, capsule(P, pts[i], pts[i + 1], r[i], r[i + 1]), k)
    return d
def boule(P, c, r, R=None):
    q = P - np.asarray(c, float); q = q if R is None else q @ R; r = np.broadcast_to(np.asarray(r, float), 3); k = np.linalg.norm(q / r, axis=-1); m = np.linalg.norm(q / r ** 2, axis=-1); return k * (k - 1) / np.maximum(m, 1e-9)
def boite(P, c, dim, R=None, rond=.004):
    q = P - np.asarray(c, float); q = np.abs(q if R is None else q @ R) - (np.asarray(dim, float) / 2 - rond); return np.linalg.norm(np.maximum(q, 0), axis=-1) + np.minimum(q.max(-1), 0) - rond
def cylindre(P, a, b, r, rond=.004):
    a, b = np.asarray(a, float), np.asarray(b, float); L = np.linalg.norm(b - a); u = (b - a) / L; q = P - (a + b) / 2; h = q @ u; w = np.linalg.norm(q - h[..., None] * u, axis=-1)
    x, y = w - (r - rond), np.abs(h) - (L / 2 - rond); return np.hypot(np.maximum(x, 0), np.maximum(y, 0)) + np.minimum(np.maximum(x, y), 0) - rond
def tourne(P, c, R, profil, k=.004):
    """Solide tourné autour de l'axe z du repère R : profil = [(hauteur, rayon)…], rempli jusqu'à l'axe."""
    q = (P - np.asarray(c, float)) @ R; h, r = profil[0][0], [p[1] for p in profil]; z = [p[0] for p in profil]; w = np.hypot(q[..., 0], q[..., 1]); d = w - np.interp(q[..., 2], z, r); return smax(d * .8, np.maximum(z[0] - q[..., 2], q[..., 2] - z[-1]), k)
def anneau(P, c, R, r, ep, plat=1.):
    q = (P - np.asarray(c, float)) @ R; return np.hypot(np.hypot(q[..., 0], q[..., 1]) - r, q[..., 2] / plat) - ep
def union(a, b, k=0.):
    if not k: return np.minimum(a, b)
    h = np.clip(.5 + .5 * (b - a) / k, 0, 1); return b + (a - b) * h - k * h * (1 - h)
def smax(a, b, k=0.): return -union(-a, -b, k)
def creuse(a, b, k=0.): return smax(a, -b, k)
def repere(z, x=(1, 0, 0)):
    """Repère dont l'axe z suit la direction donnée."""
    z = unit(A(*z)); x = A(*x); x = unit(x - z * (x @ z)); return np.stack([x, np.cross(z, x), z], 1)

# --- maillages ---
def triangles(f): return np.array([(q[0], q[i], q[i + 1]) for q in f for i in range(1, len(q) - 1)], int)
def normales(v, t):
    n = np.zeros_like(v); m = np.cross(v[t[:, 1]] - v[t[:, 0]], v[t[:, 2]] - v[t[:, 0]])
    for i in range(3): np.add.at(n, t[:, i], m)
    return unit(n)
def affine(v, t, n=1):
    """Coupe chaque triangle en quatre, n fois : assez de points pour porter la peinture."""
    for _ in range(n):
        e = np.sort(np.concatenate([t[:, [0, 1]], t[:, [1, 2]], t[:, [2, 0]]]), 1); u, i = np.unique(e, axis=0, return_inverse=True); i = i.ravel() + len(v); k = len(t); a, b, c = i[:k], i[k:2 * k], i[2 * k:]
        v = np.concatenate([v, v[u].mean(1)]); t = np.concatenate([np.stack(x, 1) for x in ((t[:, 0], a, c), (a, t[:, 1], b), (c, b, t[:, 2]), (a, b, c))])
    return v, t
class Peau:
    """Distance signée à un maillage ouvert ou fermé, par ses points les plus proches."""
    def __init__(s, v, f, n=2):
        t = triangles(f); v, t = affine(np.asarray(v, float), t, n); m = normales(v, t); s.v, s.n, s.T = v, m, cKDTree(v)
        if ((v - v.mean(0)) * m).sum() < 0: s.n = -m
    def __call__(s, P, loin=.16):
        q = P.reshape(-1, 3); d, i = s.T.query(q, 4, distance_upper_bound=loin, workers=-1); r = np.full(len(q), loin); k = np.isfinite(d[:, 3]); w = 1 / (d[k] + 1e-4) ** 2; w /= w.sum(1)[:, None]
        e = q[k][:, None] - s.v[i[k]]; h = ((e * s.n[i[k]]).sum(-1) * w).sum(1); r[k] = np.sign(h) * np.maximum(np.abs(h), d[k, 0] * .9); return r.reshape(P.shape[:-1])
def surface(champ, lo, hi, pas):
    """Surface du champ (négatif dedans) dans la boîte lo-hi : un point par cellule traversée, posé au milieu des coupures (« surface nets »)."""
    ax = [np.arange(a, b + pas, pas) for a, b in zip(lo, hi)]; P = np.stack(np.meshgrid(*ax, indexing='ij'), -1); D = champ(P); D = np.asarray(D, float).copy()
    for k in range(3):   # bords fermés
        s = [slice(None)] * 3
        for e in (0, -1): s[k] = e; D[tuple(s)] = np.maximum(D[tuple(s)], pas * .5)
    S = D < 0; n = np.array(D.shape) - 1; som = np.zeros((*n, 3)); nb = np.zeros(n)
    C = lambda i, j, k: tuple(slice(o, o + m) for o, m in zip((i, j, k), n))
    for d in range(3):
        for a in (0, 1):
            for b in (0, 1):
                o = [a, b]; o.insert(d, 0); q = o.copy(); q[d] = 1; x, y = D[C(*o)], D[C(*q)]; c = (x < 0) != (y < 0); t = np.where(c, x / np.where(c, x - y, 1), 0)
                nb += c
                for e in range(3): som[..., e] += c * (t if e == d else o[e])
    m = nb > 0; ids = np.full(n, -1); ids[m] = np.arange(m.sum()); I = np.argwhere(m); V = np.array(lo) + (I + som[m] / nb[m][:, None]) * pas; F = []
    for d in range(3):
        a, b = [k for k in range(3) if k != d]; s0 = [slice(1, -1)] * 3; s0[d] = slice(0, -1); s1 = list(s0); s1[d] = slice(1, None); c = S[tuple(s0)] != S[tuple(s1)]; J = np.argwhere(c) + [0 if k == d else 1 for k in range(3)]; dedans = S[tuple(J.T)]
        def g(i, j): q = J.copy(); q[:, a] -= i; q[:, b] -= j; return ids[tuple(q.T)]
        Q = np.stack([g(1, 1), g(0, 1), g(0, 0), g(1, 0)], 1); Q = np.where((dedans if d != 1 else ~dedans)[:, None], Q, Q[:, ::-1]); F.append(Q)
    F = np.concatenate(F); T = np.concatenate([F[:, [0, 1, 2]], F[:, [0, 2, 3]]]); return V, T
def lisser(v, t, n=2, f=.5):
    e = np.concatenate([t[:, [0, 1]], t[:, [1, 2]], t[:, [2, 0]]]); k = np.bincount(e.ravel(), minlength=len(v)).clip(1)[:, None]
    for i in range(2 * n):
        s = np.zeros_like(v); np.add.at(s, e[:, 0], v[e[:, 1]]); np.add.at(s, e[:, 1], v[e[:, 0]]); v = v + (s / k - v) * (f if i % 2 == 0 else -f * 1.04)
    return v
def morceaux(v, t, mini=.02):
    """Retire les miettes détachées."""
    from scipy.sparse import coo_matrix; from scipy.sparse.csgraph import connected_components
    n = len(v); _, l = connected_components(coo_matrix((np.ones(len(t) * 2), (np.r_[t[:, 0], t[:, 1]], np.r_[t[:, 1], t[:, 2]])), (n, n)), False); k = np.bincount(l); g = (k > k.max() * mini)[l]; m = np.cumsum(g) - 1; return v[g], m[t[g[t].all(1)]]

# --- peinture d'après la planche ---
class Planche:
    """Vues de face et de dos d'une planche, posées sur le corps os par os : reperes = {os: ((3D, pixel), (3D, pixel))}."""
    def __init__(s, c, nom, reperes, cx, cdos, m):
        s.im = np.asarray(Image.open(f'{ICI}/visages/{nom}.webp').convert('RGB')) / 255.; s.c, s.cx, s.cdos, s.m = c, cx, cdos, m; s.L = {}
        for n, ((a, pa), (b, pb)) in reperes.items():
            a, b = A(a[0], a[2]), A(b[0], b[2]); pa, pb = A(pa[0] - cx, -pa[1]) * m, A(pb[0] - cx, -pb[1]) * m; u, w = b - a, pb - pa; L, M = np.linalg.norm(u), np.linalg.norm(w); u, w = u / L, w / M
            # le long de l'os : longueur de la planche ; en travers : échelle vraie
            s.L[n] = np.outer(w, u) * M / L + np.outer(A(-w[1], w[0]), A(-u[1], u[0])), a, pa
        s.noms = list(s.L); s.I = [[i for i, x in enumerate(c.noms) if x == n or n in ('hand_l', 'hand_r') and x[-2:] == n[-2:] and x.split('_')[0] in ('index', 'middle', 'ring', 'pinky', 'thumb')] for n in s.noms]
    def lire(s, x, y):
        h, w = s.im.shape[:2]; return np.stack([map_coordinates(s.im[..., k], [np.clip(y, 0, h - 1), np.clip(x, 0, w - 1)], order=1) for k in range(3)], 1)
    def poids(s, v):
        d, i = s.c.arbre.query(v, 6, workers=-1); k = 1 / (d + .004) ** 2; W = (s.c.W[i] * k[..., None]).sum(1) / k.sum(1)[:, None]; w = np.stack([W[:, j].sum(1) for j in s.I], 1); return w / np.maximum(w.sum(1)[:, None], 1e-6)
    def plan(s, v, w=None):
        """Place des points sur la vue de face, en mètres, origine au sol sous le corps."""
        w = s.poids(v) if w is None else w; q = v[:, [0, 2]]; r = 0
        for j, n in enumerate(s.noms): M, a, p = s.L[n]; r = r + w[:, j:j + 1] * ((q - a) @ M.T + p)
        return r
    def couleurs(s, v, n, base, w=None, tol=.42, force=1., bords=.22):
        """Peinture lue de face et de dos ; les flancs et les teintes étrangères à la pièce gardent la couleur de base."""
        q = s.plan(v, w); f = s.lire(s.cx + q[:, 0] / s.m, -q[:, 1] / s.m); d = s.lire(s.cdos - q[:, 0] / s.m, -q[:, 1] / s.m); av = n[:, 1] < 0; C = np.where(av[:, None], f, d); k = doux((np.maximum(np.abs(n[:, 1]), .75 * n[:, 2] * av) - bords) / .3) * force
        if tol: e = np.linalg.norm((C - base) - (C - base).mean(1, keepdims=True), axis=1) * 1.6 + np.abs((C - base).mean(1)) * .45; k = k * (1 - doux((e - tol * .6) / (tol * .4)))
        return base + (C - base) * k[:, None]
def patine(v, n, base, g=0, force=1.):
    """Coups de pinceau : ombre en creux, lumière en haut, taches larges."""
    k = 1 + force * (.16 * n[:, 2] + .15 * bruit(v, 9, g) + .09 * bruit(v * [1, 1, .45], 55, g + 1)); return np.clip(np.broadcast_to(base, v.shape) * k[:, None], 0, 1)
def mele(C, t, k): return C + (teinte(t) - C if isinstance(t, str) else t - C) * np.clip(k, 0, 1)[:, None]
