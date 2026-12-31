from pieces import *
N, H, Z, PL, PL2, BO, OR = '1C2022', '3A4248', '39444E', '7A5636', '6B4A2E', '4E3322', 'D9A441'
def caisse(o, x, y, z, w, d, h, rz=0, couvercle=True):
    """Caisse à claire-voie : planches, cadre et écharpe."""
    a = math.radians(rz); c, s = math.cos(a), math.sin(a)
    def b(col, u, v, t, p, q, r, ry=0): o.p('bloc', col, x + u * c - v * s, y + u * s + v * c, z + t, p, q, r, 0, ry, rz)
    b(PL2, 0, 0, h / 2, w * .94, d * .94, h * .96); e = .055
    for i in (-1, 1):
        for j in (-1, 1): b(BO, i * (w - e) / 2, j * (d - e) / 2, h / 2, e * 1.1, e * 1.1, h)
        for t in (e / 2, h - e / 2): b(BO, 0, i * (d - e / 2) / 2, t, w, e * .8, e); b(BO, i * (w - e / 2) / 2, 0, t, e * .8, d, e)
        n = math.hypot(w, h) * .82; b(PL, 0, i * (d * .94 + .02) / 2, h / 2, n, .025, e, math.degrees(math.atan2(h, w)))
    if couvercle:
        for i in range(4): b(PL if i % 2 else '83603E', 0, (i - 1.5) * d * .235, h - .005, w * .92, d * .22, .03)
def banc():
    o = Objet(1)
    for s in (-1, 1):
        X = s * .40
        for a, b in (((X, -.15, 0), (X, -.13, .24)), ((X, .13, 0), (X, .12, .26)), ((X, .12, .26), (X, .20, .56)), ((X, -.16, .24), (X, .13, .24)), ((X, -.15, .38), (X, .15, .38)), ((X, -.15, .24), (X, -.17, .38))): o.barre(N, a, b, .035)
        for y, z in ((-.17, .39), (.21, .57), (-.16, .02), (.14, .02)): o.p('boule', H, X, y, z, .055, .055, .055)
    for i in range(4): o.bloc(PL if i % 2 else '83603E', -.44, .44, -.15 + i * .072, -.09 + i * .072, .25, .275)
    for i in range(3): o.p('bloc', PL if i % 2 else '83603E', 0, .135 + i * .026, .335 + i * .085, .88, .02, .07, -17)
    o.barre(N, (-.4, 0, .1), (.4, 0, .1), .02); o.ecrire('banc')
def colonne():
    o = Objet(1); V, V2, P = '24443A', '1A322B', 'CDB98C'
    o.rond(N, 0, 0, 0, .74, .07).rond(V2, 0, 0, .07, .66, .12).rond(V, 0, 0, .19, .60, .05).rond(P, 0, 0, .24, .50, .98).rond(V, 0, 0, 1.22, .60, .05).rond(V2, 0, 0, 1.27, .66, .07).rond(V, 0, 0, 1.34, .74, .04)
    o.p('boule', V2, 0, 0, 1.38, .56, .56, .44).rond(OR, 0, 0, 1.58, .10, .03).p('pointe', V, 0, 0, 1.69, .07, .07, .17).p('boule', OR, 0, 0, 1.78, .045, .045, .045)
    for i in range(8): a = i * T / 8; o.p('bloc', V, .335 * math.cos(a), .335 * math.sin(a), 1.31, .05, .035, .10, 0, 0, math.degrees(a)); o.barre(V, (.27 * math.cos(a), .27 * math.sin(a), 1.42), (.09 * math.cos(a), .09 * math.sin(a), 1.59), .02)
    for i in range(4): a = (i + .5) * T / 4; o.p('bloc', V, .262 * math.cos(a), .262 * math.sin(a), .73, .03, .05, .98, 0, 0, math.degrees(a))
    # affiche de face, papier et bus en relief
    o.bloc('E2CFA0', -.155, .155, -.262, -.2, .30, 1.16).mot('SAINT', '7A1F2B', 0, -.262, 1.03, .07, .012).mot('LOUP', '7A1F2B', 0, -.262, .93, .07, .012).bloc('7A1F2B', -.12, .12, -.27, -.25, .885, .895).mot('BUS', '1F4A4A', 0, -.262, .72, .12, .012)
    o.bloc('1F5A5A', -.12, .12, -.275, -.25, .46, .60).bloc('E2CFA0', -.105, .105, -.28, -.25, .53, .58)
    for x in (-.05, .01, .07): o.bloc('1F5A5A', x - .006, x + .006, -.284, -.25, .53, .58)
    for x in (-.07, .07): o.p('rond', N, x, -.27, .455, .05, .05, .03, 90)
    for a in (55, 125, 205, 340): r = math.radians(a); o.p('bloc', {55: 'A5402C', 125: '5E6E74', 205: 'B98A35', 340: 'A5402C'}[a], .25 * math.cos(r), .25 * math.sin(r), .72, .03, .24, .55, 0, 0, a)
    o.ecrire('colonne')
def caisses():
    o = Objet(1); caisse(o, .10, .08, 0, .56, .52, .50, 4); caisse(o, -.27, -.18, 0, .36, .36, .32, -9); caisse(o, .13, .10, .515, .42, .40, .36, 17)
    o.p('bloc', 'A08050', -.27, -.18, .345, .16, .10, .02, 0, 0, 12); o.ecrire('caisses')
