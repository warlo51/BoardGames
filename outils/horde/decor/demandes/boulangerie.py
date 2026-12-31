"""Boulangerie de 3 x 3 cases en trois modèles posés au même endroit : rez-de-chaussée, façade amovible, étage."""
from pieces import *
CREME, ENDUIT, BORD, LISTEL, NOYER, PLANCHE, OR, ZINC, PIERRE, CARREAU = '8F8570', 'A89A7C', '7A1F2B', '541620', '4E3322', '7A5636', 'D9A441', '39444E', '6E7277', 'CBBFA5'
PAIN, CROUTE, FARINE, LUM, VITRE = 'B9783A', '8E5526', 'D9C7A0', '!FFC46B', '!E9A44E'
H = 1.35
def pierres(o, x, y, z0, z1):   # chaîne d'angle
    n = round((z1 - z0) / .15)
    for i in range(n): w = .30 if i % 2 else .22; o.p('bloc', ['7C7F82', '6E7277', '85868A'][i % 3], x - math.copysign(w / 2 - .02, x), y - math.copysign(.052, y), z0 + (i + .5) * (z1 - z0) / n, w, .13, (z1 - z0) / n - .012); o.p('bloc', ['7C7F82', '6E7277', '85868A'][(i + 1) % 3], x - math.copysign(.052, x), y - math.copysign((.52 - w) / 2 - .02, y), z0 + (i + .5) * (z1 - z0) / n, .13, .52 - w, (z1 - z0) / n - .012)
def pain(o, x, y, z, k, rz=0):
    if k == 0: o.p('boule', PAIN, x, y, z + .035, .13, .10, .075, 0, 0, rz)
    elif k == 1: o.p('pan', PAIN, x, y, z + .025, .05, .05, .27, 90, 0, rz)
    else: o.p('pan', CROUTE, x, y, z + .03, .09, .07, .15, 90, 0, rz)

# --- 1. rez-de-chaussée : sol, murs arrière et côtés, mobilier
o = Objet(3)
o.bloc(CARREAU, -1.5, 1.5, -1.5, 1.5, .002, .022)
o.bloc(ENDUIT, -1.5, 1.5, 1.41, 1.5, 0, H).bloc(ENDUIT, -1.5, -1.41, -1.42, 1.41, 0, H).bloc(ENDUIT, 1.41, 1.5, -1.42, -.42, 0, H).bloc(ENDUIT, 1.41, 1.5, .42, 1.41, 0, H).bloc(ENDUIT, 1.41, 1.5, -.42, .42, 1.17, H)
o.bloc(ZINC, -1.53, 1.53, 1.38, 1.53, H, H + .035).bloc(ZINC, -1.53, -1.38, -1.5, 1.38, H, H + .035).bloc(ZINC, 1.38, 1.53, -1.5, 1.38, H, H + .035)
for x in (-1.5, 1.5): pierres(o, x, 1.5, 0, H)
o.bloc(NOYER, -1.41, 1.41, 1.385, 1.41, .02, .42).bloc(NOYER, -1.41, -1.385, -1.4, 1.385, .02, .42).bloc(NOYER, 1.385, 1.41, .5, 1.385, .02, .42).bloc(NOYER, 1.385, 1.41, -1.4, -.5, .02, .42)   # lambris
for x in (-1.0, -.5, 0, .5, 1.0): o.bloc(PLANCHE, x - .012, x + .012, 1.375, 1.39, .02, .42)
o.bloc(PLANCHE, -1.41, 1.41, 1.37, 1.41, .42, .45).bloc(PLANCHE, -1.41, -1.37, -1.4, 1.37, .42, .45).bloc(NOYER, -1.41, 1.41, 1.36, 1.41, 1.22, 1.31)
for y in (-.46, .46): o.bloc(BORD, 1.385, 1.525, y - .04, y + .04, 0, 1.17)   # porte de côté
o.bloc(BORD, 1.385, 1.525, -.5, .5, 1.13, 1.21).bloc(PIERRE, 1.36, 1.6, -.42, .42, .002, .03)
for i in range(9): o.bloc(PLANCHE if i % 2 else '6B4A2E', -1.37, -.62, .52 + i * .095, 1.37, .02 + i * .148, .02 + (i + 1) * .148)   # escalier
for i in range(5): o.bloc(NOYER, -.60, -.575, .56 + i * .18, .585 + i * .18, .02, .62 + i * .26)
o.barre(NOYER, (-.587, .54, .60), (-.587, 1.36, 1.72), .035)
o.bloc(NOYER, .55, 1.36, .62, .98, .02, .40).bloc('6B4A2E', .52, 1.385, .59, 1.0, .40, .44)   # comptoir vitrine
for i in range(4): o.bloc(PLANCHE, .575 + i * .2, .745 + i * .2, .605, .625, .08, .34)
for x in (.55, 1.35): o.bloc(OR, x - .01, x + .01, .62, .64, .44, .66)
o.bloc(OR, .54, 1.36, .62, .64, .655, .675).bloc(PLANCHE, .54, 1.36, .66, .96, .655, .675)
for i in range(6): pain(o, .62 + i * .13, .76 + (i % 2) * .09, .44, 2 if i % 3 else 0, i * 25)
for i in range(4): pain(o, .66 + i * .18, .82, .675, 0, i * 40)
for z in (.56, .82, 1.06): o.bloc(PLANCHE, .52, 1.36, 1.17, 1.37, z, z + .025)   # étagères du fond
for x in (.53, 1.35): o.bloc(NOYER, x - .015, x + .015, 1.17, 1.38, .45, 1.2)
for z, k in ((.585, 0), (.845, 2), (1.085, 1)):
    for i in range(4): pain(o, .64 + i * .19, 1.27, z, k, o.r.uniform(-20, 20))
