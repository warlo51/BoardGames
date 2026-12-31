"""Soline, gardienne du feu, style BD : cheveux cuivrés relevés, cape orange à liseré, chemise crème bouffante, corset, pantalon large, bottes lacées, bâton de fer à crosse. Mêmes os que soline.py."""
from bd import *
def fabrique():
    c = corps({**mac(cf_y=.85, cf_o=.15, uf_yaa=.9, uf_oaa=.1)}, 20); P = {}; man = mannequin(c); e = c.oeil
    P['peau'] = peau_visage(c, 'soline-encre', tete_mains(c, .12), '#cfa286', '#a55a4a', '#7a3a1c', '#6a4434', haut=.06, bas=-.085, large=.054, force=1, teinte='#e2ab86'); P['yeux'] = yeux(c, '#4a6a4a', '#d8cfc2'); P['yeux']['os'] = 'head'
    P['pantalon'] = peint(pantalon_drape(c, man, .034, .28, .0), matiere('pantalon', ('#33303a', '#4a4653'), .85, bump=('toile', 60, .15), tache=('#26242c', 5, .6)))
    o, s = manteau(c, man, c.taillez - .06, .028, .0, lambda z: max(0, z - c.cou + .09) * .6, .86, images=26, col=.015, ecart=.016, pente=.2); po = [anneau(c, q, 'lowerarm', .84, .036, .01, 1.8, 20, 8) for q in 'lr']
    P['blouse'] = peint(joindre('blouse', o, *po), matiere('blouse', ('#c9b895', '#e9dcc0'), .85, bump=('toile', 90, .12), tache=('#ad9a76', 6, .62))); P['blouse']['source'] = 'tout'; P['blouse']['lissew'] = 2
    zt = c.cou - .17; zb = c.taillez - .03; co = gilet(c, .044, bas=zb, x=.165); enleve(co, lambda p: p.z > zt + .03 * abs(p.x) / .1); lisse(co, 3); epaisseur(co, .006); K = Surface(co); l = []
    for z in np.linspace(zb + .06, zt - .02, 5):
        for g in (-1, 1): H = [K.face(g * x, z + dz)[0] for x, dz in ((-.022, -.012), (0, 0), (.022, .012))]; l += [tube('l', [h + Vector((0, -.003, 0)) for h in H], .0035, 5)] if all(H) else []
    P['corset'] = peint(co, matiere('corset', ('#3a2822', '#56392e'), .55, bump=('grain', 40, .3), tache=('#291a16', 8, .6))); P['corset']['source'] = 'tout'; P['corset']['lissew'] = 2; P['lacet'] = peint(joindre('lacet', *l), matiere('lacet', ('#b98f4e', '#d8b272'), .7)); P['lacet']['source'] = 'tout'
    J = Surface(P['corset'], P['pantalon'], P['blouse']); cuir = matiere('cuir', ('#6b4022', '#925c34'), .5, bump=('grain', 36, .4), tache=('#472913', 7, .6)); zc = c.taillez - .035; h = J.face(-.115, zc - .09)[0]; q = h + Vector((-.012, -.03, 0)); d = (-.45, -1, 0)
    P['ceinture'] = peint(joindre('ceinture', ceinture(J, zc, .042, .007, 44, 0, e=.004, portee=.2), place(bloc('sac', .105, .055, .12, .014, 3), q, d), place(bloc('rabat', .112, .012, .06, .008), q + Vector((-.012, -.028, .034)), d)), cuir); P['ceinture']['os'] = 'pelvis'
    P['boucle'] = peint(joindre('boucle', place(bloc('b', .05, .009, .046, .004), J.face(0, zc)[0] + Vector((0, -.016, 0))), place(bloc('b2', .018, .01, .022, .003), q + Vector((-.014, -.035, .008)), d)), matiere('laiton', ('#b98a35', '#e0b558'), .35, .8)); P['boucle']['os'] = 'pelvis'
    # cape courte devant, plus longue derrière, liseré clair
    zo = c.genou + .0; orange = matiere('cape', ('#a8420f', '#c75a1a'), .82, bump=('grain', 26, .3), tache=[('#8c340d', 5.5, .58), ('#dd7a2e', 9, .7)], ajoute=poudre('#7a3a18', .5, .75, 9, (zo, .16)))
    dr, s2 = cape(c, s, zo, (.4, .3), .1, .42, 9, .055, 100, 26, 40, ecart=.016, ep=0, raideur=12); P['cape'] = peint(dr, orange); P['cape']['source'] = 'tout'; P['cape']['sansmain'] = 1; P['cape']['jupe'] = .8; P['cape']['lissew'] = 8
    q = [(.098 * math.cos(a), .012 + .088 * math.sin(a), c.cou - .006 + .022 * math.sin(a)) for a in np.linspace(0, 6.283, 30, False)]; S = Surface(P['cape'], P['blouse']); b = S.face(0, c.cou - .035)[0] or Vector((0, -.1, c.cou - .035)); b = Vector((0, min(b.y, -.09) - .012, c.cou - .035))
    n_ = [tube('n', [b + Vector((-.018, 0, 0)), b + Vector((.018, 0, 0))], .018, 10)] + [ruban('p', [b, b + Vector((g * .03, -.012, -.03)), b + Vector((g * .045, -.008, -.09)), b + Vector((g * .05, -.004, -.14))], [(0, -1, 0)] * 4, .034, .007, e=0) for g in (-1, 1)]
    P['col'] = peint(joindre('col', deplace(subdiv(tube('col', q, .026, 12, .85, True), 1), lambda p: .007 * bruit(p, 20)), *n_), orange); P['col']['os'] = 'spine_03'
    # cheveux relevés : calotte de mèches vers l'arrière, chignon flou, mèches libres
    hz = lambda p: p[2] > e[2] + .062 or (p[1] > e[1] + .05 and p[2] > e[2] - .005) or (p[1] > e[1] + .085 and p[2] > e[2] - .06); G, r = seme(c, hz, 260, 7); an = Vector((0, e[1] + .195, e[2] + .035)); g = []
    for p, m in G: d = (an - p); g.append(([p + m * .008, p + m * .024 + d * .25, p + m * .024 + d * .55, p + m * .008 + d * .85], r.uniform(.8, 1.3)))
    for v_ in r.normal(0, 1, (46, 3)): v_ = Vector(v_).normalized(); u = v_.orthogonal().normalized(); w = v_.cross(u); g.append(([an + v_ * .042 + (u * math.cos(t) + w * math.sin(t)) * .034 for t in np.linspace(0, 4.4, 7)], 1.1))
    for q in (-1, 1):
        for k in range(5): x = q * (.07 + .003 * k); y = e[1] + .025 + k * .012; g.append(([(x * .9, y, e[2] + .06), (x + q * .012, y - .006, e[2] + .01), (x + q * .006, y, e[2] - .045), (x + q * (.018 + .004 * k), y + .006, e[2] - .09 - .008 * k)], .6))
    for k in range(9): x = (k - 4) * .014; g.append(([(x, e[1] + .165, e[2] - .03), (x * 1.3, e[1] + .19, e[2] - .07), (x * 1.6 + r.normal(0, .01), e[1] + .195, e[2] - .12)], .7))
    chi = tourne('chignon', [(.05 * math.sin(a), .05 * math.sin(a), .05 * math.cos(a)) for a in np.linspace(.03, 3.11, 9)], 14); pose(chi, pts(chi) + np.array(an))
    P['cheveux'] = peint(joindre('cheveux', crane(c, hz, .014), meches(g, .0095, 6, .8), chi), matiere('cheveux', ('#8a2f0e', '#b04a1a'), .75, bump=('grain', 70, .4), tache=('#d9742e', 16, .67)))
    P['cheveux']['os'] = 'head'; P['meches'] = peint(meches([(([Vector(x) + (Vector(x) - Vector((0, e[1] + .09, e[2] + .02))).normalized() * .007 for x in q]), t * .9) for q, t in g[::5] + g[260:]], .0085, 6, .8), matiere('meches', ('#d86c28', '#ee8f45'), .7)); P['meches']['os'] = 'head'
    P['bottes'], P['semelles'] = godillots(c, .33, .013, matiere('botte', ('#5a3620', '#7d5030'), .45, bump=('grain', 40, .4), tache=('#3c2312', 8, .6)))
    P['lacets'] = peint(joindre('lacets', *lacets(c, .1, .28, P['bottes'])), P['lacet'].data.materials[0]); P['lacets']['source'] = 'corps'
    fer = matiere('fer', ('#3a3634', '#57524e'), .42, .7, tache=('#2a2625', 9, .6)); an_ = [(0, 0, z) for z in np.linspace(.98, -.6, 9)] + [(.058 - .058 * math.cos(t) * (1 - t * .09), 0, -.62 - .066 * math.sin(t) * (1 - t * .06)) for t in np.linspace(.1, 5.2, 18)]
    P['arme'] = peint(joindre('arme', tube('crosse', an_, [.009] + [.0145] * 10 + list(np.linspace(.014, .008, 16)), 8), *[tube('bague', [(0, 0, z), (0, 0, z - .022)], .021, 10) for z in (.6, .3, -.3, -.56)]), fer); en_main(c, P['arme'], 'r'); plie(c, [P['peau']], 'r', *POING); plie(c, [P['peau']], 'l', *OUVERTE)
    ce, ax, d, n = main_(c, 'r'); f = ce + n * .026 + d * .06 - ax * .64
    return c, P, {'blouse': s, 'cape': s2, 'cheveux': fond(P['cheveux'], .009)}, {'lueurs': [{'os': 'hand_r', 'p': f, 'c': '#ff9a3a', 't': .03, 'f': 'flamme'}, {'os': 'hand_l', 'p': creux(c, 'l', .085), 'c': '#ff8a2c', 't': .06, 'f': 'flamme'}]}
if __name__ == '__main__': rendu('soline-braise', fabrique, {'peau': 2000, 'yeux': 100, 'pantalon': 800, 'blouse': 1200, 'corset': 260, 'lacet': 260, 'ceinture': 260, 'boucle': 50, 'cape': 1300, 'col': 320, 'cheveux': 800, 'meches': 1100, 'bottes': 520, 'semelles': 60, 'lacets': 160, 'arme': 260}, {'peau': 1.9, 'yeux': 2, 'semelles': .4, 'cheveux': 1.25})
