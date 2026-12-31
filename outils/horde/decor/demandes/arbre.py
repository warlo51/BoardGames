from pieces import *
for nom, g in (('arbre', 5), ('arbre-2', 11)):
    o = Objet(g); r = o.r; E, E2 = '3A2A20', '4A3828'; F = ['8A4B1E', 'A8641F', '6E4A1C', 'C08530']; bouts = []
    o.bloc('4C5258', -.34, .34, -.34, .34, 0, .025).bloc('2A211B', -.27, .27, -.27, .27, .02, .035)
    for i in range(6): o.bloc('1C2022', -.27, .27, -.225 + i * .09 - .012, -.225 + i * .09 + .012, .03, .045)   # grille de fonte
    for i in range(5): a = i * T / 5 + .3; o.barre(E, (.05 * math.cos(a), .05 * math.sin(a), .22), (.17 * math.cos(a), .17 * math.sin(a), .03), .055)
    pts = [(0, 0, 0), (.03, .01, .5), (-.02, .03, 1.0), (.01, .02, 1.4)]
    for a, b, e in zip(pts, pts[1:], (.17, .145, .125)): o.barre(E, a, b, e).barre(E2, (a[0] + .02, a[1] - e * .3, a[2]), (b[0] + .02, b[1] - e * .3, b[2]), e * .55)
    def branche(p, a, pente, l, e, n):
        q = (p[0] + math.cos(a) * l * math.cos(pente), p[1] + math.sin(a) * l * math.cos(pente), p[2] + l * math.sin(pente)); o.barre(E if n else E2, p, q, e)
        if n == 0: bouts.append(q); return
        if n == 1: bouts.append(q)
        for d in (-.65, .6): branche(q, a + d + r.uniform(-.2, .2), pente * .8 + r.uniform(-.25, .3), l * .72, e * .62, n - 1)
    for i in range(5): branche((pts[2 + i % 2][0], pts[2 + i % 2][1], pts[2 + i % 2][2] - .02), i * T / 5 + r.uniform(-.2, .2), r.uniform(.6, .95), .34, .07, 2)
    branche(pts[3], 1, 1.45, .34, .08, 2)
    for i in range(400):
        b = r.choice(bouts); x, y, z = [v + r.gauss(0, .085) for v in b]; k = min(1, .70 / math.hypot(x, y)); t = r.uniform(.075, .125); o.p('pan', r.choice(F), x * k, y * k, max(1.25, z), t, t * .62, .008, r.uniform(-50, 50), r.uniform(-50, 50), r.uniform(-180, 180))
    for i in range(9): a, d = r.uniform(0, T), r.uniform(.2, .45); o.p('pan', r.choice(F), d * math.cos(a), d * math.sin(a), .05, .08, .055, .008, 0, 0, r.uniform(-180, 180))
    o.ecrire(nom)
