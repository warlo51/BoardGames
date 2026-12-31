"""La cour du fournil après la bataille : mur éventré, sol défoncé, barricade, débris. Les débris plats restent bas pour ne pas cacher les cases."""
from cour import *
def eclats(o, n, cx, cy, sx, sy, t0, t1, cols, plat=.6, z0=0):
    r = o.r
    for i in range(n): t = r.uniform(t0, t1); o.p('bloc', r.choice(cols), cx + r.gauss(0, sx), cy + r.gauss(0, sy), z0 + t * plat * .45, t * r.uniform(1, 1.5), t, t * plat, r.uniform(-28, 28), r.uniform(-28, 28), r.uniform(-180, 180))
def mur():
    o = Objet(17); r = o.r; H = .235
    def pan(long, haut, pose, trous):
        for k in range(8):
            u = -.22 * (k % 2); z = H * (k + .5)
            while u < long:
                w = r.uniform(.34, .56); a, b = max(u, 0), min(u + w, long); u += w; m = (a + b) / 2
                if b - a < .1 or z + .05 > haut(m) + r.uniform(-.10, .06) or any(((m - cx) / rx) ** 2 + ((z - cz) / rz) ** 2 < r.uniform(.8, 1.15) for cx, cz, rx, rz in trous): continue
                pose(m, z, b - a - .014, H - .014)
    pan(8, lambda x: 1.72 - .55 * max(0, x - 5.2) - .75 * math.exp(-((x - .9) / .5) ** 2) + .08 * math.sin(x * 3.1), lambda m, z, w, h: pierre(o, m - 4, 3.0, z, w, .34, h, 0, 3), ((2.97, .55, .60, .95), (6.55, .55, .78, 1.0)))
    pan(5, lambda x: 1.62 - .34 * max(0, x - 1.2) - .5 * math.exp(-((x - 2.2) / .4) ** 2), lambda m, z, w, h: pierre(o, -4, 2.85 - m, z, w, .34, h, 90, 3), ((3.3, .5, .42, .6),))
    for i in range(6): a = math.pi * (i + .5) / 7; o.p('bloc', r.choice(PI), -1.03 - .60 * math.cos(a), 2.95, 1.10 + .46 * math.sin(a), .23, .44, .27, 0, math.degrees(a) - 90 + r.uniform(-4, 4), 0)   # la dernière pierre de l'arche est tombée
    for s in (-1, 1): pierre(o, -1.03 + s * .60, 2.95, .28, .20, .44, .55); pierre(o, -1.03 + s * .60, 2.95, .83, .22, .44, .52)
    for i, (z0, z1, c) in enumerate(((.02, 1.30, 0), (.02, 1.36, 1), (.02, .52, 2), (.95, 1.38, 0), (.02, 1.30, 1))): o.p('bloc', ['2F5F78', '28536A', '386C86'][c], -1.39 + i * .18, 3.0, (z0 + z1) / 2, .172, .09, z1 - z0, 0, (0, 0, 5, -4, 0)[i])   # porte crevée
    o.p('bloc', '1A1410', -1.03, 3.12, .66, .9, .02, 1.28)
    for x, z, l, a in ((-1.0, .50, 1.25, 9), (-1.06, .92, 1.18, -13), (-1.02, 1.16, 1.05, 5)): o.p('bloc', r.choice(BO), x, 2.80, z, l, .05, .135, 0, a); [o.p('boule', FER2, x + s * l * .44, 2.77, z - s * math.sin(math.radians(a)) * l * .44, .035, .02, .035) for s in (-1, 1)]
    for i in range(4): o.barre('B8A98A', (-1.44 + i * .05, 2.945, .98 - i * .02), (-1.36 + i * .05, 2.945, .66 - i * .03), .013)   # griffures
    o.p('bloc', FER2, 1.0, 2.79, 1.10, 1.5, .06, .44, 0, 13).p('bloc', 'E2CFA0', 1.0, 2.755, 1.10, 1.42, .04, .36, 0, 13)
    q = Objet(1); q.mot('FOURNIL', '7A1F2B', 0, 0, -.10, .20, .03); c, s = math.cos(math.radians(13)), math.sin(math.radians(13))
    for f, col, (x, y, z), d, (rx, ry, rz) in q.P:
        if x > .44: continue   # deux lettres arrachées
        o.p(f, col, 1.0 + x * c + z * s, 2.735 + y, 1.10 - x * s + z * c, *d, rx, ry + 13, rz)
    o.barre(FER2, (.30, 2.82, 1.45), (.30, 2.82, 1.62), .02)
    eclats(o, 34, 2.55, 2.45, .42, .30, .12, .34, PI, .75); eclats(o, 16, -1.6, 2.5, .25, .12, .08, .17, PI, .7); eclats(o, 26, -3.45, -.55, .28, .34, .12, .30, PI, .75)
    for x, y, z, a, b in ((2.3, 2.95, .8, 34, 20), (2.9, 2.7, .55, -28, 60)): o.p('bloc', '4A2C1A', x, y, z, .13, .13, 1.35, a, 0, b)   # poutres
    o.ecrire('guerre-mur')
