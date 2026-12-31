"""Le Cireux, colosse de cire fondue des Éteints : cierges éteints plantés sur le dos, large trou noir dans la poitrine, articulations de suie. D'après la planche 109."""
from moulage import *

def sculpte(corps, mac):
    c = corps(mac(um_yxx=1), 0); M = Moule('cireux', c, .00232, 290, 715, 1110); p = M.p
    M.pose([(290, 625, 715), (290, 545, 715), (290, 455, 715), (290, 365, 720), (290, 265, 705), (290, 235, 660), (290, 135, 650)],
           [(312, 240, 730), (428, 275, 738), (488, 455, 765), (512, 595, 725), (500, 738, 700)], [(355, 645, 712), (372, 800, 700), (380, 960, 740), (395, 1030, 640)], main=1.7, tete=1.3)
    tronc = M.boudin([(290, 655, 715, 124, 126, 110, 95), (290, 580, 715, 126, 128, 115, 105), (290, 480, 715, 118, 122, 128, 108), (290, 400, 720, 126, 130, 118, 112), (290, 320, 725, 140, 140, 112, 118), (290, 250, 735, 135, 135, 80, 112), (290, 195, 740, 100, 100, 50, 80)], expo=2.4, bout=.4)
    tete = M.boudin([(290, 300, 655, 55, 55, 60, 60), (290, 240, 650, 66, 66, 78, 70), (290, 180, 652, 60, 60, 78, 70), (290, 136, 655, 50, 50, 60, 60)], expo=2.1)
    bras = M.boudin([(405, 255, 738, 60, 60), (440, 310, 745, 62, 70), (462, 390, 762, 48, 60), (485, 455, 768, 52, 60), (505, 530, 750, 60, 62), (512, 600, 726, 55, 55)], prof=1., expo=2.2)
    jambe = M.boudin([(352, 620, 715, 60, 72, 90, 80), (365, 720, 710, 56, 66, 80, 75), (375, 800, 705, 60, 60, 80, 75), (380, 900, 730, 62, 62, 85, 80), (390, 990, 715, 75, 75), (394, 1040, 712, 75, 75)], expo=2.4, bout=(1.3, .15))
    B = [((218, 120, 762), 25), ((158, 158, 762), 24), ((372, 166, 795), 21), ((426, 153, 745), 25), ((290, 200, 836), 23)]
    cierges = lambda P: np.min([creuse(cylindre(P, p(*q), p(q[0], q[1] + 85, q[2]), r * M.m, .012), boule(P, p(q[0], q[1] - 3, q[2]), (r * M.m * .68, r * M.m * .68, .02)), .006) for q, r in B], 0)
    J = M.colonne(jambe, k=.03); r = np.random.default_rng(2); G = []
    for i in range(60):   # coulures épaisses
        a = r.uniform(0, 6.28); y = r.uniform(250, 560); w = np.interp(y, [250, 320, 480, 600], [128, 134, 118, 122]); q = p(290 + w * np.sin(a), y, 722 - w * .86 * np.cos(a)); L = r.uniform(.08, .2)
        if abs(np.sin(a)) > .85 or (np.cos(a) > .3 and 300 < y < 470): continue
        G.append(([q + A(0, 0, L * .5), q - A(0, 0, L * .3), q - A(0, 0, L * .5)], [.016, .017, .024]))
    corps_ = M.unit_champs([tronc, tete, bras, M.miroir(bras), J, M.bougies(G), dans(cierges, p(290, 190, 785), (.38, .2, .3))], .02)
    bouche = p(294, 226, 578); a = lambda P: creuse(M_t(P), boite(P, bouche + A(0, -.02, 0), (.17, .13, .028), repere((.05, 0, 1)), .012), .006); M_t = M.trou(corps_, p(297, 388, 612), (.16, .13, .17), .02); a.boite = corps_.boite
    M.piece('cire', a, .0075, fin=1, relief=.01, rug=.42, source='tout', bump=('grain', 30, .1), lis=2)
    M.moufles((.032, .029), .048, plis=(20, 28, 20), relief=.008, fin=1, pas=.007, rug=.42, bump=('grain', 30, .1))
    M.piece('meches', M.bougies([([p(q[0], q[1] + 4, q[2]), p(q[0] - 2, q[1] - 10, q[2]), p(q[0] + 3, q[1] - 17, q[2])], [.008, .008, .007]) for q, _ in B]), .004, C=lambda v, n: patine(v, n, teinte('#17131a'), 1, 1.5), rug=.9, os='spine_03', lis=0, mini=0)
    return c, M.peindre(gain=1.05, violet=1.8), {}

FACES = {'cire': 6200, 'mains': 1200, 'meches': 120}

def fabrique():
    from personnages import corps, mac
    c, P, infos = sculpte(corps, mac); return c, vers_blender(P), {}, infos
if __name__ == '__main__':
    from personnages import rendu
    rendu('cireux', fabrique, FACES, {})
