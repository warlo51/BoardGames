"""Isaure, vitrailliste des Éteints : visage à demi de verre, bras gauche en vitrail, veste cramoisie, bandoulière de plaques de verre, lunettes de soudeuse, lentille taillée. D'après les planches 103 et 119."""
from moulage import *

def sculpte(corps, mac):
    c = corps({**mac(cf_y=.5, af_y=.5, uf_yan=1)}, 0); M = Moule('isaure', c, .00187, 290, 712, 1105); p = M.p
    M.pose([(290, 560, 725), (290, 500, 716), (290, 430, 712), (290, 360, 716), (290, 285, 728), (290, 252, 716), (290, 128, 712)],
           [(302, 298, 722), (372, 318, 742), (432, 425, 752), (496, 525, 728), (532, 640, 690)], [(345, 570, 725), (357, 760, 700), (362, 965, 745), (378, 1030, 640)], main=1.12, tete=1.13, oeil_y=201)
    M.tete([(1638, 372), (1732, 372)], (1682, 460, p(0, 239)[2]), '#c98a63', zone=(.075, .14, .06), cou=.054, cuir='#1c1716'); v, t, C = oeil(c, '#5a3216', '#d9cbbd'); M.ajoute('yeux', v, t, lambda v, n: C, 0, rug=.15, os='head', bump=None)
    ch = M.boudin([(290, 262, 742, 70, 60, 5, 60), (290, 225, 742, 80, 60, 34, 70), (290, 190, 742, 80, 60, 50, 70), (290, 162, 742, 80, 60, 84, 70), (290, 128, 742, 60, 60, 80, 60)], bout=.7)
    e = c.oeil; visage = lambda P: np.maximum(boule(P, A(0, e[1] + .004, e[2] - .03), (.074, .068, .092)), -9)
    M.piece('cheveux', dans(lambda P: creuse(ch(P) - .008 + .014 * (.5 - cailloux(P, .03, 3)[0] / .012).clip(-.5, .5), visage(P), .008), p(290, 190, 735), .24), .005, fin=0, relief=.004, rug=.75, os='head')
    def lunettes(P):
        d = np.full(P.shape[:-1], 9.); R = repere((0, -1, .42))
        for x in (264, 318): o = p(x, 151, 668); d = union(d, creuse(cylindre(P, o - R[:, 2] * .03, o + R[:, 2] * .016, .034), cylindre(P, o + R[:, 2] * .008, o + R[:, 2] * .03, .025))); d = union(d, anneau(P, o + R[:, 2] * .014, R, .031, .006))
        d = union(d, capsule(P, p(280, 151, 660), p(302, 151, 660), .009)); return union(d, np.maximum(np.maximum(ch(P) - .017, np.abs((P[..., 2] - p(0, 152)[2]) + .42 * (P[..., 1] - p(0, 0, 668)[1])) - .012), -(P[..., 1] - p(0, 0, 672)[1])))
    M.piece('lunettes', dans(lunettes, p(290, 165, 725), .2), .0045, fin=1, relief=.001, rug=.45, os='head')
    tronc = M.boudin([(290, 535, 722, 105, 105, 90, 80), (290, 505, 718, 96, 98, 90, 80), (290, 445, 715, 82, 84, 100, 65), (290, 390, 715, 84, 86, 100, 70), (290, 330, 718, 92, 92, 100, 70), (290, 300, 722, 88, 84, 70, 62), (290, 278, 726, 45, 45, 45, 45)], expo=2.2, bout=.25)
    colf = M.col(302, 252, .098, .128, 728, .03)
    M.piece('veste', M.unit_champs([tronc], .02), .0065, fin=1, relief=.008, rug=.8, source='tout', bump=('grain', 60, .18)); M.piece('col', colf, .0055, fin=1, relief=.004, rug=.8, os='spine_03')
    bg = M.boudin([(362, 318, 742, 40, 60), (395, 350, 745, 42, 42), (432, 425, 752, 40, 42), (465, 475, 742, 36, 40), (497, 528, 728, 28, 30)], prof=.95, expo=2.2)
    bd = M.boudin([(212, 318, 742, 60, 36), (185, 370, 745, 40, 42), (150, 432, 752, 42, 44), (112, 478, 742, 38, 40), (88, 512, 732, 30, 34)], prof=.95, expo=2.2)
    M.piece('bras_verre', bg, .006, fin=1, relief=.007, rug=.25, source='tout', bump=None); M.piece('manche', bd, .006, fin=1, relief=.007, rug=.8, source='tout', sans='r', bump=('grain', 60, .18))
    M.mains('mains', plis=(16, 24, 18), garde=.05, fin=2, rug=.5, sans='r'); M.P['mains']['relief'] = .003
    jambe = M.boudin([(344, 500, 725, 56, 62, 72, 70), (345, 600, 728, 52, 60, 72, 56), (348, 670, 715, 52, 60, 62, 55), (352, 760, 715, 50, 50), (360, 860, 730, 50, 50), (365, 940, 742, 50, 50), (376, 1000, 735, 60, 60), (380, 1040, 730, 60, 60)], expo=2.2, bout=(1.3, .15))
    J = M.colonne(jambe, k=.01); M.piece('jambes', J, .0065, fin=1, relief=.007, rug=.8, bump=('grain', 70, .2))
    gen = dans(lambda P: union(boule(P * [1, 1, 1], p(358, 768, 664), (.066, .03, .07)), boule(P, p(222, 768, 664), (.066, .03, .07))), p(290, 768, 668), (.24, .06, .1)); M.piece('genoux', gen, .006, fin=1, relief=.003, rug=.6)
    # plaques de verre de la bandoulière, sangle, ceinture
    L = [(247, 338, -18, 40, 24), (258, 362, -28, 44, 26), (268, 380, -35, 36, 24), (284, 398, -38, 36, 28), (300, 418, -40, 34, 26), (318, 437, -45, 34, 34)]; avant = lambda x, y: p(x, y)[:, None]
    tv = M.P['veste']['v']
    def devant(x, y): q = p(x, y); i = np.argmin(np.hypot(tv[:, 0] - q[0], tv[:, 2] - q[2]) + 9 * (tv[:, 1] > .0)); return tv[i]
    def plaques(P):
        d = np.full(P.shape[:-1], 9.)
        for x, y, a, w, h in L: a = np.radians(a); R = np.stack([A(np.cos(a), 0, np.sin(a)), A(0, 1, 0), A(-np.sin(a), 0, np.cos(a))], 1) @ s_incline; d = union(d, boite(P, devant(x, y) + A(0, -.012, 0), (w * M.m * 1.05, .02, h * M.m * 1.1), R, .004))
        return d
    q = np.radians(14); s_incline = np.array([[1, 0, 0], [0, np.cos(q), -np.sin(q)], [0, np.sin(q), np.cos(q)]])
    M.piece('plaques', dans(plaques, p(285, 388, 640), (.11, .12, .16)), .0045, fin=1, relief=.002, rug=.25, bump=None, source='tout', lis=0)
    M.piece('sangle', M.sangle(tronc, M.ligne((212, 290), (375, 470)), .05, .009), .0055, fin=1, relief=.002, rug=.65, source='tout')
    # lentille taillée, planche 119
    S = Moule('lentille', c, .00072, 670, 1255, 0, 830); S.dos_miroir = True
    S.piece('arme', S.unit_champs([S.boudin([(670, 1065, 1255), (670, 1000, 1255), (670, 930, 1255), (670, 760, 1255), (670, 740, 1255), (670, 690, 1255)], prof=.8, expo=2.1, n=90)], .004), .004, fin=1, relief=.002, rug=.4, metal=.6)
    S.piece('verre', S.unit_champs([S.boudin([(670, 690, 1255), (670, 580, 1255), (670, 470, 1255), (670, 300, 1255), (670, 60, 1255)], prof=.2, expo=1.5, n=120, doux_=.8), dans(lambda P: boule(P, S.p(670, 405, 1300), (.056, .045, .056)), S.p(670, 405, 1300), .07)], .002), .005, fin=1, relief=.003, rug=.2, bump=None); M.arme(S)
    return c, M.peindre(), {}

FACES = {'tete': 1900, 'yeux': 100, 'cheveux': 1500, 'lunettes': 500, 'veste': 1500, 'col': 350, 'bras_verre': 700, 'manche': 550, 'mains': 1500, 'jambes': 1900, 'genoux': 200, 'plaques': 300, 'sangle': 260, 'arme': 350, 'verre': 400}
def fabrique():
    from personnages import corps, mac
    c, P, infos = sculpte(corps, mac); return c, vers_blender(P), {}, infos
if __name__ == '__main__':
    from personnages import rendu
    rendu('isaure', fabrique, FACES, {'tete': 1.8, 'yeux': 2, 'plaques': 1.3})
