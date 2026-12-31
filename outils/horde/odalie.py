"""Odalie, allumeuse des Éteints : veste jaune à col montant, lanterne de réverbère sur l'épaule, ceinture de mèches, bottes à plateforme, perche. D'après les planches 101 et 117."""
from moulage import *

def sculpte(corps, mac):
    c = corps({**mac(af_o=.55, af_y=.45, uf_yan=.75, uf_oan=.45), 'head/head-square': .3}, 0); M = Moule('odalie', c, .00194, 290, 712, 1108); p = M.p
    M.pose([(290, 545, 714), (290, 475, 712), (290, 400, 706), (290, 335, 712), (290, 268, 724), (290, 235, 705), (290, 130, 705)],
           [(304, 298, 722), (374, 312, 738), (420, 412, 745), (490, 520, 720), (528, 608, 690)], [(338, 560, 716), (352, 740, 702), (368, 930, 740), (374, 975, 640)], main=1.1, tete=1.13, oeil_y=200)
    M.tete([(1637, 373), (1726, 373)], (1684, 463, p(0, 238)[2]), '#6e3a22', zone=(.08, .14, .07), cou=.05, bas_cou=0., cuir='#6f757a'); v, t, C = oeil(c, '#3a1c0c', '#b9a994'); M.ajoute('yeux', v, t, lambda v, n: C, 0, rug=.15, os='head', bump=None)
    ch = M.boudin([(290, 238, 742, 62, 62, 14, 45), (290, 215, 742, 66, 66, 26, 55), (290, 185, 742, 66, 66, 50, 55), (290, 166, 740, 66, 66, 96, 55), (290, 140, 735, 60, 60, 90, 60), (290, 119, 725, 40, 40, 60, 60)], bout=.6); e = c.oeil; r = np.random.default_rng(3); H = []
    for i in range(34): a = i * 2.4; k = .15 + .85 * (i / 33); z = 128 + 88 * k; w = 60 * np.sqrt(max(1 - ((z - 185) / 66) ** 2, .1)); av = np.cos(a) > .2; z = min(z, 158) if av else z; q = p(290 + w * np.sin(a), z, 720 - (62 if av else 60) * np.cos(a)); H.append(([q - A(0, .02, -.01), q + A(0, .012, .004), q + A(0, .045, -.022)], [.012, .02, .006]))
    M_h = M.bougies(H); M.piece('cheveux', dans(lambda P: creuse(union(ch(P) + .004, M_h(P), .006), boule(P, A(0, e[1] + .004, e[2] - .03), (.077, .075, .092)), .008), p(290, 180, 720), .2), .005, fin=1, relief=.007, rug=.75, os='head')
    tronc = M.boudin([(290, 470, 706, 70, 70, 80, 60), (290, 430, 706, 64, 66, 80, 60), (290, 385, 704, 62, 64, 80, 62), (290, 340, 708, 70, 70, 80, 60), (290, 312, 714, 84, 86, 70, 54), (290, 292, 718, 76, 76, 55, 46), (290, 272, 722, 46, 46, 48, 40)], expo=2.2, bout=.3)
    M.piece('veste', tronc, .006, fin=1, relief=.007, rug=.8, source='tout', bump=('grain', 60, .18)); M.piece('col', M.col(292, 240, .088, .098, 722, .024, .1, .008, .2), .005, fin=1, relief=.004, rug=.8, os='neck_01')
    bg = M.boudin([(358, 304, 732, 36, 40), (380, 330, 740, 36, 40), (404, 378, 745, 36, 42), (425, 420, 745, 40, 44), (446, 455, 738, 40, 40)], prof=1., expo=2.1, bout=.25); bd = M.boudin([(222, 304, 732, 40, 36), (200, 335, 740, 34, 34), (178, 378, 745, 36, 36), (155, 420, 745, 44, 40), (134, 455, 738, 40, 40)], prof=1., expo=2.1, bout=.25)
    M.piece('manche', bg, .0055, fin=1, relief=.007, rug=.8, source='tout', bump=('grain', 60, .18)); M.piece('manche2', bd, .0055, fin=1, relief=.007, rug=.8, source='tout', sans='r', bump=('grain', 60, .18))
    M.mains('mains', plis=(14, 20, 14), garde=.19, fin=2, rug=.55)
    # basques fendues sous la ceinture
    cy = p(0, 0, 712)[1]
    def basque(P):
        x, y, z = P[..., 0], P[..., 1] - cy, P[..., 2]; f = np.clip((p(0, 450)[2] - z) / (130 * M.m), 0, 1.2); a, b = (72 + 30 * f) * M.m, (62 + 18 * f) * M.m; th = np.arctan2(x, -y); k = np.hypot(x / a, y / b); d = np.abs((k - 1) * b - .006 * np.sin(th * 7 + 1) * f) - .008
        return smax(d, np.maximum(np.maximum(p(0, 552)[2] - z - .085 * doux((y + .02) / .12) - .02 * np.abs(np.sin(th * 1.5)) , z - p(0, 440)[2]), np.maximum(np.where(y < 0, .004 + .12 * np.maximum(0, p(0, 480)[2] - z) - np.abs(x - .01), -9), np.where(y > 0, .004 + .14 * np.maximum(0, p(0, 500)[2] - z) - np.abs(x), -9))), .004)
    M.piece('basque', dans(basque, p(290, 515, 712), (.25, .22, .18)), .0055, fin=1, relief=.005, rug=.8, source='tout', jupe=.7, sansmain=1, bande=(480, 615), bump=('grain', 60, .18))
    ceint = dans(lambda P: np.maximum(np.hypot(P[..., 0] / (78 * M.m), (P[..., 1] - cy + .008) / (70 * M.m)) * 70 * M.m - 70 * M.m, np.abs(P[..., 2] - p(0, 452)[2]) - 27 * M.m), p(290, 452, 712), (.18, .17, .07))
    M.piece('ceinture', ceint, .005, fin=1, relief=.004, rug=.6, os='spine_01'); yb = M.P['ceinture']['v'][np.abs(M.P['ceinture']['v'][:, 0]) < .03][:, 1].min()
    def boucle(P): q = p(287, 461); q = A(q[0], yb - .004, q[2]); return union(creuse(boite(P, q, (.088, .018, .096), rond=.006), boite(P, q, (.056, .05, .062), rond=.004)), capsule(P, q + A(-.034, -.008, 0), q + A(.034, -.008, 0), .0055))
    M.piece('boucle', dans(boucle, A(p(287, 0)[0], yb, p(0, 461)[2]), (.06, .03, .06)), .004, C=lambda v, n: patine(v, n, teinte('#b5701c'), 8, 1.4), rug=.35, metal=.6, os='spine_01', lis=0)
    S = [(A(np.sin(a) * 106 * M.m, cy - .004 - np.cos(a) * 88 * M.m, p(0, 497 + 3 * ((i * 7) % 3 - 1))[2])) for i, a in enumerate(np.radians([-72, -50, -28, 30, 52, 74, 98, 124, 150, 208, 234, 260]))]
    def meches(P):
        d = np.full(P.shape[:-1], 9.)
        for i, q in enumerate(S):
            d = union(d, cylindre(P, q - A(0, 0, .072), q + A(0, 0, .072), .0285, .011) + .003 * bruit(P, 50, i))
            for h in (-.017, 0, .017): d = union(d, anneau(P, q + A(0, 0, h), np.eye(3), .0285, .0065))
        return d
    zm = p(0, 497)[2]; M.piece('meches', dans(meches, p(290, 497, 712), (.26, .22, .1)), .005, C=lambda v, n: np.where(((np.abs(v[:, 2] - zm) < .0265))[:, None], patine(v, n, teinte('#4b2a1a'), 3), patine(v, n, teinte('#c0ad8c'), 4, 1.5)), rug=.9, lis=0, mini=0, os='pelvis')
    jambe = M.boudin([(338, 545, 716, 46, 50, 60, 60), (342, 640, 712, 44, 48, 55, 55), (350, 740, 708, 44, 48, 45, 45), (356, 795, 724, 44, 46, 45, 50), (360, 860, 728, 40, 42, 45, 45), (366, 915, 732, 44, 44, 50, 45), (372, 960, 715, 44, 44, 100, 60), (373, 988, 695, 44, 44, 90, 85)], expo=2.1, bout=(1.3, .2))
    M.piece('jambes', M.colonne(jambe, k=.004), .006, fin=1, relief=.008, rug=.75, source='corps', bande=(530, 618), bump=('grain', 60, .2))
    def semelles(P):
        d = np.full(P.shape[:-1], 9.)
        for g in (1, -1):
            for (a, b), (r0, r1) in (((612, 705), (337, 406)), ((726, 768), (341, 402))): d = np.minimum(d, boite(P, p((r0 + r1) / 2, 1013, (a + b) / 2) * [g, 1, 1], ((r1 - r0) * M.m, (b - a) * M.m, .108), rond=.022))
            d = np.minimum(d, boite(P, p(372, 990, 690) * [g, 1, 1], (.125, .29, .03), rond=.01))
        return d
    M.piece('semelles', dans(semelles, p(290, 1010, 690), (.26, .19, .09)), .0055, fin=1, relief=.004, rug=.7, source='corps')
    # lanterne de réverbère sur l'épaule droite
    oe = p(188, 292, 738); ax = unit(A(-.2, 0, 1)); L = repere(ax, (0, -1, 0))
    def lanterne(P):
        d = tourne(P, oe, L, [(-.1, .045), (-.09, .055), (-.075, .048), (-.02, .064), (-.004, .078), (.01, .08), (.02, .07), (.04, .066), (.06, .046), (.07, .018), (.08, .024), (.09, .014), (.1, .017), (.125, .003)], .003)
        for i in range(6): a = i * np.pi / 3 + .5; w = L @ A(np.cos(a), np.sin(a), 0); d = union(d, capsule(P, oe + w * .056 - ax * .085, oe + w * .075 - ax * .004, .0085), .003)
        h = p(226, 318, 738); d = union(d, smax(np.abs(boule(P, h + A(.0, 0, 0), (.05, .1, .1))) - .008, P[..., 0] - h[0] + .0, .004), .004)
        q = p(180, 368, 742); return union(d, smax(np.abs(boule(P, q, (.05, .06, .075))) - .008, P[..., 0] - q[0] + .01, .004), .004)
    M.piece('lanterne', dans(lanterne, oe - A(0, 0, .03), (.15, .14, .2)), .005, fin=1, relief=.003, rug=.38, metal=.6, os='upperarm_r', sans='r')
    # perche d'allumeuse, planche 117
    def perche(G):
        d = capsule(G, (0, 0, -.5), (0, 0, .82), .0145); d = union(d, tourne(G, A(0, 0, -.6), np.eye(3), [(0, .002), (.07, .014), (.1, .019), (.12, .017)])); d = union(d, chaine(G, [A(.0, 0, z) for z in (-.09, .09)], .0205) + .0025 * np.sin(G[..., 2] * 330 + np.arctan2(G[..., 1], G[..., 0]) * 2)); d = union(d, tourne(G, A(0, 0, .77), np.eye(3), [(0, .018), (.02, .026), (.035, .017), (.06, .03), (.075, .034), (.085, .012)]))
        t = np.radians(np.linspace(-150, 150, 17)); q = [A(np.sin(x) * .088, 0, .925 - np.cos(x) * .088) for x in t]; return union(d, chaine(G, q, [.004 + .013 * np.cos(x / 2) for x in t]) * .9, .004)
    v, t = surface(perche, (-.12, -.05, -.62), (.12, .05, 1.05), .005); n = normales(v, t); z = v[:, 2]; C = patine(v, n, teinte('#4a2c1d'), 11, 1.2); C = np.where((z > .765)[:, None], patine(v, n, teinte('#b5701a'), 12, 1.6), C); C = np.where((z < -.49)[:, None], patine(v, n, teinte('#4b4f55'), 13), C); C = np.where((np.abs(z) < .1)[:, None], patine(v, n, teinte('#6a3520'), 14), C); v[:, [1, 2]] *= -1; M.P['arme'] = dict(v=en_main(c, v, 'r'), t=t, C=C, rug=.55, os='hand_r')
    def flamme(G): return union(boule(G, (0, 0, .885), (.032, .026, .036)), capsule(G, (0, 0, .9), (.006, 0, .965), .022, .002), .02)
    v, t = surface(flamme, (-.05, -.05, .83), (.05, .05, .99), .005); f = v[:, 2]; C = mele(np.broadcast_to(teinte('#ff9a1e'), v.shape).copy(), '#ffe9a0', 1 - np.abs(f - .885) / .05); v[:, [1, 2]] *= -1; feu = en_main(c, v, 'r'); M.P['flamme'] = dict(v=feu, t=t, C=C, rug=.5, os='hand_r', bump=None)
    return c, M.peindre(), {'lueurs': [{'os': 'hand_r', 'p': feu.mean(0).tolist()}, {'os': 'upperarm_r', 'p': (oe - ax * .04).tolist()}]}

FACES = {'tete': 1900, 'yeux': 100, 'cheveux': 1400, 'veste': 1200, 'col': 320, 'manche': 480, 'manche2': 450, 'mains': 1500, 'basque': 500, 'ceinture': 260, 'boucle': 90, 'meches': 1200, 'jambes': 1700, 'semelles': 300, 'lanterne': 1000, 'arme': 420, 'flamme': 60}

def fabrique():
    from personnages import corps, mac
    c, P, infos = sculpte(corps, mac); return c, vers_blender(P), {}, infos
if __name__ == '__main__':
    from personnages import rendu
    rendu('odalie', fabrique, FACES, {'tete': 1.8, 'yeux': 2, 'boucle': 1.2})
