"""Inès, électricienne du réseau, style BD : casque jaune à lampe ronde, combinaison pétrole à bandes claires, gros gants, corde lovée, perche rouge et jaune. Mêmes os que ines.py."""
from bd import *
def fabrique():
    c = carrure(corps({**mac(cf_y=.75, af_y=.25, uf_yxa=.4, uf_yaa=.6)}, 10), torse=(.04, .05), cuisses=.06); P = {}; man = mannequin(c); e = c.oeil
    P['peau'] = peau_visage(c, 'ines-encre', lambda p, q: p[2] > c.cou - .06 and abs(p[0]) < .14, '#a5745a', '#8a4a3c', '#1a100c', '#4a2c20', haut=.04, bas=-.09, large=.056, force=1, teinte='#bb7f54'); P['yeux'] = yeux(c, '#2a1509', '#d8cfc2'); P['yeux']['os'] = 'head'
    toile = lambda n: matiere(n, ('#174850', '#22606a'), .7, bump=('toile', 70, .16), tache=[('#10363e', 6, .6), ('#3b7a80', 14, .72)])
    P['pantalon'] = peint(pantalon_drape(c, man, .025, .1, .012), toile('bas'))
    P['pull'] = peint(gilet(c, .006, x=.15, v_=.05), matiere('pull', ('#6d7274', '#8c9192'), .9))
    o, s = manteau(c, man, c.bassin - .03, .027, .08, lambda z: max(0, z - c.cou + .1) * .42, .74, images=26, col=.02, ecart=.016, pente=.15); S = Surface(o); col = revers(c, S, .05, .1, x0=.012, ep=.006)
    P['veste'] = peint(joindre('veste', o, col), toile('haut')); P['veste']['source'] = 'tout'; P['veste']['lissew'] = 2; T = Surface(P['veste'], P['pantalon'], P['pull'])
    q = [(.1 * math.cos(a), .035 + .08 * math.sin(a), c.cou + .0 + .03 * math.sin(a)) for a in np.linspace(-.4, math.pi + .4, 24)]; P['capuche'] = peint(deplace(subdiv(tube('capuche', q, [.016 + .026 * math.sin(math.pi * i / 23) ** 1.5 for i in range(24)], 12, .8), 1), lambda p: .008 * bruit(p, 12)), matiere('molleton', ('#6d7274', '#949a9b'), .9, bump=('grain', 60, .3))); P['capuche']['os'] = 'spine_03'
    def tour(S, z, av): H = [S.face(x, z, av) for x in np.linspace(-.15, .15, 15)]; H = [h for h in H if h[0]]; return ruban('bande', [h[0] for h in H], [h[1] for h in H], .036, .005, e=.004)
    br = [bande(c, S, q, 'upperarm', .62, .036) for q in 'lr'] + [bande(c, S, q, 'lowerarm', .3, .03) for q in 'lr'] + [tour(S, c.cou - .18, d) for d in (True, False)]; J = Surface(P['pantalon']); br += [bande(c, J, q, 'calf', .42, .046) for q in 'lr']
    P['bandes'] = peint(joindre('bandes', *br), matiere('bande', ('#b9bfb8', '#e2e6dc'), .4, tache=('#8d918a', 14, .62))); P['bandes']['source'] = 'tout'; P['bandes']['lissew'] = 1
    # ceinture à outils
    zc = c.taillez + .0; cuir = matiere('cuir', ('#5a3820', '#7d5231'), .5, bump=('grain', 36, .4), tache=('#3d2412', 7, .6)); ce = [ceinture(T, zc, .046, .008, 44, 0, e=.004, portee=.21)]; ou = []
    for g in (-1, 1):
        h, _ = T.tour(0 if g > 0 else math.pi, zc - .09, .01); q = h + Vector((g * .026, 0, 0)); av = (g, 0, 0)
        if g > 0: ce += [place(bloc('poche', .12, .06, .15, .014, 3), q, av), place(bloc('rabat', .126, .014, .06, .006), q + Vector((.032, 0, .05)), av)]; ou += [tube('outil', [q + Vector((x, y, .06)), q + Vector((x, y, .13))], k, 7) for x, y, k in ((.004, -.03, .009), (0, .0, .007), (.004, .035, .01))]
        ce += [place(bloc('petite', .075, .045, .1, .01), T.face(g * .105, zc - .075)[0] + Vector((0, -.018, 0)), (g * .3, -1, 0))]
    h = T.face(0, zc)[0]; P['ceinture'] = peint(joindre('ceinture', *ce), cuir); ou.append(place(bloc('boucle', .055, .009, .046, .004), h + Vector((0, -.018, 0)))); P['outils'] = peint(joindre('outils', *ou), matiere('outil', ('#a9afb0', '#c9cdcb'), .35, .5)); P['ceinture']['os'] = P['outils']['os'] = 'pelvis'
    # corde lovée sur la hanche droite
    h, _ = T.tour(math.pi, zc - .13, .0); r = np.random.default_rng(2); co = []
    for i in range(6): R_ = .083 + r.uniform(-.008, .01); x = h.x - .014 - .011 * (i % 3); y0, z0 = r.uniform(-.008, .008, 2); co.append(tube('corde', [(x - .006 * math.sin(3 * a), h.y + y0 + R_ * .75 * math.cos(a), h.z - .01 + z0 + R_ * 1.15 * math.sin(a)) for a in np.linspace(0, 6.283, 22, False)], .0075, 6, 1, True))
    co.append(tube('lien', [(h.x - .025 + .024 * math.cos(a), h.y, zc - .06 + .03 * math.sin(a)) for a in np.linspace(0, 6.283, 12, False)], .008, 6, 1, True)); P['corde'] = peint(joindre('corde', *co), matiere('corde', ('#c9981d', '#eec23a'), .7, bump=('cotes', 160, .5))); P['corde']['os'] = 'pelvis'
    # casque
    cz, cy = e[2] + .047, e[1] + .088; k = [(.108, .132, 0), (.102, .126, .008), (.098, .121, .03), (.091, .113, .062), (.071, .089, .09), (.04, .05, .105), (.001, .001, .109)]; h = subdiv(tourne('casque', k, 40), 1); p = pts(h)
    b = p[:, 2] < .012; p[b, 1] -= .035 * np.clip(-p[b, 1] / .12, 0, 1) ** 2; p[b, 2] -= .012 * np.clip(-p[b, 1] / .12, 0, 1); p += [0, cy, cz]; pose(h, p); epaisseur(h, .005); a = np.linspace(.25, 2.9, 12); ar = [tube('arete', [(x, cy - .114 * math.cos(t), cz + .108 * math.sin(t) * (1 - abs(x) * 1.2) + .003) for t in a], .008, 6, .7) for x in (-.032, 0, .032)]
    P['casque'] = peint(joindre('casque', h, *ar), matiere('casque', ('#d99a14', '#f5bf2c'), .32, bump=('grain', 30, .12), tache=('#a8740f', 12, .67))); P['casque']['os'] = 'head'
    la = Vector((0, cy - .128, cz + .055)); L = joindre('lampe', tube('l', [(0, .02, 0), (0, -.012, 0), (0, -.02, 0)], [.03, .033, .029], 18), bloc('pied', .05, .02, .03, .005), ); place(L, la); P['lampe'] = peint(L, matiere('noir', ('#2a2d30', '#43474a'), .4)); P['lampe']['os'] = 'head'
    P['verre'] = peint(tube('verre', [la + Vector((0, -.016, 0)), la + Vector((0, -.024, 0))], [.024, .022], 16), matiere('verre', ('#ffe9b8', '#fff4d8'), .2)); P['verre']['os'] = 'head'
    hz = lambda p: (p[1] > e[1] + .05 and p[2] > e[2] + .0) or (p[1] > e[1] + .085 and p[2] > e[2] - .045); G, r = seme(c, hz, 70, 3); an = Vector((0, cy + .118, e[2] - .03)); g = []
    for k in range(34): t = k * .8; w = Vector((math.cos(t), .5 * math.sin(t), 0)) * (.5 + .5 * (k % 3) / 2); g.append(([an + w * .01, an + w * .026 + Vector((0, .04, -.01)), an + w * .042 + Vector((0, .065, -.07)), an + w * .036 + Vector((r.normal(0, .008), .06, -.14)), an + w * .02 + Vector((r.normal(0, .014), .05, -.19 - r.random() * .04))], 1.2))
    for q in (-1, 1):
        for k in range(4): x = q * (.068 - k * .003); y = e[1] + .03 + k * .009; g.append(([(x, y, cz + .01), (x + q * .008, y, cz - .05), (x + q * .004, y + .004, cz - .1), (x + q * (.004 + .006 * k), y + .008, cz - .14 - k * .01)], .4))
    P['cheveux'] = peint(joindre('cheveux', crane(c, hz, .008), colle(c, G, r, .06, .005), meches(g, .012)), matiere('cheveux', ('#170d09', '#2f1d14'), .85, bump=('grain', 90, .4))); P['cheveux']['os'] = 'head'
    P['bottes'], P['semelles'] = godillots(c, .15, .014, matiere('botte', ('#4a3220', '#6b4a30'), .5, bump=('grain', 40, .4), tache=('#33210f', 9, .62)))
    P['gants'] = gants(c, ('#cf951a', '#efbb38'), .05, .009); P['manchettes'] = peint(joindre('m', *[anneau(c, q, 'lowerarm', .72, .05, .012, 1.8, 20, 8) for q in 'lr']), P['gants'].data.materials[0]); P['manchettes']['source'] = 'corps'
    # perche isolante : bandes rouges et jaunes, crochet noir en haut (z négatif)
    Z = np.linspace(-.4, .95, 8); tr = [tube('t', [(0, 0, a), (0, 0, b_)], .0155, 8) for a, b_ in zip(Z, Z[1:])]; P['arme'] = peint(joindre('arme', *tr[::2]), matiere('rouge', ('#b03222', '#d1472f'), .4)); P['jaune'] = peint(joindre('jaune', *tr[1::2]), matiere('jaune', ('#d9a01c', '#f2c238'), .4))
    cr = [(0, 0, -.4), (0, 0, -.5)] + [(.055 - .055 * math.cos(t), 0, -.52 - .058 * math.sin(t)) for t in np.linspace(0, 4.1, 14)]; P['arme2'] = peint(joindre('arme2', tube('crochet', cr, [.018, .015] + [.0125] * 12 + [.011, .009], 8), *[tube('bague', [(0, 0, a), (0, 0, a - .03)], .0205, 10) for a in (-.37, .95)]), matiere('fer', ('#2a2c30', '#45494f'), .35, .7))
    for n_ in ('arme', 'arme2', 'jaune'): en_main(c, P[n_], 'l')
    plie(c, [P['gants']], 'l', *POING); plie(c, [P['gants']], 'r', *REPOS)
    return c, P, {'veste': s, 'cheveux': fond(P['cheveux'], .01)}, {'lueurs': [{'os': 'head', 'p': la + Vector((0, -.03, 0)), 'c': '#ffe2b0', 't': .02, 'f': 'lampe'}]}
if __name__ == '__main__': rendu('ines-reseau', fabrique, {'peau': 1500, 'yeux': 100, 'pantalon': 950, 'pull': 80, 'veste': 1500, 'capuche': 200, 'bandes': 520, 'ceinture': 420, 'outils': 120, 'corde': 620, 'casque': 560, 'lampe': 110, 'verre': 40, 'cheveux': 560, 'bottes': 460, 'semelles': 90, 'gants': 800, 'manchettes': 140, 'arme': 110, 'jaune': 90, 'arme2': 200}, {'peau': 1.9, 'yeux': 2, 'semelles': .4, 'pull': .5})
