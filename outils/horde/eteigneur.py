"""L'Éteigneur, souffleur de lumières des Éteints : crâne lisse au museau rond, veste grise, joug chargé de lanternes mortes, cloche de cuivre à la place de la main droite. D'après la planche 110."""
from moulage import *

def sculpte(corps, mac):
    c = corps(mac(um_yxn=.6, um_oan=.4), 0); M = Moule('eteigneur', c, .0023, 287, 735, 1110); p = M.p
    M.pose([(287, 535, 745), (287, 475, 742), (287, 405, 732), (287, 330, 718), (285, 245, 680), (272, 215, 610), (268, 127, 595)],
           [(305, 258, 705), (370, 278, 718), (415, 455, 742), (450, 610, 712), (428, 785, 690)], [(325, 555, 745), (348, 775, 728), (355, 950, 755), (385, 1030, 650)], bras_r=[(268, 258, 705), (180, 278, 718), (136, 455, 742), (115, 615, 705), (112, 700, 698)], tete=1.2, main=1.35)
    tronc = M.boudin([(287, 585, 742, 78, 78, 60, 62), (287, 520, 742, 76, 78, 65, 62), (287, 480, 735, 82, 82, 80, 75), (287, 420, 725, 78, 78, 75, 75), (287, 340, 712, 82, 82, 72, 85), (287, 290, 705, 108, 108, 68, 70), (287, 255, 700, 98, 98, 55, 55), (287, 228, 695, 50, 50, 45, 45)], expo=2.2, bout=.3)
    bg = M.boudin([(362, 275, 716, 40, 40), (382, 340, 726, 34, 40), (412, 440, 742, 36, 40), (430, 520, 730, 34, 38), (450, 605, 712, 30, 32)], prof=1., expo=2.1); bd = M.boudin([(190, 275, 716, 40, 40), (168, 340, 726, 40, 34), (138, 440, 742, 38, 36), (125, 530, 728, 34, 34), (115, 612, 705, 30, 30), (112, 670, 698, 28, 28)], prof=1., expo=2.1)
    jambe = M.boudin([(325, 545, 745, 48, 50, 62, 62), (335, 650, 738, 46, 48, 52, 62), (350, 770, 732, 44, 44, 38, 38), (355, 890, 742, 44, 44, 30, 40), (357, 910, 745, 44, 44, 35, 40), (358, 950, 750, 46, 46, 50, 50), (372, 990, 728, 60, 60, 110, 70), (378, 1040, 708, 60, 60)], expo=2.1, bout=(1.3, .15))
    M.piece('suie', M.unit_champs([M.colonne(jambe, k=.012), dans(lambda P: tronc(P) + .01, (tronc.boite[0] + tronc.boite[1]) / 2, (tronc.boite[1] - tronc.boite[0]) / 2)], .02), .0065, fin=1, relief=.012, rug=.92, source='tout', bump=('grain', 70, .35))
    ourlet = lambda P: p(0, 492)[2] - P[..., 2] + .035 * bruit(P * [1, 1, 0], 26, 4) - .05 * np.where(P[..., 1] < p(0, 0, 712)[1], doux((np.abs(P[..., 0]) - .08) / .1), 0)
    devant = lambda P: np.where(P[..., 1] < p(0, 0, 712)[1], np.interp(P[..., 2], [p(0, y)[2] for y in (500, 420, 345, 250)], [.09, .028, .105, .075]) - np.abs(P[..., 0]), -9)
    M.piece('veste', M.unit_champs([M.coque(tronc, .008, lambda P: np.maximum(ourlet(P), devant(P)))], .01), .006, fin=1, relief=.007, rug=.85, source='tout', bump=('toile', 90, .25))
    M.piece('bras', bg, .006, fin=1, relief=.009, rug=.88, source='tout'); M.piece('bras_cloche', bd, .006, fin=1, relief=.009, rug=.88, source='tout', sans='r')
    M.piece('col', M.col(305, 212, .135, .15, 698, .07, -.12, .007, .1), .006, fin=1, relief=.004, rug=.85, os='spine_03')
    M.moufles((.017, .012), .024, plis=(14, 20, 14), cotes='l', bouts=.3, sans='lr', relief=.004, fin=1, rug=.9, bump=('grain', 70, .3))
    def tete(P):
        d = union(boule(P, p(268, 180, 600), (.106, .118, .122)), boule(P, p(265, 230, 562), (.075, .085, .085)), .05); d = union(d, chaine(P, [p(272, 225, 620), p(284, 262, 685)], [.062, .075]), .03); o = p(262, 222, 526); d = union(d, anneau(P, o, repere((0, 1, 0)), .024, .014), .014); return creuse(d, capsule(P, o - A(0, .06, 0), o + A(0, .04, 0), .014), .004)
    M.piece('tete', dans(tete, p(272, 195, 605), (.15, .24, .2)), .006, fin=1, relief=.005, rug=.7, os='head', bump=('grain', 90, .3))
    ax = unit(p(103, 885, 668) - p(113, 676, 697)); R = repere(-ax, (1, 0, 0)); o = p(103, 885, 668); h = lambda y: (885 - y) * M.m
    def cloche(P): d = tourne(P, o, R, [(h(y), r * M.m) for y, r in ((893, 82), (875, 84), (850, 70), (800, 61), (740, 57), (715, 48), (700, 30), (692, 24), (685, 28), (674, 27))], .008) + .004 * bruit(P, 16, 5); return creuse(d, tourne(P, o - R[:, 2] * .02, R, [(0, .175), (.06, .15), (.3, .11), (.38, .05)]), .004)
    M.piece('cloche', dans(cloche, p(107, 785, 680), (.24, .24, .32)), .0065, fin=1, relief=.004, rug=.4, metal=.75, os='hand_r', sans='r')
    B = [p(x, y, 795) for x, y in ((34, 186), (150, 190), (290, 192), (400, 190), (502, 188))]; M.piece('joug', M.bougies([(B, [.022, .026, .026, .025, .022])]), .006, fin=1, relief=.005, rug=.85, os='spine_03')
    L = [p(80, 262, 795), p(458, 262, 795), p(385, 218, 690), p(272, 262, 832)]
    prof = [(-.225, .055), (-.215, .062), (-.2, .05), (-.185, .046), (-.11, .056), (-.04, .046), (-.02, .06), (-.008, .05), (0, .02)]
    def lanternes(P):
        d = 9 + 0 * P[..., 0]
        for i, q in enumerate(L):
            d = np.minimum(d, tourne(P, q, np.eye(3), prof, .003)); b = A(q[0], B[0][1] if i != 3 else B[0][1] + .02, B[1][2]); d = union(d, capsule(P, q, b if i != 2 else q + A(0, .03, .08), .012) + .003 * np.sin(P[..., 2] * 230), .004)
            for k in range(6): a = k * np.pi / 3; e = A(np.cos(a), np.sin(a), 0); d = np.minimum(d, chaine(P, [q + e * .05 - A(0, 0, .19), q + e * .064 - A(0, 0, .11), q + e * .05 - A(0, 0, .03)], .006))
            if i != 2: d = union(d, anneau(P, A(q[0], B[0][1], B[1][2]), repere((1, 0, 0), (0, 1, 0)), .029, .012), .003)
        return d
    M.piece('lanternes', dans(lanternes, p(270, 262, 765), (.52, .22, .24)), .006, fin=1, relief=.003, rug=.45, metal=.3, os='spine_03', mini=0, sans='lr')
    return c, M.peindre(gain=1.35, violet=1.8, bande=(655, 905), libre=905), {}

FACES = {'suie': 1900, 'veste': 1100, 'bras': 450, 'bras_cloche': 500, 'col': 260, 'mains': 600, 'tete': 800, 'cloche': 600, 'joug': 160, 'lanternes': 1500}

def fabrique():
    from personnages import corps, mac
    c, P, infos = sculpte(corps, mac); return c, vers_blender(P), {}, infos
if __name__ == '__main__':
    from personnages import rendu
    rendu('eteigneur', fabrique, FACES, {'tete': 1.4})
