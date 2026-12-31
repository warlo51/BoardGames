"""Odalie, allumeuse des Éteints : veste jaune à col montant, lanterne de réverbère sur l'épaule, ceinture de mèches, bottes à plateforme, perche. D'après les planches 101 et 117."""
from eteints_commun import *

PX = 1.024   # planche affichée en 2000 points, fichier en 2048
def sculpte(corps, mac):
    c = prepare(corps({**mac(af_o=.55, af_y=.45, uf_yan=.75, uf_oan=.45), 'head/head-square': .3}, 10), haut=.1, tete=1.2, mains=1.08)
    T, Q = c.tete, c.queue; e = c.oeil; m = .00196 / PX; p = lambda x, y: (x * PX, y * PX); P = {}; sol = 1040
    # --- planche posée sur le corps
    vrai = lambda q, x=0: p(290 + x, sol - q[2] / .00196)   # tronc : même échelle sur la planche et sur le corps
    R = {n: ((T(n), vrai(T(n))), (T(q), vrai(T(q)))) for n, q in (('pelvis', 'spine_01'), ('spine_01', 'spine_02'), ('spine_02', 'spine_03'), ('spine_03', 'neck_01'), ('neck_01', 'head'))}; R['head'] = ((T('head'), p(290, 232)), (A(0, 0, e[2]), p(290, 201)))
    for s, g in (('l', 1), ('r', -1)):
        k = lambda x: 290 + g * x
        R[f'clavicle_{s}'] = ((T(f'clavicle_{s}'), p(k(12), 300)), (T(f'upperarm_{s}'), p(k(84), 308))); R[f'upperarm_{s}'] = ((T(f'upperarm_{s}'), p(k(84), 308)), (T(f'lowerarm_{s}'), p(k(118), 402)))
        R[f'lowerarm_{s}'] = ((T(f'lowerarm_{s}'), p(k(118), 402)), (T(f'hand_{s}'), p(k(196), 505))); R[f'hand_{s}'] = ((T(f'hand_{s}'), p(k(196), 505)), (T(f'middle_01_{s}'), p(k(218), 545)))
        R[f'thigh_{s}'] = ((T(f'thigh_{s}'), p(k(50), 550)), (T(f'calf_{s}'), p(k(60), 740))); R[f'calf_{s}'] = ((T(f'calf_{s}'), p(k(60), 740)), (T(f'foot_{s}'), p(k(77), 940))); R[f'foot_{s}'] = ((T(f'foot_{s}'), p(k(77), 940)), (T(f'foot_{s}') * [1, 1, 0], p(k(82), sol)))
    pl = Planche(c, 'odalie-planche', R, 290 * PX, 1108 * PX, m)
    lin = Peau(*c.groupe('helper-tights')[:2]); chair = Peau(*c.groupe('body')[:2], n=1)
    def ajoute(nom, champ, lo, hi, pas, base, tol=.42, force=1., lis=1, mini=.02, **k):
        v, t = morceaux(*surface(champ, lo, hi, pas), mini); v = lisser(v, t, lis) if lis else v; n = normales(v, t); b = base(v, n) if callable(base) else patine(v, n, teinte(base), len(P)); C = pl.couleurs(v, n, b, tol=tol, force=force) if force else b; P[nom] = dict(v=v, t=t, C=C, **k); return v, n
    # --- tête et mains : l'anatomie, le visage peint d'après le buste
    a = abs(T('lowerarm_l')[0]) * .75 + abs(T('hand_l')[0]) * .25; v, f, _ = c.groupe('body', lambda q, _: (q[2] > c.cou - .06 and abs(q[0]) < .15) or (abs(q[0]) > a and q[2] < T('lowerarm_l')[2] + .05)); v, t = affine(v, triangles(f), 2); n = normales(v, t); base = patine(v, n, teinte('#6e3a22'), 1, .5)
    C = pl.couleurs(v, n, base, tol=.7); X = np.linalg.solve(np.array([[-e[0], e[2], 1], [e[0], e[2], 1], [0, e[2] - .083, 1]]), np.array([p(1637, 373), p(1726, 373), p(1684, 463)])); q = np.c_[v[:, 0], v[:, 2], np.ones(len(v))] @ X
    k = doux((-n[:, 1] - .02) / .35) * doux((.085 - np.abs(v[:, 0])) / .015) * doux((v[:, 2] - e[2] + .15) / .02) * doux((e[2] + .075 - v[:, 2]) / .02) * (v[:, 2] > c.cou + .03); tete = v[:, 2] > c.cou - .1; C = np.where(tete[:, None], base, C); C = C + (pl.lire(q[:, 0], q[:, 1]) - C) * k[:, None]
    v = plier(c, v, 'r', (62, 78, 45), (25, 30, 20)); v = plier(c, v, 'l', (26, 32, 22), (8, 12, 8)); P['peau'] = dict(v=v, t=t, C=C, rug=.55, source='corps', bump=('grain', 160, .08))
    v, t, C = oeil(c, '#3a1c0c', '#b9a994'); P['yeux'] = dict(v=v, t=t, C=C, rug=.15, os='head', bump=None)
    # --- cheveux : grosses mèches sculptées, peignées vers l'arrière
    H = chair; r = np.random.default_rng(3); sc = c.groupe('body', lambda q, _: q[2] > e[2] - .03 and abs(q[0]) < .15)[0]; mil = A(0, sc[:, 1].mean(), e[2] + .03); M = []
    for i in range(420):
        d = unit(r.normal(size=3)); z = d[2]; av = -d[1]
        if z < -.45 or (av > .25 and z < .6) or (av > -.15 and z < .1): continue
        i0 = np.argmax(((sc - mil) / np.linalg.norm(sc - mil, axis=1)[:, None]) @ d); q = sc[i0]
        if any(np.linalg.norm(q - x[0]) < .027 for x in M): continue
        vers = A(d[0] * .5, 1, .12 if av > 0 else -.9); vers = unit(vers - d * (vers @ d)); M.append((q, d, vers, r.uniform(.85, 1.2)))
    def cheveux(G):
        d = np.maximum(H(G) - .012, np.maximum(e[2] - .035 + np.maximum(0, -(G[..., 1] - e[1] - .06)) * 1.6 - G[..., 2], -(G[..., 1] - e[1] - .035) * .8 - (G[..., 2] - e[2] - .058) * 1.2))
        for q, u, w, k in M: d = union(d, chaine(G, [q + u * .004 - w * .012, q + u * .026 * k + w * .012, q + u * .021 * k + w * .042, q + u * .006 + w * .062], [.014, .0225 * k, .019 * k, .007]), .004)
        return d
    ajoute('cheveux', cheveux, (-.16, -.24, e[2] - .1), (.16, .2, e[2] + .24), .0045, lambda v, n: mele(patine(v, n, teinte('#8f979c'), 2, 1.2), '#4c5359', (.35 - n[:, 2]) * .5), tol=.4, lis=0, rug=.75, os='head')
    # --- veste : corsage ajusté, basques évasées et fendues, manches retroussées, col montant
    z0, zh = 1.5 - .005, .975; cy = T('spine_02')[1]; ep = c.cou
    def veste(G):
        x, y, z = G[..., 0], G[..., 1], G[..., 2]; b = lin(G); pli = .004 * bruit(G * [1, 1, .6], 26, 5) + .003 * np.sin(bruit(G, 7, 8) * 9); d = b - .013 + pli
        for s, g in (('l', 1), ('r', -1)):   # manche plus large, gros revers au milieu de l'avant-bras
            a, h = T(f'lowerarm_{s}'), T(f'hand_{s}'); u = unit(h - a); L = np.linalg.norm(h - a); t = (G - a) @ u; pres = np.where(x * g > .2, 1., 0); w = np.linalg.norm(G - a - t[..., None] * u, axis=-1); d = np.where(pres > 0, np.maximum(d, t - L * .5), d)
            for k, rr in ((.34, .058), (.47, .061)): d = union(d, np.where(pres > 0, np.hypot(w - rr + .018, (t - L * k) * .8) - .02 - .3 * pli, 9.), .008)
            d = union(d, boule(G, T(f'upperarm_{s}') + A(g * .012, 0, .012), (.054, .06, .054)), .03)
        f = np.clip((1.17 - z) / (1.17 - .86), 0, 1); rx = .122 + .085 * f ** 1.1; ry = .092 + .08 * f; th = np.arctan2(x, -(y - cy)); k = np.hypot(x / rx, (y - cy) / ry); basque = np.abs(union((k - 1) * np.minimum(rx, ry), np.where(np.abs(x) < .23, b, 9.) - .022 - .02 * f, .02) - .006 * np.sin(th * 9 + 1) * f) - .009
        ourlet = .935 - .05 * doux((y - cy) / .12) + .012 * bruit(G, 14, 3); basque = np.maximum(np.maximum(basque, ourlet - z), z - 1.19); fente = np.minimum(np.where(y > cy, np.abs(x) - .006 - (1.05 - z) * .12, 9), np.where(y < cy, np.abs(x + .012) - .003 - (1.0 - z) * .22, 9)); basque = np.maximum(basque, -fente)
        d = np.maximum(d, np.where(np.abs(x) < .24, 1.1 - z, -9)); d = union(d, basque, .012)
        d = np.maximum(d, np.where(np.abs(x) < .1, z - ep - .012 + np.abs(x) * .25, -9))   # encolure
        # col montant, ouvert devant, plus haut derrière
        h = (z - ep + .035) / .1; rc = .075 + .03 * h; yc = T('neck_01')[1] + .004 - .012 * h; kc = np.hypot(x, (y - yc) * .95) - rc; col = np.abs(kc) - .0085; bord = z - ep - .066 - .02 * doux((y - yc) / .06); col = np.maximum(smax(col, bord, .008), ep - .055 - z); col = smax(col, np.where(y < yc, .022 + .5 * np.maximum(0, z - ep) - np.abs(x), -9), .008); d = union(d, col, .008)
        # croisé : bord en relief qui descend en biais
        b_ = np.abs(x - .085 + (1.39 - z) * .24) - .008; d = np.where((y < cy) & (z < 1.4) & (z > 1.12), union(d, np.maximum(b - .026, b_), .004), d); return d
    ajoute('veste', veste, (-.44, -.27, .82), (.44, .23, 1.66), .0065, '#cc7a10', tol=.62, rug=.8, source='tout', lissew=2, bump=('grain', 60, .18))
    # --- pantalon
    zb = .475
    def pantalon(G):
        z = G[..., 2]; f = np.clip((.72 - z) / .2, 0, 1); d = lin(G) - .007 - .018 * f * doux((.62 - z) / .08 + 1) + .006 * np.sin(z * 95 + bruit(G, 9, 4) * 5) * f + .004 * bruit(G, 20, 6); return np.maximum(np.maximum(d, z - 1.09), zb - .012 - z)
    ajoute('pantalon', pantalon, (-.27, -.2, .44), (.27, .2, 1.1), .0065, '#2b2a2c', tol=.5, rug=.85, bump=('grain', 80, .2))
    # --- bottes hautes, sangles, plateformes de bois cerclées
    def pied(s): return T(f'foot_{s}'), Q(f'ball_{s}')
    def bottes(G):
        x, z = G[..., 0], G[..., 2]; d = np.maximum(chair(G) - .014 - .014 * doux((z - .33) / .14) + .003 * bruit(G, 24, 9), z - .5 - .01 * bruit(G, 30, 1)); d = np.maximum(d, .098 - z)
        for s, g in (('l', 1), ('r', -1)):
            a, b = pied(s); J, K = T(f'calf_{s}'), a; cote = x * g > 0; bout = union(boule(G, A(b[0], b[1] + .045, .135), (.052, .075, .048)), boule(G, A(a[0], a[1] - .055, .15), (.045, .07, .055)), .03); d = np.where(cote, union(d, bout, .025), d)
            for h, rr in ((.45, .068), (.36, .064), (.26, .058)):
                t = (a[2] - h) / (a[2] - J[2]); o = a + (J - a) * t; d = np.where(cote, union(d, np.maximum(anneau(G, o + A(0, .006, 0), np.eye(3), rr, .010, 1.5), -9), .003), d); d = np.where(cote, union(d, boite(G, o + A(g * (rr + .008), -.012, 0), (.014, .034, .034), rond=.004), .002), d)
        return d
    ajoute('bottes', bottes, (-.32, -.3, .08), (.32, .12, .53), .006, lambda v, n: patine(v, n, teinte('#4a2a1b'), 5), tol=.5, rug=.6, source='corps', bump=('grain', 45, .25))
    def semelles(G):
        d = np.full(G.shape[:-1], 9.)
        for s, g in (('l', 1), ('r', -1)):
            a, b = pied(s); y = G[..., 1]; av = np.maximum(boule(G * [1, 1, 0], A(b[0], b[1] + .038, 0), (.056, .088, .056)) * 1., np.abs(G[..., 2] - .055) - .055); d = union(d, av); ta = np.maximum(np.hypot((G[..., 0] - a[0]) / 1., (y - a[1] - .034) / 1.05) - .034, np.abs(G[..., 2] - .055) - .055); d = union(d, ta); d = union(d, boite(G, A((a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + .03, .095), (.07, .13, .026)))
            for h in (.014, .1): d = union(d, np.maximum(union(boule(G * [1, 1, 0], A(b[0], b[1] + .038, 0), (.062, .094, .062)), np.hypot(G[..., 0] - a[0], (y - a[1] - .034) / 1.05) - .04), np.abs(G[..., 2] - h) - .011))
        return d
    ajoute('semelles', semelles, (-.3, -.33, -.01), (.3, .1, .125), .006, lambda v, n: np.where(((v[:, 2] < .027) | (v[:, 2] > .087))[:, None], patine(v, n, teinte('#4b5158'), 6), patine(v, n, teinte('#74401c') * (.8 + .35 * (np.sin(v[:, 0] * 260 + v[:, 1] * 200) > 0))[:, None], 7)), force=0, rug=.7, source='corps', lis=0)
    # --- ceinture large et boucle
    zc = 1.145; tour = Peau(P['veste']['v'], P['veste']['t'].tolist(), n=0)
    def sangle(G): z = G[..., 2]; d = np.maximum(tour(G, .1) - .013, np.abs(z - zc) - .042); d = union(d, np.maximum(tour(G, .1) - .018, np.abs(np.abs(z - zc) - .034) - .008)); return np.where(np.abs(G[..., 0]) < .25, d, 9)
    ajoute('ceinture', sangle, (-.22, -.24, 1.08), (.22, .2, 1.21), .0055, '#3f2418', force=0, mini=.3, rug=.6, os='spine_01')
    yb = P['ceinture']['v'][np.abs(P['ceinture']['v'][:, 0]) < .03][:, 1].min()
    def boucle(G): q = A(-.012, yb - .004, zc); return union(creuse(boite(G, q, (.085, .016, .078), rond=.005), boite(G, q, (.055, .05, .048), rond=.004)), capsule(G, q + A(-.034, -.006, 0), q + A(.03, -.008, 0), .005))
    ajoute('boucle', boucle, (-.08, yb - .03, zc - .06), (.06, yb + .03, zc + .06), .004, lambda v, n: patine(v, n, teinte('#b5701c'), 8, 1.4), force=0, rug=.35, metal=.6, os='spine_01', lis=0)
    # --- mèches de rechange pendues à la ceinture, ficelées
    S = []; bas = P['veste']['v']
    for th in (-66, -48, -30, 34, 52, 70, 104, 128, 156, 204, 232, 256):
        a = np.radians(th); d = A(np.sin(a), -np.cos(a), 0); w = bas[(np.abs(bas[:, 2] - 1.05) < .07) & (np.abs(bas[:, 0]) < .24)]; l = (w - A(0, cy, 0)) @ d; pr = np.abs((w - A(0, cy, 0)) @ A(d[1], -d[0], 0)) < .025; rr = l[pr].max() if pr.any() else .17; S.append((A(0, cy, 0) + d * (rr + .022), d))
    def meches(G):
        d = np.full(G.shape[:-1], 9.)
        for i, (q, u) in enumerate(S): dz = .006 * ((i * 7) % 3 - 1); d = union(d, cylindre(G, q + A(0, 0, .985 + dz) - u * .004, q + A(0, 0, 1.115 + dz) + u * .001, .0265, .009) + .002 * bruit(G, 60, i))
        for i, (q, u) in enumerate(S):
            for h in (1.035, 1.05, 1.065): d = union(d, anneau(G, q + A(0, 0, h), np.eye(3), .0265, .0055))
        return d
    ajoute('meches', meches, (-.3, -.3, .96), (.3, .3, 1.14), .005, lambda v, n: np.where(((np.abs(v[:, 2] - 1.05) < .0215))[:, None], patine(v, n, teinte('#4b2a1a'), 3), patine(v, n, teinte('#b5a282'), 4, 1.3)), force=0, rug=.9, lis=0, mini=.0, os='pelvis')
    # --- lanterne de réverbère sur l'épaule droite (à gauche de l'image)
    h = T('upperarm_r'); axe = unit(A(-.2, 0, 1)); L = repere(axe, (0, -1, 0)); o = h + A(-.05, -.012, -.04)
    def lanterne(G):
        d = tourne(G, o + axe * .118, L, [(0, .088), (.012, .09), (.018, .078), (.04, .066), (.058, .042), (.066, .018), (.074, .018), (.082, .008), (.092, .016), (.104, .013), (.13, .002)]); d = union(d, tourne(G, o + axe * -.012, L, [(0, .05), (.01, .066), (.02, .06)])); d = union(d, anneau(G, o + axe * .11, L, .08, .010)); d = union(d, anneau(G, o + axe * .002, L, .066, .009))
        for i in range(6): a = np.radians(60 * i + 30); w = L @ A(np.cos(a), np.sin(a), 0); d = union(d, capsule(G, o + w * .063 + axe * .005, o + w * .077 + axe * .115, .0065))
        q = h + A(.03, -.0, .055); d = union(d, np.maximum(np.maximum(np.abs(boule(G, h + A(-.03, 0, .02), (.085, .09, .12))) - .009, np.abs(G[..., 1] - h[1]) - .062), np.maximum(-(G[..., 0] - h[0] + .02), h[2] - .02 - G[..., 2])), .006)   # plaque contre le col
        a, b = h, T('lowerarm_r'); u = unit(b - a); R_ = repere(u, (0, 1, 0)); g = (G - a) @ R_; w = np.hypot(g[..., 0], g[..., 1]); d = union(d, np.maximum(np.maximum(np.abs(w - .067 - .1 * np.maximum(0, g[..., 2] - .06)) - .008, np.abs(g[..., 2] - .085) - .04), G[..., 0] - a[0] + .02), .006); return d
    ajoute('lanterne', lanterne, (-.42, -.18, 1.2), (-.06, .14, 1.72), .005, lambda v, n: mele(patine(v, n, teinte('#9c560c'), 9, 1.8), '#5a2a08', (-n[:, 2] - .1) * .8), force=0, rug=.38, metal=.55, os='upperarm_r', lis=0)
    ajoute('verre', lambda G: tourne(G, o + axe * .004, L, [(0, .055), (.11, .067)]), (-.42, -.18, 1.2), (-.06, .14, 1.72), .008, lambda v, n: mele(np.broadcast_to(teinte('#f08a1c'), v.shape).copy(), '#ffd27a', 1 - np.abs((v - o) @ axe - .05) / .06), force=0, rug=.2, os='upperarm_r')
    a, b = T('upperarm_r'), T('lowerarm_r'); u = unit(b - a); R_ = repere(u, (0, 1, 0))
    ajoute('brassard', lambda G: np.maximum(np.maximum(tour(G, .1) - .008 - .003 * np.sin(((G - a) @ u) * 260), np.abs((G - a) @ u - .165) - .034), G[..., 0] + .15), (-.4, -.2, 1.1), (-.12, .15, 1.4), .0055, '#3b2319', force=0, mini=.5, rug=.7, source='tout')
    # --- boutons, sangle de cuisse
    av = P['veste']['v']; pts_ = []
    for x, z in ((.075, 1.385), (.058, 1.33), (.04, 1.275), (.022, 1.222)):
        k = np.argmin(np.hypot(av[:, 0] - x, av[:, 2] - z) + (av[:, 1] > cy) * 9); pts_.append(av[k])
    def boutons(G):
        d = np.full(G.shape[:-1], 9.)
        for q in pts_: d = union(d, cylindre(G, q + A(0, .004, 0), q - A(0, .008, 0), .0135, .004)); d = union(d, anneau(G, q - A(0, .008, 0), repere((0, 1, 0)), .01, .0035))
        return d
    ajoute('boutons', boutons, (-.02, -.3, 1.19), (.11, .0, 1.42), .004, '#2c2b2d', force=0, rug=.4, source='tout', lis=0, mini=0)
    cu, ge = T('thigh_r'), T('calf_r'); u2 = unit(ge - cu); jambe = Peau(P['pantalon']['v'], P['pantalon']['t'].tolist(), n=0)
    def cuisse(G): d = np.where(G[..., 0] < -.005, np.maximum(jambe(G, .1) - .009, np.abs(G[..., 2] - .815 - .1 * (G[..., 0] - cu[0])) - .015), 9); return union(d, boite(G, cu + (ge - cu) * .23 + A(-.086, .0, -.01), (.034, .05, .06), rond=.007))
    ajoute('sangle', cuisse, (-.28, -.2, .74), (.0, .2, .9), .0055, '#4a2a1a', force=0, rug=.6)
    # --- perche d'allumeuse (planche 117), tenue comme les autres armes : le haut du côté du pouce
    def perche(G):
        d = capsule(G, (0, 0, -.5), (0, 0, .82), .0145); d = union(d, tourne(G, A(0, 0, -.6), np.eye(3), [(0, .002), (.07, .014), (.1, .019), (.12, .017)])); d = union(d, chaine(G, [A(.0, 0, z) for z in (-.09, .09)], .0205) + .0025 * np.sin(G[..., 2] * 330 + np.arctan2(G[..., 1], G[..., 0]) * 2)); d = union(d, tourne(G, A(0, 0, .77), np.eye(3), [(0, .018), (.02, .026), (.035, .017), (.06, .03), (.075, .034), (.085, .012)]))
        t = np.radians(np.linspace(-150, 150, 17)); q = [A(np.sin(x) * .088, 0, .925 - np.cos(x) * .088) for x in t]; return union(d, chaine(G, q, [.004 + .013 * np.cos(x / 2) for x in t]) * .9, .004)
    v, t = surface(perche, (-.12, -.05, -.62), (.12, .05, 1.05), .005); n = normales(v, t); z = v[:, 2]; C = patine(v, n, teinte('#4a2c1d'), 11, 1.2); C = np.where((z > .765)[:, None], patine(v, n, teinte('#b5701a'), 12, 1.6), C); C = np.where((z < -.49)[:, None], patine(v, n, teinte('#4b4f55'), 13), C); C = np.where((np.abs(z) < .1)[:, None], patine(v, n, teinte('#6a3520'), 14), C); v[:, [1, 2]] *= -1; P['arme'] = dict(v=en_main(c, v, 'r'), t=t, C=C, rug=.55, os='hand_r')
    def flamme(G): return union(boule(G, (0, 0, .885), (.032, .026, .036)), capsule(G, (0, 0, .9), (.006, 0, .965), .022, .002), .02)
    v, t = surface(flamme, (-.05, -.05, .83), (.05, .05, .99), .005); f = v[:, 2]; C = mele(np.broadcast_to(teinte('#ff9a1e'), v.shape).copy(), '#ffe9a0', 1 - np.abs(f - .885) / .05); v[:, [1, 2]] *= -1; feu = en_main(c, v, 'r'); P['flamme'] = dict(v=feu, t=t, C=C, rug=.5, os='hand_r', bump=None)
    infos = {'lueurs': [{'os': 'hand_r', 'p': feu.mean(0).tolist()}, {'os': 'upperarm_r', 'p': (o + axe * .06).tolist()}]}
    return c, P, infos

FACES = {'peau': 2300, 'yeux': 100, 'cheveux': 1300, 'veste': 2400, 'pantalon': 650, 'bottes': 900, 'semelles': 600, 'ceinture': 260, 'boucle': 90, 'meches': 1300, 'lanterne': 1400, 'verre': 90, 'brassard': 110, 'boutons': 110, 'sangle': 130, 'arme': 420, 'flamme': 60}
def fabrique():
    from personnages import corps, mac
    c, P, infos = sculpte(corps, mac); return c, vers_blender(P), {}, infos
if __name__ == '__main__':
    from personnages import rendu
    rendu('odalie', fabrique, FACES, {'peau': 1.7, 'yeux': 2, 'boucle': 1.2})
