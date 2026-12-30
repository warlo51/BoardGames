"""Anselme, fossoyeur : feutre noir à ruban vert, long ciré à pèlerine, gilet, pelle, éclat vert dans la paume."""
from personnages import *
def fabrique():
    c = corps({**mac(cm_o=.6, cm_y=.2, am_o=.2, um_ona=.45, um_oan=.35, um_yan=.2), 'cheek/*-cheek-volume-decr': .5, 'cheek/*-cheek-bones-incr': .5, 'head/head-age-incr': .4}, 16); P = {}; man = mannequin(c); e = c.oeil
    P['peau'] = peau_visage(c, 'anselme', tete_mains(c, .07, .2), '#94694e', '#7a4236', '#3a332d', '#4a2c20', haut=.035, bas=-.075, force=1.25, teinte='#a0755a'); P['yeux'] = yeux(c, '#2a1c10', '#b0a698'); P['yeux']['os'] = 'head'
    P['pantalon'] = peint(pantalon_drape(c, man, .016, .05, .02), matiere('pantalon', ('#141415', '#232222'), .8, bump=('toile', 60, .15), tache=('#2c2722', 9, .66)))
    P['gilet'] = peint(gilet(c, .013, x=.16, v_=.09), matiere('gilet', ('#161c16', '#232c22'), .8, bump=('toile', 80, .12), tache=('#0d100d', 7, .6)))
    ouv = lambda z: .035 + max(0, z - c.cou + .14) * .22 + max(0, c.taillez + .1 - z) * .1; cire = matiere('cire', ('#141a18', '#232c29'), .56, bump=('grain', 24, .5), tache=[('#0b0e0d', 5, .55), ('#3a4540', 12, .67)])
    o, s = manteau(c, man, .3, .03, .2, ouv, .96, fente=.4, images=30, col=.01, raideur=9, plis=1.0, masse=.35, ecart=.02); col = revers(c, Surface(o), .065, .24, x0=.045)
    s = joindre('s', s, copie(col, 'c')); P['manteau'] = peint(joindre('manteau', o, col), cire); P['manteau']['source'] = 'tout'; P['manteau']['jupe'] = 1; P['manteau']['lissew'] = 4
    pl, s2 = cape(c, s, c.taillez + .06, (.34, .185), .16, .5, 9, .025, 80, 16, 30, ecart=.012, ep=.006); P['pelerine'] = peint(pl, cire); P['pelerine']['source'] = 'tout'; P['pelerine']['sansmain'] = 1; P['pelerine']['lissew'] = 5
    # feutre
    cz, cy = e[2] + .05, e[1] + .088; f = [(.172, .185, .012), (.168, .182, .004), (.12, .135, -.002), (.086, .106, .003), (.085, .105, .035), (.079, .1, .085), (.07, .09, .112), (.05, .062, .117), (.02, .03, .106), (.001, .001, .102)]
    h = subdiv(tourne('feutre', [(a, b, z) for a, b, z in f], 40), 1); p = pts(h); q = p.copy(); p[:, 2] += np.where(p[:, 2] < .02, .022 * np.abs(q[:, 0] / .17) ** 2 - .016 * np.clip(-q[:, 1] / .18, 0, 1) ** 2, 0); p[:, 0] *= 1 - .16 * np.clip((p[:, 2] - .08) / .03, 0, 1) * np.clip(-q[:, 1] / .08, 0, 1); p += [0, cy, cz]; pose(h, p); epaisseur(h, .005)
    P['chapeau'] = peint(deplace(h, lambda p: .003 * bruit(p, 18)), matiere('feutre', ('#0e1011', '#1d2021'), .5, bump=('grain', 40, .4), tache=('#2e3232', 11, .68))); P['chapeau']['os'] = 'head'
    ru = tourne('ruban', [(.0885, .1085, .006), (.0895, .1095, .02), (.0875, .1075, .044)], 40); p = pts(ru); p += [0, cy, cz]; pose(ru, p); P['ruban'] = peint(deplace(subdiv(epaisseur(ru, -.004), 1), lambda p: .003 * bruit(p, 34)), matiere('ruban', ('#46602c', '#64823f'), .7, tache=('#2f421d', 14, .6))); P['ruban']['os'] = 'head'
    hz = lambda p: p[1] > e[1] + .066 and p[2] > e[2] - .05 and p[2] < cz + .02; G, r = seme(c, hz, 110, 3); P['cheveux'] = peint(joindre('cheveux', crane(c, hz, .004), colle(c, G, r, .045, .004)), matiere('cheveux', ('#35322e', '#5c5750'), .6, bump=('grain', 90, .4))); P['cheveux']['os'] = 'head'
    bz = lambda p: p[1] < e[1] + .02 and abs(p[0]) < .026 and p[2] < e[2] - .088 and p[2] > e[2] - .125; P['barbe'] = peint(joindre('barbe', crane(c, bz, .005, 2), barbe(c, bz, 130, .036, .0034, 5)), matiere('barbe', ('#7d7970', '#aaa59a'), .7, bump=('grain', 90, .4))); P['barbe']['os'] = 'head'
    P['bottes'], P['semelles'] = godillots(c, .13, .011, matiere('soulier', ('#141312', '#262321'), .5, bump=('grain', 45, .3)))
    # pelle : z vers le bas
    m = [tube('manche', [(0, 0, z) for z in np.linspace(-.3, .82, 8)], .0145, 8), tube('pomme', [(0, 0, -.325), (0, 0, -.31), (0, 0, -.29), (0, 0, -.275)], [.012, .021, .021, .013], 8)]; bois = matiere('bois', ('#4a2d1a', '#6b4526'), .55, bump=('cotes', 40, .3), tache=('#2b190e', 9, .58)); P['arme'] = peint(joindre('arme', *m), bois)
    n, k = 9, 10; V = []
    for j in range(k):
        f = j / (k - 1); L = .088 * (1 if f < .5 else math.sqrt(max(0, 1 - ((f - .5) / .5) ** 2.1))) + .004
        for t in np.linspace(-1, 1, n): V.append((t * L, .022 * t * t - .012 * (1 - f) * (1 - abs(t)), .8 + .27 * f))
    fer = subdiv(epaisseur(objet('fer', V, [[j * n + i, j * n + i + 1, (j + 1) * n + i + 1, (j + 1) * n + i] for j in range(k - 1) for i in range(n - 1)]), .005), 1); do = tube('douille', [(0, 0, .66), (0, 0, .78), (0, -.004, .9), (0, -.002, 1.0)], [.019, .02, .015, .003], 8)
    P['arme2'] = peint(joindre('arme2', fer, do), matiere('fer', ('#3e3a36', '#5b544d'), .5, .8, tache=('#4a2e1c', 8, .56))); en_main(c, P['arme'], 'r'); en_main(c, P['arme2'], 'r'); plie(c, [P['peau']], 'r', *POING); plie(c, [P['peau']], 'l', *OUVERTE)
    return c, P, {'manteau': s, 'pelerine': s2}, {'lueurs': [{'os': 'hand_l', 'p': creux(c, 'l', .1), 'c': '#a8e070', 't': .05, 'f': 'eclat'}]}
rendu('anselme', fabrique, {'peau': 2200, 'yeux': 100, 'pantalon': 380, 'gilet': 160, 'manteau': 1700, 'pelerine': 700, 'chapeau': 560, 'ruban': 160, 'cheveux': 260, 'barbe': 260, 'bottes': 400, 'semelles': 80, 'arme': 110, 'arme2': 200}, {'peau': 1.9, 'yeux': 2, 'semelles': .4, 'gilet': .7})
