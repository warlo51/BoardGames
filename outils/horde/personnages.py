"""Pièces communes aux héros et aux zombies : visage repris des planches de Mansuy, manteaux, chapeaux, barbes, longues mèches, prises en main."""
from vetements import *
import tempfile
from mathutils.bvhtree import BVHTree
M = 'macrodetails/'; U_ = 'universal-'; ICI = os.path.dirname(os.path.abspath(__file__))
VUES = '/tmp/w' if os.path.isdir('/tmp/w') else tempfile.gettempdir()
def image_visage(nom):
    """Visage de face, recadré de la planche (outils/horde/visages, 240 x 280) ; rend aussi le coin du cadre dans la planche."""
    a, b = REPERES[nom.removesuffix('-encre')][:2]; return np.asarray(Image.open(f'{ICI}/visages/{nom}.webp').convert('RGB')) / 255., (max(0, int((a[0] + b[0]) / 2 - 120)), max(0, int((a[1] + b[1]) / 2 - 120)))
# œil à gauche de l'image, œil à droite, bouche : en pixels sur la vue de face de chaque planche
REPERES = {'anselme': ((288, 168), (333.6, 170), (315, 214.5)), 'ines': ((260.8, 160.7), (303.5, 161.6), (280.7, 206)), 'marcel': ((288.6, 147), (330, 146.4), (312, 192)), 'nadia': ((258.8, 147), (305, 147), (281, 195)),
    'soline': ((278, 188), (320.4, 188), (300, 231)), 'tiago': ((249.5, 143.3), (292.5, 143.7), (270.4, 194)), 'cavaleur': ((278.7, 282), (323.6, 293), (290, 343)), 'trainard': ((400, 181), (430, 206), (386, 232)), 'vigile': ((312, 185), (346, 185), (324, 221)), 'souffleur': ((300, 133), (340.6, 129), (331, 172))}
def mac(**k):
    """Raccourci pour les morphologies : mac(cm_o=.5) = caucasian-male-old."""
    A = {'c': 'caucasian', 'a': 'african', 's': 'asian'}; S = {'m': 'male', 'f': 'female'}; T = {'o': 'old', 'y': 'young'}; Q = {'n': 'min', 'a': 'average', 'x': 'max'}; r = {}
    for n, v in k.items():
        a, b = n.split('_'); r[M + (f'{A[a[0]]}-{S[a[1]]}-{T[b]}' if a[0] != 'u' else f'universal-{S[a[1]]}-{T[b[0]]}-{Q[b[1]]}muscle-{Q[b[2]]}weight')] = v
    return r
def corps(cibles, bras=0):
    """Corps, bras rapprochés du buste de « bras » degrés pour que les vêtements tombent bien."""
    c = Corps(cibles)
    if bras:
        for s, g in (('l', 1), ('r', -1)):
            o = c.tete(f'upperarm_{s}'); J = [j for j, n in enumerate(c.noms) if n.endswith('_' + s) and n.split('_')[0] in ('upperarm', 'lowerarm', 'hand', 'index', 'middle', 'ring', 'pinky', 'thumb')]; w = c.W[:, J].sum(1)
            for j in J:
                for b in ('head', 'tail'):
                    sp = c.os[c.noms[j]][b]
                    if sp['strategy'] == 'CUBE' and not (b == 'head' and c.noms[j].startswith('upperarm')): w[list(c.cubes[sp['cube_name']])] = 1
            a = math.radians(bras) * g; d = c.v - o; r = np.stack([d[:, 0] * math.cos(a) + d[:, 2] * math.sin(a), d[:, 1], -d[:, 0] * math.sin(a) + d[:, 2] * math.cos(a)], 1); c.v = c.v + (r - d) * w[:, None]
    c.cou, c.bassin, c.genou, c.taillez = c.tete('neck_01')[2], c.tete('pelvis')[2], c.tete('calf_l')[2], c.tete('spine_01')[2]; c.oeil = c.groupe('helper-l-eye')[0].mean(0); c.xm = abs(c.tete('hand_l')[0]); return c
