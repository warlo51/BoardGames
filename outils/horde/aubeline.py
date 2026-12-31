"""Aubeline, l'apicultrice des lucioles : chapeau et ruche de paille lumineuse dans le dos, robe verte, tablier, gants de cuir, enfumoir. D'après les planches 105 et 121."""
from moulage import *

def sculpte(corps, mac):
    c = corps({**mac(af_o=.6, uf_oaa=1, af_y=.4)}, 0); M = Moule('aubeline', c, .00174, 290, 715, 1112); p = M.p
    M.pose([(290, 565, 718), (290, 500, 714), (290, 430, 712), (290, 370, 715), (290, 300, 712), (290, 268, 700), (290, 158, 700)],
           [(302, 312, 712), (370, 328, 728), (425, 428, 738), (482, 532, 715), (528, 630, 690)], [(340, 610, 725), (355, 790, 728), (362, 968, 750), (378, 1030, 640)], main=1.12, tete=1.15, oeil_y=212)
    M.tete([(1628, 411), (1733, 411)], (1682, 505, p(0, 251)[2]), '#8a4a2a', zone=(.078, .14, .055), cou=.062, cuir='#8b8a88'); v, t, C = oeil(c, '#2a140a', '#c9b7a5'); M.ajoute('yeux', v, t, lambda v, n: C, 0, rug=.15, os='head', bump=None)
    ch = M.boudin([(290, 268, 745, 66, 66, 12, 40), (290, 225, 740, 85, 85, 28, 50), (290, 185, 735, 66, 66, 60, 50), (290, 165, 725, 60, 60, 60, 60)], bout=.6); e = c.oeil
    def cheveux(P):
        d = ch(P) - .002; 
        for g in (1, -1):
            for x, y, s, r in ((64, 215, 752, .026), (68, 238, 758, .03), (56, 256, 750, .026), (48, 226, 775, .03), (40, 250, 780, .026)): d = union(d, boule(P, p(290 + g * x, y, s), r), .008)
        return creuse(d, boule(P, A(0, e[1] + .035, e[2] - .02), (.076, .082, .1)), .008)
    M.piece('cheveux', dans(cheveux, p(290, 215, 740), (.16, .16, .12)), .005, fin=1, relief=.006, rug=.7, os='head')
    H = repere((0, .31, 1)); o = p(290, 199, 715); zh = lambda y: (199 - y) * M.m
    def chapeau(P): q = (P - o) @ H; r = np.hypot(q[..., 0], q[..., 1]); z = q[..., 2]; bord = smax(np.abs(z + .004 * (r / .2) ** 2 + .006 * np.sin(np.arctan2(q[..., 0], q[..., 1]) * 5) - .012) - .011, r - .204 - .006 * bruit(P, 12, 2), .006); return union(bord, creuse(tourne(P, o, H, [(0, .098), (.04, .092), (.08, .075), (.115, .055), (.138, .03), (.146, .005)], .01), boule(P, o - H[:, 2] * .03, (.088, .1, .07))), .012)
    M.piece('chapeau', dans(chapeau, o + A(0, -.01, .04), (.23, .23, .14)), .0055, fin=1, relief=.006, rug=.85, os='head', bump=('grain', 70, .3))
    robe = M.boudin([(290, 832, 712, 170, 170, 130, 125), (290, 700, 712, 145, 145, 135, 118), (290, 600, 712, 128, 128, 135, 106), (290, 510, 712, 112, 112, 130, 85), (290, 430, 712, 106, 106, 120, 68), (290, 370, 714, 96, 96, 90, 62), (290, 322, 716, 88, 88, 70, 55), (290, 295, 714, 46, 46, 45, 42)], expo=2.2, bout=.2)
    dessous = lambda P: smax(robe(P), -(np.maximum(robe(P) + .014, P[..., 2] - p(0, 640)[2])), .004); dessous.boite = robe.boite
    M.piece('robe', dessous, .0065, fin=1, relief=.007, rug=.85, source='tout', jupe=.9, sansmain=1, bump=('grain', 60, .2))
    bras = M.boudin([(368, 326, 728, 42, 60), (398, 380, 734, 40, 46), (425, 428, 738, 42, 46), (448, 472, 735, 42, 46), (478, 530, 717, 26, 30)], prof=.95, expo=2.1)
    M.piece('bras', M.colonne(bras), .006, fin=1, relief=.007, rug=.75, source='tout', bump=('grain', 60, .2)); M.mains('mains', plis=(18, 26, 18), garde=.05, fin=2, rug=.6); M.P['mains']['relief'] = .003
    jambe = M.boudin([(350, 780, 732, 46, 50, 45, 45), (356, 870, 730, 46, 50, 50, 45), (362, 930, 738, 48, 52), (370, 990, 735, 60, 60), (376, 1040, 720, 60, 60)], expo=2.1, bout=(1.3, .15))
    M.piece('jambes', M.colonne(jambe, k=.004), .006, fin=1, relief=.007, rug=.65, source='corps', bump=('grain', 50, .2))
    # ruche de paille : boudins empilés, trous d'où sort la lumière
    hr = M.boudin([(290, 552, 833), (290, 250, 833)], prof=1) if 0 else None; cr = p(287, 402, 833); rz = 153 * M.m
    trous = [(x, y) for x, y in ((1083, 283), (1166, 283), (1035, 332), (1175, 337), (1120, 373), (1185, 380), (1085, 411), (1140, 426), (1035, 455), (1163, 455), (1212, 380), (1062, 300), (1140, 300), (1100, 463), (1210, 445))]; T = []
    for x, y in trous: q = p(290 - (x - 1112), y); f = np.sqrt(max(1 - ((q[0] - cr[0]) / .19) ** 2 - ((q[2] - cr[2]) / rz) ** 2, .02)); T.append(A(q[0], cr[1] + .122 * f, q[2]))
    for x, y in ((833, 330), (855, 373), (865, 450), (803, 398), (830, 278), (868, 305)): q = p(0, y, x); f = np.sqrt(max(1 - ((q[1] - cr[1]) / .122) ** 2 - ((q[2] - cr[2]) / rz) ** 2, .02)); T += [A(cr[0] + g * .19 * f, q[1], q[2]) for g in (1, -1)]
    def ruche(P):
        z = P[..., 2]; d = boule(P, cr, (.19, .122, rz)) * .9; d = np.where(z < cr[2], np.minimum(d, d * .7 + .3 * (np.hypot(P[..., 0] - cr[0], (P[..., 1] - cr[1]) * 1.55) - .19)), d); d = np.maximum(d, np.abs(z - cr[2]) - rz) - .007 * np.abs(np.sin((z - cr[2]) * np.pi / .034))
        for q in T: d = creuse(d, boule(P, q, .0165), .004)
        return d
    M.piece('ruche', dans(ruche, cr, (.22, .15, .29)), .006, fin=1, relief=.004, rug=.9, os='spine_03', bump=('grain', 70, .3))
    M.piece('lueurs', dans(lambda P: np.min([boule(P, q - unit((q - cr) * [1, 1.6, .7]) * .008, .013) for q in T], 0), cr, (.22, .15, .29)), .006, C=uni('#ffd45e', '#fff2b8'), rug=.4, os='spine_03', bump=None, lis=0, mini=0)
    pl = lambda y: lambda P: P[..., 2] - p(0, y)[2] - .15 * (P[..., 1] - cr[1])
    M.piece('sangle', M.sangle(dans(lambda P: np.maximum(boule(P, cr, (.19, .122, rz)), -9) - .006, cr, (.22, .15, .29)), pl(487), .036, .008), .0055, fin=1, relief=.002, rug=.6, os='spine_03')
    # enfumoir, planche 121, tenu par sa crosse de bois
    S = Moule('enfumoir', c, .00047, 555, 1660, 0, 235); S.dos_miroir = True; S.cs = 1790; g = lambda x, y: S.p(555, y, x)
    crosse = [g(1530, 420), g(1530, 380), g(1565, 290), g(1640, 215), g(1720, 185), g(1790, 178)]
    S.piece('arme', dans(lambda P: np.minimum(chaine(P, crosse, [.012, .016, .019, .019, .018, .018], .006), boite(P, g(1540, 690), (.075, .022, .245), rond=.006)), g(1650, 550), (.06, .09, .22)), .0045, fin=1, relief=.0015, rug=.7)
    pot = lambda P: tourne(P, g(1307, 1040), np.eye(3), [((1040 - y) * S.m, r * S.m) for y, r in ((1040, 200), (1000, 190), (985, 180), (930, 180), (600, 180), (500, 186), (480, 178), (380, 125), (290, 62))], .004)
    def bec(P): q = [g(1290, 330), g(1230, 250), g(1130, 165), g(1040, 130), g(950, 150)]; return creuse(union(pot(P), chaine(P, q, [.03, .028, .026, .026, .034], .012), .01), capsule(P, g(980, 143), g(900, 165), .02, .034), .003)
    S.piece('enfumoir', dans(bec, g(1200, 570), (.11, .15, .24)), .005, fin=1, relief=.002, rug=.35, metal=.75)
    S.piece('soufflet', dans(lambda P: smax(boite(P, g(1690, 690), (.16, .12, .22), rond=.02), ((P - g(1905, 520)) @ unit(A(0, 1, .43 * -1 + .0))) , .01) + .004 * np.sin(P[..., 1] * 200), g(1690, 690), (.1, .09, .13)), .005, fin=1, relief=.003, rug=.85)
    v0 = {n: q for n, q in S.peindre('lr').items()}; h = c.T['hand_r']   # suspendu à la main : la crosse passe dans le poing
    for n, q in v0.items(): v = q['v']; q['v'] = en_main(c, np.stack([-v[:, 2], -v[:, 0], v[:, 1]], 1), 'r'); q['os'] = 'hand_r'; M.P[n] = q
    infos = {'lueurs': [{'os': 'spine_03', 'p': (cr + A(0, .1, 0)).tolist()}]}
    return c, M.peindre(), infos

FACES = {'tete': 1900, 'yeux': 100, 'cheveux': 900, 'chapeau': 900, 'robe': 1800, 'bras': 900, 'mains': 1500, 'jambes': 1200, 'ruche': 1500, 'lueurs': 400, 'sangle': 160, 'arme': 260, 'enfumoir': 700, 'soufflet': 160}
def fabrique():
    from personnages import corps, mac
    c, P, infos = sculpte(corps, mac); return c, vers_blender(P), {}, infos
if __name__ == '__main__':
    from personnages import rendu
    rendu('aubeline', fabrique, FACES, {'tete': 1.8, 'yeux': 2})
