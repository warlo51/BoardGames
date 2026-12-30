"""Le Vigile : agent antiémeute mort, casque à visière, gilet lourd, épaulières, bouclier bleu rouillé et matraque."""
from personnages import *
def fabrique():
    c = corps({**mac(cm_y=.4, cm_o=.6, um_yxa=.7, um_yxx=.3), 'cheek/*-cheek-volume-decr': .9, 'cheek/*-cheek-inner-decr': .6, 'cheek/*-cheek-bones-incr': .7, 'eyes/*-eye-push2-in': .6, 'expression/units/caucasian/mouth-open': .25}, 8); P = {}; man = mannequin(c); e = c.oeil
    P['peau'] = peau_visage(c, 'vigile', tete_mains(c, -.04, .13), '#74745c', '#4b3a34', '#241d18', '#241c18', .5, ('grain', 90, .45), 1, mort=True, sale=crasse(c, '#4c5140', force=.8), haut=.02, bas=-.09, force=2.0, teinte='#7d7d66'); P['yeux'] = yeux(c, '#a9a58c', '#a9a48c', True); P['yeux']['os'] = 'head'
    tr = matiere('treillis', ('#2c2a25', '#474339'), .65, bump=('grain', 40, .3), tache=[('#0f0e0d', 5, .56), ('#4a4234', 10, .68)]); P['pantalon'] = peint(pantalon_drape(c, man, .022, .09, .0, ampleur=.08), tr)
    o, s = manteau(c, man, c.bassin - .01, .018, .0, None, .22, images=22, col=.02, ecart=.012); P['chemise'] = peint(o, tr); P['chemise']['source'] = 'tout'
    noir = matiere('gilet', ('#24262a', '#3f4146'), .48, bump=('grain', 34, .3), tache=[('#0b0c0d', 6, .57), ('#4b4a46', 14, .69)])
    v, f, _ = c.groupe('helper-tights', lambda p, q: c.taillez - .06 < p[2] < c.cou - .015 and abs(p[0]) < .165); g = bouche_trous(gonfle(objet('g', v, f), .036)); g = lisse(remaille(g, .012), 8); S = Surface(g); L = [g]
    for z, l in ((c.taillez - .03, .04), (c.taillez + .04, .032), (c.taillez + .1, .032)): L.append(ceinture(S, z, l, .012, 40, 0, e=.0))
    for a in (True, False):
        k = -1 if a else 1; h = S.face(0, c.cou - .2, a)[0]; L.append(place(bloc('plaque', .25, .022, .2, .014, 3), h + Vector((0, -.0 * k, 0)), (0, k, 0)))
        for x in (-.12, .12):
            for z in (c.taillez + .07, c.taillez + .0): h = S.face(x, z, a)[0]; L.append(place(bloc('p', .055, .035, .06, .008), h, (x * .8, k, 0)))
        for x in (-.105, .105):
            for t in range(3): h = S.face(x, c.cou - .035 - t * .036, a)[0]; h and L.append(place(bloc('p', .06, .016, .03, .005), h + Vector((0, k * .004, 0)), (0, k, .3 * -k * 0 + .4)))
    for q, k in (('l', 1), ('r', -1)):   # épaulières en écailles
        a, b = Vector(c.tete(f'upperarm_{q}')), Vector(c.tete(f'lowerarm_{q}')); d = (b - a).normalized()
        for t, R, l in ((.06, .1, .15), (.36, .083, .085), (.55, .077, .08)):
            u = Vector((k, 0, .55)); u = (u - d * u.dot(d)).normalized(); w = d.cross(u); m = a + (b - a) * t; V = [m + d * (x * l / 2) + (u * math.cos(y) + w * math.sin(y)) * (R * (1 - .16 * x * x) + .006) for x in np.linspace(-1, 1, 6) for y in np.linspace(-1.35, 1.35, 11)]
            L.append(subdiv(epaisseur(objet('e', V, [[i * 11 + j, i * 11 + j + 1, (i + 1) * 11 + j + 1, (i + 1) * 11 + j] for i in range(5) for j in range(10)]), .012), 1))
    P['gilet'] = peint(joindre('gilet', *L), noir); P['gilet']['source'] = 'tout'; P['gilet']['lissew'] = 1
    # casque, écouteurs, visière relevée
    cz, cy = e[2] + .035, e[1] + .09; h = subdiv(tourne('casque', [(.1, .122, -.0), (.106, .13, .02), (.105, .128, .05), (.09, .112, .092), (.055, .07, .122), (.001, .001, .133)], 36), 1); p = pts(h); k = np.clip((p[:, 1] + .02) / .1, 0, 1) * (p[:, 2] < .03); p[:, 2] -= k * .085; p += [0, cy, cz]; pose(h, p); epaisseur(h, .008); K = [h]
    for x in (-1, 1): K += [tube('oreille', [(x * .098, cy + .005, cz - .045), (x * .122, cy + .005, cz - .045), (x * .128, cy + .005, cz - .045)], [.045, .042, .025], 14), tube('pivot', [(x * .1, cy - .035, cz + .035), (x * .125, cy - .035, cz + .035)], .018, 10), tube('jug', [(x * .098, cy + .0, cz - .07), (x * .07, cy - .045, cz - .135), (x * .012, cy - .085, cz - .158)], .006, 6)]
    K.append(tube('bord', [(.112 * math.sin(t), cy - .137 * math.cos(t), cz + .06) for t in np.linspace(-1.45, 1.45, 18)], .009, 7, 1.3)); P['casque'] = peint(joindre('casque', *K), matiere('coque', ('#1f2125', '#3a3d42'), .32, .2, bump=('grain', 30, .15), tache=('#4a4a48', 13, .68))); P['casque']['os'] = 'head'
    V = [((.116 + .012 * f) * math.sin(t), cy - (.143 + .055 * f) * math.cos(t) * (1 if abs(t) < 9 else 0), cz + .06 - .085 * f) for f in np.linspace(0, 1, 5) for t in np.linspace(-1.3, 1.3, 17)]; P['visiere'] = peint(epaisseur(objet('visiere', V, [[j * 17 + i, j * 17 + i + 1, (j + 1) * 17 + i + 1, (j + 1) * 17 + i] for j in range(4) for i in range(16)]), .004), matiere('visiere', ('#4a5058', '#7a828a'), .14, .55, tache=('#2c3036', 7, .56))); P['visiere']['os'] = 'head'
    P['bottes'], P['semelles'] = godillots(c, .19, .015, matiere('botte', ('#12110f', '#27231d'), .45, bump=('grain', 40, .4), tache=('#40382a', 9, .66)))
    # bouclier : du côté du dos de la main droite, poignée verticale
    ce, ax, d, n = main_(c, 'r'); y = -1 if n.dot(ax.cross(d)) > 0 else 1; b = bloc('b', .5, .02, .74, .0); mod(b, 'BEVEL', width=.045, segments=4, affect='EDGES') if 0 else None; bo = objet('b', [(x, yy, z) for yy in (-.009, .009) for x, z in [(sx * (.25 - .05 * (1 - math.cos(t))) , sz * (.37 - .05 * (1 - math.sin(t)))) for sx, sz, T in ((1, 1, (0, .5, 1)), (-1, 1, (1, .5, 0)), (-1, -1, (0, .5, 1)), (1, -1, (1, .5, 0))) for t in [q * math.pi / 2 for q in T]]], [list(range(12))[::-1], list(range(12, 24))] + [[i, (i + 1) % 12, (i + 1) % 12 + 12, i + 12] for i in range(12)]); bpy.data.objects.remove(b)
    p = pts(bo); bo = remaille(epaisseur(bo, .001) if 0 else bo, .012); p = pts(bo); p[:, 1] += -y * .9 * p[:, 0] ** 2; pose(bo, p); lisse(bo, 2)
    bd = [(x, -y * .9 * x * x, z) for x, z in [(sx * .238, sz * .358) for sx, sz in ((1, 1), (-1, 1), (-1, -1), (1, -1))]]; bo.data.transform(Matrix.Translation((-.02, y * .075, .06)))
    P['arme'] = peint(bo, matiere('bouclier', ('#3a5464', '#587687'), .5, .35, bump=('grain', 26, .4), tache=[('#4a3222', 7, .57), ('#1c262d', 11, .63), ('#7a8c96', 18, .7)])); an = joindre('anse', tube('anse', [(0, y * .06, -.09), (0, 0, -.075), (0, 0, .075), (0, y * .06, .09)], .012, 8), place(bloc('pl', .11, .012, .22, .004), (0, y * .06, 0))); P['poignee'] = peint(an, matiere('noir', ('#121314', '#26282a'), .45))
    for k in ('arme', 'poignee'): en_main(c, P[k], 'r', .024)
    P['arme2'] = peint(tube('matraque', [(0, 0, z) for z in (-.11, -.1, .05, .06, .46, .47)], [.012, .0165, .0165, .0145, .0145, .009], 9), matiere('mat', ('#0f1011', '#222426'), .35)); en_main(c, P['arme2'], 'l'); plie(c, [P['peau']], 'r', *POING); plie(c, [P['peau']], 'l', *POING)
    return c, P, {'chemise': s}
rendu('vigile', fabrique, {'peau': 1500, 'yeux': 40, 'pantalon': 600, 'chemise': 420, 'gilet': 1500, 'casque': 560, 'visiere': 130, 'bottes': 360, 'semelles': 60, 'arme': 260, 'poignee': 50, 'arme2': 80}, {'peau': 1.5, 'yeux': 1.4, 'semelles': .4, 'chemise': .7})