for x, y, h in ((-1.26, -.63, .28), (-.63, -1.26, .26), (-1.28, -1.3, .32)): o.p('pan', FARINE, x, y, .02 + h / 2, .24, .22, h, 0, 0, 20 * h * 100).p('pan', '8A7450', x, y, .02 + h, .13, .12, .06, 0, 0, 10)
for x, y in ((-1.36, -.0), (.2, 1.36)): o.p('bloc', OR, x, y, 1.0 if x < 0 else 1.16, .05, .05, .05).p('boule', LUM, x + (.07 if x < 0 else 0), y - (.07 if y > 1 else 0), 1.0 if x < 0 else 1.16, .10, .10, .12)
o.bloc('24443A', -1.383, -1.37, .55 - 1.5, 1.0 - 1.5, .62, 1.12).bloc('CBBFA5', -1.372, -1.362, .59 - 1.5, .96 - 1.5, .66, 1.08)   # ardoise des prix, sans texte
o.p('bloc', FARINE, .1, -.1, .024, .5, .34, .004, 0, 0, 14); [o.bloc(c, -.36 + i * .13, -.34 + i * .13, 1.33, 1.36, .70, 1.12) for i, c in enumerate((NOYER, PLANCHE, NOYER))]; o.bloc(NOYER, -.42, -.02, 1.34, 1.38, 1.10, 1.13); o.p('bloc', PLANCHE, -.23, 1.335, .66, .15, .02, .20)
o.ecrire('boulangerie-rdc')

# --- 2. façade : devanture bordeaux, vitrines éclairées, enseigne, store
o = Objet(5); Y = -1.5
o.bloc(PIERRE, -1.5, 1.5, Y, Y + .10, 0, .06)
for a, b in ((-1.36, -.46), (.46, 1.36)):
    o.bloc(BORD, a, b, Y + .005, Y + .09, .06, .34).bloc(LISTEL, a, b, Y - .03, Y + .1, .34, .375).bloc(VITRE, a + .04, b - .04, Y + .04, Y + .055, .375, .98)
    w = (b - a) / 3
    for i in range(3): o.bloc(LISTEL, a + i * w + .05, a + (i + 1) * w - .03, Y - .008, Y + .01, .10, .30).bloc('8E2A36', a + i * w + .075, a + (i + 1) * w - .055, Y - .016, Y, .125, .275)
    for i in range(1, 3): o.bloc(BORD, a + i * w - .014, a + i * w + .014, Y + .02, Y + .07, .375, .98)
    o.bloc(BORD, a, b, Y + .02, Y + .07, .80, .825)
    for i in range(7): x = a + .10 + i * (b - a - .2) / 6; o.p('pan', CROUTE if i % 2 else PAIN, x, Y + .02, .41 + (i % 3) * .012, .075, .05, .13 if i % 2 else .24, 0, 0 if i % 2 else 12 * (i % 3 - 1), 0)