def visage(c, o, nom, haut=0.075, large=0.07, bas=-0.125, force=1.0, base=None, lisse_=0):
    """Projette la vue de face de la planche sur la peau, calée sur les yeux et la bouche ; le reste de la peau prend la teinte des joues."""
    im, coin = image_visage(nom); p, n = pts(o), nor(o); U = uv_moyens(c); v, f, ids = c.groupe('body'); L = masque('lips', [U.get(i, (0, 0)) for i in ids]); L = 1 - L if L.mean() > .5 else L; bo = v[L > .6].mean(0)
    e = c.oeil; A = np.array([[-e[0], e[2], 1], [e[0], e[2], 1], [0, bo[2], 1]]); X = np.linalg.solve(A, np.array(REPERES[nom.removesuffix('-encre')]) - coin); q = np.c_[p[:, 0], p[:, 2], np.ones(len(p))] @ X; h, w = im.shape[:2]
    x, y = np.clip(q[:, 0], 0, w - 2), np.clip(q[:, 1], 0, h - 2); i, j = y.astype(int), x.astype(int); a, b = (y - i)[:, None], (x - j)[:, None]; C = (im[i, j] * (1 - b) + im[i, j + 1] * b) * (1 - a) + (im[i + 1, j] * (1 - b) + im[i + 1, j + 1] * b) * a
    dz = p[:, 2] - e[2]; s = lambda t: np.clip(t, 0, 1) ** 2 * (3 - 2 * np.clip(t, 0, 1)); k = s((-n[:, 1] - .05) / .4) * s((large - np.abs(p[:, 0])) / .014) * s((haut - dz) / .014) * s((dz - bas) / .02) * (p[:, 1] < e[1] + .06) * (np.abs(p[:, 0]) < .12)
    t = o.data.color_attributes['teinte']; Q = np.empty(len(p) * 4); t.data.foreach_get('color', Q); Q = Q.reshape(-1, 4); j = (k > .95) & (dz < -.02) & (dz > -.06); m = lineaire(np.median(C[j], 0) if base is None else rgb(base)); r = Q[:, :3].copy(); ref = np.median(r[np.abs(p[:, 0]) > .02], 0)
    r = np.clip(r / np.maximum(ref, .01), .1, 1.8) * m; Q[:, :3] = r + (lineaire(np.clip(C * force, 0, 1)) - r) * k[:, None]; t.data.foreach_set('color', Q.ravel()); return o
def peau_visage(c, nom, garde, base, levres, sourcil, orbite, rug=.5, bump=('grain', 160, .12), fin=1, **k):
    v = {a: k.pop(a) for a in ('haut', 'large', 'bas', 'force', 'teinte') if a in k}; v['base'] = v.pop('teinte', None); o = peau(c, garde, base, levres, sourcil, orbite, **k); subdiv(o, fin); visage(c, o, nom, **v); peint(o, matiere_peinte('peau', rug, bump)); o['source'] = 'corps'; return o
def tete_mains(c, marge=-.01, haut=.13):
    a = c.tete('lowerarm_l'); d = c.tete('hand_l') - a; d = d / np.linalg.norm(d)
    def f(p, q):
        u = np.array([abs(p[0]), p[1], p[2]]) - a; t = u.dot(d); return (p[2] > c.cou - haut and abs(p[0]) < .15) or (t > marge * 1.35 and np.linalg.norm(u - d * t) < .13 and abs(p[0]) > .2)
    return f

# --- surfaces : poser une sangle, une ceinture, une poche sur un vêtement déjà fait ---
class Surface:
    def __init__(s, *os): s.b = [BVHTree.FromObject(o, bpy.context.evaluated_depsgraph_get()) for o in os]
    def tir(s, o, d):
        r = [h for h in (b.ray_cast(Vector(o), Vector(d).normalized()) for b in s.b) if h[0]]; return min(r, key=lambda h: h[3])[:2] if r else (None, None)
    def face(s, x, z, avant=True): return s.tir((x, -1 if avant else 1, z), (0, 1 if avant else -1, 0))
    def tour(s, a, z, cy=0.0, portee=.27): d = Vector((math.cos(a), math.sin(a), 0)); return s.tir(d * portee + Vector((0, cy, z)), -d)
