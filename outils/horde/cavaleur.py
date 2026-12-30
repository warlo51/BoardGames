"""Le Cavaleur : coureur mort en survêtement rouge, cheveux plaqués, baskets boueuses, doigts crochus."""
from personnages import *
def fabrique():
    c = corps({**mac(cm_y=.6, cm_o=.4, um_yaa=.35, um_yan=.65), 'cheek/*-cheek-volume-decr': 1.0, 'cheek/*-cheek-inner-decr': .8, 'cheek/*-cheek-bones-incr': .8, 'head/head-fat-decr': .5, 'eyes/*-eye-push2-in': .6, 'expression/units/caucasian/mouth-open': .35}, 8); P = {}; man = mannequin(c); e = c.oeil
    P['peau'] = peau_visage(c, 'cavaleur', tete_mains(c, .09, .15), '#8f9182', '#5b403e', '#241d18', '#2c211f', .55, ('grain', 110, .35), 1, mort=True, sale=crasse(c, force=.6), haut=.07, bas=-.1, force=1.7, teinte='#8f9182'); P['yeux'] = yeux(c, '#b9b48c', '#c9b99c', True); P['yeux']['os'] = 'head'
    d = joindre('dents', *[objet('d', *c.groupe(g)[:2]) for g in ('helper-upper-teeth', 'helper-lower-teeth')]); P['dents'] = peint(d, matiere('dents', ('#8d8260', '#6b6046'), .4)); P['dents']['os'] = 'head'
    rouge = matiere('jogging', ('#7a2214', '#a23420'), .6, bump=('grain', 40, .25), tache=[('#451409', 5, .56), ('#30221a', 9, .67)])
    j = pantalon_drape(c, man, .022, .1, -.0, ampleur=.09, plis=.3); P['jogging'] = peint(j, rouge)
    o, s = manteau(c, man, c.bassin - .02, .026, .03, lambda z: .002 + max(0, z - c.cou + .07) * .6, .95, images=28, col=.02, ampleur=.09, plis=.25, raideur=6, ecart=.017); S = Surface(o); L = []
    for q in 'lr':
        a, b = Vector(c.tete(f'lowerarm_{q}')), Vector(c.tete(f'hand_{q}')); d_ = (b - a).normalized(); u = d_.orthogonal().normalized(); w = d_.cross(u); m = a + (b - a) * .93; L.append(tube('poignet', [m + (u * math.cos(t) + w * math.sin(t)) * .041 for t in np.linspace(0, 6.283, 18, False)], .011, 7, 1.6, True))
    col = revers(c, S, .02, .08, x0=.022, ep=.006, haut=.03); H = [S.face(0.004, z) for z in np.linspace(c.bassin + .02, c.cou - .08, 14)]; H = [h for h in H if h[0]]; fe = ruban('fermeture', [h[0] for h in H], [(0, -1, 0)] * len(H), .014, .004, e=.002)
    P['veste'] = peint(joindre('veste', o, col, *L), rouge); P['veste']['source'] = 'tout'; P['veste']['lissew'] = 1; P['fermeture'] = peint(fe, matiere('zip', '#4a1a10', .4, .4)); P['fermeture']['source'] = 'tout'
    hz = lambda p: p[2] > e[2] + .06 - max(0, p[1] - e[1] - .045) * 1.25 and p[2] > e[2] - .06 and p[1] > e[1] - .01; G, r = seme(c, hz, 130, 5); P['cheveux'] = peint(joindre('cheveux', crane(c, hz, .009, 3), colle(c, G, r, .1, .0075)), matiere('cheveux', ('#1d120b', '#38261a'), .55, bump=('grain', 80, .3))); P['cheveux']['os'] = 'head'
    P['baskets'], P['semelles'] = godillots(c, .1, .013, matiere('basket', ('#2a231b', '#54493a'), .6, bump=('grain', 40, .4), tache=[('#171310', 8, .55), ('#7a6d58', 14, .67)]), matiere('gomme', ('#4a4034', '#2b241c'), .8))
    plie(c, [P['peau']], 'r', *GRIFFE); plie(c, [P['peau']], 'l', *GRIFFE); return c, P, {'veste': s}
rendu('cavaleur', fabrique, {'peau': 1900, 'yeux': 60, 'dents': 60, 'jogging': 800, 'veste': 1300, 'fermeture': 40, 'cheveux': 480, 'baskets': 360, 'semelles': 80}, {'peau': 1.6, 'yeux': 1.6, 'semelles': .5})