def fouille():
    """Caisse à fouiller : plus grande, ferrée, couvercle entrouvert, lueur chaude pour la repérer."""
    o = Objet(1); caisse(o, 0, 0, 0, .68, .56, .44, 0, False); o.bloc('!E9A44E', -.29, .29, -.23, .23, .425, .432)
    for i in range(4): o.p('bloc', PL if i % 2 else '83603E', 0, (i - 1.5) * .142 + .05, .50 + (i - 1.5) * .035, .72, .135, .03, 14)
    for x in (-.24, .24): o.p('bloc', BO, x, .05, .525, .06, .57, .025, 14); o.bloc(H, x - .025, x + .025, -.30, -.275, .02, .42).p('boule', OR, x, -.302, .36, .025, .025, .025)
    o.bloc(OR, -.05, .05, -.305, -.275, .30, .40).bloc(N, -.012, .012, -.312, -.29, .325, .365)
    for s in (-1, 1): o.barre(H, (s * .36, -.08, .27), (s * .36, .08, .27), .025)
    o.bloc('C9BB94', -.18, .0, -.2, .0, .43, .47).p('bloc', 'A5402C', .14, -.12, .45, .14, .10, .07, 0, 0, 20); o.ecrire('caisse-fouille')
def tonneaux():
    o = Objet(1)
    for x, y, h in ((-.17, .12, .62), (.20, -.10, .56)):
        for i, (d, z) in enumerate(((.36, 0), (.41, .2), (.41, .4), (.36, .6))[:4]): o.rond(PL if i % 2 else PL2, x, y, z * h / .8, d, h / 4 + .002)
        for z in (.05, .25, .72, .92): o.rond(H, x, y, z * h - .012, .425 if .2 < z < .8 else .385, .028)
        o.rond(BO, x, y, h, .33, .008); [o.bloc(PL2, x - (.155 if q == 0 else .125), x + (.155 if q == 0 else .125), y + q * .08 - .034, y + q * .08 + .034, h, h + .014) for q in (-1, 0, 1)]
    o.ecrire('tonneaux')
def armoire():
    o = Objet(1); G, G2 = '5F7468', '4A5C52'
    o.bloc('6E7277', -.38, .38, -.24, .24, 0, .10).bloc(G, -.34, .34, -.20, .20, .10, 1.02).bloc(G2, -.38, .38, -.24, .24, 1.02, 1.07).p('toit', G2, 0, 0, 1.11, .74, .46, .08)
    for s in (-1, 1):
        o.bloc(G2, s * .165 - .15, s * .165 + .15, -.222, -.195, .14, .98).bloc(G, s * .165 - .125, s * .165 + .125, -.23, -.2, .17, .95)
        for i in range(4): o.bloc(N, s * .165 - .08, s * .165 + .08, -.238, -.21, .22 + i * .04, .235 + i * .04)
        for z in (.26, .84): o.bloc(H, s * .31 - .015, s * .31 + .015, -.245, -.2, z, z + .07)
    o.bloc(H, .02, .045, -.26, -.22, .5, .64).p('bloc', 'E0A92E', -.165, -.236, .70, .19, .012, .19, 0, 45)   # panneau de danger
    o.barre(N, (-.135, -.247, .79), (-.185, -.247, .70), .028).barre(N, (-.185, -.247, .705), (-.145, -.247, .705), .02).barre(N, (-.145, -.247, .71), (-.19, -.247, .61), .024)
    o.bloc(N, .10, .23, -.245, -.22, .74, .87)
    for i, c in enumerate(('!E0402C', '!2A3A30', '!2A3A30')): o.p('boule', c, .12 + i * .045, -.25, .805, .03, .03, .03)
    o.ecrire('armoire')
def voiture():
    """Voiture des années 50, avant vers x positif, 1,75 x 0,75 case."""
    o = Objet(1); C, C2, G = '74402E', '562C20', '1C2A33'
    o.bloc(N, -.78, .78, -.30, .30, .12, .22).bloc(C, -.84, .84, -.32, .32, .20, .42).bloc(C, -.80, .80, -.27, .27, .42, .47).bloc(C, .30, .80, -.20, .20, .47, .505)
    o.bloc(G, -.46, .30, -.265, .265, .46, .68).bloc(C, -.44, .24, -.27, .27, .67, .72).bloc(C, -.36, .16, -.22, .22, .72, .75)
    for s in (-1, 1):
        for a, b in (((.36, .47), (.23, .69)), ((-.06, .45), (-.06, .69)), ((-.52, .47), (-.43, .69))): o.barre(C, (a[0], s * .265, a[1]), (b[0], s * .262, b[1]), .035)
        for x in (-.52, .52): o.p('rond', N, x, s * .31, .15, .30, .30, .12, 90).p('rond', 'A9B4B8', x, s * .375, .15, .15, .15, .02, 90).p('bloc', C2, x, s * .325, .325, .42, .07, .05).p('bloc', C2, x + .2, s * .325, .27, .05, .07, .12).p('bloc', C2, x - .2, s * .325, .27, .05, .07, .12)
        o.bloc('A9B4B8', -.80, .80, s * .325 - .006, s * .325 + .006, .375, .39).bloc('A9B4B8', -.13, -.05, s * .33 - .008, s * .33 + .008, .41, .425)
        o.p('rond', 'A9B4B8', .85, s * .22, .35, .14, .14, .04, 0, 90).p('rond', 'D8D2BC', .872, s * .22, .35, .10, .10, .02, 0, 90).bloc('8E2A22', -.86, -.83, s * .24 - .035, s * .24 + .035, .30, .37)
    for i in range(4): o.bloc('A9B4B8', .84, .86, -.12, .12, .26 + i * .03, .272 + i * .03)
    for x in (-.87, .87): o.bloc('A9B4B8', x - .03, x + .03, -.33, .33, .17, .22)
    o.ecrire('voiture')
for f in (banc, colonne, caisses, fouille, tonneaux, armoire, voiture): f()
