"""Essai de style « figurine peinte » : la cour du fournil. Pièces épaisses et irrégulières ; le jeu casse ensuite les arêtes."""
from pieces import *
PI = ['8C8578', '7B776D', '9C9281', '6E706C', '857A68']; BO = ['8A5A32', '7A4C28', '99683B', '6B4224']; FER, FER2, LAI = '3A4248', '23282C', 'C08A35'
def pierre(o, x, y, z, a, b, h, rz=0, tour=2.2):
    r = o.r; o.p('bloc', r.choice(PI), x + r.uniform(-.012, .012), y + r.uniform(-.022, .022), z, a, b * r.uniform(.94, 1.1), h, r.uniform(-1, 1) * tour, r.uniform(-1, 1) * tour, rz + r.uniform(-1, 1) * tour)
def mur():
    """Angle de murs écroulés : nord (8 cases) et ouest (5 cases), une porte dans le mur nord."""
    o = Objet(7); r = o.r; H = .235
    def pan(long, haut, pose, trou=None):
        for k in range(8):
            u = -.22 * (k % 2); z = H * (k + .5)
            while u < long:
                w = r.uniform(.34, .56); a, b = max(u, 0), min(u + w, long); u += w; m = (a + b) / 2
                if b - a < .1 or z + .05 > haut(m) + r.uniform(-.06, .06) or (trou and trou[0] < m < trou[1] and z < trou[2]): continue
                pose(m, z, b - a - .014, H - .014)
    pan(8, lambda x: 1.75 - .42 * max(0, x - 4.4) + .10 * math.sin(x * 3.1), lambda m, z, w, h: pierre(o, m - 4, 3.0, z, w, .34, h), (2.42, 3.52, 1.42))
    pan(5, lambda x: 1.75 - .30 * max(0, x - 1.6) + .09 * math.sin(x * 4.3), lambda m, z, w, h: pierre(o, -4, 3.0 - .15 - m, z, w, .34, h, 90))
    for i in range(7):   # voussoirs de la porte
        a = math.pi * (i + .5) / 7; o.p('bloc', r.choice(PI), -1.03 - .60 * math.cos(a), 2.95, 1.10 + .46 * math.sin(a), .23, .44, .27, 0, math.degrees(a) - 90, 0)
    for s in (-1, 1): pierre(o, -1.03 + s * .60, 2.95, .28, .20, .44, .55); pierre(o, -1.03 + s * .60, 2.95, .83, .22, .44, .52)
    for i in range(5): o.p('bloc', ['2F5F78', '28536A', '386C86'][i % 3], -1.03 - .36 + i * .18, 3.0, .64, .172, .09, 1.24 + .13 * (1 - abs(i - 2) / 2))   # porte bleue
    for z in (.3, .98): o.p('bloc', FER, -1.08, 2.945, z, .74, .035, .085); [o.p('boule', LAI, -1.38 + i * .2, 2.925, z, .04, .03, .04) for i in range(4)]
    o.p('anneau', LAI, -.76, 2.92, .66, .11, .11, .11, 90)
    for i in range(26):   # gravats au pied des brèches
        x, y = (r.uniform(2.6, 4.1), r.uniform(2.2, 3.4)) if i % 2 else (r.uniform(-4.4, -3.2), r.uniform(-2.6, -1.3)); t = r.uniform(.12, .30); o.p('bloc', r.choice(PI), x, y, t * .32, t * 1.3, t, t * .75, r.uniform(-25, 25), r.uniform(-25, 25), r.uniform(-180, 180))
    o.p('bloc', FER2, 1.0, 2.80, 1.22, 1.5, .06, .44).p('bloc', 'E2CFA0', 1.0, 2.765, 1.22, 1.42, .04, .36).mot('FOURNIL', '7A1F2B', 1.0, 2.745, 1.12, .20, .03)   # enseigne
    o.barre(FER, (-3.76, 1.9, 1.35), (-3.76, .5, 1.35), .045); [o.barre(FER, (-3.80, y, 1.35), (-3.72, y, 1.17), .03) for y in (1.7, 1.2, .8)]
    for y, h in ((1.7, .42), (1.2, .5)): o.p('bloc', BO[0], -3.72, y, 1.17 - h / 2, .035, .05, h).p('bloc', FER, -3.72, y, 1.17 - h - .05, .04, .17, .13)   # outils pendus
    o.ecrire('cour-mur')
def sol():
    o = Objet(3); r = o.r; o.bloc('2A2622', -4.6, 4.6, -4.1, 3.6, -.30, -.035); y = -4.05
    while y < 3.5:
        d = r.uniform(.50, .78); x = -4.55 + r.uniform(-.3, 0)
        while x < 4.5:
            w = r.uniform(.52, .98); a, b = max(x, -4.55), min(x + w, 4.55); x += w
            if b - a > .15: o.p('bloc', r.choice(['6F6D68', '7C7870', '63635F', '87806F']), (a + b) / 2, y + d / 2, -.035 + r.uniform(-.008, .010), b - a - .035, d - .035, .07, r.uniform(-1.1, 1.1), r.uniform(-1.1, 1.1), r.uniform(-1.6, 1.6))
        y += d
    o.ecrire('cour-sol')
