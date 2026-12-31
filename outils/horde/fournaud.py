"""Fournaud, le four à pain vivant des Éteints : golem de briques cerclé de cuivre, braises dans le ventre derrière deux portes de fonte, cheminée cabossée sur l'épaule, pelle à pain. D'après les planches 102 et 118."""
from moulage import *

def sculpte(corps, mac):
    c = corps(mac(um_yxx=.6, um_yxa=.4), 0); M = Moule('fournaud', c, .00232, 287, 725, 1104); p = M.p
    M.pose([(287, 655, 735), (287, 590, 735), (287, 510, 735), (287, 420, 735), (287, 300, 725), (287, 270, 705), (287, 135, 705)],
           [(305, 312, 735), (415, 345, 755), (468, 480, 775), (492, 625, 740), (484, 765, 700)], [(350, 680, 735), (360, 840, 712), (362, 975, 750), (378, 1025, 610)], main=1.75, tete=1.35, pied=1.5)
    tronc = M.boudin([(287, 655, 735, 125, 122, 100, 90), (287, 600, 735, 150, 150, 108, 112), (287, 450, 735, 146, 146, 108, 112), (287, 370, 735, 128, 128, 105, 112), (287, 305, 735, 112, 112, 80, 95), (287, 265, 735, 70, 70, 50, 60)], expo=2.7)
    tete = M.boudin([(287, 298, 700, 58, 58, 50, 60), (287, 250, 700, 66, 66, 66, 60), (287, 138, 700, 66, 66, 66, 60)], expo=2.6, bout=.25)
    bras = M.boudin([(385, 325, 760, 50, 60), (430, 370, 762, 42, 60), (455, 450, 775, 45, 60), (478, 530, 770, 48, 70), (492, 600, 745, 50, 60), (492, 640, 735, 42, 55)], prof=.98, expo=2.6)
    jambe = M.boudin([(350, 650, 735, 60, 65), (355, 760, 725, 55, 60, 75, 70), (362, 860, 730, 55, 55, 80, 70), (362, 960, 742, 55, 55, 70, 60), (366, 1000, 745, 60, 60, 60, 60)], expo=2.6, bout=(1.3, .3))
    def pieds(P):
        d = np.full(P.shape[:-1], 9.)
        for g in (1, -1): d = union(d, boite(P, p(382, 1010, 690) * [g, 1, 1], (.30, .37, .135), rond=.06)); d = union(d, boite(P, p(372, 985, 735) * [g, 1, 1], (.27, .26, .22), rond=.07), .03)
        for g in (1, -1):
            for x in (345, 378, 408, 432): d = creuse(d, capsule(P, p(x, 985, 575) * [g, 1, 1], p(x, 1040, 600) * [g, 1, 1], .012), .012)
        return d
    pieds.boite = (A(-.45, -.45, 0), A(.45, .25, .3))
    sourcil = lambda P: union(capsule(P, p(235, 200, 648), p(340, 200, 648), .028), boule(P, p(287, 228, 648), (.05, .035, .055)), .03); sourcil.boite = (p(215, 270, 620), p(360, 170, 700))
    corps_ = M.unit_champs([tronc, tete, bras, M.miroir(bras), jambe, M.miroir(jambe), pieds, sourcil], .03)
    M.piece('briques', corps_, .0075, fin=1, relief=.013, rug=.9, source='corps', bump=('grain', 60, .3), lis=2)
    M.moufles((.036, .03), .05, plis=(22, 30, 25), prise=True, relief=.008, rug=.9, fin=1, pas=.007, bump=('grain', 60, .3))
    # yeux de braise
    M.piece('yeux', M.unit_champs([dans(lambda P, x=x: boule(P, p(x, 216, 645), (.022, .016, .014)), p(x, 216, 645), .03) for x in (262, 314)]), .004, C=lambda v, n: np.tile(teinte('#ffb347'), (len(v), 1)), rug=.3, os='head', bump=None, lis=0)
    # four : voûte de pierre noire, braises, portes de fonte entrouvertes, tablier de cuir
    f = lambda x, y, s: p(x, y, s)
    def voute(P):
        q = P - f(287, 520, 632); a, z = np.abs(q[..., 0]), q[..., 2]; r = np.where(z > 0, np.hypot(a, z), a); d = np.maximum(np.abs(r - .215) - .058, np.abs(q[..., 1]) - .06); d = np.maximum(d, -.18 - z); th = np.arctan2(z, a); return d + .012 * (np.abs((np.where(z > 0, th / .36, z / .1) + .5) % 1 - .5) > .44)
    voute.boite = (f(150, 605, 590), f(425, 395, 680)); M.piece('voute', voute, .008, fin=1, relief=.008, rug=.8, os='spine_02', bump=('grain', 50, .3))
    M.piece('braises', dans(lambda P: np.maximum(boule(P, f(287, 530, 650), (.2, .055, .26)) + .012 * bruit(P, 25, 3), f(0, 598, 0)[2] - P[..., 2]), f(287, 520, 650), .28), .011, C=lambda v, n: mele(mele(np.tile(teinte('#ff8a1c'), (len(v), 1)), '#ffe08a', doux((bruit(v, 14, 5) + .1) * 2)), '#a02c08', doux((bruit(v, 20, 8) - .15) * 3)), rug=.6, os='spine_02', bump=None)
    def portes(P):
        d = np.full(P.shape[:-1], 9.)
        for g in (1, -1):   # charnière au bord de la voûte, ouverte vers l'avant
            o = f(287 + g * 84, 530, 612); a = np.radians(26); u = A(-g * np.cos(a), -np.sin(a), 0); w = np.cross(u, A(0, 0, 1)); q = P - o; x, y, z = q @ u, q @ w, q[..., 2]; h = .055 + np.sqrt(np.maximum(.17 ** 2 - (.17 - x.clip(0, .17)) ** 2, 0)) * .75
            e = np.maximum(np.maximum(np.maximum(-x, x - .152), np.abs(y) - .015), np.maximum(z - h, -.165 - z)); d = np.minimum(d, np.maximum(e - .003, -9)); s = -1 if w[1] > 0 else 1
            for zz in (-.1, .05): d = union(d, capsule(P, o + u * .0 + A(0, 0, zz) + w * s * .018, o + u * .06 + A(0, 0, zz) + w * s * .018, .011))
            d = union(d, chaine(P, [o + u * .125 + A(0, 0, zz) + w * s * e_ for zz, e_ in ((-.06, .012), (-.05, .04), (.02, .04), (.03, .012))], .008))
        return d
    portes.boite = (f(180, 610, 530), f(395, 420, 640)); M.piece('portes', portes, .006, fin=1, relief=.003, rug=.5, metal=.5, os='spine_02', lis=0)
    def tablier(P): x, z = P[..., 0], P[..., 2]; y0 = f(0, 0, 628)[1]; return np.maximum(np.maximum(np.abs(P[..., 1] - y0 - .02 * np.sin(x * 22) - .06 * (x / .25) ** 2 + .1 * np.maximum(0, f(0, 640, 0)[2] - z) * .4) - .009, np.abs(x) - .215 - .015 * bruit(P, 12, 4)), np.maximum(f(0, 770, 0)[2] - z + .03 * bruit(P * [1, 0, 0], 16, 6), z - f(0, 625, 0)[2]))
    tablier.boite = (f(190, 785, 595), f(385, 620, 670)); M.piece('tablier', tablier, .007, fin=1, relief=.006, rug=.8, os='pelvis')
    # cercles de cuivre : la peau des briques, gonflée, entre deux hauteurs
    def cercles(P):
        b = corps_(P) - .017; x, z = P[..., 0], P[..., 2]; d = np.full(P.shape[:-1], 9.)
        for y, e in ((612, 17), (582, 14), (511, 13), (435, 14)): d = np.minimum(d, np.maximum(b, np.where(np.abs(x) < .355, np.abs(z - f(0, y, 0)[2]) - e * M.m, 9)))
        return np.minimum(d, np.maximum(b - .004, np.abs(z - f(0, 322, 0)[2] + .55 * np.maximum(0, np.abs(x) - .1) ** 1.25) - 13 * M.m))
    cercles.boite = (f(80, 640, 600), f(495, 295, 860)); M.piece('cercles', cercles, .0065, fin=1, relief=.004, rug=.35, metal=.75, source='corps')
    # cheminée de tôle cabossée
    ch = [(384, 268), (392, 240), (412, 205), (398, 178), (412, 150), (426, 125)]; r = [34, 26, 22, 21, 22, 27]
    def cheminee(P): q = [p(x, y, 770) for x, y in ch]; d = chaine(P, q, [a * M.m for a in r], .02) + .006 * bruit(P, 14, 6); d = np.maximum(d, (P - q[-1]) @ unit(A(.35, 0, 1))); d = union(d, anneau(P, q[-1], repere((.35, 0, 1)), .058, .011)); d = creuse(d, capsule(P, q[-1] + A(.02, 0, .04), q[-1] - A(.02, 0, .06), .046)); return union(d, np.maximum(cylindre(P, q[0] - A(.03, 0, .06), q[0] + A(.02, 0, .03), .083), -9), .005)
    cheminee.boite = (p(335, 300, 715), p(460, 105, 825)); M.piece('cheminee', cheminee, .0065, fin=1, relief=.005, rug=.45, metal=.6, os='clavicle_l')
    # pelle à four, planche 118 : poignée au point 850
    S = Moule('pelle', c, .00105, 670, 1255, 0, 850); S.dos_miroir = True
    S.piece('arme', S.unit_champs([S.boudin([(670, 1060, 1255), (670, 1000, 1255), (670, 900, 1255), (670, 600, 1255)], prof=1, expo=2), S.boudin([(670, 625, 1240, 70, 70), (670, 520, 1240, 70, 70)], prof=.8)], .006), .005, fin=1, relief=.002, rug=.6)
    lame = dans(lambda P: np.maximum(np.maximum(np.abs(P[..., 1] - S.p(0, 0, 1295)[1] + .035 * np.cos((P[..., 2] - .53) * 4.4) * 1. - .03 - .35 * P[..., 0] ** 2) - .012, boite(P * [1, 0, 1], S.p(670, 315) * [1, 0, 1], (.465, 9, .545), rond=.07)), -9), S.p(670, 315), A(.25, .13, .3))
    S.piece('fer', lame, .006, fin=1, relief=.002, rug=.55, metal=.6); M.arme(S)
    P = M.peindre(); return c, P, {}

FACES = {'briques': 4200, 'mains': 1300, 'yeux': 60, 'voute': 500, 'braises': 200, 'portes': 420, 'tablier': 200, 'cercles': 1300, 'cheminee': 500, 'arme': 300, 'fer': 260}
def fabrique():
    from personnages import corps, mac
    c, P, infos = sculpte(corps, mac); return c, vers_blender(P), {}, infos
if __name__ == '__main__':
    from personnages import rendu
    rendu('fournaud', fabrique, FACES, {'briques': 1.3})
