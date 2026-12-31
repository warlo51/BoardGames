"""Marcel, champion de pétanque, style BD : casquette plate, grosse moustache blanche, maillot brique à bandes crème, ventre rond, sacoche, boules d'acier. Mêmes os que marcel.py."""
from bd import *
def fabrique():
    c = carrure(corps({**mac(cm_o=.9, cm_y=.1, um_oaa=.85, um_yaa=.15), 'head/head-age-incr': .5}, 14), bras=.12, avant=.2, torse=(.08, .12), ventre=.05, cou=.1, cuisses=.06); P = {}; man = mannequin(c); e = c.oeil
    P['peau'] = peau_visage(c, 'marcel', tete_mains(c, -.02, .2), '#b57f62', '#a05a4a', '#cfc8ba', '#7a4a38', haut=.05, bas=-.052, large=.054, force=1.32, teinte='#bd8768'); P['yeux'] = yeux(c, '#4a5a66', '#d8cfc2'); P['yeux']['os'] = 'head'
    P['pantalon'] = peint(pantalon_drape(c, man, .02, .07, .012), matiere('pantalon', ('#6a5844', '#877258'), .88, bump=('toile', 50, .2), tache=('#54452f', 5, .6)))
    o, s = manteau(c, man, c.bassin - .05, .03, .1, lambda z: max(0, z - c.cou + .1) * .5, .04, images=26, col=.04); S = Surface(o); col = revers(c, S, .055, .1, x0=.012, ep=.005); ro = [anneau(c, q, 'lowerarm', .04, .064, .013) for q in 'lr']
    rouge = matiere('maillot', ('#8f2f2b', '#b04238'), .85, bump=('maille', 80, .35), tache=('#6e211f', 6, .6)); P['maillot'] = peint(o, rouge); P['maillot']['source'] = 'tout'; P['maillot']['lissew'] = 2; T = Surface(P['maillot'], P['pantalon']); l = []
    for g in (-1, 1): H = [T.face(g * (.075 + .012 * t), c.cou - .05 - (.05 + c.cou - .05 - c.bassin - .0) * t) for t in np.linspace(0, .97, 18)]; H = [h for h in H if h[0]]; l.append(ruban('bande', [h[0] for h in H], [h[1] for h in H], .026, .004, e=.003))
    l.append(ceinture(T, c.bassin - .035, .036, .005, 44, 0, portee=.24)); P['creme'] = peint(joindre('creme', col, *ro, *l), matiere('creme', ('#cdbd98', '#e8dbbb'), .85, bump=('toile', 90, .15), tache=('#b09c74', 7, .62))); P['creme']['source'] = 'tout'; P['creme']['lissew'] = 2
    h, m = T.face(.115, c.cou - .15); P['ecusson'] = peint(tube('ec', [h, h + m * .006], .024, 14), matiere('ecusson', ('#c9b98f', '#e8dbbb'), .7)); P['ecusson']['source'] = 'tout'
    # sacoche
    T = Surface(P['maillot'], P['creme'], man); cuir = matiere('cuir', ('#5f3a20', '#855631'), .55, bump=('grain', 40, .35), tache=('#42260f', 8, .6)); z1, z0 = c.cou - .035, c.bassin + .02; X = lambda t: -.115 + .32 * t
    H = [T.face(X(t), z1 + (z0 - z1) * t, False) for t in np.linspace(0, 1, 16)][::-1] + [T.face(X(t), z1 + (z0 - z1) * t) for t in np.linspace(0, 1, 16)]; H = [h for h in H if h[0]]; q = Vector((.262, -.01, c.bassin - .08))
    P['sangle'] = peint(ruban('sangle', [h[0] for h in H], [h[1] for h in H], .032, .006, e=.005), cuir); P['sangle']['source'] = 'tout'; P['sangle']['sansmain'] = 1
    sac = [place(bloc('sac', .22, .085, .2, .022, 3), q, (1, -.15, 0)), place(bloc('rabat', .228, .014, .12, .01), q + Vector((.047, -.007, .045)), (1, -.15, 0))] + [place(bloc('patte', .024, .012, .1, .004), q + Vector((.056, -.007 + y, -.01)), (1, -.15, 0)) for y in (-.055, .055)]; P['sacoche'] = peint(joindre('sacoche', *sac), cuir); P['sacoche']['os'] = 'pelvis'
    P['boucles'] = peint(joindre('bcl', *[place(bloc('b', .03, .008, .024, .003), q + Vector((.064, -.007 + y, -.035)), (1, -.15, 0)) for y in (-.055, .055)]), matiere('laiton', ('#b98a35', '#e0b558'), .35, .8)); P['boucles']['os'] = 'pelvis'
    # casquette plate de tweed
    cz = e[2] + .056; cy = e[1] + .088; k = [(.084, .105, 0, 0), (.092, .114, .016, 0), (.112, .134, .034, -.012), (.108, .13, .052, -.016), (.078, .098, .069, -.014), (.03, .04, .078, -.008), (.002, .002, .08, -.006)]
    ca = tourne('casquette', [(a, b_, z) for a, b_, z, y in k], 36); p = pts(ca); p[:, 1] -= np.clip(p[:, 2] / .04, 0, 1) * .014; p += [0, cy, cz]; pose(ca, p); A = np.linspace(-1.05, 1.05, 15) - math.pi / 2; V = [(r * .084 * math.cos(a), cy + r * .105 * math.sin(a) - d * math.cos(a + math.pi / 2), cz + .012 - h) for r, d, h in ((.98, 0, 0), (1.05, .034, .008), (1.07, .062, .022)) for a in A]
    vi = subdiv(epaisseur(devant(objet('visiere', V, [[j * 15 + i, j * 15 + i + 1, (j + 1) * 15 + i + 1, (j + 1) * 15 + i] for j in range(2) for i in range(14)]), (0, 0, 1)), .007), 1)
    P['casquette'] = peint(joindre('casquette', deplace(subdiv(ca, 1), lambda p: .005 * bruit(p, 20)), vi), matiere('tweed', ('#6e5941', '#917858'), .9, bump=('maille', 70, .5), tache=('#4f3e2b', 40, .56))); P['casquette']['os'] = 'head'
    blanc = matiere('barbe', ('#cfcac0', '#f0ece2'), .85, bump=('grain', 90, .3)); hz = lambda p: p[1] > e[1] + .042 and p[2] > e[2] - .05 + (p[1] - e[1]) * .1 and p[2] < cz + .02
    G, r = seme(c, hz, 230, 3); P['cheveux'] = peint(joindre('cheveux', crane(c, hz, .008), colle(c, G, r, .045, .0055)), blanc); P['cheveux']['os'] = 'head'
    # moustache en deux ailes, sourcils épais
    F = Surface(P['peau']); g = []; bo = e[2] - .066
    for q in (-1, 1):
        for i in range(44):
            x = r.uniform(.002, .03); h, m = F.face(q * x, bo + r.uniform(-.001, .008)); d = Vector((q * (.35 + x * 26), -.25, -.75 + x * 12)).normalized(); L = r.uniform(.034, .046); g.append(([h, h + m * .007 + d * L * .3, h + m * .009 + d * L * .7 + Vector((q * .002, 0, -.001)), h + m * .004 + d * L + Vector((q * .004, .003, .002))], r.uniform(.8, 1.2)))
        for i in range(10): x = .016 + i * .0035; h, m = F.face(q * x, e[2] + .02 + .004 * math.sin(i / 3)); g.append(([h, h + m * .006 + Vector((q * .006, 0, .003)), h + m * .004 + Vector((q * .014, 0, -.001))], 1.15))
    P['barbe'] = peint(meches(g, .0058, 5, .8), blanc); P['barbe']['os'] = 'head'
    P['montre'] = peint(joindre('montre', anneau(c, 'l', 'lowerarm', .84, .034, .006, 2, 16, 6)), matiere('cuirnoir', ('#2a1c14', '#46311f'), .5)); P['montre']['source'] = 'corps'
    P['revers'] = peint(joindre('revers', *[anneau(c, q, 'calf', .8, .076, .012, 2.2) for q in 'lr']), P['pantalon'].data.materials[0]); P['revers']['source'] = 'corps'
    P['bottes'], P['semelles'] = godillots(c, .1, .013, matiere('soulier', ('#5a3622', '#7c5034'), .45, bump=('grain', 45, .3))); ac = matiere('acier', ('#a9afb5', '#d6dbe0'), .2, .85, tache=('#7b8087', 18, .64)); bs = []
    for q in 'rl': plie(c, [P['peau']], q, ((28, 42, 34), (28, 42, 34), (32, 46, 34), (36, 48, 34)), (6, 18, 14)); bs.append(en_main(c, tourne('boule', [(.047 * math.sin(a), .047 * math.sin(a), .047 * math.cos(a)) for a in np.linspace(.02, 3.12, 14)], 22), q, .057, .02))
    P['arme'] = peint(bs[0], ac); P['arme2'] = peint(bs[1], ac); return c, P, {'maillot': s, 'barbe': fond(P['barbe'], .006), 'cheveux': fond(P['cheveux'], .009)}
if __name__ == '__main__': rendu('marcel-petanque', fabrique, {'peau': 2300, 'yeux': 100, 'pantalon': 760, 'maillot': 1200, 'creme': 700, 'ecusson': 40, 'sacoche': 260, 'sangle': 120, 'boucles': 60, 'casquette': 480, 'cheveux': 300, 'barbe': 420, 'bottes': 400, 'semelles': 80, 'montre': 80, 'revers': 160, 'arme': 180, 'arme2': 180}, {'peau': 1.9, 'yeux': 2, 'semelles': .4, 'barbe': 1.5})