def caisse(o, x, y, z, w, d, h, rz=0, ouvert=False):
    a = math.radians(rz); c, s = math.cos(a), math.sin(a); r = o.r
    b = lambda col, u, v, t, p, q, k, rx=0, ry=0: o.p('bloc', col, x + u * c - v * s, y + u * s + v * c, z + t, p, q, k, rx, ry, rz)
    n = 3
    for i in range(n):
        k = h / n; t = (i + .5) * k
        for j in (-1, 1): b(r.choice(BO), 0, j * (d / 2 - .035), t, w - .06, .055, k - .014); b(r.choice(BO), j * (w / 2 - .035), 0, t, .055, d - .06, k - .014)
    for i in (-1, 1):
        for j in (-1, 1): b('5A371E', i * (w / 2 - .035), j * (d / 2 - .035), h / 2, .11, .11, h + .02)
        b('5A371E', 0, i * (d / 2 - .005), h / 2, math.hypot(w, h) * .80, .05, .10, 0, i * math.degrees(math.atan2(h, w)))
    if ouvert: b('2A1A10', 0, 0, h * .35, w - .1, d - .1, .04)
    else: [b(r.choice(BO), 0, (i - 1) * d / 3, h + .02, w + .03, d / 3 - .016, .055) for i in range(3)]
def caisses():
    o = Objet(4); caisse(o, .02, .10, 0, .74, .66, .56, 5); caisse(o, .10, .12, .585, .50, .46, .40, -14); caisse(o, -.62, -.34, 0, .52, .48, .40, 24, True)
    for i in range(5): o.p('bloc', 'D09A4A', -.70 + i * .045, -.36 + (i % 2) * .07, .30 + .02 * i, .10, .09, .42, 24 - i * 9, 10 + i * 5, i * 40)   # pains
    o.ecrire('cour-caisses')
def etabli():
    o = Objet(5); r = o.r
    for i in range(4): o.p('bloc', BO[i % 4], r.uniform(-.02, .02), -.285 + i * .19, .60, 1.55 + r.uniform(-.05, .05), .182, .085, 0, r.uniform(-.7, .7))
    for x in (-.62, .62):
        for y in (-.24, .24): o.p('bloc', '5A371E', x, y, .28, .13, .13, .56, y * 14, -x * 6)
    o.p('bloc', BO[1], 0, 0, .16, 1.2, .42, .06).p('bloc', '5A371E', 0, -.26, .47, 1.25, .06, .12)
    o.p('pan', FER2, .40, .05, .665, .20, .20, .045).p('pan', '!FFB648', .40, .05, .78, .125, .125, .18).p('pan', FER2, .40, .05, .89, .19, .19, .04).p('toit', FER, .40, .05, .94, .15, .15, .08).p('anneau', FER, .40, .05, 1.02, .10, .10, .12, 90)
    for i in range(4): a = i * T / 4 + .78; o.barre(FER2, (.40 + .085 * math.cos(a), .05 + .085 * math.sin(a), .68), (.40 + .085 * math.cos(a), .05 + .085 * math.sin(a), .88), .02)
    for x, y, c, h in ((-.10, .12, '3F6B4A', .15), (-.22, .02, '8A2F2A', .12), (.05, -.02, '35607A', .13)): o.p('boule', c, x, y, .645 + h * .45, .13, .13, h).p('rond', c, x, y, .645 + h * .98, .045, .045, .07).p('rond', 'B98A5A', x, y, .645 + h * 1.35, .05, .05, .035)
    o.p('boule', 'C98B3E', -.52, .02, .70, .36, .17, .15, 0, 0, 14); [o.p('bloc', 'E2B46C', -.60 + i * .08, .0 + i * .02, .772, .02, .11, .02, 0, 0, 40) for i in range(3)]
    o.p('bloc', 'A33327', .14, -.22, .70, .22, .12, .11, 0, 0, -12).p('bloc', LAI, .14, -.285, .70, .05, .02, .04, 0, 0, -12)
    o.ecrire('cour-etabli')
