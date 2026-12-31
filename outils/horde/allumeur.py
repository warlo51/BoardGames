"""L'Allumeur Noir, boss des Éteints : tête de réverbère où brûle une flamme violette, col montant doublé d'orange, long manteau fendu, lanterne d'épaule dorée, mains couvertes de cendre. D'après la planche 114."""
from moulage import *

def sculpte(corps, mac):
    c = corps(mac(um_yan=.8, um_yxn=.2), 0); M = Moule('allumeur', c, .00245, 293, 705, 1105); p = M.p
    M.pose([(293, 600, 705), (293, 530, 705), (293, 460, 705), (293, 390, 710), (293, 325, 700), (293, 290, 695), (293, 112, 697)],
           [(310, 330, 710), (396, 345, 738), (446, 445, 748), (506, 570, 712), (526, 700, 690)], [(335, 625, 710), (350, 800, 715), (374, 960, 742), (390, 1030, 640)], main=1.25, tete=1.)
    tronc = M.boudin([(293, 640, 712, 84, 84, 55, 80), (293, 590, 708, 84, 84, 55, 78), (293, 500, 706, 80, 82, 55, 80), (293, 430, 708, 88, 90, 58, 82), (293, 360, 712, 100, 100, 58, 76), (293, 325, 712, 100, 100, 46, 68), (293, 305, 710, 50, 50, 40, 50)], expo=2.4, bout=.3)
    bras = M.boudin([(384, 335, 732, 44, 44), (404, 370, 740, 44, 44), (446, 445, 748, 40, 44), (478, 495, 735, 40, 44), (500, 535, 722, 44, 48), (508, 560, 716, 44, 46)], prof=1., expo=2.1, bout=.2); brd = M.boudin([(204, 335, 732, 44, 44), (182, 370, 740, 44, 44), (140, 445, 748, 44, 40), (108, 495, 735, 44, 40), (86, 535, 722, 48, 44), (78, 560, 716, 46, 44)], prof=1., expo=2.1, bout=.2)
    M.piece('tronc', M.trou(M.unit_champs([tronc], .02), p(293, 400, 640), (.12, .1, .13)), .0065, fin=1, relief=.009, rug=.88, source='tout', bump=('grain', 60, .3))
    M.piece('manche', bras, .0065, fin=1, relief=.009, rug=.88, source='tout', bump=('grain', 60, .3)); M.piece('manche2', brd, .0065, fin=1, relief=.009, rug=.88, source='tout', sans='r', bump=('grain', 60, .3))
    M.mains('mains', plis=(18, 26, 20), prise=False, garde=.05, fin=2, rug=.9); M.P['mains']['relief'] = .005
    jambe = M.boudin([(340, 600, 710, 50, 55, 55, 62), (345, 700, 712, 48, 56, 50, 55), (352, 800, 716, 48, 52, 48, 52), (362, 890, 730, 50, 50, 50, 50), (370, 945, 740, 50, 50, 50, 50), (382, 985, 725, 62, 62), (386, 1010, 700, 62, 62), (386, 1040, 700, 62, 62)], expo=2.2, bout=(1.3, .15))
    M.piece('jambes', M.colonne(jambe, k=.006), .0065, fin=1, relief=.01, rug=.88, source='corps', sans='', bande=(560, 900), bump=('grain', 60, .3))
    # pans du manteau : cloche creuse, ouverte devant, fendue trois fois derrière, ourlet en pointes
    cy = p(0, 0, 712)[1]; ys_ = [560, 640, 720, 800, 880, 960]; rx = np.interp; Rx = [88, 104, 128, 156, 182, 198]; Ry = [70, 74, 80, 92, 112, 130]
    def pans(P):
        x, y, z = P[..., 0], P[..., 1] - cy, P[..., 2]; h = M.sol - z / M.m; a = np.interp(h, ys_, Rx) * M.m; b = np.interp(h, ys_, Ry) * M.m; b = np.where(y < 0, np.minimum(b, 66 * M.m), b); th = np.abs(np.arctan2(x / a, -y / b)); r = np.hypot(x / a, y / b); d = np.abs((r - 1) * np.minimum(a, b) + .012 * np.sin(th * 7) * np.clip((h - 600) / 300, 0, 1)) - .011
        devant = np.interp(h, [560, 700, 960], [.75, .82, 1.0]); f1 = np.abs(th - 1.95) - np.clip((h - 610) / 350, 0, 1) * .13; f2 = np.abs(th - 2.62) - np.clip((h - 610) / 350, 0, 1) * .12
        s = (th - np.where(th < 1.95, 1.4, np.where(th < 2.62, 2.28, 2.9))) ; ourlet = np.where(th < 1.95, 895 + 62 * np.clip(1 - (th - devant) / .5, 0, 1), 905 + 50 * np.clip(np.abs(s) * 2.6, 0, 1))
        return smax(d, np.maximum(np.maximum((h - ourlet) * M.m, (585 - h) * M.m), np.maximum((devant - th) * a, np.maximum(np.where(h > 610, -f1 * a, -9), np.where(h > 610, -f2 * a, -9)))) * .8, .004)
    M.piece('manteau', dans(pans, p(293, 770, 712), (.52, .36, .5)), .007, fin=1, relief=.007, rug=.88, source='tout', jupe=.8, sansmain=1, lissew=3, bande=(560, 735), bump=('grain', 60, .3))
    # col : dehors noir, dedans orange
    zc0, zc1 = p(0, 345)[2], p(0, 243)[2]; cc = p(0, 0, 716)[1]
    def col(P): x, y, z = P[..., 0], P[..., 1] - cc, P[..., 2]; t = np.clip((z - zc0) / (zc1 - zc0), 0, 1.1); d = np.abs(np.hypot(x, y * 1.05) - .13 - .115 * t ** 1.4) - .011; th = np.abs(np.arctan2(x, -y)); return smax(d, np.maximum(np.maximum(zc0 - z, z - zc1 - .05 * np.cos(th) * -1 - .03 * (np.abs(th - 1.25) < .3) * 0), (.55 + .35 * t - th) * .17), .006)
    def ccol(v, n): x, y = v[:, 0], v[:, 1] - cc; ded = doux((-(n[:, 0] * x + n[:, 1] * y) / np.hypot(x, y) - .1) / .3); C = patine(v, n, teinte('#24222a'), 5, 1.6); O = mele(patine(v, n, teinte('#c98222'), 6, 1.6), '#3b2412', doux(bruit(v, 28, 7) * 2 - .2) * .8); return C + (O - C) * ded[:, None]
    M.piece('col', dans(col, p(293, 290, 716), (.3, .3, .2)), .006, fin=1, C=ccol, rug=.8, os='spine_03', bump=('grain', 60, .25))
    # tête-lanterne à huit pans
    o = p(293, 350, 697); h_ = lambda y: (350 - y) * M.m; pan = lambda P: 1 - .03 * (np.abs(((np.arctan2(P[..., 0] - o[0], -(P[..., 1] - o[1])) / (np.pi / 4)) % 1) - .5) * 2 - .3)
    pr = [(h_(y), r * M.m) for y, r in ((352, 44), (338, 48), (322, 62), (308, 63), (288, 48), (276, 43), (268, 46), (262, 42), (158, 61), (153, 72), (146, 74), (140, 66), (134, 46), (124, 38), (116, 26), (111, 6))]
    M.piece('lanterne', dans(lambda P: tourne((P - o) / pan(P)[..., None] * A(1, 1, 0) + (P - o) * A(0, 0, 1), A(0, 0, 0), np.eye(3), pr, .004), p(293, 232, 697), (.2, .2, .31)), .0055, fin=1, relief=.004, rug=.4, metal=.35, os='head')
    oe = p(443, 335, 748); ax = unit(A(.22, 0, 1)); L = repere(ax, (0, -1, 0))
    def epaule(P):
        d = tourne(P, oe, L, [(-.15, .05), (-.14, .078), (-.12, .082), (-.1, .07), (-.03, .088), (0, .108), (.02, .112), (.035, .1), (.05, .088), (.085, .06), (.105, .022), (.12, .03), (.132, .02), (.16, .014), (.185, .003)], .004)
        for i in range(8): a = i * np.pi / 4 + .2; w = L @ A(np.cos(a), np.sin(a), 0); d = union(d, capsule(P, oe + w * .082 - ax * .12, oe + w * .104 + ax * .0, .011), .003)
        d = union(d, smax(np.abs(boule(P, p(395, 335, 740), (.09, .13, .15))) - .01, p(398, 0)[0] - .03 - P[..., 0] , .005), .005); return union(d, boite(P, p(455, 418, 748), (.05, .09, .09), L, .012), .006)
    M.piece('epaule', dans(epaule, oe, (.2, .2, .27)), .006, fin=1, relief=.004, rug=.35, metal=.7, os='upperarm_l')
    for k in ('manteau', 'jambes', 'tronc'): M.P[k]['plafond'] = .16
    return c, M.peindre(gain=1.4, violet=1.6), {'lueurs': [{'os': 'head', 'p': p(293, 230, 640).tolist()}]}

FACES = {'tronc': 1500, 'manche': 500, 'manche2': 500, 'mains': 1500, 'jambes': 1300, 'manteau': 1500, 'col': 420, 'lanterne': 1000, 'epaule': 900}

def fabrique():
    from personnages import corps, mac
    c, P, infos = sculpte(corps, mac); return c, vers_blender(P), {}, infos
if __name__ == '__main__':
    from personnages import rendu
    rendu('allumeur', fabrique, FACES, {'lanterne': 1.3})