def ruban(nom, P, N, larg, ep, ferme=False, e=0.0):
    """Bande plate posée sur une surface : P points, N normales."""
    P = [Vector(p) + Vector(n) * e for p, n in zip(P, N)]; V, F = [], []; k = len(P); L = larg if hasattr(larg, '__len__') else [larg] * k
    for i, p in enumerate(P):
        t = (P[(i + 1) % k] if ferme or i < k - 1 else p) - (P[i - 1] if ferme or i else p); n = Vector(N[i]); w = t.cross(n).normalized() * L[i] / 2; n = w.cross(t).normalized(); n = n if n.dot(Vector(N[i])) > 0 else -n; V += [p - w, p + w, p + w * .94 + n * ep, p - w * .94 + n * ep]
    for i in range(k if ferme else k - 1):
        for j in range(4): a, b = i * 4, ((i + 1) % k) * 4; F.append([a + j, a + (j + 1) % 4, b + (j + 1) % 4, b + j])
    if not ferme: F += [[3, 2, 1, 0], [k * 4 - 4 + j for j in range(4)]]
    return objet(nom, V, F)
def ceinture(S, z, larg, ep=.006, n=40, cy=0.0, pente=lambda a: 0, e=.002, portee=.27):
    A = np.linspace(0, 2 * math.pi, n, False); H = [S.tour(a, z + pente(a), cy, portee) for a in A]; R = [Vector((h[0] or Vector((.15 * math.cos(a), cy + .1 * math.sin(a), z)))) - Vector((0, cy, 0)) for h, a in zip(H, A)]
    r = np.array([math.hypot(q.x, q.y) for q in R]); r = np.array([max(r[(i + d) % n] for d in (-1, 0, 1)) for i in range(n)]); r = np.array([np.mean([r[(i + d) % n] for d in (-1, 0, 1)]) for i in range(n)])
    return ruban('ceinture', [(k * math.cos(a), cy + k * math.sin(a), z + pente(a)) for k, a in zip(r, A)], [(math.cos(a), math.sin(a), 0) for a in A], larg, ep, True, e)
def bloc(nom, x, y, z, arrondi=.006, n=2):
    o = objet(nom, [(a * x / 2, b * y / 2, c * z / 2) for a in (-1, 1) for b in (-1, 1) for c in (-1, 1)], [[0, 1, 3, 2], [4, 6, 7, 5], [0, 4, 5, 1], [2, 3, 7, 6], [0, 2, 6, 4], [1, 5, 7, 3]]); return mod(o, 'BEVEL', width=arrondi, segments=n) if arrondi else o
def place(o, p, avant=None, tour=0.0, haut=(0, 0, 1)):
    """Pose un objet en p, sa face -y tournée vers « avant »."""
    m = Matrix.Identity(4)
    if avant is not None: y = -Vector(avant).normalized(); x = y.cross(Vector(haut)).normalized(); m = Matrix((x, y, x.cross(y))).transposed().to_4x4()
    o.data.transform(Matrix.Translation(Vector(p)) @ m @ Matrix.Rotation(tour, 4, 'Y')); return o
def tourne(nom, profil, n=40, ferme=False):
    """Solide tourné : profil = liste (rayon x, rayon y, z, décalage y)."""
    V = [(p[0] * math.cos(a), p[1] * math.sin(a) + (p[3] if len(p) > 3 else 0), p[2]) for p in profil for a in np.linspace(0, 2 * math.pi, n, False)]; k = len(profil)
    F = [[i * n + j, i * n + (j + 1) % n, (i + 1) * n + (j + 1) % n, (i + 1) * n + j] for i in range(k - 1) for j in range(n)]; F += [list(range(n))[::-1], [(k - 1) * n + j for j in range(n)]] if ferme else []; return objet(nom, V, F)

