"""Horde, « Les Éteints » : moulage d'après planche. Les silhouettes de face et de profil donnent les volumes, la peinture donne le relief et les couleurs.
Le corps neutre est mis dans la pose exacte de la planche : ses os et ses poids servent au jeu, sa tête et ses mains servent aux personnages humains.
Calcul pur (numpy, scipy, Pillow), contrôlable sans Blender. Repères en points de la planche affichée en 2000 x 1125."""
from eteints_commun import *
from scipy.ndimage import gaussian_filter, gaussian_filter1d
OS23 = ('pelvis', 'spine_01', 'spine_02', 'spine_03', 'neck_01', 'head')
DOIGTS = ('index', 'middle', 'ring', 'pinky', 'thumb')
FIN = float(os.environ.get('FIN', 1))   # contrôle rapide : grille plus grosse

def creux_surface(champ, lo, hi, pas):
    """Comme surface(), mais le champ n'est calculé finement qu'à côté de la surface."""
    pas = pas * FIN; K = 4; lo, hi = np.array(lo, float), np.array(hi, float); n = np.ceil((hi - lo) / pas / K).astype(int) * K + 1; ax = [l + np.arange(k) * pas for l, k in zip(lo, n)]
    G = np.stack(np.meshgrid(*[a[::K] for a in ax], indexing='ij'), -1); g = champ(G.reshape(-1, 3)).reshape(G.shape[:-1]); D = np.repeat(np.repeat(np.repeat(g, K, 0), K, 1), K, 2)[:n[0], :n[1], :n[2]].astype('f4')
    pres = np.abs(g) < pas * K * 1.9; m = np.zeros(g.shape, bool); m |= pres
    for a in range(3): m[tuple(slice(1, None) if k == a else slice(None) for k in range(3))] |= pres[tuple(slice(None, -1) if k == a else slice(None) for k in range(3))]; m[tuple(slice(None, -1) if k == a else slice(None) for k in range(3))] |= pres[tuple(slice(1, None) if k == a else slice(None) for k in range(3))]
    M = np.repeat(np.repeat(np.repeat(m, K, 0), K, 1), K, 2)[:n[0], :n[1], :n[2]]; I = np.argwhere(M); D[M] = champ(lo + I * pas)
    F = lambda P: D[:P.shape[0], :P.shape[1], :P.shape[2]]
    return surface(F, lo, lo + (n - 1.5) * pas, pas)

def dans(f, c, r):
    """Donne sa boîte de calcul à une forme : centre et demi-taille."""
    f.boite = (np.asarray(c, float) - r, np.asarray(c, float) + r); return f
def uni(t, t2=None, g=5, e=14): return lambda v, n: np.tile(teinte(t), (len(v), 1)) if t2 is None else mele(np.tile(teinte(t), (len(v), 1)), t2, doux(bruit(v, e, g) * 2 + .5))

