"""Grimaud, le blaireau ramoneur des Éteints : grosse patte, casquette, écharpe rayée, gilet bleu, corde en bandoulière, hérisson de fer. D'après les planches 104 et 120."""
from moulage import *

def sculpte(corps, mac):
    c = corps(mac(um_yxx=.7, um_yxa=.3), 0); M = Moule('grimaud', c, .00182, 290, 715, 1105); p = M.p
    M.pose([(290, 585, 722), (290, 525, 718), (290, 450, 716), (290, 375, 722), (290, 300, 728), (290, 268, 712), (290, 125, 705)],
           [(306, 315, 730), (412, 342, 750), (460, 470, 755), (494, 592, 738), (508, 685, 690)], [(345, 605, 718), (362, 790, 700), (365, 975, 738), (395, 1030, 610)], main=1.5, tete=1.2, pied=1.4)
    crane = M.boudin([(288, 290, 725, 70, 70, 55, 60), (288, 235, 720, 95, 95, 52, 72), (288, 195, 718, 78, 78, 60, 70), (288, 140, 715, 60, 60, 60, 60)], expo=2.1)
    def tete(P):
        d = crane(P); d = union(d, chaine(P, [p(287, 215, 690), p(286, 240, 640), p(286, 258, 598)], [.085, .062, .036], .01), .035); d = union(d, boule(P, p(286, 254, 583), (.034, .024, .028)), .004)
        for x, s in ((212, -1), (364, 1)): d = union(d, creuse(boule(P, p(x, 165, 715), (.034, .022, .045)), boule(P, p(x + s * 2, 168, 702), (.022, .016, .032)), .006), .01)
        for x in (252, 316): d = creuse(d, boule(P, p(x, 217, 634), (.016, .02, .011)), .008)
        return d
    M.piece('tete', dans(tete, p(288, 215, 690), (.22, .27, .2)), .0055, fin=1, relief=.006, rug=.85, os='head', bump=('grain', 90, .3))
    M.piece('yeux', dans(lambda P: union(boule(P, p(252, 217, 640), .013), boule(P, p(316, 217, 640), .013)), p(284, 217, 640), (.08, .03, .03)), .0035, C=lambda v, n: mele(np.tile(teinte('#7a4a20'), (len(v), 1)), '#0a0605', doux((-n[:, 1] - .8) * 9)), rug=.15, os='head', bump=None, lis=0)
    R = repere((0, .04, 1)); cap = lambda P: smax(boule(P, p(281, 164, 698), (.126, .158, .08), R), -(P - p(281, 181, 700)) @ R[:, 2], .02)
    def casquette(P): q = P - p(281, 180, 640); return union(cap(P), smax(np.abs(q[..., 2] - .12 * q[..., 1] + 2.4 * q[..., 0] ** 2) - .008, np.hypot(q[..., 0], q[..., 1] * .8 - .02) - .1, .006), .012)
    M.piece('casquette', dans(casquette, p(281, 150, 695), (.16, .2, .11)), .0055, fin=1, relief=.006, rug=.75, os='head', bump=('grain', 60, .2))
    echarpe = M.boudin([(290, 312, 722, 90, 92, 85, 75), (290, 275, 725, 100, 100, 72, 82), (290, 240, 730, 92, 92, 50, 75)], bout=.7)
    def noeud(P): y0 = p(0, 0, 625)[1]; return union(boule(P, p(278, 312, 640), (.05, .035, .04)), smax(boite(P, p(306, 352, 632), (.1, .03, .16), rond=.012), -9, .01) + .003 * np.sin(P[..., 2] * 160), .02)
    M.piece('echarpe', M.unit_champs([echarpe, dans(noeud, p(300, 340, 632), (.1, .07, .13))], .015), .006, fin=1, relief=.006, rug=.9, os='spine_03', bump=('grain', 70, .3))
    tronc = M.boudin([(290, 580, 718, 128, 126, 110, 105), (290, 520, 716, 124, 126, 110, 105), (290, 440, 714, 112, 114, 112, 100), (290, 370, 716, 116, 118, 110, 98), (290, 330, 718, 145, 148, 98, 92), (290, 300, 722, 92, 92, 75, 78)], expo=2.4, bout=.3)
    M.piece('gilet', tronc, .0065, fin=1, relief=.008, rug=.8, source='tout', bump=('grain', 60, .2))
    bras = M.boudin([(400, 345, 750, 46, 60), (432, 410, 752, 44, 60), (462, 480, 755, 46, 60), (485, 545, 745, 42, 60), (496, 600, 736, 36, 45)], prof=1., expo=2.2)
    M.piece('bras', M.colonne(bras), .0065, fin=1, relief=.01, rug=.9, source='tout', bump=('grain', 90, .35))
    M.moufles((.021, .012), .036, prise=True, plis=(14, 20, 16), bouts=.35, relief=.004, fin=1, griffe=.55, rug=.8, bump=('grain', 90, .3))
    jambe = M.boudin([(345, 560, 720, 58, 62, 85, 62), (346, 640, 716, 56, 60, 80, 62), (354, 740, 716, 50, 56, 80, 62), (362, 860, 730, 55, 55), (364, 920, 740, 55, 55), (372, 985, 725, 60, 60), (390, 1010, 690, 75, 75), (392, 1040, 685, 75, 75)], expo=2.2, bout=(1.3, .15))
    J = M.colonne(jambe, k=.012)
    def griffes(P):
        d = np.full(P.shape[:-1], 9.)
        for g in (1, -1):
            for x, y in ((372, 604), (396, 596), (420, 600), (444, 612)): d = union(d, chaine(P, [p(x, 1014, y + 26) * [g, 1, 1], p(x + 4, 1018, y - 4) * [g, 1, 1], p(x + 7, 1033, y - 24) * [g, 1, 1]], [.017, .011, .004], .004))
        return d
    M.piece('jambes', J, .0065, fin=1, relief=.009, rug=.85, bump=('grain', 80, .3)); M.piece('griffes', dans(griffes, p(290, 1020, 600), (.33, .1, .05)), .005, relief=.0, rug=.5, source='corps')
    gen = lambda P: union(boule(P, p(370, 797, 662), (.074, .045, .09)), boule(P, p(208, 797, 662), (.074, .045, .09))); M.piece('genoux', dans(gen, p(290, 797, 665), (.26, .07, .11)), .006, fin=1, relief=.003, rug=.55)
    M.piece('queue', dans(lambda P: chaine(P, [p(290, 590, 770), p(294, 620, 800), p(304, 652, 832), p(306, 660, 872)], [.036, .05, .04, .012], .01) + .009 * bruit(P, 34, 3), p(290, 635, 810), .13), .006, C=lambda v, n: patine(v, n, teinte('#242227'), 3, 1.6), rug=.9, os='pelvis')
    # corde double, ceinture
    M.piece('corde', M.sangle(tronc, M.ligne((180, 300), (420, 505)), .066, .024, .014), .0055, fin=1, relief=.007, rug=.9, source='tout', mini=.1)
    M.piece('boucle', dans(lambda P: creuse(boite(P, p(285, 556, 606), (.125, .022, .1), rond=.008), boite(P, p(285, 556, 600), (.085, .08, .062), rond=.006)), p(285, 556, 606), .09), .0045, relief=.001, fin=1, rug=.4, metal=.5, os='spine_01')
    # hérisson de ramoneur, planche 120
    S = Moule('herisson', c, .00088, 660, 1280, 0, 640); S.dos_miroir = True; o = S.p(660, 262, 1280); r = np.random.default_rng(4); D = [unit(A(np.cos(a) * np.cos(b), np.sin(a) * np.cos(b), np.sin(b))) for b, n in ((-.55, 7), (0, 9), (.5, 8), (1.0, 5), (1.57, 1)) for a in np.arange(n) * 2 * np.pi / n + b]
    def boulet(P):
        d = boule(P, o, .078) + .003 * bruit(P, 40, 2)
        for u in D: d = union(d, capsule(P, o + u * .06, o + u * .185, .017, .006), .004)
        return d
    S.piece('fer', dans(boulet, o, .21), .005, fin=1, relief=.002, rug=.5, metal=.6)
    boucle = [S.p(660 + 92 * np.sin(t), 960 - 105 * np.cos(t), 1275) for t in np.linspace(.2, 2 * np.pi - .2, 16)]
    S.piece('arme', S.unit_champs([S.boudin([(660, 800, 1280, 60, 60), (660, 740, 1280), (660, 700, 1280), (660, 600, 1280), (660, 500, 1280), (660, 470, 1280), (660, 400, 1280, 90, 90)], prof=1, expo=2), dans(lambda P: chaine(P, boucle, .019), S.p(660, 960, 1275), .12)], .004), .0045, fin=1, relief=.002, rug=.8); M.arme(S)
    return c, M.peindre(), {}

FACES = {'tete': 1500, 'yeux': 60, 'casquette': 500, 'echarpe': 700, 'gilet': 1300, 'bras': 1300, 'mains': 1300, 'jambes': 1900, 'griffes': 260, 'genoux': 200, 'queue': 160, 'corde': 700, 'boucle': 90, 'fer': 900, 'arme': 400}
def fabrique():
    from personnages import corps, mac
    c, P, infos = sculpte(corps, mac); return c, vers_blender(P), {}, infos
if __name__ == '__main__':
    from personnages import rendu
    rendu('grimaud', fabrique, FACES, {'tete': 1.6, 'yeux': 2})
