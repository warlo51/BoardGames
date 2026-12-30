"""Inès, électricienne : casque jaune à lampe, bretelles turquoise, ceinture à outils, perche à crochet de cuivre."""
from personnages import *
def fabrique():
    c = corps({**mac(cf_y=.75, af_y=.25, uf_yxa=.4, uf_yaa=.6)}, 10); P = {}; man = mannequin(c); e = c.oeil
    P['peau'] = peau_visage(c, 'ines', tete_mains(c, .08, .17), '#9a6a4c', '#7a4236', '#1a100c', '#4a2c20', haut=.04, bas=-.09, large=.066, force=1.15, teinte='#a27253'); P['yeux'] = yeux(c, '#2a1509', '#b9b0a6'); P['yeux']['os'] = 'head'
    P['pantalon'] = peint(pantalon_drape(c, man, .017, .05, .02), matiere('pantalon', ('#181f2e', '#28324a'), .75, bump=('toile', 60, .18), tache=[('#10141d', 5, .56), ('#4a4238', 10, .69)]))
    P['pull'] = peint(gilet(c, .006, x=.15, v_=.05), matiere('pull', '#15171a', .9))
    o, s = manteau(c, man, c.taillez - .02, .021, .0, lambda z: .003 + max(0, z - c.cou + .13) * .42, .96, images=26, col=.018, ecart=.016); S = Surface(o); col = revers(c, S, .05, .12, x0=.02, ep=.005); br = []
    P['chemise'] = peint(joindre('chemise', o, col), matiere('chemise', ('#24364a', '#38506a'), .55, bump=('toile', 80, .16), tache=[('#182432', 6, .56), ('#6b5a48', 11, .7)])); P['chemise']['source'] = 'tout'; P['chemise']['lissew'] = 2
    # bandes claires sur les manches
    for q in 'lr':
        a, b = Vector(c.tete(f'upperarm_{q}')), Vector(c.tete(f'lowerarm_{q}')); d = (b - a).normalized(); u = d.orthogonal().normalized(); w = d.cross(u); m = a + (b - a) * .72; B = []
        for t in np.linspace(0, 6.283, 18, False): v = u * math.cos(t) + w * math.sin(t); h, n_ = S.tir(m + v * .13, -v); B.append((h if h else m + v * .06, v))
        br.append(ruban('bande', [x[0] for x in B], [x[1] for x in B], .032, .004, True, .003))
    P['bandes'] = peint(joindre('bandes', *br), matiere('bande', ('#8d9291', '#b3b6b2'), .4, tache=('#5d5e5b', 14, .6)))
    T = Surface(P['chemise'], P['pantalon'], P['pull']); l = []; zc = c.taillez - .015; zh = c.cou - .012
    for g in (-1, 1):
        H = [T.face(g * (.085 - .012 * t), zc + (zh - .02 - zc) * t) for t in np.linspace(0, 1, 12)] + [T.face(g * (.075 - .17 * t), zh - .01 + (zc - zh + .01) * t, False) for t in np.linspace(0, 1, 14)]; H = [h for h in H if h[0]]; l.append(ruban('bretelle', [h[0] for h in H], [h[1] for h in H], .03, .005, e=.004))
    P['bretelles'] = peint(joindre('bretelles', *l), matiere('bretelle', ('#2f7f8a', '#46a0aa'), .65, bump=('toile', 120, .3), tache=('#235a62', 12, .6)))
    cu = matiere('cuir', ('#241812', '#3f2c20'), .5, bump=('grain', 36, .4), tache=('#120c09', 7, .56)); ce = [ceinture(T, zc - .01, .05, .008, 44, 0, e=.004)]; ou = []
    for g in (-1, 1):
        h, n_ = T.tour(0 if g > 0 else math.pi, zc - .13, .01); q = h + Vector((g * .035, .0, 0)); av = (g, 0, 0)
        ce += [place(bloc('poche', .19, .075, .2, .014, 3), q, av), place(bloc('poche2', .085, .045, .15, .01), q + Vector((g * .052, -.045, -.015)), av), place(bloc('poche3', .07, .045, .13, .01), q + Vector((g * .052, .05, -.025)), av), place(bloc('patte', .09, .012, .1, .004), q + Vector((g * -.004, 0, .1)), av), place(bloc('petite', .08, .055, .14, .01), q + Vector((-g * .01, -.095, .01)), (g * .6, -.8, 0))]
        for x, y, a, k in ((.0, -.045, .1, 0), (.01, -.02, -.12, 1), (.0, .015, .05, 0), (.012, .045, .2, 1), (-.03, -.1, .1, 0)): b = q + Vector((g * x, y, .08)); ou.append(tube('outil', [b, b + Vector((g * a * .1, a * .05, .075))], [.008, .0065] if k else .0055, 6))
    ou += [place(bloc('boucle', .05, .008, .042, .003), T.face(0, zc - .01)[0] + Vector((0, -.014, 0)))]; P['ceinture'] = peint(joindre('ceinture', *ce), cu); P['outils'] = peint(joindre('outils', *ou), matiere('outil', ('#8a5a2c', '#9a9ea0'), .35, .5))
    P['ceinture']['os'] = P['outils']['os'] = 'pelvis'
    # casque
    cz, cy = e[2] + .047, e[1] + .088; k = [(.104, .128, 0), (.1, .124, .008), (.097, .12, .03), (.09, .112, .062), (.07, .088, .09), (.04, .05, .105), (.001, .001, .109)]; h = subdiv(tourne('casque', k, 40), 1); p = pts(h)
    b = p[:, 2] < .012; p[b, 1] -= .035 * np.clip(-p[b, 1] / .12, 0, 1) ** 2; p[b, 2] -= .012 * np.clip(-p[b, 1] / .12, 0, 1); p += [0, cy, cz]; pose(h, p); epaisseur(h, .005); a = np.linspace(.25, 2.9, 12); ar = [tube('arete', [(x, cy - .114 * math.cos(t), cz + .03 * 0 + .108 * math.sin(t) * (1 - abs(x) * 1.2) + .003) for t in a], .008, 6, .7) for x in (-.032, 0, .032)]
    P['casque'] = peint(joindre('casque', h, *ar), matiere('casque', ('#a8741a', '#c8932c'), .35, bump=('grain', 30, .15), tache=[('#5e4114', 9, .62), ('#7a5a22', 20, .66)])); P['casque']['os'] = 'head'
    la = Vector((0, cy - .13, cz + .055)); P['lampe'] = peint(joindre('lampe', bloc('l', .064, .035, .045, .007), tube('l2', [(0, -.016, 0), (0, -.026, 0)], [.019, .017], 12)), matiere('noir', ('#17191b', '#2c2f32'), .4)); place(P['lampe'], la); P['lampe']['os'] = 'head'
    hz = lambda p: (p[1] > e[1] + .05 and p[2] > e[2] + .0) or (p[1] > e[1] + .085 and p[2] > e[2] - .045); G, r = seme(c, hz, 70, 3); g = []; an = Vector((0, cy + .118, e[2] - .03))
    for k in range(16): t = k * .8; w = Vector((math.cos(t), .5 * math.sin(t), 0)); g.append(([an + w * .01, an + w * .02 + Vector((0, .035, -.02)), an + w * .024 + Vector((0, .045, -.09)), an + w * .02 + Vector((r.normal(0, .006), .035, -.17)), an + w * .012 + Vector((r.normal(0, .012), .02, -.23 - r.random() * .04))], 1.2))
    for q in (-1, 1):
        for k in range(4): x = q * (.068 - k * .003); y = e[1] + .03 + k * .009; g.append(([(x, y, cz + .01), (x + q * .008, y, cz - .05), (x + q * .004, y + .004, cz - .1), (x + q * (.004 + .006 * k), y + .008, cz - .15 - k * .012)], .35))
    P['cheveux'] = peint(joindre('cheveux', crane(c, hz, .006), colle(c, G, r, .06, .005), meches(g, .011)), matiere('cheveux', ('#120a07', '#26160f'), .45, bump=('grain', 90, .4))); P['cheveux']['os'] = 'head'
    P['bottes'], P['semelles'] = godillots(c, .15, .013, matiere('botte', ('#1f1812', '#3a2d20'), .5, bump=('grain', 40, .4), tache=('#4f3f2c', 9, .65)))
    # perche : bois, manchon noir, crochet de cuivre en haut (z négatif)
    P['arme'] = peint(tube('arme', [(0, 0, z) for z in np.linspace(-.42, .95, 9)], .0135, 8), matiere('bois', ('#4a2d1a', '#6b4526'), .55, bump=('cotes', 40, .3), tache=('#2b190e', 9, .58)))
    cr = [(0, 0, -.42), (0, 0, -.5)] + [(.05 - .05 * math.cos(t), 0, -.52 - .052 * math.sin(t)) for t in np.linspace(0, 4.1, 14)]; P['arme2'] = peint(joindre('arme2', tube('crochet', cr, [.016, .013] + [.0105] * 12 + [.009, .007], 8), tube('bague', [(0, 0, -.36), (0, 0, -.45)], .0175, 8)), matiere('cuivre', ('#8a4526', '#b5623a'), .35, 1.0, tache=('#4a2a1a', 14, .6)))
    P['manchon'] = peint(tube('manchon', [(0, 0, -.12), (0, 0, .13)], .0185, 8), matiere('caoutchouc', '#121315', .7))
    for n_ in ('arme', 'arme2', 'manchon'): en_main(c, P[n_], 'l')
    plie(c, [P['peau']], 'l', *POING); plie(c, [P['peau']], 'r', *REPOS)
    return c, P, {'chemise': s}, {'lueurs': [{'os': 'head', 'p': la + Vector((0, -.03, 0)), 'c': '#ffe2b0', 't': .02, 'f': 'lampe'}]}
rendu('ines', fabrique, {'peau': 2200, 'yeux': 100, 'pantalon': 800, 'pull': 100, 'chemise': 1500, 'bandes': 140, 'bretelles': 200, 'ceinture': 640, 'outils': 200, 'casque': 620, 'lampe': 110, 'cheveux': 620, 'bottes': 520, 'semelles': 90, 'arme': 100, 'arme2': 220, 'manchon': 30}, {'peau': 1.9, 'yeux': 2, 'semelles': .4, 'pull': .5})