def sol():
    """Mêmes dalles, avec deux cratères : dalles soulevées et terre au centre."""
    o = Objet(3); r = o.r; o.bloc('2A2622', -4.6, 4.6, -4.1, 3.6, -.30, -.075); y = -4.05; CR = ((2.9, -.1, .95), (-2.6, -2.9, .8), (.1, 2.3, .45))
    while y < 3.5:
        d = r.uniform(.50, .78); x = -4.55 + r.uniform(-.3, 0)
        while x < 4.5:
            w = r.uniform(.52, .98); a, b = max(x, -4.55), min(x + w, 4.55); x += w; mx, my = (a + b) / 2, y + d / 2
            if b - a < .15: continue
            k = min(math.hypot(mx - cx, my - cy) / R for cx, cy, R in CR); c = r.choice(['6F6D68', '7C7870', '63635F', '87806F'])
            if k < .55: eclats(o, 3, mx, my, .16, .14, .08, .17, PI, .35, -.07); continue
            if k < 1.15 or r.random() < .13:   # dalle fendue
                f = r.uniform(.35, .65); g = r.uniform(-9, 9); t = 5 if k < 1.15 else 1.6
                for u0, u1 in ((0, f), (f, 1)): o.p('bloc', c, a + (b - a) * (u0 + u1) / 2, my, -.035 + r.uniform(-.012, .012), (b - a) * (u1 - u0) - .045, d - .05, .07, r.uniform(-t, t), r.uniform(-t, t), g * .5)
            else: o.p('bloc', c, mx, my, -.035 + r.uniform(-.008, .010), b - a - .035, d - .035, .07, r.uniform(-1.1, 1.1), r.uniform(-1.1, 1.1), r.uniform(-1.6, 1.6))
        y += d
    o.ecrire('guerre-sol')
def barricade():
    """Barricade de fortune, 2,5 cases de long : sacs, planches, porte, pieux."""
    o = Objet(21); r = o.r; SA = ['8F8058', 'A08F64', '7C6E4C']
    for k, n in ((0, 7), (1, 6), (2, 3)):
        for i in range(n): o.p('boule', r.choice(SA), -1.08 + i * .36 + (k % 2) * .18, r.uniform(-.03, .03) + .04, .085 + k * .15, .42, .30, .20, r.uniform(-5, 5), r.uniform(-7, 7), r.uniform(-9, 9))
    o.p('bloc', '386C86', .72, .16, .52, .78, .07, .98, -14, 7, 5); [o.p('bloc', FER, .72, .11, z, .7, .03, .07, -14, 7, 5) for z in (.30, .74)]
    for x, z, l, a, b in ((-.35, .62, 1.7, 8, 0), (-.25, .40, 1.9, -6, 3), (.35, .80, 1.3, -17, -4)): o.p('bloc', r.choice(BO), x, -.16, z, l, .05, .15, -6, a, b); [o.p('boule', FER2, x + s * l * .42, -.19, z - s * math.sin(math.radians(a)) * l * .42, .04, .02, .04) for s in (-1, 1)]
    for i in range(7):   # pieux pointés vers l'extérieur
        x = -1.15 + i * .38 + r.uniform(-.05, .05); h = r.uniform(.75, 1.0); a = math.radians(34); y, z = -.30, h * .5 * math.cos(a)
        o.p('bloc', r.choice(BO), x, y, z, .085, .085, h, 34); k = h * .5 + .07
        o.p('toit', 'C9A877', x, y - math.sin(a) * k, z + math.cos(a) * k, .085, .085, .15, 34)
    for i in range(16):   # fil de fer
        a = i * .9; x = -1.2 + i * .16; o.barre(FER, (x, -.36 + .10 * math.cos(a), .52 + .10 * math.sin(a)), (x + .16, -.36 + .10 * math.cos(a + .9), .52 + .10 * math.sin(a + .9)), .014); o.p('bloc', 'A9B4B8', x, -.36 + .10 * math.cos(a), .52 + .10 * math.sin(a), .05, .010, .010, 40, 30, i * 50)
    o.ecrire('guerre-barricade')
def debris():
    """Débris bas, semés entre les cases : planches cassées, briques, douilles, papiers, verre."""
    o = Objet(33); r = o.r
    def lieu():
        while True:
            x, y = r.uniform(-4.2, 4.2), r.uniform(-3.8, 2.6)
            if max(abs(x - round(x)), abs(y - round(y))) > .34: return x, y   # près des joints, jamais au milieu d'une case
    for i in range(26): x, y = lieu(); l = r.uniform(.18, .55); o.p('bloc', r.choice(BO), x, y, .022, l, .07, .03, r.uniform(-3, 3), r.uniform(-3, 3), r.uniform(-180, 180))
    for i in range(48): x, y = lieu(); t = r.uniform(.05, .12); o.p('bloc', r.choice(PI + ['8A4A38', '7A3E30']), x, y, t * .28, t * 1.6, t, t * .6, r.uniform(-20, 20), r.uniform(-20, 20), r.uniform(-180, 180))
    for i in range(34): x, y = r.gauss(-.9, .9), r.gauss(-2.2, .5); o.p('rond', 'C08A35', x, y, .015, .022, .022, .06, 90, 0, r.uniform(-180, 180))   # douilles derrière la barricade
    for i in range(15): x, y = lieu(); o.p('bloc', r.choice(['D8CBA6', 'C9BB94']), x, y, .012, .13, .17, .005, r.uniform(-4, 4), r.uniform(-4, 4), r.uniform(-180, 180))
    for i in range(22): o.p('toit', '5E8F88', 1.6 + r.gauss(0, .3), 1.55 + r.gauss(0, .16), .012, r.uniform(.03, .08), r.uniform(.02, .05), .014, 0, 0, r.uniform(-180, 180))
    o.ecrire('guerre-debris')
if __name__ == '__main__':
    for f in (mur, sol, barricade, debris): f()
