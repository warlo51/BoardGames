"""La Nuée, essaim de papillons de suie des Éteints : une masse d'ailes déchirées, d'antennes en plume et de points violets. D'après la planche 113."""
from moulage import *

def sculpte(corps, mac):
    c = corps(mac(um_yan=1), 0); M = Moule('nuee', c, .0024, 252, 690, 1117, 876); p = M.p
    M.pose([(252, 640, 690), (252, 590, 690), (252, 530, 690), (252, 470, 690), (252, 400, 690), (252, 380, 690), (252, 300, 690)],
           [(268, 420, 690), (330, 430, 690), (370, 520, 690), (390, 600, 690), (395, 660, 670)], [(300, 660, 690), (305, 760, 685), (305, 850, 690), (308, 868, 640)])
    masse = M.boudin([(252, 872, 690, 150, 150, 125, 110), (252, 800, 690, 160, 160, 145, 135), (252, 700, 690, 175, 175, 155, 150), (252, 600, 690, 180, 180, 160, 155), (252, 500, 690, 165, 165, 150, 150), (252, 420, 690, 135, 135, 120, 120), (252, 360, 690, 80, 80, 75, 75), (252, 318, 690, 34, 34, 30, 30)], expo=2.1, bout=.25)
    r = np.random.default_rng(7); W = []; O = []
    # chaque papillon : deux grandes ailes tombantes en toit, un corps poilu, deux antennes
    def bord(a, y): w = np.interp(y, [318, 360, 420, 500, 600, 700, 800, 872], [24, 82, 126, 148, 160, 155, 138, 118]); return p(252 + w * np.sin(a) * 1.05, y, 690 - w * .92 * np.cos(a))
    G = [(a0, y, k) for y, n, k in ((345, 3, .85), (425, 5, 1.), (530, 6, 1.1), (640, 7, 1.1), (745, 7, 1.), (815, 6, .8)) for a0 in np.arange(n) * 6.283 / n + r.uniform(0, 6)]
    for a, y, k in G:
        q = bord(a, y); dehors = unit(A(np.sin(a), -np.cos(a), .25)); cote = A(np.cos(a), np.sin(a), 0); incl = r.uniform(-.35, .35)
        for g in (1, -1):
            bas = unit(A(0, 0, -1) + dehors * .32 + cote * (g * .62 + incl)); nn = unit(np.cross(bas, np.cross(dehors, bas))); nn = nn if nn @ dehors > 0 else -nn; R = np.stack([np.cross(nn, bas), bas, nn], 1); W.append((q + bas * .115 * k + dehors * .02, R, k, r.uniform(0, 9)))
        O.append((q + dehors * .025, unit(A(0, 0, -1) + dehors * .2 + cote * incl), dehors, cote, k))
    def ailes(P):
        d = np.full(P.shape[:-1], .3)
        for o, R, k, s in W:
            q = P - o; i = (np.abs(q) < .2 * k + .02).all(-1); e = q[i] @ R / k; u, v = e[..., 0], e[..., 1]; larg = .035 + .062 * doux((v + .12) / .2); b = np.maximum(np.abs(u) - larg, np.abs(v) - .13); t = np.hypot(np.maximum(np.abs(u) - larg + .04, 0), np.maximum(np.abs(v) - .09, 0)) - .04; dent = .012 * np.sin(np.arctan2(u, v) * 11 + s) * doux((v - .02) / .08); f = np.maximum(t + dent, np.abs(e[..., 2] + 1.6 * u ** 2 - .0025 * np.sin(np.arctan2(u, v + .16) * 34)) - .0065); d[i] = np.minimum(d[i], f * k)
        for o, b, n, co, k in O:
            i = (np.abs(P - o) < .15).all(-1); e = P[i]; f = capsule(e, o - b * .02, o + b * .075 * k, .026 * k, .012 * k) + .003 * bruit(e, 60, 3); f = union(f, boule(e, o - b * .045 * k, .021 * k), .006)
            for g in (1, -1): a = o - b * .058 * k + n * .008; f = np.minimum(f, chaine(e, [a, a - b * .022 + n * .016 + co * g * .02, a - b * .028 + n * .02 + co * g * .056], [.004, .0055, .0025]))
            d[i] = np.minimum(d[i], f)
        return d
    A_ = dans(ailes, (masse.boite[0] + masse.boite[1]) / 2, (masse.boite[1] - masse.boite[0]) / 2 + .1); fond = dans(lambda P: masse(P) + .05 + .02 * bruit(P, 9, 4), (masse.boite[0] + masse.boite[1]) / 2, (masse.boite[1] - masse.boite[0]) / 2)
    tout = M.unit_champs([fond, A_], .01); sol = lambda P: np.maximum(tout(P), .002 - P[..., 2]); sol.boite = tout.boite
    M.piece('papillons', sol, .0065, fin=1, relief=.007, rug=.9, os='spine_02', bump=('grain', 70, .35), lis=1)
    S = np.array([o + n * .032 + b * .02 for o, b, n, co, k in O]); M.lueurs('braises', S[::3], .009, 'spine_02')
    return c, M.peindre(gain=1.3, violet=1.3), {'lueurs': [{'os': 'spine_02', 'p': p(252, 560, 560).tolist()}]}

FACES = {'papillons': 7500, 'braises': 120}

def fabrique():
    from personnages import corps, mac
    c, P, infos = sculpte(corps, mac); return c, vers_blender(P), {}, infos
if __name__ == '__main__':
    from personnages import rendu
    rendu('nuee', fabrique, FACES, {'braises': .8})
