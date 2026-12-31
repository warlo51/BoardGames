"""Le Conduit, cheminée vivante des Éteints : large gueule de braise violette, souche de briques noires sur le dos, longs bras noueux. D'après la planche 112."""
from moulage import *

def sculpte(corps, mac):
    c = corps(mac(um_yxn=.6, um_yan=.4), 0); M = Moule('conduit', c, .00235, 290, 725, 1108); p = M.p
    M.pose([(290, 565, 728), (290, 505, 724), (290, 440, 720), (290, 375, 716), (288, 310, 700), (285, 290, 650), (285, 172, 600)],
           [(308, 295, 712), (398, 292, 720), (452, 440, 772), (500, 570, 702), (512, 725, 668)], [(335, 600, 730), (374, 780, 686), (372, 965, 752), (410, 1030, 640)], main=1.45, tete=1.)
    tronc = M.boudin([(290, 615, 730, 60, 60, 60, 55), (290, 570, 728, 78, 80, 62, 60), (290, 500, 722, 68, 74, 60, 58), (290, 430, 718, 78, 82, 58, 58), (290, 350, 716, 92, 92, 55, 60), (290, 300, 716, 92, 92, 52, 60)], expo=2.2, bout=.4)
    bras = M.boudin([(385, 282, 720, 40, 40), (412, 330, 728, 40, 40), (435, 400, 752, 36, 40), (458, 445, 772, 38, 40), (478, 510, 740, 34, 38), (505, 580, 700, 32, 40)], prof=1., expo=2.)
    jambe = M.boudin([(338, 590, 732, 46, 48, 60, 58), (355, 690, 712, 42, 46, 50, 50), (374, 785, 690, 44, 44, 45, 45), (375, 850, 712, 42, 42, 50, 55), (374, 930, 740, 42, 42), (376, 970, 745, 46, 46, 55, 50), (392, 1002, 710, 65, 65), (396, 1040, 700, 65, 65)], expo=2.1, bout=(1.3, .15))
    M.piece('suie', M.trou(M.unit_champs([M.bougies([([p(290, 318, 735), p(288, 285, 690), p(285, 262, 620)], [.13, .12, .11])]), tronc, bras, M.miroir(bras), M.colonne(jambe, k=.012)], .02), p(292, 380, 660), (.115, .085, .115)), .0065, fin=1, relief=.012, rug=.92, source='corps', bump=('grain', 70, .35))
    M.moufles((.021, .017), .031, plis=(24, 34, 30), bouts=.25, relief=.005, fin=1, rug=.92, bump=('grain', 70, .3))
    o = p(284, 246, 588); r = A(83, 84, 78) * M.m; mz = p(0, 272)[2]
    def tete(P):
        d = boule(P, o, r) + .004 * bruit(P, 14, 5); d = np.minimum(d, 9); q = P - A(o[0], o[1], mz); ouv = np.abs(q[..., 2] - .06 * q[..., 0] ** 2 / .1) - .011 - .05 * np.clip(-q[..., 1] / .2, 0, 1) - .0; d = creuse(d, np.maximum(ouv, q[..., 1] + .01), .012); levre = np.abs(boule(P, o, r) + .004) - .012
        return union(d, np.maximum(np.abs(np.abs(q[..., 2]) - .03 - .045 * np.clip(-q[..., 1] / .2, 0, 1)) - .012, np.maximum(levre, q[..., 1] + .02)), .012)
    M.piece('tete', dans(tete, o, r + .04), .006, fin=1, relief=.006, rug=.85, os='head', bump=('grain', 80, .35))
    M.piece('braise', dans(lambda P: np.maximum(boule(P, o, r * .86), np.abs(P[..., 2] - mz) - .045) + .014 * bruit(P, 34, 3), o, r), .007, C=lambda v, n: mele(mele(np.tile(teinte('#5b1fd0'), (len(v), 1)), '#c08bff', doux((bruit(v, 45, 6) + .05) * 2.4)), '#1c0836', doux((bruit(v, 30, 9) - .1) * 3)), rug=.5, os='head', bump=None)
    # souche : assises de briques décalées, conduit creux, bord ébréché
    b0, b1 = p(188, 452, 698), p(394, 117, 842); mi, di = (b0 + b1) / 2, b1 - b0; as_ = 33.5 * M.m
    def souche(P):
        q = P - A(mi[0], mi[1], b0[2]); k = np.floor(q[..., 2] / as_); f = q[..., 2] / as_ - k; g = np.abs(f - .5) - .42; jeu = np.sin(k * 12.9898) * .006; bx = q[..., 0] / .16 + .5 * (k % 2); by = q[..., 1] / .16 + .5 * (k % 2); jx, jy = np.abs(bx - np.floor(bx) - .5), np.abs(by - np.floor(by) - .5)
        d = boite(P, A(mi[0], mi[1], mi[2]), di, rond=.012) + jeu; bord = np.where(np.abs(q[..., 0]) / di[0] > np.abs(q[..., 1]) / di[1], jy, jx); d = d + .011 * doux((np.maximum(g, 0)) / .06) + .009 * doux((bord - .44) / .05) + .003 * bruit(P, 30, 2)
        return creuse(d, boite(P, A(mi[0], mi[1], b1[2]), (di[0] * .6, di[1] * .56, .5), rond=.02), .006)
    M.piece('souche', dans(souche, mi, np.abs(di) / 2 + .02), .0065, fin=1, relief=.005, rug=.92, os='spine_03', bump=('grain', 50, .35))
    return c, M.peindre(gain=1.35, violet=1.7), {}

FACES = {'suie': 3200, 'mains': 1100, 'tete': 900, 'braise': 260, 'souche': 1500}

def fabrique():
    from personnages import corps, mac
    c, P, infos = sculpte(corps, mac); return c, vers_blender(P), {}, infos
if __name__ == '__main__':
    from personnages import rendu
    rendu('conduit', fabrique, FACES, {'tete': 1.4, 'braise': 1.3})
