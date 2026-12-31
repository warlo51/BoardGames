"""La Chaudière, boss des Éteints : grosse chaudière rivetée sur quatre pattes, bouche grillagée pleine de braise violette, manomètres pour yeux, tuyaux dressés comme une crinière. D'après la planche 115."""
from moulage import *

def sculpte(corps, mac):
    c = corps(mac(um_yxx=1), 0); M = Moule('chaudiere', c, .0026, 267, 715, 1137); p = M.p
    M.pose([(267, 740, 715), (267, 690, 715), (267, 630, 715), (267, 570, 715), (267, 500, 715), (267, 470, 715), (267, 420, 715)],
           [(285, 520, 715), (350, 530, 715), (400, 600, 715), (420, 680, 715), (420, 720, 715)], [(385, 790, 715), (440, 850, 715), (452, 985, 715), (452, 1030, 640)])
    cuve = M.boudin([(267, 858, 720, 70, 70, 75, 75), (267, 830, 720, 125, 125, 120, 115), (267, 780, 720, 165, 165, 140, 150), (267, 700, 722, 190, 190, 125, 170), (267, 620, 722, 198, 198, 122, 185), (267, 540, 722, 182, 182, 122, 172), (267, 480, 722, 140, 140, 118, 130), (267, 440, 722, 90, 90, 80, 85), (267, 422, 722, 45, 45, 45, 45)], expo=2.05, bout=.3)
    bo = p(267, 665, 555); av = A(0, -1, 0)
    M.piece('cuve', dans(lambda P: creuse(cuve(P), cylindre(P, bo - A(0, .2, 0), bo + A(0, .14, 0), .245, .03), .01), p(267, 640, 722), (.58, .56, .62)), .0085, fin=1, relief=.008, rug=.6, metal=.35, os='spine_01', bump=('grain', 40, .25))
    M.piece('braise', dans(lambda P: np.maximum(boule(P, bo + A(0, .06, -.02), (.25, .12, .25)) + .02 * bruit(P, 16, 3) + .012 * doux(1 - cailloux(P, .07, 4)[0] / .012), np.hypot(P[..., 0], P[..., 2] - bo[2]) - .243), bo + A(0, .05, 0), (.27, .16, .28)), .009, C=lambda v, n: mele(mele(np.tile(teinte('#2a0f66'), (len(v), 1)), '#9a5bff', doux((bruit(v, 14, 6) + .15) * 2) * doux((bo[2] + .1 - v[:, 2]) / .25)), '#0d0618', doux((bruit(v, 20, 9) - .05) * 3)), rug=.5, os='spine_01', bump=None)
    def porte(P):
        w = np.hypot(P[..., 0] - bo[0], P[..., 2] - bo[2]); y = P[..., 1] - bo[1]; d = np.maximum(np.maximum(w - .335, .25 - w), np.abs(y + .015) - .035) - .006; d = np.minimum(d, np.maximum(np.maximum(w - .3, .245 - w), np.abs(y - .05) - .07))
        for i in range(14): a = i * np.pi / 7 + .1; d = union(d, boule(P, bo + A(np.cos(a) * .295, -.055, np.sin(a) * .295), (.019, .014, .019)), .003)
        for x in (205, 247, 292, 335): xx = p(x, 0)[0]; h = np.sqrt(.262 ** 2 - (xx - bo[0]) ** 2); d = union(d, chaine(P, [A(xx, bo[1] - .01, bo[2] - h), A(xx, bo[1] - .045, bo[2]), A(xx, bo[1] - .01, bo[2] + h)], .0155), .004)
        for g in (1, -1): d = union(d, boite(P, bo + A(g * .38, .07, 0), (.12, .06, .09), rond=.012), .004)
        return d
    M.piece('porte', dans(porte, bo, (.46, .14, .36)), .0065, fin=1, relief=.004, rug=.55, metal=.45, os='spine_01')
    G = [p(209, 482, 545), p(333, 482, 545)]
    def cadrans(P):
        d = 9 + 0 * P[..., 0]
        for q in G: d = union(d, creuse(cylindre(P, q + A(0, .16, 0), q - A(0, .02, 0), .118, .012), cylindre(P, q, q - A(0, .1, 0), .099, .003))); d = union(d, anneau(P, q - A(0, .02, 0), repere((0, 1, 0)), .11, .0145))
        return d
    M.piece('cadrans', dans(cadrans, p(271, 482, 560), (.32, .22, .15)), .006, fin=1, relief=.001, rug=.4, metal=.3, os='spine_03')
    T = [([(135, 470, 700), (126, 400, 700), (112, 330, 700), (100, 285, 700), (75, 255, 698), (42, 250, 690)], 28), ([(188, 430, 740), (178, 370, 745), (160, 290, 755), (146, 215, 760), (128, 180, 745), (100, 165, 725)], 25), ([(236, 415, 765), (232, 340, 775), (226, 230, 785), (214, 175, 775), (190, 150, 745)], 26), ([(368, 430, 740), (374, 370, 745), (382, 290, 755), (394, 215, 760), (414, 180, 745), (446, 165, 725)], 25), ([(398, 465, 700), (406, 400, 700), (420, 330, 700), (434, 290, 700), (460, 265, 705), (492, 258, 715)], 27)]
    def tuyaux(P):
        d = 9 + 0 * P[..., 0]
        for q, r in T:
            Q = [p(*x) for x in q]; r = r * M.m; d = union(d, chaine(P, Q, r, .01), .0); u = unit(Q[-1] - Q[-2]); d = union(d, anneau(P, Q[-1], repere(u, (0, 0, 1)), r * .98, .013)); d = smax(d, np.where(np.linalg.norm(P - Q[-1], axis=-1) < r * 1.6, (P - Q[-1]) @ u - .012, -9), .002); d = creuse(d, capsule(P, Q[-1] - u * .05, Q[-1] + u * .1, r * .78), .003)
            for i, f in ((0, .3), (0, .95), (2, .9)): i = min(i, len(Q) - 3); w = unit(Q[i + 1] - Q[i]); o = Q[i] + (Q[i + 1] - Q[i]) * f; d = union(d, cylindre(P, o - w * .024, o + w * .024, r * 1.3, .006), .003)
        return d
    M.piece('tuyaux', dans(tuyaux, p(267, 300, 735), (.68, .3, .56)), .007, fin=1, relief=.004, rug=.4, metal=.65, os='spine_03')
    def casse(P): Q = [p(302, 425, 735), p(304, 370, 735), p(312, 272, 735)]; r = 33 * M.m; d = chaine(P, Q, [r, r, r * .95]) + .012 * bruit(P, 14, 3); d = np.maximum(d, P[..., 2] - Q[2][2] + .035 * bruit(P * [1, 1, 0], 24, 2)); d = creuse(d, capsule(P, Q[2] - A(0, 0, .1), Q[2] + A(0, 0, .1), r * .7)); return union(d, cylindre(P, Q[1] - A(0, 0, .025), Q[1] + A(0, 0, .025), r * 1.22, .006))
    M.piece('casse', dans(casse, p(306, 340, 735), (.14, .14, .28)), .0065, fin=1, relief=.006, rug=.8, os='spine_03')
    def patte(g, dy):
        x = lambda v: 267 + g * (v - 267); s = lambda f, b: f if dy < 0 else b; Q = [p(x(382), 775, s(645, 785)), p(x(415), 805, s(610, 830)), p(x(440), 855, s(590, 852)), p(x(450), 920, s(588, 862)), p(x(446), 990, s(596, 856))]
        def f(P):
            d = np.full(P.shape[:-1], 9.)
            for a, b in zip(Q, Q[1:]): u = b - a; R = repere(u, (g, 0, 0)); d = union(d, boite(P, (a + b) / 2, (.155, .165, np.linalg.norm(u) + .05), R, .02), .02)
            d = union(d, boite(P, Q[0] + A(0, 0, .0), (.23, .23, .09), repere(unit(Q[1] - Q[0]), (g, 0, 0)), .02), .006); b = A(p(x(422), 0)[0], p(0, 0, s(603, 832))[1], p(0, 1012)[2]); d = union(d, boite(P, b, (.34, .34, .12), rond=.03), .008)
            for i in range(-1, 2):
                for w, e in ((1, 0), (0, 1)):
                    for sg in (1, -1): d = union(d, boule(P, b + A(w * sg * .172 + e * i * .1, e * sg * .172 + w * i * .1, 0), .024), .003)
            return np.maximum(d, .002 - P[..., 2])
        t = np.array(Q); return dans(f, A((t[:, 0].min() + t[:, 0].max()) / 2, t[:, 1].mean(), .36), (.34, .34, .42))
    M.piece('pattes', M.unit_champs([patte(g, dy) for g in (1, -1) for dy in (-1, 1)], 0), .0075, fin=1, relief=.006, rug=.6, metal=.35, source='corps', bump=('grain', 40, .25))
    return c, M.peindre(gain=1.35, violet=1.6, libre=790), {'lueurs': [{'os': 'spine_01', 'p': (bo - A(0, .1, 0)).tolist()}]}

FACES = {'cuve': 1900, 'braise': 400, 'porte': 1500, 'cadrans': 700, 'tuyaux': 2700, 'casse': 260, 'pattes': 2300}

def fabrique():
    from personnages import corps, mac
    c, P, infos = sculpte(corps, mac); return c, vers_blender(P), {}, infos
if __name__ == '__main__':
    from personnages import rendu
    rendu('chaudiere', fabrique, FACES, {'cadrans': 1.4})
