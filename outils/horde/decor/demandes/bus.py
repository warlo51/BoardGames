from pieces import *
o = Objet(3); B, B2, Z, Z2, N, H, V, C = '1F5A5A', '17403F', '7C8A90', '5E6E74', '14181B', '39444E', '!E9A44E', 'A89A7C'
X, Y = .76, 2.32  # demi-largeur, demi-longueur ; avant vers y négatif ; montée côté x négatif
o.bloc(N, -.66, .66, -2.2, 2.2, .14, .30).bloc(B, -X, X, -Y, Y, .28, .82).bloc(B2, -X - .012, X + .012, -Y - .012, Y + .012, .28, .36).bloc(Z, -X - .015, X + .015, -Y - .015, Y + .015, .80, .845)
o.bloc(V, -.72, .72, -Y + .1, Y - .1, .84, 1.27)  # lumière intérieure
o.bloc(Z, -X, X, -Y, Y, 1.26, 1.36).bloc(Z, -.70, .70, -Y + .05, Y - .05, 1.36, 1.44).bloc(Z, -.56, .56, -Y + .13, Y - .13, 1.44, 1.50).bloc(Z2, -.36, .36, -Y + .3, Y - .3, 1.50, 1.525)
for y in (-1.5, -.75, 0, .75, 1.5): o.bloc(Z2, -.71, .71, y - .012, y + .012, 1.44, 1.452)   # joints de tôle
for y in (-1.1, .9): o.bloc(H, -.2, .2, y - .2, y + .2, 1.52, 1.58)   # trappes
ys = [-Y + .02 + i * .515 for i in range(10)]
for s in (-1, 1):
    for i, y in enumerate(ys): o.bloc(B, s * X - .03, s * X + .03, y - .045, y + .045, .84, 1.27)
    for i in range(9):
        m = (ys[i] + ys[i + 1]) / 2
        if s > 0 or i not in (1, 4): o.bloc(Z2, s * X - .02, s * X + .02, ys[i], ys[i + 1], 1.12, 1.135); o.bloc(C, s * .70 - .05, s * .70 + .05, m - .12, m + .12, .80, .98)   # vitre coulissante, dossier
        else:   # portes pliantes
            o.bloc(N, s * X - .035, s * X + .035, ys[i], ys[i + 1], .30, 1.27)
            for q in (.27, .73):
                c = ys[i] + q * .515; o.bloc(B2, s * X - .045, s * X + .045, c - .115, c + .115, .33, 1.24).bloc(V, s * X - .05, s * X + .05, c - .08, c + .08, .62, 1.18)
            o.bloc(Z2, s * X - .10, s * X, ys[i], ys[i + 1], .27, .31)
    for y in (-1.02, 1.35):   # passages de roue, roues
        o.p('rond', N, s * .70, y - .32 * (y < 0) * 0, .27, .54, .54, .20, 0, 90).p('rond', H, s * .81, y, .27, .28, .28, .03, 0, 90).p('rond', Z, s * .83, y, .27, .12, .12, .03, 0, 90); o.p('bloc', B2, s * (X + .01), y, .57, .05, .66, .05)
        for q in (-1, 1): o.p('bloc', B2, s * (X + .01), y + q * .33, .45, .05, .05, .26)
# avant
o.bloc(B, -X, X, -Y - .03, -Y + .1, .30, .82).bloc(Z, -.72, .72, -Y - .045, -Y + .02, .80, .85).bloc(H, -.70, .70, -Y - .02, -Y + .09, .85, 1.24)
for x in (-.35, .35): o.p('bloc', '2B4656', x, -Y - .03, 1.04, .62, .03, .36)   # pare-brise en deux glaces
o.barre('A9C0CC', (-.55, -Y - .05, .92), (-.32, -Y - .05, 1.18), .025).barre('A9C0CC', (.18, -Y - .05, .92), (.36, -Y - .05, 1.12), .02)
o.barre(N, (-.1, -Y - .06, .87), (-.42, -Y - .06, 1.0), .012).barre(N, (.1, -Y - .06, .87), (.42, -Y - .06, 1.0), .012)
o.bloc(N, -.50, .50, -Y - .07, -Y + .06, 1.235, 1.40).bloc(Z, -.52, .52, -Y - .06, -Y + .06, 1.40, 1.42); o.mot('SAINT-LOUP', '!FFD890', 0, -Y - .07, 1.275, .085, .02)
o.mot('27', 'F0D9A0', 0, -Y - .03, .58, .13, .02)
for x in (-.55, .55): o.p('rond', Z, x, -Y - .045, .58, .20, .20, .05, 90).p('rond', '!FFE6B0', x, -Y - .075, .58, .15, .15, .03, 90); o.p('bloc', '!E08030', x, -Y - .04, .74, .08, .03, .035)
for i in range(4): o.bloc(H, -.3, .3, -Y - .045, -Y - .02, .40 + i * .035, .415 + i * .035)
o.bloc(Z, -.78, .78, -Y - .10, -Y - .02, .26, .34)
for s in (-1, 1): o.barre(N, (s * .74, -Y, 1.2), (s * .88, -Y - .1, 1.16), .018).bloc(N, s * .88 - .035, s * .88 + .035, -Y - .12, -Y - .09, 1.0, 1.17)
# arrière
o.bloc(H, -.55, .55, Y, Y + .02, .88, 1.22).bloc(Z, -.78, .78, Y, Y + .08, .26, .34)
for s in (-1, 1): o.bloc('!C03020', s * .6 - .05, s * .6 + .05, Y, Y + .03, .5, .62)
o.ecrire('bus')
