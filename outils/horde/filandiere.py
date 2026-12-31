"""La Filandière, tisseuse de mèches des Éteints : tête cousue sans visage, quatre fuseaux plantés dans le dos, roue de rouet autour des hanches, doigts de bois effilés, bandelettes prune. D'après la planche 111."""
from moulage import *

def sculpte(corps, mac):
    c = corps(mac(uf_yan=.7, uf_yaa=.3), 0); M = Moule('filandiere', c, .0021, 290, 708, 1104); p = M.p
    M.pose([(290, 580, 715), (290, 515, 710), (290, 445, 708), (290, 375, 712), (290, 305, 708), (290, 270, 682), (290, 140, 670)],
           [(305, 328, 718), (376, 338, 738), (455, 480, 746), (514, 605, 716), (548, 740, 685)], [(340, 610, 715), (355, 790, 708), (370, 965, 740), (385, 1030, 650)], tete=1.15, main=1.)
    tronc = M.boudin([(290, 628, 718, 80, 80, 65, 62), (290, 580, 715, 80, 80, 62, 62), (290, 530, 712, 72, 72, 62, 58), (290, 480, 708, 56, 56, 62, 55), (290, 420, 708, 68, 68, 62, 62), (290, 370, 710, 76, 76, 62, 62), (290, 330, 714, 84, 84, 50, 56), (290, 302, 712, 45, 45, 40, 45), (290, 275, 700, 34, 34, 36, 42)], expo=2.1, bout=.3)
    tete = M.boudin([(291, 306, 645, 24, 24, 30, 30), (291, 285, 650, 38, 38, 45, 45), (291, 250, 658, 46, 46, 60, 55), (291, 200, 664, 48, 48, 70, 66), (291, 165, 666, 42, 42, 60, 60), (291, 146, 668, 24, 24, 34, 34), (291, 139, 668, 8, 8, 14, 14)], expo=2., bout=.6)
    bras = M.boudin([(362, 335, 735, 36, 36), (384, 372, 740, 40, 44), (412, 415, 743, 40, 40), (440, 460, 746, 40, 40), (470, 520, 742, 38, 38), (498, 575, 728, 36, 36), (514, 612, 714, 30, 30)], prof=1., expo=2.)
    jambe = M.boudin([(340, 600, 715, 46, 50, 60, 62), (346, 700, 712, 46, 50, 55, 55), (356, 790, 712, 46, 46, 50, 50), (366, 890, 730, 46, 46), (370, 955, 736, 50, 50), (376, 1000, 720, 60, 60), (380, 1040, 710, 60, 60)], expo=2.1, bout=(1.3, .15))
    M.piece('suie', M.trou(M.unit_champs([tronc, tete, bras, M.miroir(bras)], .015), p(290, 398, 650), (.075, .07, .085)), .0065, fin=1, relief=.01, rug=.9, source='tout', bump=('grain', 70, .35))
    M.piece('jambes', M.colonne(jambe, k=.004), .0065, fin=1, relief=.01, rug=.88, source='corps', bande=(590, 768), bump=('grain', 60, .3))
    M.moufles((.0115, .009), .022, plis=(4, 8, 8), bouts=1.3, griffe=.4, relief=.002, fin=1, rug=.8, bump=('grain', 60, .25))
    # couture de la tête : points épais couleur prune
    tv = M.P['suie']['v']; av = tv[(np.abs(tv[:, 0] - p(291, 0)[0]) < .006) & (tv[:, 1] < p(0, 0, 672)[1]) & (tv[:, 2] > p(0, 306)[2])]; L = []
    for i, y in enumerate((143, 152, 166, 180, 196, 213, 230, 246, 262, 278, 292)): z = p(0, y)[2]; q = av[np.argmin(np.abs(av[:, 2] - z) + (av[:, 1] * .2 if y < 155 else 0))] * [0, 1, 1] + A(p(291, 0)[0], 0, 0); s = .004 * (i % 3 - 1); L.append(([q + A(-.017, .006, s), q + A(-.008, -.008, 0), q + A(.008, -.008, 0), q + A(.017, .006, -s)], [.004, .0065, .0065, .004]))
    M.piece('couture', M.bougies(L), .004, C=lambda v, n: patine(v, n, teinte('#6d2f62'), 3, 1.6), rug=.8, os='head', lis=0, mini=0)
    BOIS = '#a9794c'; bois = lambda v, n: mele(patine(v, n, teinte(BOIS), 5, 1.4), '#5c3b22', doux(bruit(v * [1, 1, 5], 20, 3) + .1) * .6)
    F = [((238, 322, 758), (160, 95, 800)), ((262, 322, 762), (235, 60, 786)), ((328, 322, 762), (350, 66, 786)), ((348, 322, 758), (425, 96, 826))]; L = []
    for a, b in F: a, b = p(*a), p(*b); u = b - a; L.append(([a - u * .06, a, a + u * .55, a + u * .84, b], [.018, .02, .023, .02, .003]))
    M.piece('fuseaux', M.bougies(L), .0055, fin=1, relief=.004, rug=.8, os='spine_03', bump=('grain', 50, .25), mini=0)
    ce = p(290, 566, 702); R = repere((0, -.24, 1)); r = 152 * M.m
    def roue(P):
        q = (P - ce) @ R; w = np.hypot(q[..., 0], q[..., 1]); d = np.maximum(np.abs(w - r) - .017, np.abs(q[..., 2]) - .019) - .003
        for i in range(8):
            a = i * np.pi / 4 + .39; e = R @ A(np.cos(a), np.sin(a), 0); casse = i in (5, 6); d = union(d, capsule(P, ce + e * (r * .3), ce + e * r * (.62 if casse else 1.), .013, .004 if casse else .013), .004); d = union(d, capsule(P, ce + e * r * .8, ce + e * r, .004, .014), .004) if casse else d
        return d
    M.piece('roue', dans(roue, ce, A(r + .04, r + .04, .16)), .006, fin=1, relief=.004, rug=.8, os='pelvis', bump=('grain', 50, .25), C=bois)
    return c, M.peindre(gain=1.3, violet=1.7, libre=768), {}

FACES = {'suie': 2600, 'jambes': 1500, 'mains': 900, 'couture': 420, 'fuseaux': 260, 'roue': 700}

def fabrique():
    from personnages import corps, mac
    c, P, infos = sculpte(corps, mac); return c, vers_blender(P), {}, infos
if __name__ == '__main__':
    from personnages import rendu
    rendu('filandiere', fabrique, FACES, {'suie': 1.2})