# --- vêtements ---
def entier(o):
    """Retire les morceaux détachés, qui tomberaient à travers le sol."""
    b = bmesh.new(); b.from_mesh(o.data); vu = set(); L = []
    for v in b.verts:
        if v in vu: continue
        q = [v]; vu.add(v); i = 0
        while i < len(q):
            for e in q[i].link_edges:
                w = e.other_vert(q[i])
                if w not in vu: vu.add(w); q.append(w)
            i += 1
        L.append(q)
    m = max(map(len, L)); bmesh.ops.delete(b, geom=[v for q in L if len(q) < m * .05 for v in q], context='VERTS'); b.to_mesh(o.data); b.free(); o.data.update(); return o
def drape(o, man, fige, images=28, ampleur=.06, raideur=8, plis=.5, masse=.3, ecart=.014, ep=.005, bord=8):
    """Simulation, bords nets, puis version fine (épaisse, lissée) et version simple qui servira de base au modèle du jeu."""
    borde(entier(o), bord); o = tissu(o, man, fige, images, ampleur, raideur, plis, masse, ecart=ecart); borde(o, 4); s = copie(o, 'simple'); return subdiv(epaisseur(lisse(o, 1), ep) if ep else lisse(o, 1)), s   # ep=0 : simple feuille, sans doublure qui traverse l'étoffe une fois allégée
def manteau(c, man, ourlet, ample=.028, evase=.25, ouvert=None, manches=.95, fente=0.0, dechire=0.0, images=30, col=.02, **k):
    """Manteau ou veste ; ouvert(z) = demi-largeur de l'ouverture devant, fente = hauteur de la fente du dos."""
    o = volume(c, ourlet, ample, ourlet, evase); pente = k.pop('pente', .5); g = lambda p: dechire * bruit((p.x, p.y, 0), 26, 2) if dechire else 0
    enleve(o, lambda p: p.z < ourlet + g(p) or (p.z > c.cou - .02 and abs(p.x) < .2 and p.z > c.cou + col - p.y * pente)); poignets(o, c, manches)
    if ouvert: enleve(o, lambda p: p.y < 0 and abs(p.x) < ouvert(p.z))
    if fente: enleve(o, lambda p: p.y > 0 and abs(p.x) < .012 and p.z < ourlet + fente)
    f = lambda p: 1.0 if p[2] > c.cou - .06 and abs(p[0]) < .17 else .12 if abs(p[0]) > .4 else 0.0
    return drape(o, man, k.pop('fige', f), images, **k)
def revers(c, S, larg=.05, long=.2, cou=.0, x0=.02, ep=.007, haut=.02, r=.078):
    """Col rabattu et revers, posés sur le manteau."""
    os = []; n = 15; t = np.linspace(-math.pi * .5 + .6, math.pi * 1.5 - .6, 26); q = [(r * math.cos(a), .022 + (r + .006) * math.sin(a), c.cou + haut - .012 * math.sin(a)) for a in t]
    V = [Vector(p) for p in q] + [Vector((p[0] * 1.1, .022 + (p[1] - .022) * 1.1, p[2] + .012)) for p in q] + [Vector((p[0] * 1.36, .022 + (p[1] - .022) * 1.3, p[2] - larg * .85)) for p in q]; k = len(q)
    o = objet('col', V, [[j * k + i, j * k + i + 1, (j + 1) * k + i + 1, (j + 1) * k + i] for j in range(2) for i in range(k - 1)]); os.append(subdiv(epaisseur(o, ep), 1))
    for s in (-1, 1):
        A, B = [], []
        for i in range(n):
            f = i / (n - 1); z = c.cou - .005 - long * f; a = x0 + .045 * (1 - f) ** 1.3; b = a + larg * (math.sin(math.pi * min(1, .18 + f * .82)) ** .8 if f > .18 else .75 + f)
            for l, x in ((A, a), (B, b)): h, m = S.face(s * x, z); h = h or Vector((s * x, -.1, z)); l.append(h + Vector((0, -.004 - .006 * (l is B), 0)))
        o = objet('revers', A + B, [[i, i + 1, n + i + 1, n + i] for i in range(n - 1)]); os.append(epaisseur(lisse(subdiv(o, 1), 4), ep))
    return joindre('col', *os)
