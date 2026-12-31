"""Tiago du fournil : variante BD de tiago.py. Mêmes os, même taille, mêmes mains ; carrure large, chemise ivoire, tablier violet fariné, boucles et barbe fournies, grande pelle claire."""
from personnages import *

def carrure(c):
    """Épaissit bras, épaules et torse autour des os, sans déplacer une seule articulation."""
    fixe = {i for s in c.cubes.values() for i in s}; T = {n: (np.array(c.tete(n)), np.array(c.queue(n))) for n in c.noms}; v = c.v.copy(); d = np.zeros_like(v)
    for n, k in (('upperarm', .17), ('lowerarm', .26)):
        for q in 'lr':
            a, b = T[f'{n}_{q}']; u = (b - a) / np.linalg.norm(b - a); w = c.W[:, c.noms.index(f'{n}_{q}')]; t = np.clip((v - a) @ u / np.linalg.norm(b - a), 0, 1); r = v - a - ((v - a) @ u)[:, None] * u
            d += r * (w * k * (1 if n == 'upperarm' else np.sin(np.pi * np.clip(t * .8 + .3, 0, 1))))[:, None]
    for n, kx, ky in (('spine_01', .06, .12), ('spine_02', .06, .14), ('spine_03', .07, .13), ('clavicle_l', .1, .15), ('clavicle_r', .1, .15), ('neck_01', .16, .12)):
        w = c.W[:, c.noms.index(n)]; y = T['spine_02'][0][1]; d[:, 0] += v[:, 0] * w * kx; d[:, 1] += (v[:, 1] - y) * w * ky
    d[list(fixe)] = 0; c.v = v + d; assert all(np.allclose(c.tete(n), T[n][0]) and np.allclose(c.queue(n), T[n][1]) for n in c.noms), 'les os ont bougé'; return c

def dehors(o):
    """Faces tournées vers l'extérieur : à l'envers, la cuisson prend l'intérieur, tout noir (tablier) ou vide (bandeau, lien)."""
    b = bmesh.new(); b.from_mesh(o.data); bmesh.ops.recalc_face_normals(b, faces=b.faces); b.to_mesh(o.data); b.free(); return o
def devant(o):
    """Nappe ouverte posée devant le corps : normales vers l'avant."""
    b = bmesh.new(); b.from_mesh(o.data); b.normal_update()
    if sum(f.normal.y for f in b.faces) > 0: bmesh.ops.reverse_faces(b, faces=b.faces)
    b.to_mesh(o.data); b.free(); return o

def farine(seuil1=.56, dose=.9, teinte='#ece4d4'):
    """Traînées de farine : de grandes zones, criblées de grain fin."""
    def f(N, Lk, s, lin, melange, seuil, grain):
        m = N.new('ShaderNodeMath'); m.operation = 'MULTIPLY'; Lk.new(seuil(grain(6.5, 4, .55), seuil1, seuil1 + .09), m.inputs[0]); Lk.new(seuil(grain(70, 5, .75), .4, .6), m.inputs[1])
        q = N.new('ShaderNodeMath'); q.operation = 'MULTIPLY'; Lk.new(m.outputs[0], q.inputs[0]); q.inputs[1].default_value = dose; return melange(q.outputs[0], s, lin(teinte))
    return f

def raies(z0):
    """Torchon : trois raies rouges près du bas."""
    def f(N, Lk, s, lin, melange, seuil, grain):
        x = N.new('ShaderNodeSeparateXYZ'); Lk.new(N.new('ShaderNodeTexCoord').outputs['Object'], x.inputs[0])
        for z, e in ((z0, .009), (z0 + .024, .004), (z0 + .036, .004)):
            c = N.new('ShaderNodeMath'); c.operation = 'COMPARE'; Lk.new(x.outputs[2], c.inputs[0]); c.inputs[1].default_value = z; c.inputs[2].default_value = e; s = melange(c.outputs[0], s, lin('#a8352c'))
        return s
    return f

