"""Soline, gardienne du feu : longue crinière rousse, grande cape brune à fermoir de laiton, bâton à anneau et flamme."""
from personnages import *
def fabrique():
    c = corps({**mac(cf_y=.85, cf_o=.15, uf_yaa=.9, uf_oaa=.1)}, 20); P = {}; man = mannequin(c); e = c.oeil
    P['peau'] = peau_visage(c, 'soline', tete_mains(c, .1), '#c39a82', '#94564a', '#7a3a1c', '#5a3426', haut=.07, bas=-.085, large=.062, force=1.12); P['yeux'] = yeux(c, '#4a5a4a', '#c2bab0'); P['yeux']['os'] = 'head'
    sombre = matiere('tunique', ('#17191c', '#262a2e'), .75, bump=('toile', 60, .2), tache=('#33261c', 9, .64)); o, s1 = manteau(c, man, .26, .016, .2, None, .97, images=24, ecart=.012); P['tunique'] = peint(o, sombre); P['tunique']['source'] = 'tout'; P['tunique']['jupe'] = 1; P['tunique']['lissew'] = 3
    dr, s2 = cape(c, s1, .11, (.42, .31), .07, .3, 9, .06, 120, 34, 40, ecart=.016, ep=0, raideur=14)
    P['cape'] = peint(dr, matiere('cape', ('#2b1a10', '#432a1b'), .86, bump=('grain', 22, .4), tache=[('#150d09', 5, .55), ('#5e3014', 5.5, .63)])); P['cape']['source'] = 'tout'; P['cape']['sansmain'] = 1; P['cape']['jupe'] = .8; P['cape']['lissew'] = 8
    S = Surface(P['cape']); b = S.face(0, c.cou - .02)[0] or Vector((0, -.1, c.cou - .02)); b.y = min(b.y, -.085); P['fermoir'] = peint(joindre('f', tube('f', [b + Vector((0, 0, 0)), b + Vector((0, -.014, 0))], [.03, .026], 14), tube('f2', [b + Vector((0, -.012, 0)), b + Vector((0, -.022, 0))], [.015, .01], 10)), matiere('laiton', ('#8a6a30', '#b58e46'), .35, 1.0)); P['fermoir']['os'] = 'spine_03'
    # crinière : une masse, puis de longues mèches ondulées qui tombent sur la cape
    hz = lambda p: p[2] > e[2] + .068 or (p[1] > e[1] + .05 and p[2] > e[2] - .0) or (p[1] > e[1] + .075 and p[2] > e[2] - .09); T = Enveloppe(c, P['cape'])
    G, r = seme(c, hz, 330, 7); G2 = [(p, m) for p, m in G]; g = []
    for p, m in G2:
        q = Vector((p.x * 5, (p.y - e[1] - .05) * 3, .2)); av = p.y < e[1] + .055
        if av: q = Vector((math.copysign(.5, p.x or 1), .55, 0))
        L = r.uniform(.5, .72) if not av else r.uniform(.42, .6); g.append((tombe(T, p, m, L, .035, r.uniform(.012, .034), .4, .012, r, q), r.uniform(.8, 1.3)))
    roux = matiere('cheveux', ('#74280e', '#a5441a'), .6, bump=('grain', 70, .5), tache=[('#4a1808', 9, .57), ('#b85a22', 16, .67)]); fond = masse(joindre('f', crane(c, hz, .016), meches([x for x in g[::2]], .02, 6, .8)), .014, 4); deplace(fond, lambda p: .009 * math.sin(math.atan2(p[1] - .03, p[0]) * 40 + 4 * bruit(p, 7)) + .004 * math.sin(math.atan2(p[1] - .03, p[0]) * 95 + 5 * bruit(p, 11))); P['cheveux'] = peint(joindre('cheveux', fond, meches(g[1::4], .012, 5, .7)), roux); P['cheveux']['source'] = 'tout'; P['cheveux']['sansmain'] = 1; P['cheveux']['lissew'] = 5
    P['bottes'], P['semelles'] = godillots(c, .3, .013, matiere('botte', ('#15110f', '#2a221d'), .45, bump=('grain', 40, .4)))
    # bâton : fer noir, bagues et anneau de laiton (haut vers z négatif)
    P['arme'] = peint(joindre('arme', tube('hampe', [(0, 0, z) for z in np.linspace(-.52, .98, 9)], [.0135] * 8 + [.009], 8)), matiere('fer', ('#1d1a18', '#38322c'), .45, .7, tache=('#0e0c0b', 9, .58)))
    an = [tube('anneau', [(.062 * math.cos(t), 0, -.685 + .062 * math.sin(t)) for t in np.linspace(0, 2 * math.pi, 22, False)], .0095, 7, 1, True)] + [tourne('bague', [(a, a, z) for a, z in p], 12) for p in ([(.006, -.51), (.024, -.52), (.013, -.535), (.021, -.55), (.012, -.57), (.02, -.6), (.01, -.625)], [(.01, -.745), (.015, -.757), (.008, -.77), (.012, -.782), (.001, -.8)])]
    P['arme2'] = peint(joindre('arme2', *an), matiere('laiton2', ('#8a6a30', '#b58e46'), .35, 1.0, tache=('#4a3416', 14, .62))); en_main(c, P['arme'], 'r'); en_main(c, P['arme2'], 'r'); plie(c, [P['peau']], 'r', *POING); plie(c, [P['peau']], 'l', *OUVERTE)
    ce, ax, d, n = main_(c, 'r'); f = ce + n * .026 + d * .004 - ax * .69
    return c, P, {'tunique': s1, 'cape': s2}, {'lueurs': [{'os': 'hand_r', 'p': f, 'c': '#ff9a3a', 't': .042, 'f': 'flamme'}, {'os': 'hand_l', 'p': creux(c, 'l', .085), 'c': '#ff8a2c', 't': .06, 'f': 'flamme'}]}
rendu('soline', fabrique, {'peau': 2000, 'yeux': 100, 'tunique': 800, 'cape': 1700, 'fermoir': 70, 'cheveux': 3200, 'bottes': 300, 'semelles': 60, 'arme': 90, 'arme2': 300}, {'peau': 1.9, 'yeux': 2, 'semelles': .4, 'tunique': .8, 'cheveux': 1.25})
