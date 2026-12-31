"""Nadia, conductrice du bus de nuit, style BD : casquette de service, parka bordeaux, foulard moutarde au vent, chemise et cravate, grande clé en croix. Mêmes os que nadia.py."""
from bd import *
def fabrique():
    c = carrure(corps({M + 'african-female-young': .5, M + 'caucasian-female-young': .35, M + 'african-female-old': .15, M + 'universal-female-young-averagemuscle-averageweight': .85, M + 'universal-female-old-averagemuscle-averageweight': .15,
               'cheek/*-cheek-bones-incr': .5, 'eyes/*-eye-scale-incr': .2}), torse=(.04, .05), cuisses=.06)
    P = {}; man = mannequin(c); e = c.oeil; cou = c.cou
    P['peau'] = peau_visage(c, 'nadia-encre', lambda p, q: p[2] > cou - .05 and abs(p[0]) < .14, '#9a6546', '#8a4438', '#120c0a', '#4a2c20', haut=.045, bas=-.1, large=.056, force=1, teinte='#8a5530'); P['yeux'] = yeux(c, '#2a1509', '#d8cfc2'); P['yeux']['os'] = 'head'
    P['jean'] = peint(pantalon_drape(c, man, .024, .2, .0), matiere('pantalon', ('#2c2c37', '#403f4d'), .85, bump=('toile', 60, .15), tache=('#20202a', 5, .6)))
    P['pull'] = peint(gilet(c, .01, x=.16, v_=.1), matiere('gilet', ('#232a40', '#313a54'), .8, bump=('toile', 90, .12))); G_ = Surface(P['pull'], objet('_b', *c.groupe('body', lambda p, q: p[2] > cou - .25 and abs(p[0]) < .2)[:2]))
    # chemise blanche dans l'encolure, col et cravate
    V = [(x, 0, z) for z in np.linspace(cou - .0, cou - .13, 8) for x in np.linspace(-1, 1, 7) * (.05 * (1 - (cou - z) / .16) + .012)]; V = [(x, (G_.face(x, z)[0] or Vector((0, -.09, 0))).y - .004, z) for x, _, z in V]
    ch = [epaisseur(devant(objet('plastron', V, [[j * 7 + i, j * 7 + i + 1, j * 7 + i + 8, j * 7 + i + 7] for j in range(7) for i in range(6)])), .003)]
    P['chemise'] = peint(joindre('chemise', *ch), matiere('chemise', ('#cfd0cc', '#ecebe4'), .8, bump=('toile', 90, .1))); y = lambda z: (G_.face(0, z)[0] or Vector((0, -.09, 0))).y - .011
    P['cravate'] = peint(ruban('cravate', [(0, y(z), z) for z in (cou - .025, cou - .045, cou - .08, cou - .12, cou - .16)], [(0, -1, 0)] * 5, [.026, .02, .026, .032, .034], .006), matiere('cravate', ('#5a1c34', '#74284a'), .6))
    # parka courte et ample, ouverte, capuche tombée
    ourlet = c.genou + .23; ouv = lambda z: .055 + max(0, c.taillez + .1 - z) * .16 + max(0, z - cou + .1) * .3
    o, s = manteau(c, man, ourlet, .034, .3, ouv, .9, images=30, col=.015, raideur=9, plis=1.0, masse=.35, ecart=.019, pente=.2); S = Surface(o)
    q = [(.115 * math.cos(a), .035 + .085 * math.sin(a), cou - .01 + .035 * math.sin(a)) for a in np.linspace(-.55, math.pi + .55, 26)]; cap = subdiv(tube('capuche', q, [.026 + .036 * math.sin(math.pi * i / 25) ** 1.5 for i in range(26)], 14, .8), 1); deplace(cap, lambda p: .014 * bruit(p, 9)); cap = lisse(cap, 2)
    col = revers(c, S, .066, .19, x0=.06, ep=.004); l = []
    for g in (-1, 1):
        for x, z, w, h_ in ((.155, c.bassin - .02, .12, .13),):
            h, m = S.face(g * x, z)
            if h: l += [place(bloc('poche', w, .014, h_, .006), h + m * .005, m), place(bloc('rabat', w + .008, .012, .04, .005), h + m * .013 + Vector((0, 0, h_ * .4)), m)]
    s = joindre('simple', s, copie(cap, 'cap2'), copie(col, 'col2'), *[copie(x, 'p2') for x in l])
    P['parka'] = peint(joindre('parka', o, cap, col, *l), matiere('parka', ('#4f1a30', '#662540'), .6, bump=('grain', 40, .2), tache=[('#3a1022', 6, .6), ('#7d3a55', 14, .71)])); P['parka']['source'] = 'tout'; P['parka']['jupe'] = .9; P['parka']['lissew'] = 3
    T = Surface(P['parka'], P['pull']); bt = []
    for g in (-1, 1):
        for z in np.linspace(c.taillez + .16, ourlet + .08, 5):
            h, m = T.face(g * (ouv(z) + .022), z)
            if h: bt.append(tube('bt', [h - m * .002, h + m * .006], .009, 9))
    H = Surface(P['pull'], P['jean']); z = c.taillez + .005; h, _ = H.face(0, z); P['laiton'] = peint(joindre('laiton', *bt, place(bloc('boucle', .045, .008, .036, .004), h + Vector((0, -.016, 0)))), matiere('laiton', ('#b98a35', '#e0b558'), .35, .8))
    P['ceinture'] = peint(ceinture(H, z, .036, .006, 40, 0, portee=.2), matiere('cuir', ('#2c1c18', '#43302a'), .5)); P['ceinture']['source'] = 'tout'
    # foulard : deux tours, et un long pan soulevé par le vent derrière l'épaule gauche
    n = 60; tours = [(.081 * math.cos(a) * (1 + .07 * math.sin(a * 1.5)), -.016 + .084 * math.sin(a), cou + .012 + .018 * a / math.pi - .052 * max(0, -math.sin(a))) for a in np.linspace(.6, .6 + 4 * math.pi, n)]
    e1 = deplace(subdiv(tube('e', tours, [.027 + .005 * math.sin(i * 1.1) for i in range(n)], 12, .85), 1), lambda p: .006 * bruit(p, 22)); laine = matiere('foulard', ('#d09a22', '#efbe3e'), .85, bump=('toile', 60, .25), tache=('#a87414', 9, .6)); P['echarpe'] = peint(e1, laine); P['echarpe']['source'] = 'corps'
    k, w = 22, 9; V = []
    for i in range(k):
        t = i / (k - 1); L = .03 + .05 * min(1, t * 3) + .012 * math.sin(t * 9); A = Vector((.05 + .4 * t, .06 + .17 * t + .035 * math.sin(t * 8), cou + .03 + .1 * math.sin(t * 2.4) + .028 * math.sin(t * 9 + 1)))
        for j in range(w): q_ = j / (w - 1) * 2 - 1; V.append(A + Vector((.02 * q_ * math.sin(t * 6), .022 * math.sin(q_ * 3 + t * 7), q_ * L)))
    pan = objet('pan', V, [[i * w + j, i * w + j + 1, (i + 1) * w + j + 1, (i + 1) * w + j] for i in range(k - 1) for j in range(w - 1)]); fr = [tube('f', [Vector(V[(k - 1) * w + j]), Vector(V[(k - 1) * w + j]) + Vector((.035, .012, -.006))], .0035, 4) for j in range(w)]
    P['pan'] = peint(joindre('pan', subdiv(epaisseur(devant(pan), .007), 1), *fr), laine); P['pan']['os'] = 'spine_03'
    # casquette de conductrice : bandeau, plateau bombé, visière vernie, insigne
    cz, cy = e[2] + .05, e[1] + .088; f = [(.083, .104, 0, 0), (.085, .106, .034, 0), (.087, .108, .037, 0), (.116, .134, .062, -.006), (.118, .136, .07, -.007), (.1, .118, .08, -.006), (.05, .06, .087, -.003), (.001, .001, .088, 0)]
    h = subdiv(tourne('cas', [(a, b, z_) for a, b, z_, _ in f], 40), 1); p = pts(h); p[:, 2] += np.where(p[:, 2] > .045, np.clip(-p[:, 1] / .13, -.6, 1) * .018, 0); p += [0, cy, cz]; pose(h, p); P['casquette'] = peint(h, matiere('casquette', ('#1d1f30', '#2c2e44'), .7, bump=('toile', 90, .15))); P['casquette']['os'] = 'head'
    A = np.linspace(-1.1, 1.1, 17) - math.pi / 2; V = [(r_ * .083 * math.cos(a), cy + r_ * .104 * math.sin(a) - d * math.cos(a + math.pi / 2), cz + .008 - h_) for r_, d, h_ in ((.99, 0, 0), (1.04, .03, .012), (1.06, .056, .03)) for a in A]; m = len(A)
    vi = subdiv(epaisseur(devant(objet('visiere', V, [[j * m + i, j * m + i + 1, (j + 1) * m + i + 1, (j + 1) * m + i] for j in range(2) for i in range(m - 1)]), (0, 0, 1)), .005), 1); P['visiere'] = peint(vi, matiere('verni', ('#14151c', '#22242e'), .22)); P['visiere']['os'] = 'head'
    B = Vector((0, cy - .113, cz + .036)); g = [tube('ins', [B + Vector((0, .006, 0)), B + Vector((0, -.004, 0)), B + Vector((0, -.008, 0))], [.017, .017, .01], 12), tube('galon', [(.0865 * math.cos(a), cy + .1075 * math.sin(a), cz + .012) for a in np.linspace(-2.7, -.44, 20)], .0035, 6)]; P['insigne'] = peint(joindre('insigne', *g), matiere('laiton2', ('#b98a35', '#e0b558'), .35, .8)); P['insigne']['os'] = 'head'
    # cheveux bouclés, ramassés sur la nuque
    hz = lambda p: (p[1] > e[1] + .075 and e[2] - .075 < p[2] < cz + .015) or (p[1] > e[1] + .045 and e[2] - .02 < p[2] < cz + .01); G, r = seme(c, hz, 170, 4); an = Vector((0, e[1] + .19, e[2] - .045)); G += [(an + Vector(v_) * .035, Vector(v_).normalized()) for v_ in r.normal(0, .7, (70, 3))]
    P['cheveux'] = peint(joindre('cheveux', crane(c, hz, .014), tube('ch', [an + Vector((0, -.05, .01)), an, an + Vector((0, .03, -.01))], [.03, .045, .02], 10), *boucles(G, r)), matiere('cheveux', ('#120c0b', '#2a1d19'), .9, bump=('grain', 90, .3))); P['cheveux']['os'] = 'head'
    P['gants'] = gants(c, ('#2c2830', '#413b45'), .07); b1, P['semelles'] = godillots(c, .27, .013, matiere('botte', ('#1e1b20', '#322d34'), .5, bump=('grain', 45, .3))); P['bottes'] = b1; P['lacets'] = peint(joindre('lacets', *lacets(c, .09, .2, b1)), matiere('lacet', '#8d8577', .8)); P['lacets']['source'] = 'corps'
    L = .27; k = []
    for d in ((1, 0), (0, 1)): d = Vector((d[0], 0, d[1])); k += [tube('k', [d * -L, d * L], .0125, 8)] + [tube('k', [d * (s_ * (L - .05)), d * (s_ * (L - .04)), d * (s_ * (L + .014))], [.013, .023, .023], 8) for s_ in (-1, 1)]
    k.append(tube('k', [(0, -.016, 0), (0, .016, 0)], .03, 12)); cle = joindre('cle', *k); P['cle'] = peint(cle, matiere('acier', ('#9aa1a8', '#c6ccd2'), .35, .7, tache=('#6e6a66', 16, .62)))
    plie(c, [P['gants']], 'r', (62, 78, 45), (25, 30, 20)); plie(c, [P['gants']], 'l', (28, 32, 20), (8, 12, 8)); ce, ax, d, no = main_(c, 'r'); R = Matrix((d, ax.cross(d).normalized(), ax)).transposed()
    cle.data.transform(Matrix.Translation(ce + no * .032 + d * .012) @ R.to_4x4() @ Matrix.Translation((0, 0, -L * .52))); cle['os'] = 'hand_r'
    return c, P, {'parka': s, 'cheveux': fond(P['cheveux'], .011)}
if __name__ == '__main__': rendu('nadia-bus', fabrique, {'peau': 1500, 'yeux': 100, 'jean': 700, 'pull': 160, 'chemise': 40, 'cravate': 30, 'parka': 2300, 'laiton': 160, 'ceinture': 100, 'echarpe': 480, 'pan': 420, 'casquette': 420, 'visiere': 120, 'insigne': 90, 'cheveux': 500, 'gants': 800, 'bottes': 520, 'semelles': 80, 'lacets': 160, 'cle': 200}, {'peau': 1.9, 'yeux': 2.2, 'pull': .6, 'semelles': .5})
