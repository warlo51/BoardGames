"""Tiago, boulanger : bandeau violet, barbe et boucles noires, chemise grise retroussée, tablier de cuir, pelle à pain."""
from personnages import *
def fabrique():
    c = corps({**mac(am_y=.35, cm_y=.65, um_yxa=.75, um_yax=.25), 'chin/chin-width-incr': .4, 'head/head-square': .4}, 10); P = {}; man = mannequin(c); e = c.oeil
    P['peau'] = peau_visage(c, 'tiago', tete_mains(c, -.02, .16), '#8a5a3e', '#7a4236', '#120c0a', '#3a2018', fin=1, haut=.042, bas=-.075, force=1.12, teinte='#96634a'); P['yeux'] = yeux(c, '#2a1509', '#b9b0a6'); P['yeux']['os'] = 'head'
    P['pantalon'] = peint(pantalon_drape(c, man, .016, .05), matiere('pantalon', ('#17181b', '#24262b'), .85, bump=('toile', 60, .15), tache=('#0d0d0f', 5, .6)))
    o, s = manteau(c, man, c.bassin - .06, .022, .06, lambda z: .004 + max(0, z - c.cou + .1) * .55, .32, col=.018, images=26)
    S = Surface(o); ro = []
    for q in 'lr':   # manches roulées
        a, b = Vector(c.tete(f'lowerarm_{q}')), Vector(c.tete(f'hand_{q}')); d = (b - a).normalized(); u = d.orthogonal().normalized(); w = d.cross(u)
        for k, r in ((.27, .062), (.33, .06)): m = a + (b - a) * k; ro.append(tube('r', [m + (u * math.cos(t) + w * math.sin(t)) * r for t in np.linspace(0, 6.283, 22, False)], .012, 8, 1.3, True))
    col = revers(c, S, .045, .1, x0=.012, ep=.004); P['chemise'] = peint(joindre('chemise', o, col, *ro), matiere('chemise', ('#2c323c', '#434a57'), .7, bump=('toile', 80, .14), tache=[('#1c2027', 6, .57), ('#5b6270', 15, .68)])); P['chemise']['source'] = 'tout'; P['chemise']['lissew'] = 2
    # tablier : bavette puis jupe, posé sur la chemise
    zt, zb = c.cou - .16, c.genou - .13; n, k = 17, 26; V = []; J = Surface(P['chemise'], P['pantalon'], man)
    for j in range(k):
        f = j / (k - 1); z = zt + (zb - zt) * f; L = .115 if z > c.taillez + .1 else .115 + min(1, (c.taillez + .1 - z) / .1) * .06 + max(0, c.taillez - z) * .06
        for i in range(n):
            t = i / (n - 1) * 2 - 1; x = t * L; r = []
            for g in (-.03, 0, .03): h, _ = J.face(x * .96, z + g); r.append(h.y if h else .05)
            V.append([x, min(r) - .012, z])
    V = np.array(V).reshape(k, n, 3)
    for j in range(1, k):   # le cuir ne rentre pas entre les jambes
        if V[j, 0, 2] < c.taillez: V[j, :, 1] = np.minimum(V[j, :, 1], V[j - 1, :, 1] + .004); V[j, :, 1] = np.minimum(V[j, :, 1], V[j, :, 1].min() + .11 * np.abs(np.linspace(-1, 1, n)) ** 2.2 + .004)
    o = objet('tablier', V.reshape(-1, 3), [[j * n + i, j * n + i + 1, (j + 1) * n + i + 1, (j + 1) * n + i] for j in range(k - 1) for i in range(n - 1)]); o = lisse(subdiv(o, 1), 5); s2 = copie(o, 'simple2'); o = deplace(subdiv(epaisseur(o, .005)), lambda p: .004 * bruit(p, 14))
    cuir = matiere('cuir', ('#3a2114', '#5a3720'), .42, bump=('grain', 26, .5), tache=[('#1f110b', 5, .54), ('#7a4e2e', 11, .68)]); P['tablier'] = peint(o, cuir); P['tablier']['jupe'] = .8; P['tablier']['lissew'] = 3
    T = Surface(P['chemise'], P['tablier']); l = []
    for g in (-1, 1): H = [T.face(g * (.1 - .035 * t), zt - .01 + (c.cou - .0 - zt) * t) for t in np.linspace(0, 1, 9)]; H = [h for h in H if h[0]]; l.append(ruban('br', [h[0] for h in H], [h[1] for h in H], .016, .004, e=.003))
    l.append(ceinture(T, c.taillez + .06, .018, .005, 40, 0)); B = Vector(T.face(0, c.taillez + .06, False)[0]); l += [tube('n', [B, B + Vector((g * .03, .012, -.03)), B + Vector((g * .035, .014, -.13))], [.007, .006, .004], 6, .5) for g in (-1, 1)] + [tube('b', [B + Vector((0, .008, 0)), B + Vector((g * .035, .02, .012)), B + Vector((g * .04, .02, -.014)), B + Vector((0, .01, 0))], .005, 6, .5) for g in (-1, 1)]
    P['liens'] = peint(joindre('liens', *l), matiere('lien', ('#2c1a10', '#412818'), .55))
    # bandeau, boucles, barbe
    H = Surface(P['peau']); P['bandeau'] = peint(deplace(subdiv(joindre('b', ceinture(H, e[2] + .053, .036, .006, 40, e[1] + .085, lambda a: -.004 - .012 * math.sin(a), .004)), 1), lambda p: .002 * bruit(p, 40)), matiere('bandeau', ('#4a3a82', '#6a56ac'), .75, bump=('cotes', 30, .4), tache=('#30265a', 14, .6))); P['bandeau']['os'] = 'head'
    noir = matiere('cheveux', ('#0b0908', '#1b1513'), .6, bump=('grain', 90, .4)); hz = lambda p: p[2] > e[2] + .08 or (p[1] > e[1] + .085 and p[2] > e[2] - .03) or (p[1] > e[1] + .05 and p[2] > e[2] + .0)
    G, r = seme(c, hz, 340, 4); b = []
    for p, m in G:
        u = m.orthogonal().normalized(); w = m.cross(u); a0 = r.uniform(0, 6.28); h = .017 + .02 * max(0, m.z); R = r.uniform(.008, .012); b.append(([p + m * (h * t) + (u * math.cos(a0 + 5.5 * t) + w * math.sin(a0 + 5.5 * t)) * R * min(1, t * 3) for t in np.linspace(0, 1.15, 7)], r.uniform(.8, 1.2)))
    P['cheveux'] = peint(joindre('cheveux', crane(c, hz, .012), meches(b, .0062, 5, .8)), noir); P['cheveux']['os'] = 'head'
    bz = lambda p: p[1] < e[1] + .075 and p[2] < e[2] - .035 and p[2] > c.cou + .035 and not (abs(p[0]) < .026 and -.085 < p[2] - e[2] < -.058) and not (abs(p[0]) < .05 and p[2] > e[2] - .055) and (p[2] < e[2] - .062 or abs(p[0]) > .052) and p[1] < e[1] + .06 + (p[2] - e[2]) * .2
    P['barbe'] = peint(joindre('barbe', crane(c, bz, .009, 3), barbe(c, bz, 420, .026, .0034, 5, boucle=.002)), noir); P['barbe']['os'] = 'head'
    P['bottes'], P['semelles'] = godillots(c, .13, .011, matiere('botte', ('#17130f', '#2a211a'), .5, bump=('grain', 45, .3)))
    # pelle à pain : manche de bois et plateau
    m = [tube('manche', [(0, 0, z) for z in np.linspace(-.3, .62, 8)], .0135, 8), tube('douille', [(0, 0, .55), (0, 0, .66), (0, 0, .76)], [.017, .016, .008], 8, .8)]; pl = objet('plateau', [(x, y, z) for y in (-.006, .006) for x, z in ((-.03, .64), (.03, .64), (.095, .7), (.1, .93), (.085, .975), (-.085, .975), (-.1, .93), (-.095, .7))], [list(range(8)), list(range(8, 16))[::-1]] + [[i, i + 8, (i + 1) % 8 + 8, (i + 1) % 8] for i in range(8)]); bois = matiere('bois', ('#4a2f1c', '#6e4a2c'), .6, bump=('cotes', 40, .3), tache=('#2c1a0f', 9, .58))
    P['arme'] = peint(joindre('arme', *m, pl), bois); en_main(c, P['arme'], 'r'); plie(c, [P['peau']], 'r', *POING); plie(c, [P['peau']], 'l', *POING)
    return c, P, {'chemise': s, 'tablier': s2}
rendu('tiago', fabrique, {'peau': 2300, 'yeux': 100, 'pantalon': 700, 'chemise': 1500, 'tablier': 450, 'liens': 260, 'bandeau': 260, 'cheveux': 1000, 'barbe': 700, 'bottes': 460, 'semelles': 90, 'arme': 130}, {'peau': 1.9, 'yeux': 2, 'semelles': .4, 'cheveux': .8})