for x in (-1.41, -.43, .43, 1.41): o.bloc(BORD, x - .05, x + .05, Y - .025, Y + .1, .06, 1.02).bloc(OR, x - .034, x + .034, Y - .034, Y - .02, .92, .95).bloc(LISTEL, x - .06, x + .06, Y - .04, Y + .1, .06, .13)
o.bloc(LISTEL, -.38, .38, Y + .045, Y + .075, .06, .98).bloc(VITRE, -.27, .27, Y + .035, Y + .05, .40, .90)   # porte
for x in (-.32, .32, 0): o.bloc(BORD, x - (.05 if x else .014), x + (.05 if x else .014), Y + .025, Y + .06, .06 if x else .40, .97 if x else .90)
o.bloc(BORD, -.27, .27, Y + .025, Y + .06, .06, .16).bloc(BORD, -.27, .27, Y + .025, Y + .06, .34, .40).bloc('8E2A36', -.22, .22, Y + .03, Y + .05, .18, .32).bloc(OR, .22, .245, Y - .0, Y + .03, .42, .58)
o.bloc(BORD, -1.5, 1.5, Y - .03, Y + .1, 1.02, H - .02).bloc(LISTEL, -1.53, 1.53, Y - .06, Y + .1, 1.0, 1.03).bloc(LISTEL, -1.55, 1.55, Y - .08, Y + .1, H - .03, H + .02).bloc(OR, -1.46, 1.46, Y - .036, Y - .028, 1.052, 1.062).bloc(OR, -1.46, 1.46, Y - .036, Y - .028, 1.29, 1.30)
o.mot('BOULANGERIE', 'F0D9A0', 0, Y - .03, 1.09, .17, .022, .125)
N = 20   # store de toile, lambrequin en festons
for i in range(N):
    x = -1.40 + (i + .5) * 2.8 / N; c = '8A2634' if i % 2 else '6E1A26'; w = 2.8 / N + .001; s = .006 * math.sin(i * 1.3)
    o.barre(c, (x, Y - .05, 1.0 + s), (x, Y - .235, .925 + s), .014, w); o.barre(c, (x, Y - .23, .927 + s), (x, Y - .40, .835 + s), .014, w)
    o.bloc(c, x - w / 2, x + w / 2, Y - .408, Y - .396, .765 + s, .842 + s).p('pan', c, x, Y - .402, .765 + s, w * .98, .06, .011, 90)
for x in (-1.36, 1.36): o.barre('1C2022', (x, Y - .02, .72), (x, Y - .39, .82), .014).barre('1C2022', (x, Y - .02, .72), (x, Y - .02, .98), .014)
for x in (-1.5, 1.5): pierres(o, x, Y, 0, 1.0)
for x in (-1.02, 1.02): o.barre('1C2022', (x, Y - .05, 1.24), (x, Y - .17, 1.28), .016).p('pointe', '1C2022', x, Y - .19, 1.265, .10, .10, .07).p('boule', LUM, x, Y - .19, 1.228, .06, .06, .05)
o.ecrire('boulangerie-facade')

# --- 3. étage : logement du boulanger, ouvert sur le dessus
o = Objet(7); Z = H + .036; h = .80
o.bloc('6B4A2E', -1.42, 1.42, -1.42, 1.42, Z - .05, Z)
for i in range(12): o.bloc(['7A5636', '6F4D30', '83603E'][i % 3], -1.40 + i * .2335, -1.40 + (i + 1) * .2335 - .008, -1.4, 1.4, Z, Z + .014)
o.bloc(ENDUIT, -1.5, 1.5, 1.41, 1.5, Z, Z + h).bloc(ENDUIT, -1.5, -1.41, -1.41, 1.41, Z, Z + h).bloc(ENDUIT, 1.41, 1.5, -1.41, 1.41, Z, Z + h).bloc(ENDUIT, -1.5, 1.5, -1.5, -1.41, Z, Z + .5)
o.bloc(ZINC, -1.53, 1.53, 1.38, 1.53, Z + h, Z + h + .035).bloc(ZINC, -1.53, -1.38, -1.38, 1.38, Z + h, Z + h + .035).bloc(ZINC, 1.38, 1.53, -1.38, 1.38, Z + h, Z + h + .035).bloc(ZINC, -1.53, 1.53, -1.53, -1.38, Z + .5, Z + .535)
o.bloc(PIERRE, -1.55, 1.55, -1.55, -1.5, Z - .03, Z + .03)
for x in (-1.5, 1.5): pierres(o, x, 1.5, Z, Z + h); pierres(o, x, -1.5, Z + .03, Z + .5)
for x in (-.95, 0, .95):   # fenêtres, volets, jardinières
    o.bloc('CBBFA5', x - .24, x + .24, -1.53, -1.49, Z + .08, Z + .5).bloc(VITRE, x - .20, x + .20, -1.54, -1.5, Z + .12, Z + .47).bloc('CBBFA5', x - .012, x + .012, -1.55, -1.5, Z + .12, Z + .47).bloc('CBBFA5', x - .20, x + .20, -1.55, -1.5, Z + .29, Z + .31)
    for s in (-1, 1):
        a = x + s * .33; o.bloc('5E6E74', a - .08, a + .08, -1.535, -1.5, Z + .08, Z + .49)
        for i in range(5): o.bloc('4A585E', a - .062, a + .062, -1.545, -1.53, Z + .12 + i * .075, Z + .155 + i * .075)
    o.bloc(NOYER, x - .24, x + .24, -1.64, -1.55, Z + .02, Z + .10)
    for i in range(7): o.p('toit', ['3E4B2E', '4C5A34', '5C6B3C'][i % 3], x - .2 + i * .066, -1.6, Z + .125, .09, .09, .08, 0, 0, i * 30); i % 2 and o.p('toit', 'A33327', x - .2 + i * .066, -1.625, Z + .165, .045, .045, .04)