def pantalon_drape(c, man, ample=.013, bas=.06, evase=.0, **k):
    o = pantalon(c, ample, c.taillez + .02, bas, evase=evase); o = tissu(o, man, lambda p: 1.0 if p[2] > c.bassin + .03 else 0, 22, k.get('ampleur', .06), k.get('raideur', 9), k.get('plis', .4)); q = pts(o); q[:, 2] = np.maximum(q[:, 2], .03); pose(o, q); borde(o); return lisse(subdiv(o), 1)
def gilet(c, ample=.009, bas=None, x=.17, v_=0):
    b = c.bassin - .02 if bas is None else bas; v, f, _ = c.groupe('helper-tights', lambda p, q: p[2] > b and abs(p[0]) < x); o = gonfle(objet('gilet', v, f), ample); subdiv(o, 1)
    if v_: borde(enleve(o, lambda p: p.y < .03 and abs(p.x) < (p.z - c.cou + v_) * .42 + .004 and p.z > c.cou - v_), 12)
    return o
def godillots(c, haut, enfle, m1, m2=None):
    ch = chaussures(c, haut, enfle); a, b = joindre('bottes', ch[0], ch[2]), joindre('semelles', ch[1], ch[3]); peint(a, m1); peint(b, m2 or matiere('gomme', '#100f0e', .9)); a['source'] = b['source'] = 'corps'; return a, b

# --- poils et cheveux ---
def crane(c, test, e=.007, n=4):
    v, f, _ = c.groupe('body', lambda p, q: p[2] > c.cou and abs(p[0]) < .13 and test(p)); return lisse(gonfle(objet('s', v, f), e), n)
def seme(c, test, n, graine=1):
    """Points au hasard sur la peau de la tête, avec leur normale."""
    o = objet('_s', *c.groupe('body', lambda p, q: p[2] > c.cou - .02 and abs(p[0]) < .13)[:2]); p, m = pts(o), nor(o); bpy.data.objects.remove(o); r = np.random.default_rng(graine); I = [i for i in range(len(p)) if test(p[i])]; I = r.choice(I, n, n > len(I)); return [(Vector(p[i]), Vector(m[i])) for i in I], r
def barbe(c, test, n, long, r0=.005, graine=1, vers=(0, -.25, -1), boucle=0.0):
    """Barbe en petites mèches plantées sur la peau."""
    G, r = seme(c, test, n, graine); g = []
    for p, m in G:
        d = (m * .55 + Vector(vers).normalized()).normalized(); l = (long(p) if callable(long) else long) * r.uniform(.7, 1.15); w = Vector(r.normal(0, 1, 3)) * boucle
        g.append(([p - m * .002, p + d * l * .35 + m * .004 + w * .4, p + (d + Vector((0, .1, -.3)) * .5).normalized() * l * .75 + w, p + (d + Vector((0, .25, -.7)) * .5).normalized() * l + w * 1.4], r.uniform(.75, 1.2)))
    return meches(g, r0, 5, .65)