def brasero():
    o = Objet(6); r = o.r
    for i in range(14):
        a = i * T / 14
        for k in range(2):
            if (i + k) % 4 == 0 and k == 0: o.p('bloc', '!FF7A22', .27 * math.cos(a), .27 * math.sin(a), .30, .03, .10, .16, 0, 0, math.degrees(a)); continue
            o.p('bloc', ['6A3A24', '55402F', '7A4A2C'][(i + k) % 3], .29 * math.cos(a), .29 * math.sin(a), .20 + k * .30, .045, .137, .29, 0, -3 if k else 3, math.degrees(a))
        for z in (.05, .345, .655): o.p('bloc', '3E2E26', .305 * math.cos(a), .305 * math.sin(a), z, .06, .145, .05, 0, 0, math.degrees(a))
    o.rond('2A1A14', 0, 0, .45, .52, .06)
    for i in range(9): a = i * 2.4; o.p('bloc', '4A2C1A' if i % 3 else '!FF6A1C', .12 * math.cos(a), .12 * math.sin(a), .58, .36, .07, .07, r.uniform(-20, 20), r.uniform(-30, 30), i * 40)
    for x, y, h, d, c in ((0, 0, .46, .22, '!FFB23C'), (.10, .05, .32, .17, '!FF8A24'), (-.09, .04, .36, .17, '!FF8A24'), (.02, -.09, .27, .15, '!FF7418'), (0, 0, .27, .13, '!FFE9A0')): o.p('pointe', c, x, y, .60 + h / 2, d, d, h, r.uniform(-9, 9), r.uniform(-9, 9))
    o.ecrire('cour-brasero')
def tonneau():
    o = Objet(8)
    for i in range(13):
        a = i * T / 13; c = BO[(i * 5) % 4]
        for z, R, t in ((.115, .245, 9), (.33, .272, 0), (.545, .245, -9)): o.p('bloc', c, R * math.cos(a), R * math.sin(a), z, .05, .136, .23, 0, t, math.degrees(a))
        for z, R in ((.045, .262), (.215, .292), (.445, .292), (.615, .262)): o.p('bloc', FER, R * math.cos(a), R * math.sin(a), z, .035, .148, .05, 0, 0, math.degrees(a))
    for i in range(4): w = (.40, .46, .46, .40)[i]; o.p('bloc', BO[i], 0, -.165 + i * .11, .61, w, .102, .04)
    o.ecrire('cour-tonneau')
def malle():
    """Malle de secours, caisse à fouiller de ce style : tôle émaillée, croix verte, ferrures de laiton."""
    o = Objet(9); V, C, G = '4F7F6A', 'E6DDC4', '2F8A4E'
    o.p('bloc', V, 0, 0, .19, .78, .50, .34).p('bloc', V, 0, .015, .43, .80, .50, .15).p('bloc', '44705D', 0, .015, .515, .70, .38, .06)
    for x in (-.30, .30): o.p('bloc', LAI, x, 0, .20, .075, .54, .37).p('bloc', LAI, x, .015, .44, .078, .545, .17)
    for x in (-.375, .375):
        for y in (-.235, .235): o.p('bloc', LAI, x, y, .06, .085, .085, .12)
    o.p('bloc', C, 0, -.257, .20, .26, .03, .26).p('bloc', G, 0, -.278, .20, .19, .03, .065).p('bloc', G, 0, -.278, .20, .065, .03, .19).p('bloc', LAI, 0, -.262, .375, .13, .04, .10).p('bloc', FER2, 0, -.285, .365, .03, .02, .045)
    o.p('bloc', C, 0, .015, .553, .20, .20, .02).p('bloc', G, 0, .015, .567, .15, .05, .02).p('bloc', G, 0, .015, .567, .05, .15, .02)
    for s in (-1, 1): o.barre(FER, (s * .43, -.10, .26), (s * .43, .10, .26), .04)
    o.ecrire('cour-malle')
def feuillage():
    """Arbuste en touffes : grandes feuilles superposées sur des dômes, tournées vers l'extérieur."""
    o = Objet(12); r = o.r; F = ['6E7A2E', '8A8A34', '55662A', 'A8963C', '7A7030']
    for i in range(6): a = i * 1.05; o.barre('4A3828', (0, 0, 0), (.34 * math.cos(a), .34 * math.sin(a), .55 + .1 * (i % 3)), .07)
    for cx, cy, cz, R, n in ((0, 0, .74, .40, 130), (.36, .10, .50, .32, 95), (-.33, .16, .53, .32, 95), (.05, -.32, .42, .30, 90)):
        for i in range(n):
            z = 1 - (i + .5) / n * 1.45; a = i * 2.39996; q = math.sqrt(max(0, 1 - z * z)); k = R * r.uniform(.86, 1.06); t = r.uniform(.12, .19)
            o.p('pan', r.choice(F), cx + k * q * math.cos(a), cy + k * q * math.sin(a), max(.05, cz + k * z), t, t * .62, .014, 0, math.degrees(math.acos(z)) - 22, math.degrees(a))
    o.ecrire('cour-feuillage')
if __name__ == "__main__":
  for f in (mur, sol, caisses, etabli, brasero, tonneau, malle, feuillage): f()
