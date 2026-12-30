"""Le Souffleur : colosse gonflé, gorge énorme, bouche béante, gilet en lambeaux."""
from personnages import *
def fabrique():
    c = corps({**mac(cm_o=.6, cm_y=.4, um_yxx=1.15), 'stomach/stomach-tone-decr': .6, 'expression/units/caucasian/mouth-open': 1.1, 'expression/units/caucasian/eyebrows-left-inner-up': .8, 'expression/units/caucasian/eyebrows-right-inner-up': .8, 'eyes/*-eye-bag-incr': .8}, 12); P = {}; e = c.oeil
    # gorge gonflée : le bas du visage et le cou enflent vers l'avant et les côtés
    v = c.v; a = np.array([0, e[1] + .07, e[2] - .105]); d = v - a; f = np.exp(-(d[:, 2] / .062) ** 2) * (v[:, 2] < e[2] - .005) * np.clip((.13 - np.abs(v[:, 0])) / .03, 0, 1) * np.clip((e[1] + .15 - v[:, 1]) / .1, 0, 1); r = d[:, :2] / np.maximum(np.linalg.norm(d[:, :2], axis=1), .02)[:, None]
    bo = np.exp(-((v[:, 0] / .03) ** 2 + ((v[:, 2] - e[2] + .075) / .035) ** 2)) * (v[:, 1] < e[1] + .02); v[:, :2] += r * (f * .075 * (1 - bo * .75))[:, None]; 
    v[:, 1] -= .085 * np.exp(-((v[:, 2] - c.taillez - .05) / .13) ** 2 - (v[:, 0] / .17) ** 2) * (v[:, 1] < .02) * (np.abs(v[:, 0]) < .3); man = mannequin(c)   # ventre
    P['peau'] = peau_visage(c, 'souffleur', lambda p, q: p[2] > c.bassin and not (abs(p[0]) < .1 and p[2] < c.bassin + .02), '#83867a', '#4b3a34', '#2a2521', '#2a2320', .42, ('grain', 90, .4), 0, mort=True, sale=crasse(c, '#5a6156', force=.6), haut=.05, bas=-.03, large=.055, force=1.25, teinte='#74776c'); P['yeux'] = yeux(c, '#c9cfc0', '#b9b8a8', True); P['yeux']['os'] = 'head'
    d_ = joindre('dents', *[objet('d', *c.groupe(g)[:2]) for g in ('helper-upper-teeth', 'helper-lower-teeth', 'helper-tongue')]); P['dents'] = peint(d_, matiere('dents', ('#7d4a34', '#8a7a58'), .4)); P['dents']['os'] = 'head'
    j = pantalon_drape(c, man, .02, .055, .02, ampleur=.05); P['pantalon'] = peint(j, matiere('pantalon', ('#1a1714', '#2c2721'), .7, bump=('toile', 60, .15), tache=[('#0f0d0b', 5, .55), ('#4a3a24', 9, .66)]))
    bas = c.bassin + .03; o = volume(c, bas, .024, 0, voxel=.013); xs = abs(c.tete('upperarm_l')[0])
    enleve(o, lambda p: p.z < bas + .05 * bruit(p, 15, 2) + .02 or abs(p.x) > xs + .02 + .025 * bruit(p, 26, 6) or (p.z > c.cou - .01 and abs(p.x) < .1 and p.z > c.cou + .0 - p.y * .4))
    enleve(o, lambda p: p.y < 0 and abs(p.x) < .004 + max(0, p.z - c.taillez - .16) * .42 + max(0, c.taillez - .02 - p.z) * .5); enleve(o, lambda p: p.z < c.taillez and bruit(p, 14, 1) > .4)
    o, s = drape(o, man, lambda p: 1.0 if p[2] > c.cou - .13 else 0, 26, .03, 8, .4, ecart=.016, bord=3); P['gilet'] = peint(o, matiere('gilet', ('#1b1512', '#332821'), .68, bump=('grain', 30, .5), tache=[('#0f0c0a', 6, .55), ('#5a3a1c', 9, .67)])); P['gilet']['source'] = 'tout'
    hz = lambda p: p[2] > e[2] + .055 - max(0, p[1] - e[1] - .045) * 1.2 and p[2] > e[2] - .05 and p[1] > e[1]; G, r = seme(c, hz, 110, 5); P['cheveux'] = peint(joindre('cheveux', crane(c, hz, .005, 3), colle(c, G, r, .07, .006)), matiere('cheveux', ('#17120e', '#2f2822'), .5, bump=('grain', 80, .3))); P['cheveux']['os'] = 'head'
    P['bottes'], P['semelles'] = godillots(c, .13, .015, matiere('botte', ('#17130f', '#30271e'), .55, bump=('grain', 40, .5), tache=('#4a3c28', 9, .62)))
    plie(c, [P['peau']], 'r', *REPOS); plie(c, [P['peau']], 'l', *REPOS); return c, P, {'gilet': s}
rendu('souffleur', fabrique, {'peau': 2900, 'yeux': 50, 'dents': 90, 'pantalon': 700, 'gilet': 900, 'cheveux': 380, 'bottes': 380, 'semelles': 70}, {'peau': 1.3, 'yeux': 1.6, 'semelles': .5})