o.bloc(NOYER, -1.36, -.62, .56, 1.37, Z + .012, Z + .018).bloc('101418', -1.32, -.66, .60, 1.33, Z + .018, Z + .022)   # trémie de l'escalier
for x in (-.62,): o.bloc(NOYER, x - .02, x + .02, .56, 1.38, Z + .40, Z + .44); [o.bloc(NOYER, x - .012, x + .012, .58 + i * .13, .605 + i * .13, Z + .014, Z + .40) for i in range(7)]
o.bloc(NOYER, -.30, .62, .66, 1.36, Z + .10, Z + .20).bloc(FARINE, -.27, .59, .69, 1.33, Z + .20, Z + .29).bloc('5B3A5E', -.28, .60, .67, 1.08, Z + .27, Z + .315).bloc('CBBFA5', -.15, .47, 1.12, 1.30, Z + .29, Z + .35).bloc(NOYER, -.32, .64, 1.34, 1.39, Z + .014, Z + .55).bloc(NOYER, -.32, .64, .62, .66, Z + .014, Z + .34)   # lit
o.bloc(NOYER, .80, 1.36, 1.02, 1.38, Z + .014, Z + .70).bloc(PLANCHE, .83, 1.07, 1.0, 1.03, Z + .06, Z + .66).bloc(PLANCHE, 1.09, 1.33, 1.0, 1.03, Z + .06, Z + .66).bloc(OR, 1.04, 1.06, .985, 1.0, Z + .32, Z + .40).bloc(OR, 1.10, 1.12, .985, 1.0, Z + .32, Z + .40)   # armoire
tx, ty = -.98, -.98
o.p('rond', PLANCHE, tx, ty, Z + .36, .62, .62, .03).p('pan', NOYER, tx, ty, Z + .18, .08, .08, .34).p('pan', NOYER, tx, ty, Z + .03, .30, .30, .03).p('pan', 'CBBFA5', tx - .1, ty + .03, Z + .385, .15, .15, .012).p('pan', LUM, tx + .12, ty - .08, Z + .41, .05, .05, .08).p('pan', OR, tx + .12, ty - .08, Z + .38, .08, .08, .02)
pain(o, tx - .09, ty + .03, Z + .39, 2, 30)
for x, y, a in ((-1.24, -.60, 100), (-.60, -1.2, 190)):   # chaises
    o.p('bloc', PLANCHE, x, y, Z + .22, .24, .24, .025, 0, 0, a)
    for u in (-.1, .1):
        for v in (-.1, .1): o.bloc(NOYER, x + u - .012, x + u + .012, y + v - .012, y + v + .012, Z + .014, Z + .21)
    s = -1 if x < 0 else 1; o.bloc(NOYER, x + s * .11 - .012, x + s * .11 + .012, y - .11, y + .11, Z + .23, Z + .46)
o.bloc('6E2B2E', -.75, .95, -.85, .35, Z + .015, Z + .021).bloc('A8763E', -.68, .88, -.78, .28, Z + .021, Z + .024).bloc('6E2B2E', -.62, .82, -.72, .22, Z + .024, Z + .027)   # tapis
for x, w, z in ((-.2, .22, .42), (.35, .16, .46)): o.bloc(OR, x - w / 2, x + w / 2, 1.385, 1.41, Z + z + .12, Z + z + .32).bloc('2F4A52', x - w / 2 + .02, x + w / 2 - .02, 1.375, 1.39, Z + z + .14, Z + z + .30)
o.ecrire('boulangerie-etage')