class Moule:
    dos_miroir = False   # armes : l'arrière reprend la vue de face
    def __init__(s, nom, c, m, cx, cs, cd, sol=1040):
        """m : mètres par point ; cx, cs, cd : axe du corps de face, de profil, de dos."""
        s.nom, s.c, s.m, s.cx, s.cs, s.cd, s.sol = nom, c, m, cx, cs, cd, sol; I = Image.open(f'{ICI}/visages/{nom}-planche.webp').convert('RGBA'); s.k = I.width / 2000; a = np.asarray(I) / 255.
        s.im = a[..., :3]; s.masque = np.asarray(I.resize((2000, 1125)))[..., 3] > 127; l = s.im @ [.3, .59, .11]; r = gaussian_filter(l, 1.6) - gaussian_filter(l, 13); s.rel = np.tanh(r / .09); s.P = {}
    def p(s, x, y, ys=None):
        """Point de la planche vers l'espace : x, y de face, ys de profil."""
        return A((x - s.cx) * s.m, 0 if ys is None else (ys - s.cs) * s.m, (s.sol - y) * s.m)
    # --- pose
    def pose(s, tronc, bras, jambe, bras_r=None, jambe_r=None, main=1., tete=1., mains_r=None, pied=1., oeil_y=None):
        """tronc : 7 points (x, y, ys) bassin, 3 vertèbres, cou, tête, sommet ; bras : clavicule, épaule, coude, poignet, bout de la main ; jambe : hanche, genou, cheville, bout du pied (côté droit de l'image)."""
        c = s.c; mir = lambda L: [(2 * s.cx - x, *r) for x, *r in L]; T0, Q0 = {n: c.tete(n) for n in c.noms}, {n: c.queue(n) for n in c.noms}; J = {}; E = {}
        t = [s.p(*q) for q in tronc]
        for n, a, b in zip(OS23, t, t[1:]): J[n] = a; E[n] = b
        for q, L in (('l', bras), ('r', bras_r or mir(bras))):
            t = [s.p(*x) for x in L]
            for n, a, b in zip(('clavicle', 'upperarm', 'lowerarm', 'hand'), t, t[1:]): J[f'{n}_{q}'] = a; E[f'{n}_{q}'] = b
        for q, L in (('l', jambe), ('r', jambe_r or mir(jambe))):
            t = [s.p(*x) for x in L]
            for n, a, b in zip(('thigh', 'calf', 'foot'), t, t[1:]): J[f'{n}_{q}'] = a; E[f'{n}_{q}'] = b
        if oeil_y is not None:   # échelle de la tête réglée sur les yeux et le sommet du crâne
            ze = c.groupe('helper-l-eye')[0].mean(0)[2]; ye = s.p(0, oeil_y)[2]; ko = (E['head'][2] - ye) / (c.v[:13380, 2].max() - ze); J['head'] = A(J['head'][0], J['head'][1], ye - ko * (ze - T0['head'][2])); E['neck_01'] = J['head']
        X = {}; v = np.zeros_like(c.v); fin = {**Q0, **{f'hand_{q}': Q0[f'middle_03_{q}'] for q in 'lr'}, **{f'foot_{q}': Q0[f'ball_{q}'] for q in 'lr'}, 'head': A(0, T0['head'][1], c.v[:13380, 2].max())}
        for n in c.noms:
            q = n if n in J else f'hand_{n[-1]}' if n.startswith(DOIGTS) else f'foot_{n[-1]}' if n.startswith('ball') else 'pelvis'
            a, b, a1, b1 = T0[q], fin[q], J[q], E[q]; u, w = b - a, b1 - a1; k = np.linalg.norm(w) / np.linalg.norm(u); u, w = unit(u), unit(w)
            if q == 'head': ze = c.groupe('helper-l-eye')[0].mean(0)[2]; R = np.diag([tete, tete, 1.]) * [1, 1, k]
            elif q.startswith('hand') or q.startswith('foot'): g = (main if q[-1] == 'l' or mains_r is None else mains_r) if q[0] == 'h' else pied; R = s.arc(u, w) @ (np.eye(3) * g + np.outer(u, u) * (k - g))
            else: g = min(max(k, .8), 1.3); R = s.arc(u, w) @ (np.eye(3) * g + np.outer(u, u) * (k - g))
            X[n] = (R, a, a1)
        W = c.W.copy(); w0 = W.sum(1) < .5; i = cKDTree(c.v[:13380]).query(c.v[w0])[1]; W[w0] = W[:13380][i]
        for g in ('helper-l-eye', 'helper-r-eye'): ids = c.groupe(g)[2]; W[ids] = 0; W[ids, c.noms.index('head')] = 1
        W = W / W.sum(1)[:, None]
        for j, n in enumerate(c.noms): R, a, b = X[n]; v += W[:, j:j + 1] * ((c.v - a) @ R.T + b)
        c.v = v; c.T = {n: (T0[n] - X[n][1]) @ X[n][0].T + X[n][2] for n in c.noms}; c.Q = {n: (Q0[n] - X[n][1]) @ X[n][0].T + X[n][2] for n in c.noms}; c.tete, c.queue = c.T.__getitem__, c.Q.__getitem__
        c.arbre = cKDTree(v[:13380]); c.cou, c.bassin, c.genou, c.taillez = c.T['neck_01'][2], c.T['pelvis'][2], c.T['calf_l'][2], c.T['spine_01'][2]; c.oeil = c.groupe('helper-l-eye')[0].mean(0); c.taille = (s.sol - np.argwhere(s.masque[:, :560].any(1)).min()) * s.m; return c
    @staticmethod
    def arc(u, w):
        x = np.cross(u, w); d = u @ w; K = np.array([[0, -x[2], x[1]], [x[2], 0, -x[0]], [-x[1], x[0], 0]]); return np.eye(3) + K + K @ K / (1 + d) if d > -.999 else np.diag([1., -1, -1])
    # --- volumes mesurés
    def course(s, x, y, dx, dy, cap):
        """Distance du point au bord de la silhouette dans une direction."""
        t = np.arange(0, cap + 1); X, Y = np.round(x + dx * t).astype(int).clip(0, 1999), np.round(y + dy * t).astype(int).clip(0, 1124); d = ~s.masque[Y, X]
        d = d & np.r_[d[1:], True]; return float(t[d.argmax()]) if d.any() else float(cap)
    def boudin(s, noeuds, prof=None, expo=2.3, bout=.5, doux_=1.2, n=70, marge=0., mini=.02):
        """Volume le long d'un axe. noeuds : (x, y, ys, borne gauche, borne droite[, borne avant, borne arrière]) ; prof : épaisseur / largeur, ou None pour la mesurer de profil."""
        N = np.array([list(q) + [999] * (7 - len(q)) for q in noeuds], float); L = np.r_[0, np.cumsum(np.hypot(*np.diff(N[:, :2], axis=0).T))]; t = np.linspace(0, L[-1], n); Q = np.stack([np.interp(t, L, N[:, k]) for k in range(7)], 1); Q[:, :3] = gaussian_filter1d(Q[:, :3], n / 40, axis=0, mode='nearest'); d = np.gradient(Q[:, :2], axis=0); d /= np.linalg.norm(d, axis=1)[:, None]; C, a, b = [], [], []
        for (x, y, ys, g, r, f, k), (dx, dy) in zip(Q, d):
            ux, uy = (dy, -dx) if dy > 0 else (-dy, dx); r1, g1 = s.course(x, y, ux, uy, r), s.course(x, y, -ux, -uy, g); w = (r1 + g1) / 2; o = (r1 - g1) / 2
            if prof is None: k1, f1 = s.course(ys, y, 1, 0, k), s.course(ys, y, -1, 0, f); e = (k1 + f1) / 2; ys = ys + (k1 - f1) / 2
            else: e = w * prof
            C.append(s.p(x + ux * o, y + uy * o, ys)); a.append(w); b.append(e)
        f = lambda q: gaussian_filter1d(np.array(q), doux_, axis=0, mode='nearest'); C, a, b = f(C), f(a) * s.m + marge, f(b) * s.m + marge; a, b = np.maximum(a, mini), np.maximum(b, mini); droit = (np.abs(d[:, 0]) < .45 * np.abs(d[:, 1])).all(); T = np.gradient(C, axis=0); T /= np.linalg.norm(T, axis=1)[:, None]; U = unit(np.cross(T, A(0, 1, 0))); V = np.cross(U, T); zz = C[:, 2] if C[-1, 2] > C[0, 2] else C[::-1, 2]
        if droit: zz = np.maximum.accumulate(zz) + np.arange(n) * 1e-7; T, U, V = [np.tile(A(*x), (n, 1)) for x in ((0, 0, 1), (1, 0, 0), (0, 1, 0))]; C, a, b = (C, a, b) if C[-1, 2] > C[0, 2] else (C[::-1], a[::-1], b[::-1])
        l = np.r_[0, np.cumsum(np.linalg.norm(np.diff(C, axis=0), axis=1))]; arbre = cKDTree(C); bo = bout if isinstance(bout, tuple) else (bout, bout); bo = bo[::-1] if droit and s.p(0, N[0, 1])[2] > s.p(0, N[-1, 1])[2] else bo; e0, e1 = max(bo[0] * min(a[0], b[0]), .004), max(bo[1] * min(a[-1], b[-1]), .004); lo, hi = (C - np.maximum(a, b)[:, None]).min(0), (C + np.maximum(a, b)[:, None]).max(0)
        def champ(P):
            sh = P.shape[:-1]; P = P.reshape(-1, 3)
            if droit: hc = np.interp(P[:, 2], zz, l); h = np.where(P[:, 2] < zz[0], P[:, 2] - zz[0], np.where(P[:, 2] > zz[-1], l[-1] + P[:, 2] - zz[-1], hc))
            else: i = arbre.query(P, workers=-1)[1]; h = l[i] + ((P - C[i]) * T[i]).sum(1); hc = np.clip(h, 0, l[-1])
            j = np.clip(np.searchsorted(l, hc) - 1, 0, len(l) - 2); f = ((hc - l[j]) / (l[j + 1] - l[j]))[:, None]
            mix = lambda q: q[j] * (1 - f) + q[j + 1] * f; q = P - mix(C); A_, B_ = mix(a[:, None])[:, 0], mix(b[:, None])[:, 0]; ex = np.where(h < 0, -h / e0, np.maximum(h - l[-1], 0) / e1); k = (np.abs((q * mix(U)).sum(1) / A_) ** expo + np.abs((q * mix(V)).sum(1) / B_) ** expo + ex ** expo) ** (1 / expo); r = np.minimum(A_, B_); return ((k - 1) * np.where(k > 1, np.minimum(r, .08), r)).reshape(sh)
        champ.boite = (lo - .02, hi + .02); champ.C, champ.a, champ.b = C, a, b; return champ
    def miroir(s, champ):
        def g(P): return champ(P * [-1, 1, 1])
        lo, hi = champ.boite; g.boite = (lo * [-1, 1, 1], hi * [-1, 1, 1]); g.boite = (np.minimum(*g.boite), np.maximum(*g.boite)); return g
    def unit_champs(s, L, k=.02):
        """Réunit des volumes ; chacun n'est calculé que dans sa boîte."""
        def g(P):
            sh = P.shape[:-1]; P = P.reshape(-1, 3); d = np.full(len(P), .3)
            for f in L:
                lo, hi = f.boite; e = np.linalg.norm(np.maximum(np.maximum(lo - P, P - hi), 0), axis=1); i = e < .05; r = np.maximum(e, .05); r[i] = f(P[i]); d = union(d, r, k)
            return d.reshape(sh)
        g.boite = (np.min([f.boite[0] for f in L], 0), np.max([f.boite[1] for f in L], 0)); return g
    def piece(s, nom, champ, pas=.007, boite=None, lis=1, mini=.02, fin=0, C=None, relief=.006, **k):
        """C : couleur propre (fonction de v et n, ou teinte) ; sans elle, la pièce est peinte d'après la planche."""
        lo, hi = boite or champ.boite; v, t = morceaux(*creux_surface(champ, np.array(lo) - .012, np.array(hi) + .012, pas), mini); v = lisser(v, t, lis) if lis else v
        if fin: v, t = affine(v, t, fin)
        s.ajoute(nom, v, t, C, relief, **k); return v, t
    def ajoute(s, nom, v, t, C=None, relief=.006, **k):
        q = dict(v=v, t=t, relief=relief, **k)
        if C is not None: n = normales(v, t); q['C'] = C(v, n) if callable(C) else patine(v, n, teinte(C), len(s.P), 1.2)
        s.P[nom] = q
    def sangle(s, champ, coupe, larg, ep=.008, rond=.003):
        """Bande qui épouse un volume : coupe(P) = distance signée au plan de la bande."""
        f = lambda P: smax(champ(P) - ep, np.abs(coupe(P)) - larg / 2, rond); f.boite = (champ.boite[0] - ep, champ.boite[1] + ep); return f
    def coque(s, champ, ep, coupe):
        """Tissu creux autour d'un volume ; coupe(P) positif là où il est ouvert."""
        f = lambda P: smax(np.abs(champ(P)) - ep, coupe(P), .004); f.boite = (champ.boite[0] - ep, champ.boite[1] + ep); return f
    def col(s, y0, y1, r0, r1, ys, ouvert=.03, penche=.12, ep=.007, evase=.25, plat=1.05):
        """Col montant : cône creux ouvert devant, plus haut derrière. y0, y1 : hauteurs sur la planche ; r0, r1 : rayons en mètres."""
        z0, z1 = s.p(0, y0)[2], s.p(0, y1)[2]; cy = s.p(0, 0, ys)[1]
        def f(P): y, z = P[..., 1] - cy, P[..., 2]; t = np.clip((z - z0) / (z1 - z0), 0, 1); return smax(np.abs(np.hypot(P[..., 0], y * plat) - r0 - (r1 - r0) * t) - ep, np.maximum(np.maximum(z - z1 - penche * y, z0 - z), np.where(y < 0, ouvert + evase * (z - z0) - np.abs(P[..., 0]), -9)), .005)
        r = max(r0, r1) + .04; f.boite = (A(-r, cy - r, z0 - .01), A(r, cy + r, z1 + .05)); return f
    def trou(s, champ, q, r, k=.01):
        """Creux dans un volume : la poitrine vide des Éteints."""
        f = lambda P: creuse(champ(P), boule(P, q, r) + .01 * bruit(P, 22, 6), k); f.boite = champ.boite; return f
    def bougies(s, L):
        """Fuseaux d'un bloc : L = [(points, rayons)…]."""
        t = np.array([q for p, _ in L for q in p]); r = max(max(x) for _, x in L); f = lambda P: np.min([chaine(P, p, x) for p, x in L], 0); return dans(f, (t.min(0) + t.max(0)) / 2, (t.max(0) - t.min(0)) / 2 + r + .01)
    def lueurs(s, nom, L, r, os_, t='#8f5cff', t2='#e2ccff', **k): s.piece(nom, s.bougies([([q, A(*q) + A(0, 0, .001)], [r, r]) for q in L]), max(r * .4, .0035), C=uni(t, t2, 3, 60), rug=.4, os=os_, bump=None, lis=0, mini=0, **k)
    def ligne(s, a, b):
        """Distance signée au plan qui contient la ligne a-b de la vue de face."""
        a, b = s.p(*a), s.p(*b); u = unit(b - a); n = A(-u[2], 0, u[0]); return lambda P: (P - a) @ n
    def colonne(s, *f, **k): g = s.unit_champs([*f, *[s.miroir(x) for x in f]], **k); h = lambda P: np.maximum(g(P), .002 - P[..., 2]); h.boite = (np.maximum(g.boite[0], [-9, -9, 0]), g.boite[1]); return h
    # --- mains et têtes humaines
    def mains(s, nom='mains', plis=(26, 32, 22), prise=True, garde=.03, fin=1, C=None, **k):
        """Mains du corps posé ; la droite se referme sur l'arme."""
        c = s.c; v, f, _ = c.groupe('body'); W = c.W[_]; H = [j for j, n in enumerate(c.noms) if n.startswith('hand') or n.startswith(DOIGTS)]; h = W[:, H].sum(1); d = np.minimum(*[((v - c.T[f'hand_{q}']) @ unit(c.T[f'lowerarm_{q}'] - c.T[f'hand_{q}'])) + 9 * (np.abs(v[:, 0] - c.T[f'hand_{q}'][0]) > .3) * 1. for q in 'lr']); g = (h > .5) | ((h > .0) | (garde > .1) & (W[:, [c.noms.index(f'lowerarm_{q}') for q in 'lr']].sum(1) > .3)) & (d < garde); F = [x for x in f if g[x].all()]; i = np.unique(np.concatenate(F)); r = np.full(len(v), -1); r[i] = np.arange(len(i)); v, t = affine(v[i], triangles([r[x] for x in F]), fin)
        v0 = v; v = plier(c, v, 'l', plis, (8, 12, 8)); v = plier(c, v, 'r', (62, 78, 45) if prise else plis, (25, 30, 20) if prise else (8, 12, 8)); s.ajoute(nom, v, t, C, 0, avant=v0, source='corps', **k)
    def moufles(s, r=(.013, .011), paume=.02, plis=(8, 14, 12), prise=False, cotes='lr', pas=.005, doigts=DOIGTS, bouts=0., poignet=1.35, C=None, nom='mains', relief=.004, griffe=1., fin=0, **k):
        """Mains sculptées sur les os du corps posé : grosses, noueuses ou griffues. La droite peut se refermer sur une arme."""
        c = s.c; L = []
        for q in cotes:
            h = c.T[f'hand_{q}']; av = unit(c.T[f'lowerarm_{q}'] - h); F = []
            for d in doigts:
                P = [c.T[f'{d}_0{i}_{q}'] for i in (1, 2, 3)]; P.append(c.Q[f'{d}_03_{q}'] + (c.Q[f'{d}_03_{q}'] - P[-1]) * bouts); g = 1.15 if d == 'thumb' else 1.; F.append((P, [r[0] * g, r[0] * g, (r[0] + r[1]) / 2 * g, r[1] * griffe]))
            def f(P, h=h, av=av, F=F):
                d = capsule(P, h + av * .045, h, paume * poignet)
                for p, w in F: d = union(d, capsule(P, h, p[0], paume * 1.1, max(paume * .85, w[0])), .012)
                for p, w in F: d = union(d, chaine(P, p, w, .003), .006)
                return d
            t = np.array([x for p, _ in F for x in p] + [h, h + av * .05]); f.boite = (t.min(0) - .07, t.max(0) + .07); L.append(f)
        S_ = [creux_surface(f, *f.boite, pas) for f in L]; t = np.concatenate([S_[0][1]] + [t + len(S_[0][0]) for _, t in S_[1:]]); v = lisser(np.concatenate([v for v, _ in S_]), t, 1)
        if fin: v, t = affine(v, t, fin)
        v0 = v; v = plier(c, v, 'l', plis, (6, 10, 8)); v0 = np.where(v[:, :1] > 0, v, plier(c, v0, 'r', plis, (6, 10, 8))); v = plier(c, v, 'r', (62, 78, 45) if prise else plis, (25, 30, 20) if prise else (6, 10, 8)); s.ajoute(nom, v, t, C, relief, avant=v0, source='corps', **k)
    def arme(s, A_, os_='hand_r', axe=None, **k):
        """Pièces d'une arme moulée sur sa propre planche, posées dans la main droite, tête du côté du pouce."""
        for n, q in A_.peindre('lr').items(): v = q['v'] * [1, -1, -1]; q['v'] = en_main(s.c, v, 'r', **k); q['os'] = os_; q.pop('source', None); s.P[n] = q
    def tete(s, oeils, bouche, base, zone=(.085, .15, .075), nom='tete', fin=2, garde=.02, cuir=None, large=.16, cou=0, bas_cou=.05, menton=.13, **k):
        """Tête du corps posé, visage peint d'après le buste : yeux et bouche en points du buste."""
        c = s.c; e = c.oeil; n0, n1 = c.T['neck_01'], c.T['head']; ax = unit(n1 - n0); ke = (c.v[:13380, 2].max() - e[2]) / .118
        if cou:   # tête seule, posée sur un cou lisse : pas de peau d'épaule qui dépasse
            def garde_(q, _):
                w = q - n0; r = np.linalg.norm(w - ax * (w @ ax)); x, dy, dz = abs(q[0]) / ke, (q[1] - e[1]) / ke, (q[2] - e[2]) / ke
                return x < .1 and (dz > .005 or dz > -.05 and x < .074 or dz > -menton and x < .066 + .1 * min(dz + .09, 0) and dy < .075 or r < cou * 1.1 and dz > -.1)
        else: garde_ = lambda q, _: q[2] > c.cou - garde and abs(q[0]) < (large if q[2] > e[2] - .085 else .07)
        v, f, _ = c.groupe('body', garde_); v, t = affine(v, triangles(f), fin)
        if cou: m_ = (n0 + n1) / 2; vc, tc = creux_surface(lambda P: capsule(P, n0 - ax * bas_cou, n1 + ax * .035, cou * 1.12, cou), m_ - .2, m_ + .2, .009); t = np.concatenate([t, tc + len(v)]); v = np.concatenate([v, vc])
        n = normales(v, t); b = patine(v, n, teinte(base), 1, .5)
        if cuir: b = mele(b, cuir, np.maximum(doux((v[:, 2] - e[2] - .035) / .015), doux((v[:, 1] - e[1] - .085) / .02) * doux((v[:, 2] - e[2] + .06) / .02)))
        o = c.oeil; X = np.linalg.solve(np.array([[-o[0], o[2], 1], [o[0], o[2], 1], [0, bouche[2], 1]]), np.array([oeils[0], oeils[1], bouche[:2]], float)); q = np.c_[v[:, 0], v[:, 2], np.ones(len(v))] @ X
        K = doux((-n[:, 1] - .02) / .35) * doux((zone[0] - np.abs(v[:, 0])) / .015) * doux((v[:, 2] - e[2] + zone[1]) / .02) * doux((e[2] + zone[2] - v[:, 2]) / .02); s.ajoute(nom, v, t, lambda v, n: b + (s.lire(q[:, 0], q[:, 1]) - b) * K[:, None], 0, source='corps', rug=.55, bump=('grain', 160, .08), **k)
    # --- peinture
    def lire(s, x, y, im=None):
        im = s.im if im is None else im; h, w = im.shape[:2]; q = [np.clip(np.asarray(y) * s.k, 0, h - 1), np.clip(np.asarray(x) * s.k, 0, w - 1)]
        return np.stack([map_coordinates(im[..., k], q, order=1) for k in range(3)], 1) if im.ndim == 3 else map_coordinates(im, q, order=1)
    def peindre(s, profil='lr', gain=1., relief=1., ecarts=.03, violet=0., bande=None, libre=None):
        """Couleurs et relief lus sur les trois vues, seulement là où la vue montre vraiment la pièce ; le reste reprend la teinte voisine."""
        L = [(n, q) for n, q in s.P.items() if 'C' not in q]; V = [q.get('avant', q['v']) for _, q in L]; N = [normales(v, q['t']) for v, (_, q) in zip(V, L)]; tout = np.concatenate(V + [q['v'] for q in s.P.values() if q.get('cache')]); T = []
        vues = [('f', lambda v: (s.cx + v[:, 0] / s.m, s.sol - v[:, 2] / s.m), lambda v: -v[:, 1], lambda n: -n[:, 1]), ('d', lambda v: (s.cx + v[:, 0] / s.m if s.dos_miroir else s.cd - v[:, 0] / s.m, s.sol - v[:, 2] / s.m), lambda v: v[:, 1], lambda n: n[:, 1])]
        for g, a in (('l', 1), ('r', -1)):
            if g in profil: vues.append((g, lambda v, a=a: (s.cs + v[:, 1] / s.m, s.sol - v[:, 2] / s.m), lambda v, a=a: v[:, 0] * a, lambda n, a=a: n[:, 0] * a))
        cel = lambda v, f: (np.stack(f(v), 1) / 4).astype(int) + 500; haut = []
        for _, f, z, _n in vues: q = cel(tout, f); H = np.full((1500, 1500), -9.); np.maximum.at(H, (q[:, 0].clip(0, 1499), q[:, 1].clip(0, 1499)), z(tout)); haut.append(H)
        # sous les mains, la vue de profil vaut aussi pour l'intérieur des jambes ; bande : hauteurs où un objet cache le profil
        zl = min([s.c.Q[f'middle_03_{g}'][2] for g in 'lr']) - .03 if libre is None else s.p(0, libre)[2]
        for (nom, q), v, n in zip(L, V, N):
            som, S, R = 0, np.zeros(len(v)), 0
            for (g, f, z, nn), H in zip(vues, haut):
                if g in q.get('sans', ''): continue
                x, y = f(v); i = cel(v, f).clip(0, 1499); vu = doux((z(v) - H[i[:, 0], i[:, 1]] + ecarts) / (ecarts * .5)); 
                if g in 'lr' and not s.dos_miroir: vu = np.maximum(vu, doux((zl - v[:, 2]) / .03) * .8)
                bd = q.get('bande', bande)
                if g in 'lr' and bd: vu = vu * ((v[:, 2] > s.p(0, bd[0])[2]) | (v[:, 2] < s.p(0, bd[1])[2]))
                w = np.maximum(nn(n) - .4 * np.maximum(n[:, 2], 0), 0) ** (2 if g in 'fd' else 2.6) * vu + 1e-9; som = som + s.lire(x, y) * w[:, None]; R = R + s.lire(x, y, s.rel) * w; S += w
            C = som / S[:, None]; R = R / S
            if violet: bleu = doux((np.minimum(C[:, 2] - C[:, 0], (C[:, 1] - C[:, 0]) * 2) - .03) / .06); C = C + (C.mean(1, keepdims=True) * A(.55, .5, .55) - C) * bleu[:, None]   # liseré bleu des planches, retiré
            if 'plafond' in q: C = C * np.minimum(1, q['plafond'] / (C.max(1) + 1e-6))[:, None]   # taches claires du fond ou des mains
            ok = S > .16; R = R * doux((.97 - np.abs(n[:, 2])) / .2)
            if ok.any() and not ok.all(): vo, Co, Ro = v[ok], C[ok], R[ok]; pas_ = max(1, len(vo) // 12000); lum = Co.mean(1); bon = np.nonzero(lum <= np.quantile(lum, .93))[0][::pas_]; d, i = cKDTree(vo[bon]).query(v[~ok], 30, workers=-1); w = 1 / (d + .02) ** 2; w /= w.sum(1)[:, None]; k = doux(S[~ok] / .16)[:, None]; C[~ok] = C[~ok] * k + patine(v[~ok], n[~ok] * .4, (Co[bon][i] * w[..., None]).sum(1) * .95, 3, 1.2) * (1 - k); R[~ok] *= k[:, 0]
            if q['relief'] and relief: q['v'] = q['v'] + (n if 'avant' not in q else normales(q['v'], q['t'])) * (R * q['relief'] * relief)[:, None]
            C = C * gain; braise = doux((np.minimum(C[:, 2] - C[:, 1], (C[:, 2] - C[:, 0]) * 1.8) - .1) / .14) * violet; q['C'] = np.clip(C * (1 + braise[:, None] * A(.5, .15, .9)), 0, 1); q['n'] = n
        for q in s.P.values(): [q.pop(k, None) for k in ('relief', 'avant', 'cache', 'sans', 'n', 'bande')]
        return s.P
