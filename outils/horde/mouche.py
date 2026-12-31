"""Le Mouché, l'Éteint le plus nombreux : coquille de suie craquelée, tête de mouchoir qui pend, trou dans la poitrine où reste une mèche morte, chemise en lambeaux. D'après la planche 107."""
from eteints_commun import *

PX = 1.024
def sculpte(corps, mac):
    c = prepare(corps(mac(cm_y=.5, cm_o=.5, um_yna=.6, um_ona=.4), 0), bras=1.12, mains=1.3)
    T, Q = c.tete, c.queue; m = .00185 / PX; sol = 1040; p = lambda x, y: (x * PX, y * PX); P = {}; X = lambda x, y: ((x - 290) * .00185, (sol - y) * .00185)
    vrai = lambda q: p(290 + q[0] / .00185, sol - q[2] / .00185); R = {n: ((T(n), vrai(T(n))), (T(q), vrai(T(q)))) for n, q in (('pelvis', 'spine_01'), ('spine_01', 'spine_02'), ('spine_02', 'spine_03'), ('spine_03', 'neck_01'), ('neck_01', 'head'))}; R['head'] = ((T('head'), vrai(T('head'))), (T('head') + A(0, 0, .1), vrai(T('head') + A(0, 0, .1))))
    for s, g in (('l', 1), ('r', -1)):
        k = lambda x: 290 + g * x
        R[f'clavicle_{s}'] = ((T(f'clavicle_{s}'), p(k(12), 280)), (T(f'upperarm_{s}'), p(k(92), 292))); R[f'upperarm_{s}'] = ((T(f'upperarm_{s}'), p(k(92), 292)), (T(f'lowerarm_{s}'), p(k(156), 432)))
        R[f'lowerarm_{s}'] = ((T(f'lowerarm_{s}'), p(k(156), 432)), (T(f'hand_{s}'), p(k(220), 550))); R[f'hand_{s}'] = ((T(f'hand_{s}'), p(k(220), 550)), (T(f'middle_01_{s}'), p(k(236), 600)))
        R[f'thigh_{s}'] = ((T(f'thigh_{s}'), p(k(48), 570)), (T(f'calf_{s}'), p(k(66), 750))); R[f'calf_{s}'] = ((T(f'calf_{s}'), p(k(66), 750)), (T(f'foot_{s}'), p(k(78), 985))); R[f'foot_{s}'] = ((T(f'foot_{s}'), p(k(78), 985)), (T(f'foot_{s}') * [1, 1, 0], p(k(82), sol)))
    pl = Planche(c, 'mouche-planche', R, 290 * PX, 1108 * PX, m); lin = Peau(*c.groupe('helper-tights')[:2]); chair = Peau(*c.groupe('body')[:2], n=1)
    def peint(v, n, base, tol, force, g=0): b = patine(v, n, teinte(base), g); return pl.couleurs(v, n, b, tol=tol, force=force) if force else b
    def fait(nom, champ, lo, hi, pas, mini=.02, lis=1, **k): v, t = morceaux(*surface(champ, lo, hi, pas), mini); v = lisser(v, t, lis) if lis else v; P[nom] = dict(v=v, t=t, **k); return v, normales(v, t)
    SUIE, BRAISE, OCRE = '#2a2229', '#4a22c8', '#6b4420'; ye = T('upperarm_l')[1]; y3 = T('spine_03')[1]
    def suie(v, n, base=SUIE, force=.55, taille=.055, g=1, tol=.5, lueur=1.):
        """Croûte de suie : cailloux de teintes voisines, fissures où couve une braise violette."""
        d, i = cailloux(v, taille, g); C = peint(v, n, base, tol, force, g) * (.86 + .3 * ((i * 37 % 11) / 11))[:, None]; C = mele(C, '#0d0a10', 1 - d / .004); C = mele(C, '#54474a', (d - .008) / .02 * np.clip(n[:, 2], 0, 1) * .5)
        return mele(C, BRAISE, doux(1 - d / .0026) * doux((bruit(v, 5, 31) - .22) / .25) * .85 * lueur)
    # --- corps, cou tendu vers l'avant, mains longues
    n0 = A(0, y3 + .035, 1.4); n1 = A(-.012, ye - .055, 1.5); n2 = A(-.03, ye - .13, 1.575); hx, hz = X(258, 165); tx, tz = X(214, 268); hc = A(hx, ye - .215, hz); bt = A(tx, ye - .275, tz + .03); trou = A(.004, 0, X(292, 350)[1])
    tor = lin.v[(np.abs(lin.v[:, 0]) < .06) & (np.abs(lin.v[:, 2] - trou[2]) < .05)]; trou[1] = tor[:, 1].min() + .008
    xm = abs(T('hand_l')[0])
    def corps_(G):
        b = lin(G) - .002 + .009 * doux((np.abs(G[..., 0]) - .2) / .06); z = G[..., 2]; xa = np.abs(G[..., 0]); mn = np.where(xa > abs(T('lowerarm_l')[0]) - .02, np.maximum(chair(G) - .001, xa - xm - .012), 9.); b = np.maximum(b, xa - xm); d = union(b, mn, .01); d = np.maximum(d, z - 1.46 + .25 * np.abs(G[..., 0])); d = union(d, chaine(G, [n0, n1, n2, hc + A(0, .05, 0)], [.085, .058, .05, .05], .03), .04)
        d = union(d, boule(G, trou + A(0, .03, -.0), (.135, .075, .135)), .03); d = union(d, chaine(G, [A(-.15, ye + .01, 1.42), A(0, ye + .03, 1.45), A(.15, ye + .01, 1.42)], .048, .02), .04)
        for g in (-1, 1): d = union(d, boule(G, A(g * abs(T('upperarm_l')[0]), ye, T('upperarm_l')[2] + .005), (.054, .056, .054)), .02)
        f, i = cailloux(G, .055, 1); gros = np.where(np.abs(G[..., 0]) > abs(T('lowerarm_l')[0]) - .02, .75, 1.); d = d - gros * (.0105 * doux(f / .0055) * (.5 + .7 * (i * 37 % 11) / 11) - .005) - .003 * bruit(G, 45, 2)
        d = creuse(d, boule(G, trou, (.094, .1, .094)) + .006 * bruit(G, 38, 5), .008); return np.maximum(d, T('pelvis')[2] - .02 - z + (np.abs(G[..., 0]) > .24) * -9)
    v, n = fait('suie', corps_, (-.62, -.34, .5), (.62, .2, 1.68), .0065, rug=.92, source='tout', bump=('grain', 70, .35)); C = suie(v, n); r = np.linalg.norm(v - trou, axis=1); fond = (r < .108) & (v[:, 1] > trou[1] - .055); C = mele(C, '#0b080f', fond * .85); C = mele(C, BRAISE, fond * doux(1 - cailloux(v, .03, 9)[0] / .0025) * doux((r - .07) / .03) * doux((bruit(v, 12, 32) - .05) / .2) * .8)
    C = mele(C, '#08060b', doux((.1 - r) / .05) * .6); P['suie']['C'] = C
    v, f, _ = c.groupe('body', lambda q, _: abs(q[0]) > xm - .03 and q[2] < T('lowerarm_l')[2]); v, t = affine(v, triangles(f), 1); n = normales(v, t); f, i = cailloux(v, .024, 8); v = v + n * (.0025 * doux(f / .004) * (.5 + (i * 37 % 11) / 11) - .001)[:, None]; C = suie(v, n, SUIE, 0, .024, 8, lueur=.5)
    v = plier(c, v, 'r', (8, 18, 14), (8, 16, 12)); P['mains'] = dict(v=plier(c, v, 'l', (5, 15, 16), (8, 16, 12)), t=t, C=C, rug=.92, source='corps', bump=('grain', 70, .3))
    # --- la mèche morte, en S, au fond du trou
    b = trou + A(-.006, .03, 0); q = [b + A(x, 0, z) * .001 for x, z in ((24, 26), (10, 36), (-9, 30), (-12, 14), (4, 2), (17, -12), (10, -28), (-10, -33), (-24, -24))]
    v, n = fait('meche', lambda G: chaine(G, q, [.007, .009, .0095, .0095, .0095, .0095, .009, .008, .006], .004) + .0025 * np.sin(G[..., 2] * 500 + G[..., 0] * 400), b - .05, b + .05, .0035, lis=0, rug=.9, os='spine_03'); P['meche']['C'] = mele(patine(v, n, teinte('#46382e'), 3, 1.5), '#8a7058', n[:, 2] * .4)
    # --- tête : une masse lisse qui s'allonge en museau, deux creux pour les yeux
    ax = unit(bt - hc); yeux = [A(X(x, 0)[0], 0, X(0, y)[1]) for x, y in ((217, 203), (249, 212))]
    def tete0(G): d = union(boule(G, hc, (.088, .108, .09)), chaine(G, [hc, hc * .45 + bt * .55, bt], [.086, .074, .053], .02), .03); return d
    gy = np.arange(ye - .42, ye - .1, .002); 
    for y in yeux: L = np.stack([np.full_like(gy, y[0]), gy, np.full_like(gy, y[2])], 1); y[1] = gy[np.argmax(tete0(L) < 0)]
    def tete(G):
        d = tete0(G); f, i = cailloux(G, .085, 4); haut = doux((G[..., 2] - bt[2] - .06) / .06); d = d + .0035 * haut * (1 - doux(f / .004)) * doux(bruit(G, 6, 12) * 4 + .3) + .003 * bruit(G, 38, 7)
        for y in yeux: d = creuse(d, boule(G, y, (.016, .036, .019)), .012)
        return d
    v, n = fait('tete', tete, (-.26, ye - .4, 1.32), (.08, ye - .06, 1.76), .005, rug=.88, os='head', bump=('grain', 60, .4)); f, i = cailloux(v, .085, 4); C = patine(v, n, teinte('#2e272d'), 6, 1.8); C = mele(C, '#100c12', doux((bruit(v, 60, 18) - .15) / .25) * .6); C = mele(C, BRAISE, doux(1 - f / .002) * doux((bruit(v, 6, 13) - .1) * 5) * .7)
    for y in yeux: C = mele(C, '#050407', doux(1.5 - np.linalg.norm((v - y) * [1, .5, .9], axis=1) / .017))
    P['tete']['C'] = C
    # --- chemise grise : le côté gauche, un pan de dos, des lambeaux sous le bras droit
    dents = lambda G, e, g: np.abs(((np.arctan2(G[..., 0], -(G[..., 1] - y3)) * e + 1.2 * bruit(G * [1, 1, .15], 9, g)) % 1) * 2 - 1); bas = T('pelvis')[2]
    def chemise(G):
        x, y, z = G[..., 0], G[..., 1], G[..., 2]; f = np.clip((1.3 - z) / .45, 0, 1); d = lin(G) - .017 - .022 * f + (.006 * np.sin(np.arctan2(x, -(y - y3)) * 13 + bruit(G, 6, 3) * 3) + .004 * bruit(G * [1, 1, .4], 24, 4)) * (.4 + f); d = np.abs(d) - .0062; torse = np.abs(x) < .235
        av = x - (.145 - .13 * doux((1.36 - z) / .42)) + .018 * bruit(G, 16, 8); ar = x + .02 + .16 * doux((1.2 - z) / .25) + .018 * bruit(G, 16, 9); h = np.where(y < y3 + .01, av, ar); nz = .035 * bruit(G, 13, 21); h = np.maximum(h, np.where(x < .1, 1.02 + nz - z - .35 * np.maximum(0, x + .02), -9))
        h = np.maximum(h, np.minimum(-.085 - x + nz, 1.17 + 2 * nz - z))
        ourlet = bas - .075 + .085 * dents(G, 3.2, 6) - .05 * doux((y - y3) / .08) * (x > -.05); e = np.maximum(-h * .8, (ourlet - z) * .8); e = np.where(torse, e, 9)
        for s, g in (('l', 1), ('r', -1)):
            a, b_ = T(f'upperarm_{s}'), T(f'lowerarm_{s}'); u = unit(b_ - a); L = np.linalg.norm(b_ - a); t = (G - a) @ u; w = (G - a) - t[..., None] * u; bout = t - L * (.98 if s == 'l' else .85) + .11 * dents(np.stack([w[..., 0] + 0, w[..., 1] + y3, t], -1), 1.6, 7); bras = (x * g > .17) & (t > -.02)
            e = np.where(bras, np.minimum(e, np.maximum(bout * .8, (-t - .0) if s == 'l' else np.maximum(.07 - t, w[..., 2] + .012 + .02 * bruit(G, 14, 5)))), e)
        return np.maximum(np.maximum(d, e), np.where(np.abs(x) < .13, z - 1.45, -9))
    v, n = fait('chemise', chemise, (-.42, -.26, .68), (.42, .26, 1.5), .006, mini=.03, rug=.9, source='tout', lissew=2, bump=('toile', 90, .25)); C = pl.couleurs(v, n, patine(v, n, teinte('#66645f'), 8, 1.3), tol=.5, force=.8); C = mele(C, '#3a2a22', doux((bas + .06 - v[:, 2]) / .14) * (.45 + .4 * bruit(v, 20, 3))); P['chemise']['C'] = mele(C, '#241c22', doux((bruit(v, 8, 17) - .25) / .2) * .6)
    # --- pantalon ocre, grosses chaussures, gravats de suie qui remontent les jambes
    zb = .135
    def pantalon(G): z = G[..., 2]; f = np.clip((.5 - z) / .35, 0, 1); d = lin(G) - .009 - .02 * f + .005 * np.sin(z * 80 + bruit(G, 8, 4) * 6) * (.3 + f) + .005 * bruit(G, 18, 6); return np.maximum(np.maximum(d, z - bas - .1), zb + .02 * bruit(G, 25, 3) - z)
    v, n = fait('pantalon', pantalon, (-.3, -.22, .1), (.3, .22, 1.1), .0065, rug=.85, bump=('toile', 60, .2)); P['pantalon']['C'] = mele(peint(v, n, OCRE, .55, .85, 5), '#2b2020', doux((.36 - v[:, 2]) / .25) * (.35 + .5 * bruit(v, 14, 9)))
    pieds = [(g, T(f'foot_{s}'), Q(f'ball_{s}'), T(f'calf_{s}')) for s, g in (('l', 1), ('r', -1))]
    def chaussures(G):
        d = np.maximum(chair(G) - .022, G[..., 2] - .17)
        for g, a, b_, k in pieds: d = np.where(G[..., 0] * g > 0, union(union(d, boule(G, A(b_[0], b_[1] + .035, .042), (.062, .088, .056)), .03), boule(G, A(a[0], a[1] + .02, .05), (.05, .06, .055)), .03), d)
        s = np.maximum(d - .009, np.abs(G[..., 2] - .014) - .013); d = np.maximum(d, .02 - G[..., 2]); return union(union(d, s, .004), np.where(np.abs(G[..., 2] - .115) < .05, np.maximum(d - .008, np.abs(np.abs(G[..., 2] - .115) - .02) - .008), 9), .004) + .003 * bruit(G, 30, 2)
    v, n = fait('chaussures', chaussures, (-.34, -.32, -.01), (.34, .16, .2), .006, rug=.75, source='corps', bump=('grain', 40, .3)); P['chaussures']['C'] = mele(peint(v, n, '#38231a', .4, .8, 7), '#1d1719', (v[:, 2] < .028) * .7)
    r = np.random.default_rng(11); jb = Peau(P['pantalon']['v'], P['pantalon']['t'].tolist(), n=0); pv = P['pantalon']['v']; S = []
    for g, z0, z1, nb in ((1, .1, .47, 85), (-1, .1, .34, 48), (-1, .36, .56, 26)):
        I = np.nonzero((pv[:, 0] * g > .02) & (pv[:, 2] > z0) & (pv[:, 2] < z1))[0]; h = (pv[I, 2] - z0) / (z1 - z0); w = (1.15 - h) * (1 + .8 * (pv[I, 0] * g > .17)); S += [(pv[i], r.uniform(.015, .029) * (1.1 - .35 * (pv[i, 2] - z0) / (z1 - z0)), r.normal(size=(3, 3))) for i in r.choice(I, nb, False, w / w.sum())]
    def gravats(G):
        d = np.full(G.shape[:-1], 9.)
        for q, k, M in S: lo = [max(0, int((a - l - 1.6 * k) / .0065)) for a, l in zip(q, bo)]; hi = [int((a - l + 1.6 * k) / .0065) + 2 for a, l in zip(q, bo)]; s = tuple(slice(a, b_) for a, b_ in zip(lo, hi)); O = np.linalg.qr(M)[0]; e = G[s]; d[s] = np.minimum(d[s], np.maximum(boite(e, q, (k * 1.7, k * 1.5, k * 1.35), O, k * .35), boule(e, q, k * 1.05)))
        z = G[..., 2]; x = G[..., 0]; f, i = cailloux(G, .045, 15); lim = np.where(x > 0, .36 + .5 * np.maximum(0, x - .15), .27 + .5 * np.maximum(0, -x - .15)) + .1 * bruit(G, 9, 16)
        return union(d, np.maximum(jb(G, .1) - .004 - .014 * doux(f / .006) * (.4 + (i * 37 % 11) / 11), z - lim), .008) + .003 * bruit(G, 50, 3)
    bo = (-.34, -.2, .04); v, n = fait('gravats', gravats, bo, (.34, .2, .62), .0065, mini=.004, rug=.95, bump=('grain', 70, .35)); P['gravats']['C'] = suie(v, n, '#2a2329', 0, .045, 15, lueur=.7)
    return c, P, {}

FACES = {'suie': 1900, 'mains': 700, 'meche': 100, 'tete': 650, 'chemise': 1250, 'pantalon': 550, 'chaussures': 400, 'gravats': 900}
def fabrique():
    from personnages import corps, mac
    c, P, infos = sculpte(corps, mac); return c, vers_blender(P), {}, infos
if __name__ == '__main__':
    from personnages import rendu
    rendu('mouche', fabrique, FACES, {'tete': 1.5, 'meche': 1.3})
