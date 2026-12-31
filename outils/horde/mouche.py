"""Le Mouché, l'Éteint le plus nombreux : coquille de suie craquelée, tête de mouchoir qui pend, trou dans la poitrine où reste une mèche morte, chemise en lambeaux. D'après la planche 107."""
from moulage import *

def sculpte(corps, mac):
    c = corps(mac(cm_y=.5, cm_o=.5, um_yna=.6, um_ona=.4), 0); M = Moule('mouche', c, .0019, 290, 725, 1108); p = M.p
    M.pose([(290, 575, 722), (290, 505, 725), (290, 435, 728), (290, 355, 735), (288, 250, 712), (272, 222, 655), (258, 126, 605)],
           [(304, 275, 728), (382, 296, 738), (446, 432, 752), (508, 550, 722), (524, 695, 690)], [(338, 595, 718), (356, 765, 715), (370, 965, 745), (390, 1030, 640)], main=1.3, tete=1.1)
    tronc = M.boudin([(290, 575, 722, 84, 86, 65, 65), (290, 520, 722, 78, 80, 75, 72), (290, 450, 724, 74, 86, 85, 78), (290, 380, 726, 82, 84, 70, 78), (290, 310, 728, 100, 100, 70, 74), (290, 270, 725, 98, 98, 55, 58), (290, 240, 720, 42, 42, 42, 42)], expo=2.2, bout=.35)
    bras = M.boudin([(372, 290, 735, 40, 40), (396, 330, 742, 36, 34), (424, 390, 750, 32, 32), (448, 440, 752, 32, 32), (480, 495, 740, 32, 34), (508, 552, 722, 34, 34)], prof=1., expo=2.); brd = M.boudin([(208, 290, 735, 40, 40), (184, 330, 742, 34, 30), (156, 390, 750, 32, 30), (132, 440, 752, 32, 32), (100, 495, 740, 34, 32), (72, 552, 722, 34, 34)], prof=1., expo=2.)
    cou = M.bougies([([p(264, 180, 632), p(276, 208, 668), p(288, 245, 715)], [.055, .05, .07])]); ep = M.bougies([([p(205, 275, 735), p(290, 255, 740), p(375, 275, 735)], [.07, .07, .07])])
    f_ = p(292, 356, 655); tr = M.trou(M.unit_champs([tronc, cou, ep], .03), f_, (.092, .09, .092))
    M.piece('suie', tr, .006, fin=1, relief=.012, rug=.92, source='tout', bump=('grain', 70, .35)); M.piece('bras', M.unit_champs([bras], 0), .006, fin=1, relief=.011, rug=.92, source='tout', bump=('grain', 70, .35)); M.piece('bras2', M.unit_champs([brd], 0), .006, fin=1, relief=.011, rug=.92, source='tout', sans='r', bump=('grain', 70, .35))
    M.moufles((.0165, .0125), .025, plis=(12, 24, 22), bouts=.2, relief=.005, fin=1, rug=.92, bump=('grain', 70, .3))
    b = f_ + A(-.006, .062, .0); q = [b + A(x, 0, z) * .001 for x, z in ((24, 26), (10, 36), (-9, 30), (-12, 14), (4, 2), (17, -12), (10, -28), (-10, -33), (-24, -24))]
    M.piece('meche', dans(lambda P: chaine(P, q, [.007, .009, .0095, .0095, .0095, .0095, .009, .008, .006], .004) + .0025 * np.sin(P[..., 2] * 500 + P[..., 0] * 400), b, .05), .0035, C=lambda v, n: mele(patine(v, n, teinte('#5a4838'), 3, 1.5), '#a88a6c', n[:, 2] * .4), rug=.9, os='spine_03', lis=0)
    def tete(P):
        d = union(boule(P, p(258, 170, 600), (.083, .1, .087)), chaine(P, [p(252, 185, 595), p(232, 225, 575), p(214, 268, 566)], [.082, .068, .056], .015), .03)
        for x, y, s in ((217, 203, 546), (249, 212, 548)): d = creuse(d, boule(P, p(x, y, s), (.017, .035, .02)), .008)
        return d + .003 * bruit(P, 34, 7)
    M.piece('tete', dans(tete, p(240, 205, 590), (.17, .16, .2)), .0055, fin=1, relief=.006, rug=.88, os='head', bump=('grain', 60, .4))
    # chemise en lambeaux : pans creux sous la taille, manches déchirées
    pan = M.boudin([(290, 640, 722, 104, 104, 72, 75), (290, 570, 722, 104, 110, 76, 74), (290, 500, 722, 92, 106, 80, 74), (290, 440, 724, 78, 100, 80, 76)], expo=2.2, bout=.1)
    def coupe(P):
        th = np.arctan2(P[..., 0], -(P[..., 1] - p(0, 0, 722)[1])); dent = 30 * np.abs(((th * 2.6 + .7 * np.sin(th * 5)) % 1) * 2 - 1) + 14 * np.sin(th * 9); h = M.sol - P[..., 2] / M.m
        bas = np.where(np.abs(th) < 1.5, np.where(th > .1, 575, 520 + 45 * (th < -.7)), np.where(th > 0, 590, 520 + 90 * (np.abs(th) > 2.6))); av = np.where(np.abs(th) < 1.5, .3 - np.abs(th + .22), -9)
        return np.maximum(np.maximum((h - bas + dent * .8) * M.m, (455 - h) * M.m), av * .15)
    M.piece('chemise', M.coque(pan, .007, coupe), .0055, fin=1, relief=.006, rug=.9, source='tout', jupe=.5, sansmain=1, mini=.04, bande=(530, 710), bump=('toile', 90, .25))
    def lambeaux(P):
        d = np.full(P.shape[:-1], 9.)
        for x0, y0, x1, y1, w, s in ((398, 335, 415, 490, .05, 742), (425, 370, 452, 462, .045, 748), (182, 350, 175, 515, .05, 742), (165, 385, 160, 465, .04, 748)):
            a, b_ = p(x0, y0, s), p(x1, y1, s); u = b_ - a; L = np.linalg.norm(u); u = u / L; q = P - a; t = q @ u; n = A(-u[2], 0, u[0]); k = np.clip(t / L, 0, 1); e = np.maximum(np.abs(q @ n - .008 * np.sin(q[..., 1] * 60 + 9 * k)) - .008, np.maximum(np.abs(q[..., 1]) - w * (1.25 - k * .9) + .012 * np.sin(t * 90), np.maximum(-t, t - L))); d = np.minimum(d, e)
        return d * .85
    M.piece('lambeaux', dans(lambeaux, p(300, 420, 745), (.32, .1, .22)), .005, fin=1, relief=.004, rug=.9, source='tout', bump=('toile', 90, .25), mini=0)
    jambe = M.boudin([(340, 570, 720, 50, 54, 60, 62), (344, 660, 716, 48, 54, 55, 55), (354, 760, 715, 50, 54, 50, 52), (362, 850, 728, 50, 56, 50, 58), (370, 930, 738, 54, 64, 55, 60), (382, 985, 715, 66, 66), (390, 1012, 695, 66, 66), (390, 1040, 695, 66, 66)], expo=2.2, bout=(1.3, .15))
    jr = M.boudin([(240, 570, 720, 54, 50, 60, 62), (236, 660, 716, 54, 48, 55, 55), (226, 760, 715, 54, 50, 50, 52), (228, 850, 728, 56, 50, 50, 58), (220, 930, 738, 64, 54, 55, 60), (206, 985, 715, 68, 68), (200, 1012, 695, 68, 68), (200, 1040, 695, 68, 68)], expo=2.2, bout=(1.3, .15)); J = M.unit_champs([jambe, jr], .008)
    M.piece('jambes', dans(lambda P: np.maximum(J(P), .002 - P[..., 2]), (J.boite[0] + J.boite[1]) / 2, (J.boite[1] - J.boite[0]) / 2), .006, fin=1, relief=.012, rug=.88, source='corps', bande=(560, 712), bump=('grain', 60, .3))
    return c, M.peindre(gain=1.3, violet=1.7), {}

FACES = {'suie': 1500, 'bras': 420, 'bras2': 420, 'mains': 700, 'meche': 100, 'tete': 550, 'chemise': 600, 'lambeaux': 300, 'jambes': 1900}

def fabrique():
    from personnages import corps, mac
    c, P, infos = sculpte(corps, mac); return c, vers_blender(P), {}, infos
if __name__ == '__main__':
    from personnages import rendu
    rendu('mouche', fabrique, FACES, {'tete': 1.4, 'meche': 1.3})
