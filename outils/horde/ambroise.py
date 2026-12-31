"""Ambroise, le veilleur de cendre des Éteints : la moitié du corps devenue suie, flamme blanche dans un anneau de bronze au milieu de la poitrine, tunique en lambeaux, grelots, sabots de bois, cloche au bout d'une chaîne. D'après les planches 106 et 122."""
from moulage import *

def sculpte(corps, mac):
    c = corps({**mac(am_o=.5, am_y=.5, um_yxn=.6)}, 0); M = Moule('ambroise', c, .00202, 290, 715, 1106); p = M.p
    M.pose([(290, 540, 715), (290, 470, 722), (290, 400, 728), (290, 330, 732), (290, 262, 692), (290, 222, 672), (290, 122, 665)],
           [(304, 272, 728), (394, 292, 738), (430, 402, 742), (492, 520, 715), (524, 622, 680)], [(336, 555, 715), (350, 760, 712), (365, 955, 740), (388, 1030, 640)], main=1.1, tete=1.08, oeil_y=191)
    M.tete([(1637, 362), (1726, 362)], (1681, 461, p(0, 227)[2]), '#5c3120', zone=(.08, .125, .12), cou=.062, menton=.1); v, t, C = oeil(c, '#24120a', '#b7a08c'); M.ajoute('yeux', v, t, lambda v, n: C, 0, rug=.15, os='head', bump=None)
    e = c.oeil; bz = p(0, 246)[2]
    def barbe(P):
        d = 9 + 0 * P[..., 0]
        for x, y, s, r in ((-24, 222, 648, .014), (-20, 236, 634, .019), (-10, 247, 622, .024), (0, 252, 616, .026), (10, 247, 622, .024), (20, 236, 634, .019), (24, 222, 648, .014)): d = union(d, boule(P, p(290 + x, y, s), r), .012)
        return d + .004 * np.sin(P[..., 0] * 260 + 5 * bruit(P, 20, 2)) * 1.
    M.piece('barbe', dans(barbe, p(290, 238, 630), (.08, .08, .08)), .0045, fin=1, C=lambda v, n: mele(patine(v, n, teinte('#3c332e'), 2, 2), '#8a837b', doux(bruit(v * [3, 3, .7], 30, 5) + .25)), relief=0, rug=.9, os='head')
    tronc = M.boudin([(290, 575, 712, 74, 76, 75, 75), (290, 520, 712, 74, 78, 78, 72), (290, 460, 720, 72, 88, 90, 72), (290, 400, 724, 86, 84, 85, 70), (290, 330, 726, 98, 92, 80, 66), (290, 290, 728, 92, 96, 70, 58), (290, 262, 728, 66, 66, 50, 45), (290, 235, 722, 36, 38, 42, 35)], expo=2.2, bout=.3)
    fond = p(290, 347, 655)
    M.piece('tronc', dans(lambda P: creuse(tronc(P), cylindre(P, fond + A(0, .02, 0), fond - A(0, .2, 0), .056), .005), (tronc.boite[0] + tronc.boite[1]) / 2, (tronc.boite[1] - tronc.boite[0]) / 2), .006, fin=1, relief=.008, rug=.85, source='tout', bump=('grain', 60, .25))
    tv = M.P['tronc']['v']; yb = tv[(np.abs(np.hypot(tv[:, 0] - fond[0], tv[:, 2] - fond[2]) - .066) < .012) & (tv[:, 1] < 0)][:, 1].mean(); Rf = repere((0, 1, 0)); of = A(fond[0], yb - .002, fond[2])
    M.piece('anneau', dans(lambda P: creuse(cylindre(P, of + A(0, .03, 0), of - A(0, .016, 0), .072, .008), cylindre(P, of + A(0, .1, 0), of - A(0, .1, 0), .054)), of, .09), .0045, fin=1, relief=.003, rug=.45, metal=.6, os='spine_03')
    M.piece('flamme', dans(lambda P: union(boule(P, of + A(0, .02, -.022), (.021, .015, .023)), chaine(P, [of + A(0, .02, -.015), of + A(-.004, .02, .018), of + A(.004, .02, .042)], [.018, .009, .002]), .01), of, .07), .004, C=lambda v, n: mele(np.tile(teinte('#fff6dc'), (len(v), 1)), '#ffcf8a', doux((of[2] - .02 - v[:, 2]) / .03)), rug=.4, os='spine_03', bump=None)
    bras = M.boudin([(368, 284, 734, 36, 40), (392, 312, 739, 42, 40), (412, 350, 741, 36, 40), (430, 402, 742, 36, 40), (462, 462, 732, 34, 36), (490, 516, 716, 24, 28)], prof=.95, expo=2.1); brd = M.boudin([(212, 284, 734, 40, 36), (188, 312, 739, 40, 42), (168, 350, 741, 40, 36), (150, 402, 742, 40, 36), (118, 462, 732, 36, 34), (90, 516, 716, 28, 24)], prof=.95, expo=2.1)
    M.piece('bras', bras, .0055, fin=1, relief=.006, rug=.6, source='tout'); M.piece('bras_suie', brd, .0055, fin=1, relief=.011, rug=.9, source='tout', sans='r', bump=('grain', 70, .35))
    M.piece('brassard', M.sangle(bras, M.ligne((375, 385), (440, 358)), .075, .011), .005, fin=1, relief=.003, rug=.5, metal=.5, source='tout')
    M.mains('mains', plis=(16, 22, 16), garde=.05, fin=2, rug=.7, sans='r'); M.P['mains']['relief'] = .004
    jambe = M.boudin([(338, 530, 712, 48, 52, 68, 72), (342, 620, 712, 46, 60, 55, 62), (350, 760, 716, 50, 50, 45, 50), (358, 860, 728, 50, 50, 45, 50), (365, 930, 738, 50, 50, 50, 50), (372, 975, 728, 60, 60), (382, 1005, 700, 70, 70), (382, 1040, 700, 70, 70)], expo=2.1, bout=(1.3, .15))
    M.piece('jambes', M.colonne(jambe, k=.012), .006, fin=1, relief=.008, rug=.8, bump=('grain', 60, .25))
    # tunique : pans creux sous la ceinture, plus longs derrière et à gauche, déchirés
    jupe = M.boudin([(290, 860, 735, 158, 158, 62, 110), (290, 740, 730, 128, 150, 82, 108), (290, 620, 722, 112, 128, 85, 98), (290, 520, 716, 92, 100, 82, 84), (290, 470, 718, 78, 88, 82, 76)], expo=2.3, bout=.1)
    def ouvert(P):
        x, y, z = P[..., 0], P[..., 1] - p(0, 0, 718)[1], P[..., 2]; th = np.arctan2(x, -y); dent = .05 * bruit(np.stack([th * .25, 0 * x, 0 * x], -1), 22, 4) + .03 * np.abs((th * 5 / np.pi) % 1 - .5)
        bas = np.where(y < 0, np.where(x > 0, 685, 735), np.where(x < -.02, 720, 800)) ; bas = np.where((np.abs(th) > 1.75) & (x > 0), 830, bas); d = p(0, 0)[2] - bas * M.m + dent - z
        av = np.maximum(-(np.abs(x + .012) - .035 - .06 * np.clip((p(0, 520)[2] - z) / .3, 0, 1)), y); ar = np.maximum(-np.maximum(x - .02, -x - .13), -y)
        return np.maximum(np.maximum(d, z - p(0, 490)[2]), np.where(y < 0, .02 - np.abs(x + .012) + .1 * np.clip((p(0, 510)[2] - z) / .25, 0, .55), np.where((x < -.03) & (x > -.13), .05, -9)))
    M.piece('tunique', M.coque(jupe, .0075, ouvert), .006, fin=1, relief=.005, rug=.9, jupe=.9, sansmain=1, mini=.05, bump=('toile', 90, .25))
    M.piece('ceinture', M.sangle(tronc, lambda P: P[..., 2] - p(0, 494)[2], .058, .014), .0055, fin=1, relief=.003, rug=.6, os='spine_01')
    def grelots(P):
        d = 9 + 0 * P[..., 0]
        for x, s in ((197, 672), (237, 636), (294, 630), (349, 636), (388, 672)): q = p(x, 538, s); d = union(d, creuse(boule(P, q, .037), boite(P, q - A(0, .035, .022), (.007, .05, .034)), .003)); d = union(d, anneau(P, q + A(0, 0, .044), repere((0, 1, 0)), .011, .005)); d = union(d, anneau(P, q, np.eye(3), .036, .004))
        return d
    M.piece('grelots', dans(grelots, p(292, 530, 650), (.25, .1, .08)), .0045, fin=1, relief=.001, rug=.45, metal=.6, os='pelvis')
    # cloche fêlée au bout de sa chaîne, planche 122
    S = Moule('cloche', c, .00078, 500, 1255, 0, 760); S.dos_miroir = True
    S.piece('arme', S.unit_champs([S.boudin([(498, 1055, 1255), (498, 900, 1255), (498, 700, 1255), (498, 320, 1255, 60, 60), (498, 290, 1255, 66, 66), (498, 215, 1255, 50, 50)], prof=1, expo=2, n=90)], .004), .0045, fin=1, relief=.001, rug=.7)
    M_ = [(498, 140, 90, 72), (640, 165, 25, 62), (760, 225, -50, 62), (806, 390, -90, 72)]
    def chaine_(P):
        d = 9 + 0 * P[..., 0]
        for i, (x, y, a, r) in enumerate(M_): a = np.radians(a); u = A(np.cos(a), 0, np.sin(a)); w = A(0, 1, 0) if i % 2 == 0 else np.cross(u, A(0, 1, 0)); q = S.p(x, y, 1255); l = np.clip((P - q) @ u, -.03, .03) if i else 0; e = P - q - (l[..., None] * u if i else 0); d = union(d, np.hypot(np.hypot(e @ u, e @ np.cross(u, w)) - r * S.m * .72, e @ w) - .0125)
        return d
    S.piece('chaine', dans(chaine_, S.p(660, 260, 1255), (.2, .07, .2)), .0045, fin=1, relief=.001, rug=.5, metal=.7, sans='lr')
    cl = lambda P: creuse(tourne(P, S.p(812, 890, 1255), np.eye(3), [((890 - y) * S.m, r * S.m) for y, r in ((890, 180), (870, 178), (830, 155), (740, 128), (620, 110), (570, 90), (555, 30), (470, 22), (460, 5))], .006), tourne(P, S.p(812, 895, 1255), np.eye(3), [(0, .128), (.05, .108), (.2, .07), (.22, .01)]), .003)
    S.piece('cloche', dans(lambda P: union(cl(P), chaine(P, [S.p(812, 700, 1255), S.p(808, 905, 1255), S.p(806, 945, 1255)], [.006, .02, .008])), S.p(812, 700, 1255), (.16, .16, .22)), .0055, fin=1, relief=.002, rug=.5, metal=.5, sans='lr')
    M.arme(S); infos = {'lueurs': [{'os': 'spine_03', 'p': (of + A(0, -.02, 0)).tolist()}]}
    return c, M.peindre(), infos

FACES = {'tete': 2000, 'yeux': 100, 'barbe': 350, 'tronc': 1500, 'anneau': 260, 'flamme': 50, 'bras': 450, 'bras_suie': 650, 'brassard': 160, 'mains': 1500, 'jambes': 1700, 'tunique': 900, 'ceinture': 260, 'grelots': 550, 'arme': 200, 'chaine': 550, 'cloche': 420}
def fabrique():
    from personnages import corps, mac
    c, P, infos = sculpte(corps, mac); return c, vers_blender(P), {}, infos
if __name__ == '__main__':
    from personnages import rendu
    rendu('ambroise', fabrique, FACES, {'tete': 1.8, 'yeux': 2})
