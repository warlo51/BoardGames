"""Marcel, ancien champion de pétanque : casquette, barbe blanche, long manteau gris-vert, sacoche et deux boules d'acier."""
from personnages import *
def fabrique():
    c = corps({**mac(cm_o=.9, cm_y=.1, um_oaa=.85, um_yaa=.15), 'head/head-age-incr': .5}, 14); P = {}; man = mannequin(c); e = c.oeil
    P['peau'] = peau_visage(c, 'marcel', tete_mains(c, .06, .2), '#96684e', '#7a4236', '#8a8276', '#5a3426', haut=.05, bas=-.07, force=1.2, teinte='#a4745a'); P['yeux'] = yeux(c, '#3a4650', '#b9b0a6'); P['yeux']['os'] = 'head'
    P['pantalon'] = peint(pantalon_drape(c, man, .017, .045, .02), matiere('pantalon', ('#1b1b1c', '#2b2a29'), .85, bump=('toile', 60, .15), tache=('#121110', 5, .6)))
    P['chemise'] = peint(gilet(c, .01, x=.16, v_=.09), matiere('chemise', ('#8f8062', '#a99a78'), .85, bump=('toile', 80, .12), tache=('#6b5d45', 7, .6)))
    ouv = lambda z: .045 + max(0, z - c.cou + .12) * .25 + max(0, c.taillez + .1 - z) * .07
    o, s = manteau(c, man, c.genou - .1, .032, .16, ouv, .97, fente=.32, images=30, col=.01, raideur=9, plis=1.2, masse=.35, ecart=.02)
    col = revers(c, Surface(o), .06, .26, x0=.05); gris = matiere('manteau', ('#3c443f', '#566058'), .55, bump=('grain', 34, .35), tache=[('#2a302d', 6, .55), ('#6d776c', 13, .67)])
    S = Surface(o); b = []
    for g in (-1, 1):
        for z in (c.taillez + .06, c.bassin - .05, c.bassin - .2):
            h, m = S.face(g * (ouv(z) + .028), z)
            if h: b.append(place(tourne('b', [(.001, .001, .004), (.012, .012, .004), (.012, .012, 0)], 10), h + m * .002, None) if 0 else tube('b', [h, h + m * .006], .012, 10))
        h, m = S.face(g * .16, c.bassin - .03)
        if h: b.append(place(bloc('poche', .13, .008, .035, .003), h + m * .003, m, g * .15))
    s = joindre('s', s, copie(col, 'c')); P['manteau'] = peint(joindre('manteau', o, col, *b), gris); P['manteau']['source'] = 'tout'; P['manteau']['jupe'] = 1; P['manteau']['lissew'] = 4
    # sacoche : sangle de l'épaule droite à la hanche gauche
    T = Surface(P['manteau'], P['chemise'], man); cuir = matiere('cuir', ('#3b2214', '#5a371f'), .45, bump=('grain', 40, .4), tache=('#24140b', 8, .57)); z1, z0 = c.cou - .035, c.bassin + .02; H = []
    for t in np.linspace(0, 1, 16): x = -.115 + .3 * t; H.append(T.face(x, z1 + (z0 - z1) * t))
    D = [T.face(-.115 + .3 * t, z1 + (z0 - z1) * t, False) for t in np.linspace(0, 1, 16)]; H = [h for h in D[::-1] + H if h[0]]
    sg = ruban('sangle', [h[0] for h in H], [h[1] for h in H], .03, .005, e=.004); q = Vector((.262, .0, c.bassin - .07)); sac = [place(bloc('sac', .2, .075, .19, .02, 3), q, (1, -.15, 0)), place(bloc('rabat', .206, .012, .11, .008), q + Vector((.042, -.006, .045)), (1, -.15, 0)), place(bloc('patte', .026, .01, .09, .004), q + Vector((.05, -.007, -.01)), (1, -.15, 0))]
    P['sangle'] = peint(sg, cuir); P['sangle']['source'] = 'tout'; P['sangle']['sansmain'] = 1; P['sacoche'] = peint(joindre('sacoche', *sac), cuir); P['sacoche']['os'] = 'pelvis'
    # casquette plate
    cz = e[2] + .058; cy = e[1] + .088; k = [(.083, .104, 0, 0), (.09, .112, .018, 0), (.1, .124, .036, -.004), (.094, .116, .056, -.008), (.066, .085, .072, -.008), (.02, .03, .079, -.006), (.002, .002, .08, -.006)]
    ca = tourne('casquette', [(a, b_, z, y) for a, b_, z, y in k], 36); p = pts(ca); p[:, 2] += -p[:, 1] * .16 * 0 + cz; p[:, 1] += cy; p[:, 2] += (p[:, 1] - cy) * -.0; pose(ca, p); A = np.linspace(-1.05, 1.05, 15) - math.pi / 2; V = [(r * .083 * math.cos(a), cy + r * .104 * math.sin(a) - d * math.cos(a + math.pi / 2), cz + .012 - h) for r, d, h in ((.98, 0, 0), (1.04, .03, .008), (1.05, .055, .022)) for a in A]
    vi = subdiv(epaisseur(objet('visiere', V, [[j * 15 + i, j * 15 + i + 1, (j + 1) * 15 + i + 1, (j + 1) * 15 + i] for j in range(2) for i in range(14)]), .006), 1)
    P['casquette'] = peint(joindre('casquette', deplace(subdiv(ca, 1), lambda p: .005 * bruit(p, 20)), vi), matiere('laine', ('#15181b', '#262a2e'), .85, bump=('maille', 90, .5), tache=('#3a3f42', 16, .68))); P['casquette']['os'] = 'head'
    blanc = matiere('barbe', ('#a39c8f', '#cdc6b8'), .75, bump=('grain', 90, .4), tache=('#7a7064', 20, .6)); hz = lambda p: p[1] > e[1] + .068 and p[2] > e[2] - .055 + (p[1] - e[1]) * .1 and p[2] < cz + .02
    G, r = seme(c, hz, 120, 3); P['cheveux'] = peint(joindre('cheveux', crane(c, hz, .004), colle(c, G, r, .04, .004)), matiere('cheveux', ('#77736b', '#a09a90'), .7, bump=('grain', 90, .4))); P['cheveux']['os'] = 'head'
    bz = lambda p: p[1] < e[1] + .075 and p[2] > c.cou + .03 and not (abs(p[0]) < .024 and -.084 < p[2] - e[2] < -.068) and (p[2] < e[2] - .06 or (abs(p[0]) > .05 and p[2] < e[2] - .02)) and p[1] < e[1] + .055 + (p[2] - e[2]) * .2
    P['barbe'] = peint(joindre('barbe', crane(c, bz, .008, 3), barbe(c, bz, 420, lambda p: .03 + max(0, e[2] - .09 - p.z) * .45, .0036, 5)), blanc); P['barbe']['os'] = 'head'
    P['bottes'], P['semelles'] = godillots(c, .1, .01, matiere('soulier', ('#1b1613', '#302720'), .5, bump=('grain', 45, .3)))
    ac = matiere('acier', ('#7d8288', '#a3a8ad'), .22, 1.0, tache=('#4c5056', 18, .62)); bs = []
    plie(c, [P['peau']], 'r', ((28, 42, 34), (28, 42, 34), (32, 46, 34), (36, 48, 34)), (6, 18, 14)); plie(c, [P['peau']], 'l', ((28, 42, 34), (28, 42, 34), (32, 46, 34), (36, 48, 34)), (6, 18, 14))
    for q in 'rl':
        b_ = tourne('boule', [(.039 * math.sin(a), .039 * math.sin(a), .039 * math.cos(a)) for a in np.linspace(.02, 3.12, 14)], 22); bs.append(en_main(c, b_, q, .05, .02))
    P['arme'] = peint(bs[0], ac); P['arme2'] = peint(bs[1], ac); return c, P, {'manteau': s}
rendu('marcel', fabrique, {'peau': 2300, 'yeux': 100, 'pantalon': 420, 'chemise': 160, 'manteau': 2000, 'sacoche': 230, 'sangle': 110, 'casquette': 420, 'cheveux': 300, 'barbe': 800, 'bottes': 380, 'semelles': 80, 'arme': 160, 'arme2': 160}, {'peau': 1.9, 'yeux': 2, 'semelles': .4, 'chemise': .7})