class Enveloppe:
    """Contour extérieur (rayon par angle et par hauteur) des vêtements, plus la tête : guide des longues mèches."""
    def __init__(s, c, *os, cy=.02, borne=.23):
        P = np.concatenate([pts(o) for o in os]); s.cy, s.c = cy, c; s.R = np.zeros((48, 80)); a = ((np.arctan2(P[:, 1] - cy, P[:, 0]) / (2 * math.pi) % 1) * 48).astype(int) % 48; z = np.clip(P[:, 2] / .025, 0, 79).astype(int)
        np.maximum.at(s.R, (a, z), np.hypot(P[:, 0], P[:, 1] - cy)); s.R = np.minimum(s.R, borne)
        for _ in range(2): s.R = np.maximum(s.R, (np.roll(s.R, 1, 0) + np.roll(s.R, -1, 0) + np.roll(s.R, 1, 1) + np.roll(s.R, -1, 1)) / 4)
        s.t = BVHTree.FromObject(objet('_tete', *c.groupe('body', lambda p, q: p[2] > c.cou - .02 and abs(p[0]) < .14)[:2]), bpy.context.evaluated_depsgraph_get())
    def pousse(s, q, e):
        if q.z > s.c.cou - .01:
            h = s.t.find_nearest(q)
            if h[0] and (q - h[0]).dot(h[1]) < e: q = h[0] + h[1].normalized() * e
        if q.z < s.c.cou + .05:
            x, y = q.x, q.y - s.cy; r = math.hypot(x, y) or .001; a = (math.atan2(y, x) / (2 * math.pi) % 1) * 48; i, f = int(a) % 48, a % 1; j = min(79, max(0, int(q.z / .025))); R = s.R[i, j] * (1 - f) + s.R[(i + 1) % 48, j] * f + e
            if r < R: q = Vector((x * R / r, s.cy + y * R / r, q.z))
        return q
def masse(o, voxel=.013, n=3):
    """Fond des mèches en une seule chevelure, creusée de sillons."""
    return lisse(remaille(o, voxel), n)
def tombe(S, p, m, long, pas=.035, ecart=.012, raide=.35, onde=0.0, r=None, vers=(0, 0, 0)):
    """Longue mèche qui glisse sur la tête et les épaules puis pend."""
    q = Vector(p) + Vector(m) * ecart; ch = [Vector(p), q.copy()]; d = Vector(m).normalized(); f = r.uniform(0, 6) if r is not None else 0; l = 0; v = Vector(vers)
    while l < long:
        d = (d * raide + Vector((0, 0, -1)) + v * max(0, 1 - l / .25)).normalized(); q = q + d * pas
        q = S.pousse(q, ecart)
        w = Vector((math.sin(l * 34 + f), math.cos(l * 27 + f * 2), 0)) * onde * min(1, l / .1); ch.append(q + w); l += pas
    return ch
def chevelure(S, G, r, long, r0=.011, n=5, plat=.55, **k):
    g = []
    for p, m in G: ch = tombe(S, p, m, (long(p) if callable(long) else long) * r.uniform(.8, 1.1), r=r, **k); g.append((ch, r.uniform(.7, 1.25)))
    return meches(g, r0, n, plat)

def cape(c, sur, zbas, prof, ouvert=.05, ouvbas=.2, plis=12, onde=.05, n=96, k=30, images=36, dechire=0.0, cy=.02, **q):
    """Cape ouverte devant, qui retombe sur les épaules et les bras. prof = (rayon x, rayon y) au bas."""
    e = np.linspace(0, 1, k); V = []; E = np.interp(e, [0, .1, .28, .5, 1], [0, .22, .52, .78, 1]); r0 = np.array([.088, .08])
    for f, g in zip(e, E):
        z = c.cou + .012 - (c.cou - zbas) * (f ** 1.25); L = ouvert + (ouvbas - ouvert) * f; 
        for t in np.linspace(L, 2 * math.pi - L, n):
            r = (r0 + (np.array(prof) - r0) * g) * (1 + onde * f * math.sin(t * plis)); V.append((r[0] * math.sin(t), cy - r[1] * math.cos(t), z))
    o = objet('cape', V, [[j * n + i, j * n + i + 1, (j + 1) * n + i + 1, (j + 1) * n + i] for j in range(k - 1) for i in range(n - 1)])
    if dechire: enleve(o, lambda p: p.z < zbas + .02 + dechire * bruit((p.x, p.y, 0), 22, 4))
    return drape(o, sur, lambda p: 1.0 if p[2] > c.cou - .015 else 0, images, **{'ampleur': .0, 'raideur': 6, 'plis': .15, 'masse': .3, 'ecart': .02, 'ep': .005, **q})
