"""Nadia, conductrice du bus de nuit : bonnet bleu, écharpe jaune, parka rouge brique, clé en croix."""
from vetements import *
M = 'macrodetails/'
def fabrique():
    c = Corps({M + 'african-female-young': .5, M + 'caucasian-female-young': .35, M + 'african-female-old': .15, M + 'universal-female-young-averagemuscle-averageweight': .85, M + 'universal-female-old-averagemuscle-averageweight': .15,
               'cheek/*-cheek-bones-incr': .5, 'eyes/*-eye-scale-incr': .2})
    cou, tete, mains = c.tete('neck_01')[2], c.tete('head')[2], abs(c.tete('hand_l')[0]); oeil = c.groupe('helper-l-eye')[0].mean(0)
    P = {}; man = mannequin(c)
    P['peau'] = peint(peau(c, lambda p, q: p[2] > cou - 0.05 and abs(p[0]) < 0.14, '#8a5a3e', '#7a3f35', '#120c0a', '#4a2c20', cheveux=(lambda p, e: (p[:, 1] > e[1] + 0.035) & (p[:, 2] > e[2] - 0.005 - (p[:, 1] - e[1]) * 0.3) & (np.abs(p[:, 0]) < 0.074), '#120c0a')), matiere_peinte('peau', 0.5)); P['peau']['source'] = 'corps'
    P['yeux'] = yeux(c, '#2a1509', '#b9b0a6'); P['yeux']['os'] = 'head'
    # jean et haut sombres
    j = pantalon(c, 0.012, c.tete('spine_01')[2] + 0.02, 0.07); j = tissu(j, man, lambda p: 1.0 if p[2] > c.tete('pelvis')[2] + 0.03 else 0, 22, 0.05, 10, 0.5); P['jean'] = peint(lisse(subdiv(j), 1), matiere('jean', ('#1d2632', '#2b3644'), 0.85, bump=('toile', 60, 0.15), tache=('#141617', 5, 0.6)))
    v, f, _ = c.groupe('helper-tights', lambda p, q: p[2] > c.tete('pelvis')[2] - .02 and abs(p[0]) < 0.17); P['pull'] = peint(gonfle(objet('pull', v, f), 0.008), matiere('pull', '#17181b', 0.95))
    # parka : ouverte devant, basque à mi-cuisse, capuche tombée dans le dos
    ourlet = c.tete('calf_l')[2] + 0.17; o = volume(c, ourlet, 0.03, ourlet, 0.2)
    enleve(o, lambda p: p.z < ourlet or (p.z > cou - 0.02 and abs(p.x) < 0.2 and p.z > cou + 0.02 - p.y * 0.5)); poignets(o, c, 0.93)
    ouv = lambda z: 0.012 + max(0, (c.tete('spine_01')[2] + 0.12 - z)) * 0.2 + max(0, z - cou + 0.1) * 0.5
    enleve(o, lambda p: p.y < 0 and abs(p.x - 0.012) < ouv(p.z))
    borde(o, 20)
    fige = lambda p: 1.0 if p[2] > cou - 0.06 and abs(p[0]) < 0.17 else 0.12 if abs(p[0]) > 0.4 else 0.0
    o = tissu(o, man, fige, 32, 0.07, 9, 1.2, 0.35, ecart=0.019); borde(o, 6); simple = copie(o, 'simple'); o = subdiv(epaisseur(lisse(o, 1), 0.007))
    q = [(0.115 * math.cos(a), 0.035 + 0.085 * math.sin(a), cou - 0.01 + 0.035 * math.sin(a)) for a in np.linspace(-0.55, math.pi + 0.55, 26)]
    cap = subdiv(tube('capuche', q, [0.026 + 0.034 * math.sin(math.pi * i / 25) ** 1.5 for i in range(26)], 14, 0.8), 1); deplace(cap, lambda p: 0.016 * bruit(p, 9)); cap = lisse(cap, 2); simple = joindre('simple', simple, copie(cap, 'cap2'))
    P['parka'] = peint(joindre('parka', o, cap), matiere('parka', ('#561f16', '#6f2e20'), 0.5, bump=('grain', 40, 0.25), tache=[('#331511', 6, 0.56), ('#8a4a36', 14, 0.68)])); P['parka']['source'] = 'tout'
    z = c.tete('spine_01')[2] + 0.0; H = pts(man); H = H[(abs(H[:, 2] - z) < 0.03) & (abs(H[:, 0]) < 0.25)]; rx, ry, my = np.ptp(H[:, 0]) / 2 + 0.004, np.ptp(H[:, 1]) / 2 + 0.013, (H[:, 1].max() + H[:, 1].min()) / 2
    ce = tube('ceinture', [(rx * math.cos(a), my + ry * math.sin(a), z) for a in np.linspace(-math.pi / 2 - 0.75, -math.pi / 2 + 0.75, 14)], 0.022, 6, 0.35); P['ceinture'] = peint(ce, matiere('cuir', ('#2c1a10', '#3b2417'), 0.5))
    b = tube('boucle', [(0.022 * x + 0.01, my - ry - 0.012, z + 0.02 * y) for x, y in ((-1, -1), (1, -1), (1, 1), (-1, 1))], 0.004, 6, 1, True); P['boucle'] = peint(b, matiere('laiton', '#8a7040', 0.35, 1.0)); P['boucle']['os'] = 'pelvis'
    # écharpe : deux tours épais et un pan
    n = 60; tours = [(0.079 * math.cos(a) * (1 + .07 * math.sin(a * 1.5)), -0.018 + 0.082 * math.sin(a), cou + 0.012 + 0.018 * a / math.pi - 0.032 * (math.sin(a) < 0) * -math.sin(a) * -1 - (0.02 if math.sin(a) < 0 else 0) * abs(math.sin(a))) for a in np.linspace(0.6, 0.6 + 4 * math.pi, n)]
    e1 = tube('e', tours, [0.027 + 0.005 * math.sin(i * 1.1) for i in range(n)], 12, 0.85); y0 = -0.018 - 0.082
    e2 = tube('e', [(0.035, y0 + 0.005, cou + 0.03), (0.04, y0 - 0.028, cou - 0.02), (0.045, y0 - 0.042, cou - 0.09), (0.05, y0 - 0.05, cou - 0.17), (0.055, y0 - 0.048, cou - 0.25), (0.058, y0 - 0.045, cou - 0.31)], [0.026, 0.032, 0.036, 0.037, 0.036, 0.03], 12, 0.36)
    fr = [tube('f', [(0.03 + i * 0.008, y0 - 0.046, cou - 0.3), (0.029 + i * 0.0085, y0 - 0.044, cou - 0.35)], 0.0035, 4) for i in range(8)]
    e = joindre('echarpe', e1, e2, *fr); subdiv(e, 1); deplace(e, lambda p: 0.007 * bruit(p, 22)); P['echarpe'] = peint(e, matiere('laine', ('#a8741c', '#c08a2c'), 0.95, bump=('maille', 70, 0.9), tache=('#6e4712', 12, 0.6))); P['echarpe']['source'] = 'corps'
    # bonnet, cheveux
    zb = oeil[2] + 0.04; b = bonnet(c, zb); H = pts(b); H = H[H[:, 2] < zb + 0.02]; cy = (H[:, 1].max() + H[:, 1].min()) / 2; rx, ry = np.ptp(H[:, 0]) / 2, np.ptp(H[:, 1]) / 2
    B = pts(b)
    def contour(z, e):
        Q = B[np.abs(B[:, 2] - z) < 0.012]; A = np.arctan2(Q[:, 1] - cy, Q[:, 0]); R_ = np.hypot(Q[:, 0], Q[:, 1] - cy)
        r = np.array([R_[np.abs((A - a + math.pi) % (2 * math.pi) - math.pi) < 0.16].mean() for a in np.linspace(0, 2 * math.pi, 48, False)]); return [((k + e) * math.cos(a), cy + (k + e) * math.sin(a), z + 0.008 * math.sin(a)) for k, a in zip(r, np.linspace(0, 2 * math.pi, 48, False))]
    r = joindre('rebord', *[tube('r', contour(zb + 0.012 + h, 0.002), [0.0125] * 48, 10, 1.25, True) for h in (0, 0.021)])
    P['bonnet'] = peint(joindre('bonnet', b, r), matiere('tricot', ('#2b3d52', '#3b5068'), 0.95, bump=('cotes', 48, 1.0), tache=('#1b2836', 9, 0.6))); P['bonnet']['os'] = 'head'
    v, f, _ = c.groupe('body', lambda p, q: p[2] > oeil[2] - 0.05 and (p[1] > -0.045 + (zb - p[2]) * 0.35 or (p[1] > oeil[1] + 0.03 and p[2] > oeil[2] + 0.004)) and p[2] < zb + 0.03 and abs(p[0]) < 0.069 + 0.05 * (p[1] > 0)); s = lisse(gonfle(objet('s', v, f), 0.007), 4)
    rng = np.random.default_rng(3); g = []
    for k in range(9): a = k * 0.7; g.append(([(0.012 * math.cos(a), cy + ry - 0.012 + 0.01 * math.sin(a), oeil[2] - 0.01), (0.03 * math.cos(a), cy + ry + 0.035, oeil[2] - 0.035), (0.03 * math.cos(a), cy + ry + 0.05 + .01 * math.sin(a), oeil[2] - 0.09), (0.02 * math.cos(a) + rng.normal(0, .008), cy + ry + 0.05, oeil[2] - 0.17), (0.01 * math.cos(a) + rng.normal(0, .012), cy + ry + 0.04, oeil[2] - 0.21 - rng.random() * .03)], 1.6))
    for sg in (-1, 1):
        for k in range(3): x = sg * (0.066 - k * 0.006); y = oeil[1] + 0.022 - k * 0.012; g.append(([(x, y, zb + 0.01), (x + sg * 0.007, y - 0.002, zb - 0.03), (x + sg * 0.005, y - 0.004 + k * 0.004, zb - 0.07 + k * 0.012), (x - sg * 0.004, y - 0.004, zb - 0.1 + k * 0.02)], 0.42))
    P['cheveux'] = peint(joindre('cheveux', s, meches(g, 0.011)), matiere('cheveux', ('#0d0908', '#1d1310'), 0.45, bump=('grain', 90, 0.4))); P['cheveux']['os'] = 'head'
    # gants, bottines
    v, f, _ = c.groupe('body', lambda p, q: abs(p[0]) > abs(c.tete('lowerarm_l')[0]) + 0.06 and p[2] < c.tete('lowerarm_l')[2]); a, b_ = c.tete('lowerarm_l'), c.tete('hand_l')
    P['gants'] = peint(subdiv(gonfle(objet('gants', v, f), 0.005)), matiere('gant', ('#231a14', '#35281e'), 0.55, bump=('grain', 60, 0.3))); P['gants']['source'] = 'corps'
    ch = chaussures(c, 0.15, 0.011); P['bottes'] = peint(joindre('bottes', ch[0], ch[2]), matiere('botte', ('#1b1512', '#2c221b'), 0.5, bump=('grain', 45, 0.3))); P['semelles'] = peint(joindre('semelles', ch[1], ch[3]), matiere('gomme', '#0d0d0e', 0.9)); P['bottes']['source'] = P['semelles']['source'] = 'corps'
    # clé en croix, tenue en main droite, dans le repère de la main
    L = 0.21; k = []
    for d in ((1, 0), (0, 1)):
        d = Vector((d[0], 0, d[1])); k += [tube('k', [d * -L, d * L], 0.0085, 8)] + [tube('k', [d * (s * (L - 0.035)), d * (s * (L - 0.028)), d * (s * (L + 0.012))], [0.009, 0.0165, 0.0165], 8) for s in (-1, 1)]
    k.append(tube('k', [(0, -0.012, 0), (0, 0.012, 0)], 0.022, 12)); cle = joindre('cle', *k); P['cle'] = peint(cle, matiere('acier', ('#6b7178', '#8d949b'), 0.35, 1.0, tache=('#4a2f20', 16, 0.6)))
    plie(c, [P['gants']], 'r', (62, 78, 45), (25, 30, 20)); plie(c, [P['gants']], 'l', (28, 32, 20), (8, 12, 8))
    ce, ax, d, no = main_(c, 'r'); R = Matrix((d, ax.cross(d).normalized(), ax)).transposed()
    cle.data.transform(Matrix.Translation(ce + no * 0.032 + d * 0.012) @ R.to_4x4() @ Matrix.Translation((0, 0, -L * 0.52))); cle['os'] = 'hand_r'
    bpy.data.objects.remove(man); return c, P, {'parka': simple}
FACES = {'peau': 1900, 'yeux': 120, 'jean': 900, 'pull': 200, 'parka': 2600, 'ceinture': 160, 'boucle': 24, 'echarpe': 900, 'bonnet': 700, 'cheveux': 560, 'gants': 1100, 'bottes': 620, 'semelles': 100, 'cle': 106}
if __name__ == '__main__':
    vide(); c, P, simple = fabrique()
    if '--voir' in sys.argv: simple['parka'].hide_render = True; photo('/tmp/w/n1.png', px=1000, n=12, angle=25, dist=3.6); photo('/tmp/w/n2.png', px=700, n=8, angle=160); photo('/tmp/w/n3.png', centre=(0, 0, 1.35), dist=2, px=800, n=12, angle=25)
    else: finir(c, P, os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../public/horde/3d/nadia.glb'), FACES, {'peau': 1.9, 'yeux': 2.2, 'echarpe': 1.15, 'bonnet': 1.1, 'pull': 0.5, 'semelles': 0.5}, simple)
