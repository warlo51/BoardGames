"""La Mère-Suie, dernier boss des Éteints : géante de suie au visage endormi, chevelure de flammes noires, toits de tuiles sur les épaules, cage de côtes où brûlent les petites lumières volées. D'après la planche 116."""
from moulage import *

def sculpte(corps, mac):
    c = corps({**mac(cf_o=.6, uf_yaa=1)}, 0); M = Moule('mere_suie', c, .003, 293, 710, 1103); p = M.p
    M.pose([(293, 620, 715), (293, 540, 720), (293, 465, 722), (293, 390, 722), (293, 315, 705), (293, 280, 680), (293, 195, 668)],
           [(312, 325, 720), (424, 345, 742), (478, 490, 752), (508, 625, 722), (494, 760, 692)], [(345, 655, 715), (365, 840, 715), (382, 985, 722), (392, 1030, 640)], main=1.8, tete=1.02, oeil_y=238)
    M.tete([(1641, 552), (1724, 552)], (1682, 648, p(0, 270)[2]), '#3f3230', zone=(.12, .14, .1), cou=.062, cuir='#251d20'); M.P['tete']['rug'] = .85; z_ = M.P['tete']['v'][:, 2]; k_ = (doux((z_ - c.oeil[2] + .15) / .04) * doux((c.oeil[1] + .09 - M.P['tete']['v'][:, 1]) / .03))[:, None]; M.P['tete']['C'] = np.clip(M.P['tete']['C'] * (.55 + k_), 0, 1)
    tronc = M.boudin([(293, 700, 720, 125, 125, 125, 92), (293, 620, 718, 122, 124, 128, 92), (293, 550, 722, 90, 92, 110, 90), (293, 490, 725, 76, 78, 85, 85), (293, 430, 722, 92, 92, 115, 90), (293, 380, 722, 100, 100, 100, 95), (293, 330, 722, 112, 112, 68, 90), (293, 295, 712, 50, 50, 45, 60)], expo=2.2, bout=.35)
    robe = M.boudin([(362, 660, 712, 68, 70, 115, 90), (358, 740, 712, 64, 64, 90, 75), (362, 820, 712, 66, 70, 75, 70), (376, 900, 715, 78, 80), (386, 980, 718, 92, 92), (386, 1040, 718, 95, 95)], expo=2.3, bout=(1., .15))
    bras = M.boudin([(398, 345, 740, 50, 60), (430, 390, 745, 45, 60), (462, 460, 752, 44, 60), (485, 530, 748, 50, 62), (508, 610, 726, 52, 60), (512, 645, 716, 44, 50)], prof=1.05, expo=2.1)
    cage = p(293, 560, 610); fond = lambda P: boule(P, p(293, 560, 625), (.23, .21, .33))
    corps_ = M.unit_champs([tronc, M.colonne(robe, k=.02), bras, M.miroir(bras)], .03)
    M.piece('suie', dans(lambda P: creuse(corps_(P), fond(P) + .02 * bruit(P, 9, 3), .02), (corps_.boite[0] + corps_.boite[1]) / 2, (corps_.boite[1] - corps_.boite[0]) / 2), .009, fin=1, relief=.016, rug=.92, source='corps', bump=('grain', 60, .4))
    M.moufles((.041, .028), .062, plis=(16, 24, 20), bouts=.4, griffe=.4, relief=.008, fin=1, pas=.007, rug=.92, bump=('grain', 60, .35))
    # flammes de la chevelure
    r = np.random.default_rng(8); L = []; ct = A(0, c.oeil[1] + .13, p(0, 215)[2])
    for i in range(46):
        a = r.uniform(-1.9, 1.9); b = r.uniform(-.1, 1.25); d = unit(A(np.sin(a) * np.cos(b), .35 + .3 * r.uniform() - .25 * np.sin(b), .25 + np.sin(b))); k = r.uniform(.8, 1.15) * (1 if b > .4 else .85); s = A(.05 * np.sin(i * 2.4), 0, .05 * np.cos(i * 1.7)); q = ct + d * A(.1, .1, .09)
        L.append(([q, q + d * .12 * k + A(0, .02, -.01), q + d * .22 * k + s * .5 + A(0, .03, .02), q + d * .3 * k + s + A(0, .04, .055), q + d * .335 * k + s * .5 + A(0, .05, .11)], [.06, .052, .034, .019, .004]))
    ch = M.bougies(L); base = lambda P: boule(P, ct + A(0, .03, .02), (.17, .17, .17)); vis = lambda P: boule(P, A(0, c.oeil[1] + .03, c.oeil[2] - .03), (.125, .1, .175))
    M.piece('cheveux', dans(lambda P: creuse(union(np.min([ch(P)], 0), base(P), .03), vis(P), .02), ct + A(0, .1, .16), (.42, .4, .42)), .0075, fin=1, relief=.01, rug=.9, os='head', bump=('grain', 60, .35))
    # toits d'épaule : rangs de tuiles sur un dôme, cheminées
    def toits(P):
        d = np.full(P.shape[:-1], 9.)
        for g in (1, -1):
            o = p(293 + g * 52, 272, 735); q = (P - o) * A(g, 1, 1); u, v = q[..., 0], q[..., 1]; haut = -.42 * u - .75 * v ** 2 - .35 * u * np.abs(v)
            rang = u / .092; f = rang - np.floor(rang); col_ = (v + .035 * (np.floor(rang) % 2)) / .07; e = np.abs(q[..., 2] - haut + .012) - .03 - .016 * np.abs(np.cos(col_ * np.pi)) - .026 * (f - .5) + .004 * np.sin(np.floor(rang) * 5 + np.floor(col_) * 9)
            e = np.maximum(np.maximum(e * .75, u - .47 - .02 * np.sin(np.floor(col_ + .5) * 4)), np.maximum(-.02 - u, np.abs(v) - .26 - .015 * np.sin(np.floor(rang) * 3))); d = np.minimum(d, e)
        for (x, y, s), dim in (((168, 245, 742), (.115, .12, .24)), ((410, 262, 742), (.085, .09, .17)), ((436, 268, 752), (.05, .05, .12))):
            q = p(x, y, s); e = boite(P, q, dim, rond=.01); k = (P[..., 2] - q[2]) / .036; e = e + .006 * (np.abs(k - np.floor(k) - .5) > .4) + .008 * bruit(P, 14, 5); e = np.minimum(e, boite(P, q + A(0, 0, dim[2] / 2 - .03), (dim[0] * 1.22, dim[1] * 1.22, .035), rond=.008)); d = np.minimum(d, e)
        return d
    M.piece('toits', dans(toits, p(293, 310, 740), (.7, .32, .36)), .0075, fin=1, relief=.006, rug=.85, source='tout', lissew=6, bump=('grain', 50, .35))
    # cage de côtes
    B = []; e0, e1, em = p(0, 432)[2], p(0, 655)[2], p(0, 545)[2]
    for a in np.linspace(-1.25, 1.25, 11): f = lambda k: A(np.sin(a) * k * .285, p(0, 0, 700)[1] - np.cos(a) * k * .36, 0); B.append(([f(.72) + A(0, 0, e0), f(.95) + A(0, 0, e0 - .13), f(1.04) + A(0, 0, em), f(1.) + A(0, 0, em - .15), f(.8) + A(0, 0, e1)], [.013, .0145, .0145, .0145, .016]))
    t = np.linspace(-1.45, 1.45, 15); B.append(([A(np.sin(a) * .285, p(0, 0, 700)[1] - np.cos(a) * .36, p(0, 497)[2]) for a in t], [.017] * 15))
    M.piece('cage', M.bougies(B), .0065, fin=1, relief=.004, rug=.7, os='spine_01')
    F = []; r = np.random.default_rng(3)
    for i in range(30): a, k = r.uniform(-1.2, 1.2), r.uniform(.1, .72); h = p(0, 650 - 70 * k * r.uniform(.3, 1.8))[2] + r.uniform(0, .13); q = A(np.sin(a) * k * .27, p(0, 0, 668)[1] - np.cos(a) * k * .22, h); F.append(([q - A(0, 0, .045), q + A(0, 0, .015), q + A(0, 0, .055)], [.018, .02, .004]))
    M.piece('lumieres', M.bougies(F), .006, C=lambda v, n: mele(np.tile(teinte('#ff8f2e'), (len(v), 1)), '#ffe7b0', doux((bruit(v, 24, 4) + .3) * 1.6)), rug=.4, os='spine_01', bump=None, mini=0)
    # lambeaux de voile sous les bras
    def voiles(P):
        d = np.full(P.shape[:-1], 9.)
        for g in (1, -1):
            o = p(293 + g * 132, 385, 740); q = (P - o) * A(g, 1, 1); h = -q[..., 2]; la = .075 - .02 * np.clip(h / .8, 0, 1); e = np.maximum(np.abs(q[..., 0] - .012 * np.sin(q[..., 1] * 45) + .03 * h) - .011, np.maximum(np.abs(q[..., 1]) - la * 1.5, np.maximum(-h, h - .72 + .16 * np.abs(np.sin(q[..., 1] * 34 + g)) + .05 * bruit(P, 14, 6)))); d = np.minimum(d, e)
        return d * .85
    M.piece('voiles', dans(voiles, p(293, 510, 740), (.5, .16, .44)), .007, fin=1, relief=.006, rug=.92, source='tout', bump=('toile', 80, .3))
    for k in M.P:
        if k in ('cheveux', 'corps', 'suie', 'crinière'): M.P[k]['plafond'] = .3
    return c, M.peindre(gain=1.5, violet=1.6), {'lueurs': [{'os': 'spine_01', 'p': p(293, 580, 590).tolist()}]}

FACES = {'tete': 1500, 'suie': 3200, 'mains': 1000, 'cheveux': 2000, 'toits': 1700, 'cage': 1100, 'lumieres': 700, 'voiles': 300}

def fabrique():
    from personnages import corps, mac
    c, P, infos = sculpte(corps, mac); return c, vers_blender(P), {}, infos
if __name__ == '__main__':
    from personnages import rendu
    rendu('mere-suie', fabrique, FACES, {'tete': 1.8})