def crasse(c, clair='#5d6354', veine='#54464c', sang='#33130f', main='#2b1a16', force=1.0):
    """Peau de zombie : marbrures, veines, sang séché autour de la bouche et sur les mains."""
    def f(p):
        n1 = np.array([bruit(q, 14, 3) for q in p]); n2 = np.array([abs(bruit(q, 30, 9)) for q in p]); n3 = np.array([bruit(q, 7, 5) for q in p])
        yield clair, np.clip(n1 * 1.8 + .12, 0, .65) * force
        yield veine, np.clip(1 - n2 * 12, 0, 1) * .5 * force
        yield main, (np.abs(p[:, 0]) > c.xm) * np.clip(n3 * 2.4, 0, .6)
        yield sang, np.clip((n3 - .34) * 6, 0, .6) * force
    return f
def colle(c, G, r, long=.085, r0=.0085, recul=False):
    """Cheveux mouillés, plaqués sur le crâne."""
    o = objet('_t', *c.groupe('body', lambda p, q: p[2] > c.cou and abs(p[0]) < .13)[:2]); v, N = pts(o), nor(o); bpy.data.objects.remove(o); T = cKDTree(v); y0 = c.oeil[1] + .075; g = []
    for p, m in G:
        q = p.copy(); av = Vector((r.normal(0, .25), -.75 if p.y < y0 else .6, -.75)); ch = []
        for t in range(5):
            dd, ii = T.query(q); nn = Vector(N[ii]); ch.append(q + nn * (.01 if t < 4 else .004) if dd < .03 else q.copy()); q = q + (av - nn * av.dot(nn) * (1 if dd < .02 else .2)).normalized() * long / 5
        g.append((ch, .7 + r.random() * .5))
    return meches(g, r0, 5, .6)

# --- mains et armes ---
def en_main(c, o, s, recul=.026, long=.004):
    """Amène un objet dans la main : son axe z suit la prise (vers le petit doigt), son x prolonge les doigts, l'origine est au creux de la paume."""
    ce, ax, d, n = main_(c, s); R = Matrix((d, ax.cross(d).normalized(), ax)).transposed(); o.data.transform(Matrix.Translation(ce + n * recul + d * long) @ R.to_4x4()); o['os'] = f'hand_{s}'; return o
POING = ((62, 78, 45), (25, 30, 20)); REPOS = ((26, 32, 22), (8, 12, 8)); OUVERTE = ((8, 12, 8), (4, 6, 4)); GRIFFE = ((12, 42, 34), (10, 24, 18))
def creux(c, s, h=.08): ce, ax, d, n = main_(c, s); return ce + n * h - d * .01
def rendu(nom, fabrique, faces, details=None, taille=1024, teintes=()):
    """Point d'entrée des scripts : --voir donne quatre images de contrôle, sinon le modèle du jeu est écrit."""
    vide(); r = fabrique(); c, P, simple = r[:3]; infos = r[3] if len(r) > 3 else {}; [bpy.data.objects.remove(o) for o in list(bpy.data.objects) if o.name.startswith('_')]
    if '--voir' in sys.argv:
        for o in simple.values(): o.hide_render = True
        f = []; T = c.taille
        V = [(0, .05, 4.3, T * .52), (30, .1, 4.3, T * .52), (90, .05, 4.3, T * .52), (180, .1, 4.3, T * .52), (12, .02, 1.5, c.oeil[2] - .06)]
        for i, (a, z, d, ce) in enumerate(V[1::2] + V[4:] if '--vite' in sys.argv else V): photo(f'{VUES}/{nom}-{i}.png', centre=(0, 0, ce), dist=d, angle=a, haut=z, px=760, n=8, focale=60); f.append(Image.open(f'{VUES}/{nom}-{i}.png'))
        im = Image.new('RGB', (sum(x.width for x in f), 760)); x = 0
        for q in f: im.paste(q.convert('RGB'), (x, 0)); x += q.width
        im.save(f'{VUES}/{nom}.png')
    else: finir(c, P, os.environ.get('SORTIE') or os.path.join(ICI, f'../../public/horde/3d/{nom}.glb'), faces, details, simple, taille, teintes, infos)