def fabrique(saint_loup=False):
    c = carrure(corps({**mac(am_y=.35, cm_y=.65, um_yxa=.75, um_yax=.25), 'chin/chin-width-incr': .4, 'head/head-square': .4}, 10)); P = {}; man = mannequin(c); e = c.oeil
    P['peau'] = peau_visage(c, 'tiago-encre', tete_mains(c, -.02, .16), '#a06848', '#8a4a3c', '#120c0a', '#4a2a1e', fin=1, haut=.042, large=.054, bas=-.075, force=1, teinte='#b0713f'); P['yeux'] = yeux(c, '#2a1509', '#d8cfc2'); P['yeux']['os'] = 'head'
    P['pantalon'] = peint(pantalon_drape(c, man, .016, .05), matiere('pantalon', ('#252b38', '#343c4c'), .85, bump=('toile', 60, .15), tache=('#1a1f2a', 5, .6)))
    # chemise ivoire, manches roulées en bourrelet au-dessus du coude
    o, s = manteau(c, man, c.bassin - .06, .023, .2, lambda z: .004 + max(0, z - c.cou + .1) * .6, .24, col=.018, images=26)
    S = Surface(o); ro, rs = [], []
    for q in 'lr':
        a, b = Vector(c.tete(f'lowerarm_{q}')), Vector(c.tete(f'hand_{q}')); d = (b - a).normalized(); u = d.orthogonal().normalized(); w = d.cross(u)
        m = a + (b - a) * .2; an = lambda n, k: dehors(tube('r', [m + (u * math.cos(t) + w * math.sin(t)) * .07 for t in np.linspace(0, 6.283, n, False)], .02, k, 1.5, True)); ro.append(an(24, 10)); rs.append(an(12, 6))
    col = revers(c, S, .05, .11, x0=.014, ep=.004); P['chemise'] = peint(joindre('chemise', o, col, *ro), matiere('chemise', ('#c4b28e', '#ddcfae'), .82, bump=('toile', 80, .12), tache=[('#a8936c', 5, .6)])); s = joindre('simple1', s, *rs); P['chemise']['source'] = 'tout'; P['chemise']['lissew'] = 2
    # tablier : bavette large puis jupe évasée
    zt, zb = c.cou - .13, c.genou - .1; n, k = 17, 26; V = []; J = Surface(P['chemise'], P['pantalon'], man)
    for j in range(k):
        f = j / (k - 1); z = zt + (zb - zt) * f; L = .125 if z > c.taillez + .1 else .125 + min(1, (c.taillez + .1 - z) / .1) * .075 + max(0, c.taillez - z) * .09
        for i in range(n):
            t = i / (n - 1) * 2 - 1; x = t * L; r = []
            for g in (-.03, 0, .03): h, _ = J.face(x * .96, z + g); r.append(h.y if h else .05)
            V.append([x, min(r) - .012, z])
    V = np.array(V).reshape(k, n, 3)
    for j in range(1, k):
        if V[j, 0, 2] < c.taillez: V[j, :, 1] = np.minimum(V[j, :, 1], V[j - 1, :, 1] + .004); V[j, :, 1] = np.minimum(V[j, :, 1], V[j, :, 1].min() + .11 * np.abs(np.linspace(-1, 1, n)) ** 2.2 + .004)
    o = objet('tablier', V.reshape(-1, 3), [[j * n + i, j * n + i + 1, (j + 1) * n + i + 1, (j + 1) * n + i] for j in range(k - 1) for i in range(n - 1)]); devant(o); s2 = lisse(copie(o, 'simple2'), 2); o = lisse(subdiv(o, 1), 5); o = epaisseur(deplace(subdiv(o), lambda p: .005 * bruit(p, 11)), .005)   # froisser avant d'épaissir, sinon les deux faces se croisent
    P['tablier'] = peint(o, matiere('tablier', ('#4f2b74', '#6b4094'), .8, bump=('toile', 90, .12), tache=('#40215f', 5, .57), ajoute=farine(.57, .8))); P['tablier']['jupe'] = .8; P['tablier']['lissew'] = 3
    T = Surface(P['chemise'], P['tablier']); l = []
    for g in (-1, 1): H = [T.face(g * (.108 - .04 * t), zt - .01 + (c.cou - .0 - zt) * t) for t in np.linspace(0, 1, 9)]; H = [h for h in H if h[0]]; l.append(ruban('br', [h[0] for h in H], [h[1] for h in H], .024, .005, e=.004))
    l.append(ceinture(T, c.taillez + .06, .034, .006, 40, 0, portee=.205)); X = -.075; B = Vector(T.face(X, c.taillez + .06)[0]); B.y -= .006   # nœud sur le côté, longs pans
    l += [ruban('p', [B, B + Vector((g * .03, -.012, -.06)), B + Vector((g * .04 - .01, -.012, -.15)), B + Vector((g * .055 - .01, -.008, -.23))], [Vector((0, -1, 0))] * 4, .03, .005, e=0) for g in (-1, 1)] + [tube('b', [B, B + Vector((g * .035, -.01, .026)), B + Vector((g * .065, -.012, .008)), B + Vector((g * .04, -.008, -.02)), B], .009, 6, .6) for g in (-1, 1)] + [tube('n', [B + Vector((-.014, -.008, 0)), B + Vector((.014, -.008, 0))], .014, 8)]
    P['liens'] = peint(joindre('liens', *l), matiere('lien', ('#4a286e', '#62398a'), .75, bump=('toile', 90, .1)))
    bt = []
    for g in (-1, 1): h, m = T.face(g * .104, zt - .022); h, m = Vector(h), Vector(m); bt.append(tube('bt', [h - m * .002, h + m * .007, h + m * .011], [.013, .013, .008], 10))
    P['boutons'] = peint(joindre('boutons', *bt), matiere('laiton', ('#b98a35', '#e0b558'), .35, .8))
    # torchon rayé glissé dans le lien, sur la hanche
    zh = c.taillez + .05; Q = []; J2 = Surface(P['chemise'], P['tablier'], P['pantalon'])
    for z in np.linspace(zh, zh - .27, 10):
        for x in np.linspace(.115, .215, 8): h, _ = J2.face(x if z > zh - .04 else x + (zh - .04 - z) * .12, z); Q.append([x + max(0, zh - .04 - z) * .12, (h.y if h else 0), z])
    Q = np.array(Q).reshape(10, 8, 3)
    for j in range(10): y = Q[j, :, 1]; Q[j, :, 1] = np.minimum(y, y.min() + .05 * (np.linspace(0, 1, 8) ** 2) + .002) - .02 + .007 * np.sin(np.linspace(0, 11, 8))
    for j in range(1, 10): Q[j, :, 1] = np.minimum(Q[j, :, 1], Q[j - 1, :, 1] + .003)
    o = objet('torchon', Q.reshape(-1, 3), [[j * 8 + i, j * 8 + i + 1, j * 8 + i + 9, j * 8 + i + 8] for j in range(9) for i in range(7)]); devant(o); P['torchon'] = peint(subdiv(epaisseur(lisse(o, 1), .009), 1), matiere('torchon', ('#d9ccb0', '#efe5cd'), .9, bump=('toile', 70, .2), ajoute=raies(zh - .225))); P['torchon']['jupe'] = .8; P['torchon']['lissew'] = 3
    # bandeau étroit, boucles et barbe volumineuses
    if not saint_loup:
        H = Surface(P['peau']); P['bandeau'] = peint(deplace(subdiv(joindre('b', ceinture(H, e[2] + .056, .028, .006, 40, e[1] + .085, lambda a: -.004 - .012 * math.sin(a), .004)), 1), lambda p: .002 * bruit(p, 40)), matiere('bandeau', ('#55307e', '#7447a2'), .75, bump=('toile', 60, .25))); P['bandeau']['os'] = 'head'
    noir = matiere('cheveux', ('#100c0b', '#241c1b'), .92, bump=('grain', 90, .3)); hz = lambda p: p[2] > e[2] + .078 or (p[1] > e[1] + .085 and p[2] > e[2] - .05) or (p[1] > e[1] + .05 and p[2] > e[2] + .0)
    G, r = seme(c, hz, 260, 4); b = []
    for p, m in G:
        u = m.orthogonal().normalized(); w = m.cross(u); a0 = r.uniform(0, 6.28); h = .016 + .016 * max(0, m.z) + r.uniform(0, .012); R = r.uniform(.011, .016); g = r.uniform(.0075, .0105)   # boucle ronde, bout arrondi
        b.append(tube('b', [p + m * (.012 + h * t) + (u * math.cos(a0 + 8 * t) + w * math.sin(a0 + 8 * t)) * R for t in np.linspace(0, 1, 9)], [g] * 8 + [g * .6], 5, .85))
    P['cheveux'] = peint(joindre('cheveux', crane(c, hz, .02), *b), noir); P['cheveux']['os'] = 'head'
    bz = lambda p: p[1] < e[1] + .078 and p[2] < e[2] - .035 and p[2] > c.cou + .035 and not (abs(p[0]) < .026 and -.085 < p[2] - e[2] < -.058) and not (abs(p[0]) < .05 and p[2] > e[2] - .055) and (p[2] < e[2] - .062 or abs(p[0]) > .052) and p[1] < e[1] + .062 + (p[2] - e[2]) * .2
    P['barbe'] = peint(joindre('barbe', crane(c, bz, .013, 3), barbe(c, bz, 620, lambda p: .01 + .05 * min(1, max(0, (e[2] - .05 - p[2]) / .05)), .0066, 5, boucle=.007)), noir); P['barbe']['os'] = 'head'
    P['bottes'], P['semelles'] = godillots(c, .13, .013, matiere('botte', ('#33231a', '#4c3526'), .55, bump=('grain', 45, .3)))
    # grande pelle à four, bois clair fariné ; même prise que l'ancienne
    m = [tube('manche', [(0, 0, z) for z in np.linspace(-.515 if saint_loup else -.3, .62, 8)], .0155, 8), tube('douille', [(0, 0, .53), (0, 0, .64), (0, 0, .76)], [.021, .02, .009], 8, .8)]
    B2 = [(-.035, .6), (.035, .6), (.085, .645), (.125, .7), (.13, .92), (.12, .965), (.09, .985), (-.09, .985), (-.12, .965), (-.13, .92), (-.125, .7), (-.085, .645)]; N2 = len(B2)
    if saint_loup:
        B2 = [(x * .32 / .26, .985 - (.985 - z) * .38 / .385) for x, z in B2]
    pl = objet('plateau', [(x, y, z) for y in (-.008, .008) for x, z in B2], [list(range(N2)), list(range(N2, 2 * N2))[::-1]] + [[i, i + N2, (i + 1) % N2 + N2, (i + 1) % N2] for i in range(N2)])
    for x in (*m, pl): x.data.transform(Matrix.Rotation(math.pi, 4, 'X'))   # plateau du côté du pouce : la pelle se porte haute
    P['arme'] = peint(joindre('arme', *m, pl), matiere('bois', ('#a06a38', '#c98f52'), .7, bump=('cotes', 40, .25), ajoute=farine(.6, .75))); en_main(c, P['arme'], 'r'); plie(c, [P['peau']], 'r', *POING); plie(c, [P['peau']], 'l', *POING)
    for x in ('liens', 'boutons', 'bandeau', 'cheveux', 'barbe', 'arme'):
        if x in P: dehors(P[x])
    # coiffure et barbe : une seule peau bosselée dans le jeu, les boucles fines sont cuites dessus
    s3 = lisse(remaille(copie(P['cheveux'], 'simple3'), .011), 1); s4 = lisse(remaille(copie(P['barbe'], 'simple4'), .008), 3)
    return c, P, {'chemise': s, 'tablier': s2, 'cheveux': s3, 'barbe': s4}

if __name__ == '__main__':
    rendu('tiago-fournil', fabrique, {'peau': 2200, 'yeux': 100, 'pantalon': 650, 'chemise': 1650, 'tablier': 800, 'liens': 360, 'boutons': 60, 'torchon': 150, 'bandeau': 220, 'cheveux': 1000, 'barbe': 550, 'bottes': 420, 'semelles': 90, 'arme': 150}, {'peau': 1.8, 'yeux': 2, 'semelles': .4, 'cheveux': 1, 'tablier': 1.2})
