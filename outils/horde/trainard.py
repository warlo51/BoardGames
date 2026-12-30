"""Le Traînard : homme maigre, chemise claire trempée et déchirée, jean, joues creuses, cheveux collés."""
from vetements import *
M = 'macrodetails/'
def fabrique():
    c = Corps({M + 'caucasian-male-young': .5, M + 'caucasian-male-old': .5, M + 'universal-male-young-minmuscle-minweight': .55, M + 'universal-male-old-minmuscle-minweight': .45,
               'cheek/*-cheek-volume-decr': 1.0, 'cheek/*-cheek-inner-decr': .8, 'cheek/*-cheek-bones-incr': .9, 'head/head-fat-decr': .6, 'head/head-age-incr': .5, 'eyes/*-eye-bag-incr': .7, 'eyes/*-eye-push2-in': .5,
               'expression/units/caucasian/mouth-open': .5, 'expression/units/caucasian/eyebrows-left-inner-up': .7, 'expression/units/caucasian/eyebrows-right-inner-up': .7})
    cou = c.tete('neck_01')[2]; oeil = c.groupe('helper-l-eye')[0].mean(0); bassin = c.tete('pelvis')[2]; P = {}; man = mannequin(c); xm = abs(c.tete('hand_l')[0])
    def sale(p):
        n1 = np.array([bruit(q, 14, 3) for q in p]); n2 = np.array([abs(bruit(q, 30, 9)) for q in p]); n3 = np.array([bruit(q, 7, 5) for q in p]); b = np.array([0, oeil[1] - 0.028, oeil[2] - 0.08]); d = np.linalg.norm((p - b) * [1, .8, 0.75], axis=1)
        main = np.abs(p[:, 0]) > xm
        yield '#5d6354', np.clip(n1 * 1.8 + .12, 0, .65)
        yield '#54464c', np.clip(1 - n2 * 12, 0, 1) * .5
        yield '#33130f', np.clip(1.5 - d / 0.03 + n1 * 1.2, 0, .85)
        yield '#2b1a16', main * np.clip(n3 * 2.6 + .1, 0, .75)
        yield '#4a1712', np.clip((n3 - .3) * 7, 0, .8)
    P['peau'] = peint(peau(c, lambda p, q: (p[2] > cou - 0.13 and abs(p[0]) < 0.15) or abs(p[0]) > abs(c.tete('lowerarm_l')[0]) - 0.01 and p[2] < c.tete('lowerarm_l')[2] + .05, '#97988a', '#5b403e', '#241d18', '#2c211f', True, sale=sale), matiere_peinte('peau', 0.55, ('grain', 110, 0.35))); P['peau']['source'] = 'corps'
    P['yeux'] = yeux(c, '#c9cfc0', '#d6d8c8', True); P['yeux']['os'] = 'head'
    for g, k in (('helper-upper-teeth', 1), ('helper-lower-teeth', 1)): pass
    d = joindre('dents', *[objet('d', *c.groupe(g)[:2]) for g in ('helper-upper-teeth', 'helper-lower-teeth')]); P['dents'] = peint(d, matiere('dents', ('#8d8260', '#6b6046'), 0.4)); P['dents']['os'] = 'head'
    j = pantalon(c, 0.017, bassin + 0.09, 0.045, evase=0.03); j = tissu(j, man, lambda p: 1.0 if p[2] > bassin + 0.03 else 0, 26, 0.08, 7, 0.3); q = pts(j); q[:, 2] = np.maximum(q[:, 2], 0.03); pose(j, q); borde(j)
    P['jean'] = peint(lisse(subdiv(j), 1), matiere('jean', ('#1b2531', '#33404f'), 0.75, bump=('toile', 60, 0.15), tache=[('#15130f', 5, 0.56), ('#4d5a66', 12, 0.67)]))
    # chemise hors du pantalon, col ouvert, bas et manches en lambeaux
    bas = bassin - 0.035; o = volume(c, bas, 0.024, bas, 0.09, voxel=0.012)
    enleve(o, lambda p: p.z < bas + 0.02 * bruit(p, 30, 2) or (p.z > cou - 0.015 and abs(p.x) < 0.2 and p.z > cou + 0.025 - p.y * 0.4)); poignets(o, c, 0.62)
    lam = c.tete('lowerarm_l') * .5 + c.tete('hand_l') * .5
    enleve(o, lambda p: min((p - Vector(lam)).length, (p - Vector(lam * [-1, 1, 1])).length) < 0.095 and bruit(p, 24, 7) > 0.18)
    enleve(o, lambda p: p.y < 0 and abs(p.x + 0.006) < 0.0085 + max(0, p.z - cou + 0.15) * 0.42 + max(0, bassin + 0.03 - p.z) * 0.32)
    enleve(o, lambda p: p.z < bassin + 0.05 and bruit(p, 16, 1) > 0.42); borde(o, 5)
    o = tissu(o, man, lambda p: 1.0 if p[2] > cou - 0.05 and abs(p[0]) < 0.16 and p[1] > -0.05 else 0.6 if p[2] > cou - .09 and abs(p[0]) < .16 else 0, 34, 0.11, 5, 0.15, 0.3, ecart=0.02); borde(o, 3); simple = copie(o, 'simple'); o = subdiv(epaisseur(lisse(o, 1), 0.004))
    col = []
    for s in (-1, 1):   # pointes du col
        a = [(s * (0.02 + 0.052 * math.sin(t)), 0.035 - 0.095 * (1 - math.cos(t)) / 2 - (0.0 if t < 2 else .012), cou + 0.02 - 0.045 * (t / math.pi) ** 1.4) for t in np.linspace(0, math.pi * .93, 12)]; col.append(tube('col', a, [0.02 + 0.008 * i / 11 for i in range(12)], 8, 0.28))
    col = joindre('col', *col); subdiv(col, 1); simple = joindre('simple', simple, copie(col, 'c2'))
    P['chemise'] = peint(joindre('chemise', o, col), matiere('chemise', ('#5a5645', '#77715c'), 0.62, bump=('toile', 90, 0.12), tache=[('#3c382c', 4.5, 0.53), ('#4a1510', 5.5, 0.6), ('#28251e', 13, 0.66)])); P['chemise']['source'] = 'tout'
    # cheveux mouillés, plaqués par mèches
    v, f, _ = c.groupe('body', lambda p, q: p[2] > oeil[2] + 0.052 - max(0, p[1] - oeil[1] - 0.045) * 1.25 and p[2] > oeil[2] - 0.055 and p[1] > oeil[1] - .01 and abs(p[0]) < 0.0735 + .03 * (p[1] > .02))
    s = lisse(gonfle(objet('s', v, f), 0.006), 3); g = []; rng = np.random.default_rng(5); T = cKDTree(v); top = Vector((0.0, v[:, 1].mean() + 0.02, v[:, 2].max()))
    N_ = nor(s)
    for k in range(64):
        i = rng.integers(len(v)); p = Vector(v[i]); 
        if p.z < oeil[2] + 0.02: continue
        ch = []; q = p.copy(); av = Vector((rng.normal(0, .25), -0.75 if p.y < top.y else 0.6, -0.75))
        for t in range(5):
            dd, ii = T.query(q); nn = Vector(N_[ii]); ch.append(tuple(q + nn * (0.01 if t < 4 else 0.004) if dd < .03 else q)); q = q + (av - nn * av.dot(nn) * (1 if dd < .02 else .2)).normalized() * 0.017
        g.append((ch, 0.7 + rng.random() * .5))
    P['cheveux'] = peint(joindre('cheveux', s, meches(g, 0.0085, 5, 0.6)), matiere('cheveux', ('#120d0a', '#231b15'), 0.6, bump=('grain', 80, 0.3))); P['cheveux']['os'] = 'head'
    ch = chaussures(c, 0.105, 0.012); P['chaussures'] = peint(joindre('ch', ch[0], ch[2]), matiere('chaussure', ('#1d1814', '#3a3028'), 0.6, bump=('grain', 40, 0.4), tache=('#4b4438', 9, .6))); P['semelles'] = peint(joindre('se', ch[1], ch[3]), matiere('gomme', '#15130f', 0.9)); P['chaussures']['source'] = P['semelles']['source'] = 'corps'
    plie(c, [P['peau']], 'r', ((22, 30, 25), (34, 38, 30), (40, 42, 30), (30, 34, 26)), (5, 10, 15)); plie(c, [P['peau']], 'l', ((30, 38, 30), (18, 30, 28), (26, 36, 28), (38, 40, 28)), (5, 10, 15))
    bpy.data.objects.remove(man); return c, P, {'chemise': simple}
FACES = {'peau': 2700, 'yeux': 80, 'dents': 90, 'jean': 1200, 'chemise': 2100, 'cheveux': 760, 'chaussures': 480, 'semelles': 90}
if __name__ == '__main__':
    vide(); c, P, simple = fabrique(); print({k: len(o.data.polygons) for k, o in P.items()})
    if '--voir' in sys.argv: simple['chemise'].hide_render = True; photo('/tmp/w/t1.png', px=1000, n=12, angle=25, dist=3.6); photo('/tmp/w/t2.png', px=700, n=8, angle=160); photo('/tmp/w/t3.png', centre=(0, 0, 1.5), dist=1.5, px=800, n=12, angle=25)
    else: finir(c, P, os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../public/horde/3d/trainard.glb'), FACES, {'peau': 1.5, 'yeux': 1.6, 'semelles': 0.5, 'dents': 1}, simple, 1024, ('chemise', 'jean'))
