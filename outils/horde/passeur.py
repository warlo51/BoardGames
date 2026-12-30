"""Le Passeur : masque d'os lisse à deux fentes violettes, haut-de-forme, long manteau en lambeaux, mains interminables."""
from personnages import *
def fabrique():
    c = corps({**mac(cm_y=.5, cm_o=.5, um_ynn=.5, um_yan=.5), 'hands/*-hand-fingers-length-incr': 1.6, 'hands/*-hand-scale-incr': .9, 'hands/*-hand-fingers-diameter-decr': .6}, 14); P = {}; man = mannequin(c); e = c.oeil
    P['peau'] = peint(peau(c, lambda p, q: abs(p[0]) > .2 and p[2] < c.tete('lowerarm_l')[2] - .08 and p[2] > c.bassin - .4 and abs(p[0]) > abs(c.tete('lowerarm_l')[0]) + .03, '#8f8b78', '#4b3a34', '#241d18', '#241c18', True, sale=crasse(c, '#6a6656', force=.8)), matiere_peinte('peau', .5, ('grain', 70, .6))); P['peau']['source'] = 'corps'
    P['pantalon'] = peint(pantalon_drape(c, man, .014, .07), matiere('pantalon', ('#0f0f12', '#1c1b20'), .8, bump=('toile', 60, .15))); P['gilet'] = peint(gilet(c, .01, x=.16), matiere('gilet', ('#101014', '#1d1c22'), .75, bump=('grain', 40, .3)))
    ouv = lambda z: .03 + max(0, z - c.cou + .12) * .2 + max(0, c.taillez + .1 - z) * .09
    o, s = manteau(c, man, .17, .024, .24, ouv, .93, dechire=.1, images=32, col=.04, raideur=6, plis=.4, masse=.3, ecart=.018, bord=3)
    col = revers(c, Surface(o), .012, .14, x0=.05, ep=.006, haut=.03, r=.082); v = matiere('manteau', ('#131122', '#2a2542'), .66, bump=('grain', 26, .55), tache=[('#0a0914', 5, .55), ('#3b3656', 12, .68)])
    # lambeaux au bas du manteau et des manches
    r = np.random.default_rng(3); L = []; b = bmesh.new(); b.from_mesh(o.data); b.verts.ensure_lookup_table(); q = [w.co.copy() for w in b.verts if w.co.z < .24]; b.free()
    for i in r.choice(len(q), 60, False): p = q[i]; d = Vector((p.x, p.y, 0)).normalized(); l = r.uniform(.06, .15); L.append(tube('l', [p + Vector((0, 0, .03)), p + d * .012 - Vector((0, 0, l * .4)), p + d * (.02 + r.uniform(0, .04)) + Vector((r.normal(0, .012), 0, -min(l, p.z - .02)))], [.011, .007, .0015], 4, .4))
    for g in 'lr':
        a, k = Vector(c.tete(f'lowerarm_{g}')), Vector(c.tete(f'hand_{g}')); m = a + (k - a) * .9
        for t in range(13): w = Vector((math.cos(t * .48), math.sin(t * .48), 0)) * .04; l = r.uniform(.05, .17); L.append(tube('l', [m + w - (k - a) * .1, m + w * 1.1 + Vector((0, 0, -l * .5)), m + w * 1.2 + Vector((r.normal(0, .01), r.normal(0, .01), -l))], [.012, .008, .0015], 4, .4))
    s = joindre('s', s, copie(col, 'c'), *[copie(x, 'l2') for x in L]); P['manteau'] = peint(joindre('manteau', o, col, *L), v); P['manteau']['source'] = 'tout'; P['manteau']['jupe'] = 1; P['manteau']['lissew'] = 3
    # masque : un œuf d'os, pointe en bas
    cy = e[1] + .07; cz = e[2] - .01; pr = [(.001, .001, -.155), (.03, .035, -.142), (.056, .063, -.105), (.074, .085, -.05), (.082, .098, .01), (.08, .1, .06), (.06, .08, .1), (.001, .001, .115)]; ma = subdiv(tourne('masque', [(a, b_, z, -.012 * (z < -.09)) for a, b_, z in pr], 32), 1); p = pts(ma); p += [0, cy, cz]; pose(ma, p)
    P['masque'] = peint(deplace(ma, lambda p: .002 * bruit(p, 26)), matiere('os', ('#a89a78', '#c9bb98'), .42, bump=('grain', 40, .25), tache=('#6e6046', 9, .62))); P['masque']['os'] = 'head'; S = Surface(P['masque']); F = []; lu = []
    for g in (-1, 1):
        H = [S.face(g * (.03 + .004 * t), cz + .015 + .042 * t) for t in np.linspace(-1, 1, 9)]; F.append(ruban('fente', [h[0] for h in H], [h[1] for h in H], [.0015 + .0085 * (1 - abs(t) ** 1.6) for t in np.linspace(-1, 1, 9)], .0015, e=.0008)); h = S.face(g * .03, cz + .018); lu.append({'os': 'head', 'p': h[0] + h[1] * .006, 'c': '#8a4dff', 't': .013, 'f': 'fente'})
    P['fentes'] = peint(joindre('fentes', *F), matiere('noir', ('#12081f', '#1c0c30'), .3)); P['fentes']['os'] = 'head'
    cou = tube('cou', [(0, .03, c.cou - .07), (0, .015, c.cou + .01), (0, .0, c.cou + .06)], [.056, .05, .044], 12); P['cou'] = peint(cou, matiere('ombre', '#0c0b10', .9)); P['cou']['os'] = 'neck_01'
    h = tourne('chapeau', [(.128, .148, .004), (.126, .146, -.004), (.088, .108, .0), (.085, .104, .01), (.082, .1, .06), (.088, .107, .2), (.086, .105, .208), (.001, .001, .206)], 36); p = pts(h); p[:, 2] += np.where(p[:, 2] < .006, .016 * (np.abs(p[:, 0]) / .13) ** 2, 0); p += [0, cy, cz + .072]; pose(h, p); epaisseur(h, .004); ru = tourne('r', [(.0865, .1055, .012), (.084, .1025, .04)], 36); p = pts(ru); p += [0, cy, cz + .072]; pose(ru, p); epaisseur(ru, -.003)
    P['chapeau'] = peint(joindre('chapeau', h, ru), matiere('soie', ('#0d0d0f', '#1c1c1f'), .42, bump=('grain', 40, .4), tache=('#302f33', 12, .69))); P['chapeau']['os'] = 'head'
    P['bottes'], P['semelles'] = godillots(c, .2, .011, matiere('botte', ('#0e0d0f', '#211e20'), .4, bump=('grain', 45, .4)))
    plie(c, [P['peau']], 'r', (18, 26, 20), (6, 12, 10)); plie(c, [P['peau']], 'l', ((4, 14, 16), (14, 24, 18), (8, 20, 18), (2, 18, 18)), (4, 10, 10)); return c, P, {'manteau': s}, {'lueurs': lu}
rendu('passeur', fabrique, {'peau': 1100, 'pantalon': 340, 'gilet': 120, 'manteau': 2500, 'masque': 420, 'fentes': 40, 'cou': 40, 'chapeau': 420, 'bottes': 340, 'semelles': 60}, {'peau': 1.1, 'masque': 1.4, 'semelles': .4, 'gilet': .6})
