"""Bibliothèque de décors, lot 2 : sols, bâtiments, rue, lumières, barricades, intérieurs, dépôt et atelier."""
from biblio import *
TU = ['8A4A38', '7A3E30', '9A5A40', '6E3A30']; PLA = ['CDBB95', 'C4B08A', 'D4C4A0']; SO = ['6F6D68', '7C7870', '63635F', '87806F']
C2 = lambda t: (math.cos(t), math.sin(t))
# --- sols : modules de 2 x 2 cases, dessus au niveau 0 ---
def dalles(o, c=SO, w0=.36, w1=.62, d0=.30, d1=.46, trou=None, fond='2A2622'):
    r = o.r; o.bloc(fond, -1, 1, -1, 1, -.14, -.075); y = -1.
    while y < .99:
        d = min(r.uniform(d0, d1), 1 - y); d = d if 1 - y - d > .15 else 1 - y; x = -1 - r.uniform(0, .2)
        while x < .99:
            w = r.uniform(w0, w1); a, b = max(x, -1), min(x + w, 1); x += w; mx, my = (a + b) / 2, y + d / 2
            if b - a < .07: continue
            k = math.hypot(mx - trou[0], my - trou[1]) / trou[2] if trou else 9
            if k < .8: gravats(o, 1, mx, my, .08, .08, .06, .13); continue
            t = 7 if k < 1.4 else 1; o.p('bloc', r.choice(c), mx, my, -.035 + r.uniform(-.008, .006), b - a - .025, d - .025, .07, r.uniform(-t, t), r.uniform(-t, t), r.uniform(-1, 1))
        y += d
@objet('sol-paves', 'Rue pavée', 'Sols', 2, "Un carré de rue de deux cases sur deux, grandes dalles de pierre moussues. Se répète à l'infini.", '2 x 2')
def _(o): dalles(o)
@objet('sol-petits-paves', 'Petits pavés', 'Sols', 2, "Pavés plus petits et arrondis, pour les places et les trottoirs.", '2 x 2')
def _(o): dalles(o, ['7B776D', '857A68', '6E706C', '87806F'], .20, .30, .19, .24)
@objet('sol-cratere', 'Cratère', 'Sols', 2, "La rue pavée éventrée par une explosion : dalles soulevées, terre et éclats au fond.", '2 x 2', 'détruit')
def _(o): dalles(o, trou=(.05, 0, .62)); gravats(o, 14, .05, 0, .3, .3, .05, .13)
@objet('sol-suie', 'Rue envahie', 'Sols', 2, "La rue pavée fendue par la suie vivante. Case noire : elle renforce les ennemis tant qu'on ne l'éclaire pas.", '2 x 2', 'abîmé')
def _(o): dalles(o, ['4A4846', '55524E', '403E3E'], trou=(0, 0, .3)); racines(o, 7, 0, 0, .02, .95, .10, 0, 160, .12, 7)
@objet('sol-plancher', 'Plancher', 'Sols', 2, "Plancher de bois usé pour les intérieurs, lames décalées et clous.", '2 x 2')
def _(o):
    r = o.r; o.bloc('2A1A10', -1, 1, -1, 1, -.14, -.06)
    for i in range(9):
        x = -1 - r.uniform(0, .8); y = -1 + (i + .5) * 2 / 9
        while x < .99: w = r.uniform(.7, 1.2); a, b = max(x, -1), min(x + w, 1); x += w; b - a > .08 and o.p('bloc', r.choice(BO), (a + b) / 2, y, -.035, b - a - .014, 2 / 9 - .014, .07, r.uniform(-.6, .6), 0, 0)
@objet('sol-plancher-creve', 'Plancher crevé', 'Sols', 2, "Le plancher effondré au milieu, lames brisées. Un passage vers l'étage du dessous.", '2 x 2', 'détruit')
def _(o):
    r = o.r; o.bloc('1A1410', -1, 1, -1, 1, -.14, -.11)
    for i in range(9):
        y = -1 + (i + .5) * 2 / 9; t = max(0, .62 * math.sqrt(max(0, 1 - (y / .72) ** 2)) + r.uniform(-.12, .12)) if abs(y) < .72 else 0
        for a, b in ((-1, -t), (t, 1)): o.p('bloc', r.choice(BO), (a + b) / 2, y, -.035 - (.03 if t else 0), b - a - .014, 2 / 9 - .014, .07, 0, (6 if a < 0 else -6) * (t > 0), 0)
    [planche(o, r.uniform(-.3, .3), r.uniform(-.4, .4), -.06, .5, .16, .05, 0, r.uniform(-12, 12), r.uniform(-90, 90)) for i in range(4)]
@objet('sol-carrelage', 'Carrelage à damier', 'Sols', 2, "Damier crème et vert sombre pour les boutiques, la pharmacie et la cuisine.", '2 x 2')
def _(o): o.bloc('2A2622', -1, 1, -1, 1, -.14, -.06); [o.p('bloc', (['C9BB94', 'BFB08A'], ['3F5D4F', '37544A'])[(i + j) % 2][o.r.randrange(2)], -1 + (i + .5) / 3, -1 + (j + .5) / 3, -.035, .32, .32, .07, o.r.uniform(-.7, .7), o.r.uniform(-.7, .7)) for i in range(6) for j in range(6)]
@objet('sol-herbe', 'Terre et herbe', 'Sols', 2, "Terre battue, touffes d'herbe et cailloux, pour les jardins et les cours.", '2 x 2')
def _(o):
    r = o.r; o.bloc('4A3828', -1, 1, -1, 1, -.14, -.02)
    for i in range(12): o.p('pan', r.choice(['55662A', '4E5E28', '6E7A2E']), r.uniform(-.8, .8), r.uniform(-.8, .8), -.015, r.uniform(.3, .6), r.uniform(.25, .4), .02 + .002 * i, 0, 0, r.uniform(-180, 180))
    for i in range(150): x, y, a = r.uniform(-.94, .94), r.uniform(-.94, .94), r.uniform(-180, 180); h = r.uniform(.07, .16); o.p('pan', r.choice(['55662A', '6E7A2E', '8A8A34']), x, y, h * .4, .045, .012, h, r.uniform(-22, 22), r.uniform(-22, 22), a)
    gravats(o, 9, 0, 0, .5, .5, .05, .11)
@objet('sol-eau', 'Eau du canal', 'Sols', 2, "Eau sombre du canal avec des reflets et quelques nénuphars. Se répète pour faire une rivière.", '2 x 2')
def _(o):
    r = o.r; o.bloc('17303A', -1, 1, -1, 1, -.20, -.10); [o.p('pan', r.choice(['1F4A55', '26545E', '2F6470']), r.uniform(-.75, .75), r.uniform(-.85, .85), -.098 + i * .0006, r.uniform(.25, .5), r.uniform(.04, .09), .008) for i in range(22)]
    for x, y in ((-.5, .4), (-.32, .58), (.55, -.35)): o.p('pan', '55662A', x, y, -.078, .24, .22, .02, 0, 0, r.uniform(0, 60)); o.p('pan', '6E7A2E', x + .02, y, -.066, .15, .13, .02)
@objet('quai-bord', 'Bord de quai', 'Sols', 2, "Bordure de grosses pierres avec un anneau d'amarrage, entre la rue et l'eau. Deux cases de long.", '2 x 1')
def _(o):
    for k in range(3): x = -1.; [None]; \
        [o.p('bloc', o.r.choice(PI), -1 + (i + .5) * .4 + (0 if k % 2 else 0), .02 * k, -.08 - k * .17 + .04, .385, .98 if k == 0 else .9, .16, 0, 0, o.r.uniform(-1, 1)) for i in range(5)]
    o.p('anneau', FER, .4, -.50, -.10, .20, .20, .2, 90).p('bloc', FER2, .4, -.48, .0, .10, .05, .08); o.rond(FER2, -.5, -.22, .03, .17, .22).rond(FER, -.5, -.22, .24, .25, .06); [o.p('anneau', 'C9A877', -.5, -.22, .09 + i * .045, .24, .24, .3) for i in range(3)]

# --- bâtiments ---
@objet('pile-angle', "Pile d'angle", 'Murs et portes', 2, "Pilier de pierre pour finir un mur ou faire un angle propre.")
def _(o): [o.p('bloc', o.r.choice(PI), 0, 0, H * (k + .5), .40 + .02 * (k % 2), .40 + .02 * ((k + 1) % 2), H - .012, 0, 0, o.r.uniform(-2, 2)) for k in range(7)]; o.p('bloc', '857A68', 0, 0, 1.69, .48, .48, .09).p('boule', PI[0], 0, 0, 1.84, .24, .24, .24)
def colombage(o, fen=False, trou=False, porte=False):
    r = o.r; C = '4A2C1A'
    for i in range(3):
        for k in range(4):
            x, z = -.31 + i * .31, .22 + k * .38
            if fen and i == 1 and k in (1, 2) or porte and i == 1 and k < 3 or trou and (i, k) in ((1, 2), (1, 1), (2, 1), (2, 2)): continue
            o.p('bloc', r.choice(PLA), x, .0, z, .30, .20 + r.uniform(-.01, .01), .37, 0, 0, r.uniform(-.6, .6))
    [o.p('bloc', C, 0, 0, z, 1.0, .27, .11, 0, r.uniform(-.5, .5)) for z in (.055, 1.60)]; [o.p('bloc', C, x, 0, .82, .10, .26, 1.5, 0, r.uniform(-.6, .6)) for x in (-.45, .45)]
    if trou: o.p('bloc', C, -.05, -.02, .84, .10, .25, 1.2, 0, 4).p('bloc', C, .20, -.04, .30, .09, .24, .75, 0, 42); planche(o, .2, .0, 1.18, .5, .05, .08, 0, 24); gravats(o, 12, .15, -.26, .18, .08, .06, .15, PLA + PI); return
    if fen:
        o.p('bloc', '!F2A648', 0, .05, .80, .40, .02, .62).p('bloc', '6B4224', 0, 0, .80, .035, .16, .62).p('bloc', '6B4224', 0, 0, .84, .42, .16, .035); [o.p('bloc', C, s * .23, 0, .80, .07, .27, .76) for s in (-1, 1)]; [o.p('bloc', C, 0, -.02, z, .54, .31, .07) for z in (.46, 1.14)]; o.p('bloc', '7A4C28', 0, -.22, .40, .50, .16, .12); [o.p('pan', r.choice(['55662A', '6E7A2E', 'D8702E', 'E8A03A']), r.uniform(-.2, .2), -.22 + r.uniform(-.06, .06), .50, .11, .07, .02, 0, r.uniform(20, 60), r.uniform(-180, 180)) for i in range(22)]
    elif porte: vantail(o, 0, .02, .46, 1.18, ('7A2E2A', '8A3A30', '6E2622')); [o.p('bloc', C, s * .27, 0, .66, .08, .28, 1.2) for s in (-1, 1)]; o.p('bloc', C, 0, 0, 1.26, .62, .28, .09)
    else: o.p('bloc', C, 0, -.02, .82, .09, .245, 1.66, 0, 31); o.p('bloc', C, 0, -.015, .82, .09, .24, 1.66, 0, -31)
for n, t, x, a, e in (('facade-bois', 'Façade à colombages', "Façade de maison en torchis et poutres croisées. Pour les étages et les intérieurs.", {}, 'intact'), ('facade-bois-fenetre', 'Façade à fenêtre fleurie', "Façade à colombages avec une fenêtre éclairée et un bac à fleurs.", dict(fen=True), 'intact'), ('facade-bois-porte', 'Façade à porte rouge', "Façade à colombages avec une porte rouge ferrée.", dict(porte=True), 'intact'), ('facade-bois-trouee', 'Façade éventrée', "Façade à colombages défoncée, poutres cassées et torchis en morceaux.", dict(trou=True), 'détruit')): objet(n, t, 'Bâtiments', 2, x, etat=e)(lambda o, a=a: colombage(o, **a))
def toit(o, trou=False):
    r = o.r
    for s in (-1, 1):
        o.p('bloc', '4A2C1A', 0, s * .56, .48, 2.0, 1.36, .05, s * -40)
        for k in range(7):
            for i in range(8):
                x = -1 + (i + .5) * .25; t = .10 + k * .195; y, z = s * (1.12 - t * math.cos(R3(40))), .07 + t * math.sin(R3(40))
                if trou and s < 0 and ((x - .15) / .55) ** 2 + ((k - 3.2) / 2.3) ** 2 < 1: continue
                o.p('bloc', r.choice(TU), x, y, z, .24, .235, .05, s * -34 + r.uniform(-3, 3), 0, r.uniform(-3, 3))
    [o.p('rond', '6E3A30', -1 + (i + .5) * .333, 0, .98, .17, .17, .34, 0, 90) for i in range(6)]; [o.p('bloc', '4A2C1A', x, 0, .02, .07, 2.1, .08) for x in (-.96, .96)]
@objet('toit-tuiles', 'Toit de tuiles', 'Bâtiments', 2, "Module de toit à deux pentes, à poser sur les murs. Il se retire quand un héros entre dans la maison.", '2 x 2')
def _(o): toit(o)
@objet('toit-creve', 'Toit crevé', 'Bâtiments', 2, "Le même toit troué par les combats : on voit les poutres et l'ennemi peut entrer par le haut.", '2 x 2', 'détruit')
def _(o):
    toit(o, True); o.P = [p for p in o.P if not (p[0] == 'bloc' and p[3][1] == 1.36 and p[2][1] < 0)]; [o.p('bloc', '4A2C1A', x, -.56, .48, .08, 1.36, .07, 40) for x in (-.9, -.35, .2, .75)]; [o.p('bloc', o.r.choice(TU), o.r.uniform(-.6, .8), -1.2 + o.r.gauss(0, .1), .03, .24, .22, .05, o.r.uniform(-15, 15), 0, o.r.uniform(-90, 90)) for i in range(8)]
@objet('conduit-toit', 'Cheminée de toit', 'Bâtiments', 2, "Souche de briques avec deux mitres. Grimaud y voyage, le Conduit en sort.")
def _(o): [o.p('bloc', o.r.choice(TU), (i - .5) * .28, (j - .5) * .26, .06 + k * .12, .272, .25, .112, 0, 0, o.r.uniform(-2, 2)) for k in range(7) for i in range(2) for j in range(2)]; o.p('bloc', '857A68', 0, 0, .87, .68, .64, .08); [o.p('rond', '9A5A40', x, 0, 1.03, .20, .20, .26).p('rond', '1A1410', x, 0, 1.165, .15, .15, .02) for x in (-.15, .15)]
def escalier(o, casse=False):
    n = 8
    for i in range(n):
        if casse and i in (3, 4, 5): continue
        y, z = -1.3 + (i + .5) * 2.6 / n, (i + 1) * 1.65 / n; planche(o, 0, y, z - .03, .86, .36, .06, j=2 if casse else .8); o.p('bloc', '6B4224', 0, y + .15, z - .12, .82, .03, .15)
    a = math.degrees(math.atan2(1.65, 2.6)); L = math.hypot(1.65, 2.6)
    for s in (-1, 1):
        if casse: o.p('bloc', '5A371E', s * .42, -.90, .22, .07, 1.05, .18, a - 4).p('bloc', '5A371E', s * .42, 1.02, 1.40, .07, .8, .18, a + 3)
        else: o.p('bloc', '5A371E', s * .42, 0, .78, .07, L, .18, a); o.p('bloc', '6B4224', s * .42, 0, 1.40, .07, L, .07, a)
        for i in range(5):
            if casse and i in (2, 3): continue
            y = -1.15 + i * .58; o.p('bloc', '5A371E', s * .42, y, (y + 1.3) / 2.6 * 1.65 + .32, .07, .07, .66)
    if casse: [planche(o, o.r.uniform(-.2, .2), .2 + i * .15, .05, .8, .18, .05, 0, o.r.uniform(-9, 9), o.r.uniform(-60, 60)) for i in range(4)]
@objet('escalier-bois', 'Escalier de bois', 'Bâtiments', 2, "Escalier droit d'un étage avec rampes. Relie le rez-de-chaussée au niveau supérieur.", '1 x 3')
def _(o): escalier(o)
@objet('escalier-rompu', 'Escalier rompu', 'Bâtiments', 2, "Le même escalier dont le milieu s'est effondré. L'étage n'est plus accessible par là.", '1 x 3', 'détruit')
def _(o): escalier(o, True)
@objet('perron', 'Perron de pierre', 'Bâtiments', 2, "Trois marches de pierre et deux boules, devant une porte ou une école.", '2 x 1')
def _(o): [o.p('bloc', o.r.choice(PI), -.6 + i * .4 , -.28 + k * .26 + (.0), .07 + k * .14, .39, .52 if k < 2 else .5, .135, 0, 0, o.r.uniform(-1, 1)) for k in range(3) for i in range(4)]; [o.p('bloc', PI[2], s * .92, 0, .26, .26, .98, .52).p('boule', PI[0], s * .92, -.32, .66, .28, .28, .28) for s in (-1, 1)]
@objet('arche-rue', 'Passage voûté', 'Bâtiments', 2, "Grande arche entre deux rues, avec une lanterne pendue. Un passage étroit, facile à tenir.", '3 x 1')
def _(o):
    r = o.r
    for s in (-1, 1): [o.p('bloc', r.choice(PI), s * 1.22, (j - .5) * .30, .12 + k * .235, .50 + r.uniform(-.02, .03), .29, .225, 0, 0, r.uniform(-2, 2)) for k in range(6) for j in range(2)]
    for i in range(11): a = math.pi * (i + .5) / 11; o.p('bloc', r.choice(PI), -1.10 * math.cos(a), 0, 1.35 + .75 * math.sin(a), .34, .64, .30, 0, math.degrees(math.atan2(.75 * math.sin(a), 1.1 * math.cos(a))) - 90)
    [o.p('bloc', '857A68', -1.3 + i * .37, 0, 2.36 - .0, .36, .66, .12, 0, 0, r.uniform(-1, 1)) for i in range(8)]; [o.p('bloc', r.choice(PI), s * x, 0, z, .3, .6, .24) for s in (-1, 1) for x, z in ((1.32, 1.58), (1.32, 1.82), (1.30, 2.08), (1.0, 2.14))]; o.barre(FER2, (0, 0, 1.95), (0, 0, 1.72), .03); lanterne(o, 0, 0, 1.18, 1.35)
def enseigne(o, dessin):
    o.p('bloc', FER2, 0, .40, 1.45, .10, .05, .34).barre(FER, (0, .40, 1.55), (0, -.42, 1.55), .045); o.barre(FER, (0, .38, 1.30), (0, .05, 1.53), .03); [o.barre(FER, (0, y, 1.55), (0, y, 1.42), .02) for y in (-.32, .10)]; q = Objet(1)
    q.p('bloc', '5A371E', 0, 0, 0, .62, .07, .50).p('bloc', 'CDB98C', 0, 0, 0, .54, .09, .42); dessin(q); pose(o, q, 0, -.11, 1.16, 0, 0, 90)
def deux(q, f, c, x, z, a, b, rx=0, ry=0): [q.p(f, c, x, s * .05, z, a, .04, b, rx, ry) for s in (-1, 1)]
def e_pain(q): deux(q, 'boule', 'B8772E', 0, 0, .40, .20); [deux(q, 'bloc', 'E8C487', -.09 + i * .09, .03, .025, .12, 0, 30) for i in range(3)]
def e_fiole(q): deux(q, 'boule', '2F6A52', 0, -.05, .24, .22); deux(q, 'bloc', '2F6A52', 0, .08, .08, .14); deux(q, 'bloc', '8A5A32', 0, .16, .10, .05); deux(q, 'boule', '8FC0A0', -.05, -.02, .06, .08)
def e_chope(q): deux(q, 'bloc', 'B8772E', -.03, -.03, .20, .24); deux(q, 'boule', 'EFE6CC', -.03, .10, .25, .12); deux(q, 'bloc', '6B4224', .11, -.03, .04, .14); deux(q, 'bloc', '6B4224', .08, .04, .08, .03); deux(q, 'bloc', '6B4224', .08, -.10, .08, .03)
def e_cle(q): deux(q, 'bloc', '3A4248', .03, 0, .30, .05); deux(q, 'boule', '3A4248', -.15, 0, .16, .16); deux(q, 'boule', 'CDB98C', -.15, 0, .08, .08); [deux(q, 'bloc', '3A4248', x, -.05, .035, .09) for x in (.10, .16)]
for n, t, x, f in (('enseigne-pain', 'Enseigne du boulanger', 'une miche dorée', e_pain), ('enseigne-fiole', "Enseigne de l'apothicaire", 'une fiole verte', e_fiole), ('enseigne-chope', 'Enseigne de la guinguette', 'une chope mousseuse', e_chope), ('enseigne-cle', 'Enseigne du quincaillier', 'une grosse clé', e_cle)): objet(n, t, 'Bâtiments', 2, f"Enseigne de bois pendue à une potence de fer, à accrocher sur un mur : {x}. On reconnaît la boutique sans lire de texte.")(lambda o, f=f: enseigne(o, f))

# --- rue ---
@objet('kiosque', 'Kiosque à journaux', 'Rue', 2, "Petit kiosque vert à toit pointu, volet ouvert, piles de journaux et lampe. Une bonne cachette.")
def _(o):
    V = '2F6A52'; o.p('pan', '857A68', 0, 0, .05, 1.0, 1.0, .10)
    for i in range(6): a = i * T / 6; x, y = C2(a); o.barre('24443A', (.42 * x, .42 * y, .1), (.42 * x, .42 * y, 1.35), .08); b = a + T / 12; x, y = C2(b); o.p('bloc', V, .37 * x, .37 * y, .36, .05, .40, .52, 0, 0, math.degrees(b)); i != 4 and o.p('bloc', '39444E', .36 * x, .36 * y, .88, .03, .38, .46, 0, 0, math.degrees(b)); o.p('bloc', V, .38 * x, .38 * y, 1.22, .06, .42, .20, 0, 0, math.degrees(b))
    o.p('pan', '24443A', 0, 0, 1.40, 1.08, 1.08, .07).p('pan', V, 0, 0, 1.52, .84, .84, .18).p('pan', V, 0, 0, 1.68, .54, .54, .16).p('pan', V, 0, 0, 1.82, .28, .28, .14).p('boule', LAI, 0, 0, 1.94, .13, .13, .15); o.p('bloc', '99683B', 0, -.48, .64, .46, .24, .05).p('bloc', '!F2A648', 0, -.1, .90, .3, .02, .36); [o.p('bloc', c, x, -.48, .70 + k * .035, .14, .18, .03, 0, 0, k * 5 - 4) for x, c in ((-.13, 'D8CBA6'), (.05, 'C9BB94'), (.17, 'D8CBA6')) for k in range(3)]
def statue(o, casse=False):
    r = o.r; S = '8C8578'; o.p('bloc', PI[1], 0, 0, .10, .82, .82, .20).p('bloc', PI[0], 0, 0, .40, .60, .60, .42).p('bloc', '857A68', 0, 0, .64, .72, .72, .08).p('bloc', LAI, 0, -.31, .42, .34, .03, .18)
    q = Objet(2); q.p('pan', S, 0, 0, .28, .34, .28, .56).p('pan', S, 0, 0, .60, .32, .24, .22).p('boule', S, 0, 0, .84, .20, .20, .24).p('pan', S, 0, 0, .95, .30, .30, .04).p('pan', S, 0, 0, 1.02, .18, .18, .14); q.barre(S, (.14, 0, .66), (.30, -.06, .92), .09); q.barre(S, (.30, -.06, .92), (.28, -.10, 1.22), .08); q.barre(S, (-.15, 0, .66), (-.22, -.08, .36), .09)
    if not casse: pose(o, q, 0, 0, .68); lanterne(o, .28, -.10, 1.90, .95)
    else: q2 = Objet(1); q2.P = [p for p in q.P if p[2][2] < .5]; pose(o, q2, 0, 0, .68); q3 = Objet(1); q3.P = [p for p in q.P if p[2][2] >= .5]; pose(o, q3, -.55, -.44, .14, 80, 0, 60); lanterne(o, .42, -.48, .0, .9, False); gravats(o, 14, 0, -.42, .3, .1, .05, .13)
@objet('statue-allumeur', "Statue de l'allumeur", 'Rue', 2, "Statue du fondateur de la ville, lanterne levée. La lanterne éclaire toute la place.")
def _(o): statue(o)
@objet('statue-brisee', 'Statue brisée', 'Rue', 2, "La même statue coupée en deux, le buste au sol et la lanterne éteinte.", etat='détruit')
def _(o): statue(o, True)
@objet('poteau-directions', 'Poteau de directions', 'Rue', 2, "Poteau de bois avec quatre flèches de couleur, sans texte, et une petite lanterne au sommet.")
def _(o):
    o.p('bloc', '5A371E', 0, 0, .75, .11, .11, 1.5); gravats(o, 7, 0, 0, .14, .14, .08, .15)
    for z, a, c in ((1.30, 12, '2F5F78'), (1.12, 160, '99683B'), (.94, -70, '7A2E2A'), (.76, 60, '2F6A52')): q = Objet(1); q.p('bloc', c, .28, 0, 0, .50, .05, .14).p('toit', c, .58, 0, 0, .14, .05, .10, 0, 90); pose(o, q, 0, 0, z, 0, 0, a)
    lanterne(o, 0, 0, 1.52, .7)
@objet('boite-lettres', 'Boîte aux lettres', 'Rue', 2, "Boîte de fonte rouge sur pied, lettres qui dépassent.")
def _(o): o.p('pan', FER2, 0, 0, .05, .34, .34, .10).p('pan', FER2, 0, 0, .28, .12, .12, .40).p('bloc', '8A2F2A', 0, 0, .72, .38, .32, .52).p('rond', '8A2F2A', 0, 0, .98, .32, .32, .38, 0, 90).p('bloc', FER2, 0, -.165, .88, .24, .02, .045).p('bloc', LAI, 0, -.165, .66, .16, .02, .14); [o.p('bloc', 'E2D9BC', x, -.20, .885, .10, .12, .012, 12, 0, a) for x, a in ((-.05, 10), (.06, -14))]
@objet('bouche-egout', "Bouche d'égout", 'Rue', 2, "Grille de fonte entrouverte d'où sort un peu de suie. Une entrée possible pour les vagues.")
def _(o):
    for i in range(12): x, y = C2(i * T / 12); o.p('bloc', o.r.choice(PI), .38 * x, .38 * y, .02, .17, .20, .08, 0, 0, i * 30)
    o.rond('0F0D12', 0, 0, .0, .62, .03); q = Objet(1); [q.p('bloc', FER2, -.21 + i * .07, 0, 0, .035, 2 * math.sqrt(max(.004, .27 ** 2 - (-.21 + i * .07) ** 2)), .04) for i in range(7)]; [q.p('bloc', FER, .27 * C2(i * T / 12)[0], .27 * C2(i * T / 12)[1], 0, .05, .15, .06, 0, 0, i * 30) for i in range(12)]; pose(o, q, .14, .10, .09, 5, -12, 0); racines(o, 5, -.12, -.12, .03, .45, .07, -135, 80, .3, 6)
@objet('tas-gravats', 'Tas de gravats', 'Rue', 2, "Montagne de pierres, briques et poutres. Bloque la case, mais on peut la fouiller ou la déblayer.", etat='détruit')
def _(o): gravats(o, 60, 0, 0, .22, .20, .10, .24, PI + TU); [o.p('bloc', o.r.choice(PI + TU), o.r.gauss(0, .13), o.r.gauss(0, .12), .20 + .1 * (i % 3), .24, .18, .15, o.r.uniform(-30, 30), o.r.uniform(-30, 30), o.r.uniform(-180, 180)) for i in range(18)]; planche(o, .1, 0, .42, 1.0, .10, .10, 12, 30, 20, '4A2C1A'); planche(o, -.15, .1, .36, .9, .09, .09, -10, -34, 50, '5A371E')
@objet('velo', 'Vélo abandonné', 'Rue', 2, "Vieux vélo appuyé, avec un panier de pain. Tient dans une case et reste facile à lire.")
def _(o):
    q = Objet(1)
    for x in (-.32, .34): [q.p('bloc', '1C2022', x + .20 * C2(i * T / 12)[0], 0, .22 + .20 * C2(i * T / 12)[1], .045, .045, .115, 0, -i * 30) for i in range(12)]; [q.p('bloc', FER, x, 0, .22, .014, .014, .38, 0, i * 45) for i in range(4)]
    P = dict(a=(-.32, 0, .22), b=(-.05, 0, .22), c=(-.12, 0, .52), d=(.22, 0, .54), e=(.34, 0, .22)); [q.barre('8A2F2A', P[a], P[b], .04) for a, b in ('ab', 'bc', 'ac', 'cd', 'bd', 'de')]; q.p('bloc', '4A2C1A', -.14, 0, .59, .20, .11, .05).barre(FER, (.22, 0, .54), (.20, 0, .68), .035); q.barre(FER, (.20, -.18, .70), (.20, .18, .70), .035); q.p('bloc', 'B08A50', .40, 0, .56, .20, .24, .16).p('boule', 'C98B3E', .40, .02, .66, .14, .20, .10).p('boule', '!FFE3A8', .27, 0, .60, .06, .06, .06); pose(o, q, 0, 0, 0, -9)

# --- lumières ---
@objet('reverbere-crosse-eteint', 'Réverbère éteint', 'Lumières', 2, "Le réverbère à crosse quand il est éteint : verre gris et un peu de suie au pied. On le rallume.", etat='abîmé')
def _(o): pose(o, mat_lampe(o), 0, 0, 1.95); lanterne(o, .50, 0, 1.42, 1.75, False); racines(o, 5, 0, 0, .10, .42, .07, 0, 150, .5, 6)
@objet('vasque-feu', 'Vasque de feu', 'Lumières', 2, "Grande vasque de bronze sur trois pieds avec un feu vif. Éclaire loin et fait fondre la cire.")
def _(o):
    for i in range(3): x, y = C2(i * T / 3 + .5); o.barre(FER2, (.34 * x, .34 * y, 0), (.16 * x, .16 * y, .62), .07); o.barre(FER2, (.16 * x, .16 * y, .3), (.0, .0, .3), .04)
    for i in range(12): a = i * T / 12; x, y = C2(a); o.p('bloc', LAI if i % 3 else 'A0702C', .30 * x, .30 * y, .72, .05, .17, .20, 0, 24, math.degrees(a)).p('bloc', FER2, .345 * x, .345 * y, .83, .06, .19, .05, 0, 0, math.degrees(a))
    o.rond('2A1A14', 0, 0, .74, .56, .04); [o.p('bloc', '!FF6A1C' if i % 2 else '4A2C1A', .13 * C2(i * 1.05)[0], .13 * C2(i * 1.05)[1], .80, .30, .08, .08, 0, o.r.uniform(-20, 20), i * 60) for i in range(6)]; [flamme(o, x, y, .80, h) for x, y, h in ((0, 0, .58), (.13, .05, .38), (-.12, .06, .42), (.02, -.13, .36), (-.05, .14, .32))]
@objet('guirlande', 'Guirlande de lampions', 'Lumières', 2, "Deux mâts et une corde de lampions colorés, reste de la dernière fête. Lumière douce sur trois cases.", '3 x 1')
def _(o):
    for s in (-1, 1): o.p('bloc', '5A371E', s * 1.35, 0, .85, .09, .09, 1.7).p('pan', PI[0], s * 1.35, 0, .06, .30, .30, .12)
    f = lambda t: (-1.35 + 2.7 * t, 0, 1.62 - 1.7 * t * (1 - t)); [o.barre('4A3828', f(i / 12), f((i + 1) / 12), .025) for i in range(12)]
    for i, c in enumerate(('!FFB648', '!E8703A', '!FFD27A', '!C8452E', '!FFB648', '!FFD27A', '!E8703A')): x, y, z = f((i + 1) / 8); o.barre(FER2, (x, 0, z), (x, 0, z - .10), .015); o.p('pan', c, x, 0, z - .22, .19, .19, .20).p('pan', FER2, x, 0, z - .11, .12, .12, .03).p('pan', FER2, x, 0, z - .33, .12, .12, .03)
@objet('projecteur', 'Projecteur de rue', 'Lumières', 2, "Grosse lampe à lentille sur trépied, orientable. Elle éclaire une ligne entière de cases.")
def _(o):
    for i in range(3): x, y = C2(i * T / 3 + .52); o.barre('5A371E', (.38 * x, .38 * y, 0), (.04 * x, .04 * y, .80), .065)
    o.p('pan', LAI, 0, 0, .82, .16, .16, .10); q = Objet(1); q.p('rond', FER, 0, .05, 0, .42, .42, .40, 90).p('rond', FER2, 0, .28, 0, .32, .32, .08, 90).p('rond', LAI, 0, -.17, 0, .50, .50, .07, 90).p('rond', '!FFE3A8', 0, -.20, 0, .40, .40, .05, 90); [q.p('bloc', FER2, s * .13, -.21, 0, .02, .05, .42) for s in (-1, 1)]; q.p('bloc', FER2, 0, .06, .25, .05, .24, .06); [q.barre(LAI, (s * .26, .03, 0), (s * .26, .03, -.24), .04) for s in (-1, 1)]; pose(o, q, 0, 0, 1.10, 8)

# --- barricades ---
def palissade(o, casse=False):
    for i in range(6):
        x = -.42 + i * .168; h = 1.25 + o.r.uniform(-.08, .08); t = 0
        if casse and i in (2, 3, 4): h = (.55, .32, .7)[i - 2]; t = (0, 6, 14)[i - 2]
        o.p('rond', o.r.choice(BO), x, 0, h / 2, .165, .165, h, t); (not casse or i not in (2, 3)) and o.p('pointe', 'C9A877', x, -math.sin(R3(t)) * h, h + .09, .165, .165, .20, t)
    if casse: planche(o, -.28, .11, .88, .42, .06, .12, 0, 8); planche(o, .1, .11, .30, .95, .06, .12, 0, -6); [o.p('rond', BO[i], -.1 + i * .2, -.36, .08, .15, .15, .75, 88, 0, 50 - i * 60) for i in range(2)]; racines(o, 3, .05, -.1, .05, .5, .07, -90, 50, .3, 6)
    else: [planche(o, 0, .11, z, 1.0, .06, .12) for z in (.35, .92)]; [o.p('bloc', 'C9A877', x, .0, z, .05, .24, .14) for x in (-.33, .33) for z in (.35, .92)]
@objet('palissade', 'Palissade de rondins', 'Barricades', 2, "Rondins taillés en pointe, liés par des cordes. Un mur que les survivants peuvent construire.")
def _(o): palissade(o)
@objet('palissade-forcee', 'Palissade enfoncée', 'Barricades', 2, "La même palissade ouverte par la horde, rondins brisés au sol.", etat='détruit')
def _(o): palissade(o, True)
@objet('poste-guet', 'Poste de guet', 'Barricades', 2, "Petite tour de bois avec échelle, parapet et projecteur. Un héros y voit et tire plus loin.", '2 x 2')
def _(o):
    for x in (-.62, .62):
        for y in (-.62, .62): o.p('bloc', '5A371E', x, y, .95, .13, .13, 1.9)
    for s in (-1, 1): o.p('bloc', '6B4224', 0, s * .62, .62, 1.55, .06, .10, 0, 40).p('bloc', '6B4224', s * .62, 0, .62, .06, 1.55, .10, 40)
    [planche(o, 0, -.68 + i * .17, 1.24, 1.5, .16, .06) for i in range(9)]; [planche(o, 0, .68, 1.42 + k * .16, 1.4, .05, .14) for k in range(2)]; [planche(o, s * .68, 0, 1.42 + k * .16, .05, 1.4, .14) for s in (-1, 1) for k in range(2)]; planche(o, -.35, -.68, 1.42, .66, .05, .14); planche(o, -.35, -.68, 1.58, .66, .05, .14)
    [o.barre('99683B', (.18 + k * .32, -.98, 0), (.18 + k * .32, -.72, 1.50), .06) for k in range(2)]; [o.p('bloc', '99683B', .34, -.95 + i * .045, .2 + i * .25, .36, .05, .05) for i in range(5)]
    for s in (-1, 1): [o.p('bloc', ['5F5038', '6E5E40'][i % 2], -.72 + i * .206, s * .40, 2.12, .20, .92, .05, s * -24) for i in range(8)]
    lanterne(o, -.42, -.40, 1.28, 1.0); o.p('boule', '8F8058', .1, .45, 1.36, .40, .28, .2)
@objet('piege-clous', 'Planche à clous', 'Barricades', 2, "Piège bas : planches hérissées de pointes de fer. Ralentit la horde sans cacher la case.")
def _(o): [planche(o, 0, -.27 + i * .18, .04, .88, .165, .05, 0, 0, 0, j=3) for i in range(4)]; [o.p('toit', FER if (i + j) % 2 else 'A9B4B8', -.36 + i * .12, -.27 + j * .18, .13, .035, .035, .16, o.r.uniform(-9, 9), o.r.uniform(-9, 9)) for i in range(7) for j in range(4)]
@objet('barricade-tonneaux', 'Barricade de tonneaux', 'Barricades', 2, "Quatre tonneaux couchés et calés, planche en travers. Peut rouler sur la horde si on enlève la cale.", '2 x 1')
def _(o):
    q = Objet(3)
    for i in range(10):
        a = i * T / 10; x, y = C2(a)
        for z, R, t in ((.12, .22, 9), (.34, .25, 0), (.56, .22, -9)): q.p('bloc', BO[(i * 3) % 4], R * x, R * y, z, .05, .155, .24, 0, t, math.degrees(a))
        for z, R in ((.05, .235), (.23, .262), (.45, .262), (.63, .235)): q.p('bloc', FER, R * x, R * y, z, .03, .165, .045, 0, 0, math.degrees(a))
    q.rond('6B4224', 0, 0, .04, .40, .03).rond('6B4224', 0, 0, .61, .40, .03); [pose(o, q, x, .34, z, 90, 0, 0) for x, z in ((-.56, .27), (0, .27), (.56, .27), (-.28, .72))]; planche(o, .1, -.40, .34, 1.5, .05, .13, 0, 6); [o.p('toit', '6B4224', x, -.05, .06, .16, .5, .12) for x in (-.86, .86)]

# --- maisons ---
@objet('armoire-bois', 'Armoire peinte', 'Maisons', 2, "Grande armoire bleue à motifs dorés. On peut la fouiller, s'y cacher ou la pousser devant une porte.")
def _(o):
    C = '35607A'; o.p('bloc', C, 0, .10, .82, .86, .46, 1.46).p('bloc', '28475C', 0, .08, .06, .92, .52, .12).p('bloc', '28475C', 0, .08, 1.58, .96, .56, .09).p('bloc', '28475C', 0, .10, 1.67, .7, .4, .09)
    for s in (-1, 1): o.p('bloc', '3E6E8A', s * .21, -.14, .88, .39, .04, 1.26); [o.p('bloc', '28475C', s * .21, -.165, z, .28, .02, h) for z, h in ((1.18, .50), (.55, .46))]; o.p('boule', LAI, s * .05, -.18, .86, .055, .05, .055); [o.p('pan', 'C08A35', s * .21 + .05 * C2(i * T / 6)[0], -.18, 1.18 + .05 * C2(i * T / 6)[1], .05, .05, .02, 90) for i in range(6)]
@objet('armoire-ouverte', 'Armoire vidée', 'Maisons', 2, "La même armoire ouverte et retournée, vêtements au sol.", etat='abîmé')
def _(o):
    C = '35607A'; o.p('bloc', C, 0, .30, .82, .86, .05, 1.46).p('bloc', '1A1410', 0, .26, .82, .78, .02, 1.4); [o.p('bloc', C, s * .41, .10, .82, .05, .46, 1.46) for s in (-1, 1)]; o.p('bloc', '28475C', 0, .08, .06, .92, .52, .12).p('bloc', '28475C', 0, .08, 1.58, .96, .56, .09); o.p('bloc', '3E6E8A', -.58, -.26, .84, .39, .04, 1.24, 0, 0, 58); q = Objet(1); q.p('bloc', '3E6E8A', .20, 0, 0, .39, .04, 1.24); pose(o, q, .40, -.14, .78, 0, 9, -100); planche(o, 0, .1, .9, .76, .4, .04, 0, 12)
    [o.p('bloc', c, x, y, .04 + i * .012, .30, .22, .07, o.r.uniform(-8, 8), o.r.uniform(-8, 8), o.r.uniform(-90, 90)) for i, (x, y, c) in enumerate(((-.1, -.35, '7A2E3A'), (.12, -.42, 'B98A35'), (-.25, -.2, '4F7F6A'), (.1, .0, 'CFC4A8')))]
@objet('commode', 'Commode', 'Maisons', 2, "Commode à trois tiroirs, avec une lampe, un cadre et un vase.")
def _(o): o.p('bloc', '6B4224', 0, .10, .40, .86, .42, .70).p('bloc', '5A371E', 0, .08, .78, .94, .50, .07); [o.p('bloc', '8A5A32', 0, -.125, .18 + k * .22, .76, .04, .19) for k in range(3)]; [o.p('boule', LAI, s * .2, -.16, .18 + k * .22, .05, .05, .05) for s in (-1, 1) for k in range(3)]; lanterne(o, -.26, .08, .82, .85); o.p('bloc', LAI, .12, .18, .97, .24, .03, .28, -10).p('bloc', '6F8E8C', .12, .162, .97, .18, .03, .22, -10); o.p('boule', '8A2F2A', .35, .05, .89, .14, .14, .16); [o.p('pan', '6E7A2E', .35 + .05 * C2(i * 1.6)[0], .05 + .05 * C2(i * 1.6)[1], 1.04, .10, .05, .012, 0, 60, i * 90) for i in range(4)]
@objet('fauteuil', 'Fauteuil de velours', 'Maisons', 2, "Gros fauteuil rouge à oreilles, un peu râpé, avec un coussin et un livre.")
def _(o): R = '7A2E3A'; o.p('bloc', R, 0, .02, .24, .62, .56, .22).p('bloc', '8F3A46', 0, -.04, .39, .46, .48, .13).p('bloc', R, 0, .28, .62, .62, .16, .70, -8).p('bloc', '8F3A46', 0, .19, .62, .42, .08, .46, -8); [o.p('bloc', R, s * .30, -.02, .40, .15, .58, .34).p('rond', R, s * .30, -.02, .58, .18, .18, .58, 90).p('bloc', R, s * .29, .19, .78, .11, .22, .34) for s in (-1, 1)]; [o.p('bloc', '5A371E', a * .25, b * .22, .06, .07, .07, .13) for a in (-1, 1) for b in (-1, 1)]; o.p('bloc', 'B98A35', -.05, .10, .55, .30, .10, .26, -22, 0, 12).p('bloc', '35607A', .1, -.12, .475, .17, .13, .04, 0, 0, 24)
@objet('horloge', 'Grande horloge', 'Maisons', 2, "Horloge de parquet arrêtée à minuit moins dix, balancier de laiton.")
def _(o):
    o.p('bloc', '5A371E', 0, .12, .12, .48, .36, .24).p('bloc', '6B4224', 0, .13, .70, .34, .28, .95).p('bloc', '5A371E', 0, .12, 1.40, .48, .36, .48).p('toit', '5A371E', 0, .12, 1.72, .5, .36, .18).p('boule', LAI, 0, .12, 1.84, .08, .08, .1).p('bloc', '1A1410', 0, -.015, .72, .20, .02, .72).p('rond', LAI, 0, -.04, .50, .15, .15, .02, 90).p('bloc', LAI, 0, -.03, .75, .025, .02, .5).p('rond', 'E6DDC4', 0, -.065, 1.40, .36, .36, .03, 90).p('rond', LAI, 0, -.055, 1.40, .41, .41, .03, 90); o.barre(FER2, (0, -.09, 1.40), (0, -.09, 1.52), .025); o.barre(FER2, (0, -.09, 1.40), (-.07, -.09, 1.54), .018)
    [o.p('bloc', FER2, .145 * C2(i * T / 12)[0], -.085, 1.40 + .145 * C2(i * T / 12)[1], .018, .01, .018) for i in range(12)]
@objet('poele', 'Poêle de fonte', 'Maisons', 2, "Poêle ventru allumé, tuyau et bouilloire. Chaleur et petite lumière.")
def _(o): [o.barre(FER2, (.16 * C2(i * T / 4 + .8)[0], .16 * C2(i * T / 4 + .8)[1], .2), (.24 * C2(i * T / 4 + .8)[0], .24 * C2(i * T / 4 + .8)[1], 0), .06) for i in range(4)]; o.p('pan', FER2, 0, 0, .22, .52, .52, .08).p('pan', FER, 0, 0, .40, .48, .48, .32).p('pan', FER, 0, 0, .60, .54, .54, .12).p('pan', FER2, 0, 0, .69, .58, .58, .07).p('bloc', FER2, 0, -.22, .42, .22, .05, .20).p('bloc', '!FF8A24', 0, -.25, .42, .15, .02, .12); [o.p('bloc', FER2, -.045 + i * .045, -.262, .42, .012, .015, .13) for i in range(3)]; o.p('rond', FER2, 0, .10, 1.15, .13, .13, .92).p('rond', FER, 0, .10, 1.10, .16, .16, .05).p('rond', FER2, 0, .26, 1.58, .13, .13, .42, 90); o.p('boule', LAI, -.05, -.10, .81, .20, .20, .17).p('anneau', FER2, -.05, -.10, .92, .13, .13, .1, 90); o.barre(LAI, (.02, -.12, .82), (.12, -.16, .88), .03)
@objet('baignoire', 'Baignoire à pieds', 'Maisons', 2, "Baignoire émaillée sur pieds de laiton, remplie d'eau noire. Une réserve d'eau, ou pire.", '1 x 2')
def _(o):
    for i in range(16): a = i * T / 16; x, y = .32 * C2(a)[0], .64 * C2(a)[1]; n = math.degrees(math.atan2(y / .41, x / .1)); w = .17 + .10 * abs(C2(a)[0]); [o.p('bloc', c, x * k, y * k, z, .05, w * k, h, 0, 12, n) for c, k, z, h in (('DDD6C2', .92, .28, .26), ('E6E0CE', 1.0, .50, .22), ('CFC7B0', 1.06, .62, .06))]
    o.p('pan', 'CFC7B0', 0, 0, .17, .52, 1.05, .06).p('pan', '1A2A30', 0, 0, .50, .58, 1.18, .02); [o.p('boule', LAI, a * .20, b * .40, .07, .11, .13, .16) for a in (-1, 1) for b in (-1, 1)]; o.barre(LAI, (0, .72, .0), (0, .72, .86), .05); o.barre(LAI, (0, .72, .86), (0, .52, .82), .045); [o.p('bloc', LAI, s * .08, .72, .80, .09, .03, .03) for s in (-1, 1)]
@objet('cuisine', 'Coin cuisine', 'Maisons', 2, "Plan de travail, évier de pierre, marmites, casseroles pendues et couteaux. Sert aussi au café.", '2 x 1')
def _(o):
    [planche(o, -.6 + i * .30, -.12, .28, .285, .05, .50, c=['7A8A6A', '6E7E60', '84946F'][i % 3], j=.5) for i in range(5)]; o.p('bloc', '5A371E', 0, .12, .28, 1.5, .44, .52).p('bloc', '99683B', -.25, .08, .59, 1.05, .56, .08).p('bloc', PI[0], .52, .08, .57, .50, .56, .14).p('bloc', '26545E', .52, .06, .645, .34, .34, .01).barre(LAI, (.52, .30, .62), (.52, .30, .84), .04); o.barre(LAI, (.52, .30, .84), (.52, .12, .82), .035)
    o.rond(FER2, -.55, .08, .63, .30, .20).rond(FER, -.55, .08, .83, .32, .03).p('boule', LAI, -.55, .08, .88, .05, .05, .05).rond('B8472E', -.20, .15, .63, .15, .12); [o.p('boule', c, x, -.05, .67, .09, .09, .08) for x, c in ((-.18, 'D08A35'), (-.07, '7A8A3A'), (.02, 'B8472E'))]; planche(o, 0, .36, 1.32, 1.5, .06, .10); [o.p('bloc', '5A371E', x, .37, .68, .07, .06, 1.34) for x in (-.70, .70)]
    for i, (x, k) in enumerate(((-.55, .22), (-.2, .18), (.12, .15), (.42, .2))): o.barre(FER, (x, .30, 1.30), (x, .30, 1.10), .02); o.p('rond', LAI if i % 2 else FER, x, .31, 1.10 - k / 2, k, k, .07, 90)
@objet('billard', 'Table de billard', 'Maisons', 2, "Billard à tapis vert avec billes et queues. Large couverture pour l'étage du café.", '2 x 1')
def _(o): o.p('bloc', '5A371E', 0, 0, .42, 1.60, .88, .16).p('bloc', '2F6A52', 0, 0, .51, 1.44, .72, .03); [o.p('bloc', '6B4224', 0, s * .40, .54, 1.64, .11, .09).p('bloc', '6B4224', s * .77, 0, .54, .11, .90, .09) for s in (-1, 1)]; [o.p('bloc', '4A2C1A', a * .66, b * .32, .17, .16, .16, .34) for a in (-1, 1) for b in (-1, 1)]; [o.p('boule', c, x, y, .56, .07, .07, .07) for x, y, c in ((-.3, .1, 'E6DDC4'), (.3, -.05, 'B8472E'), (.38, 0, 'D9A441'), (.38, -.1, '35607A'), (.46, -.05, '1C2022'), (.1, .2, '7A2E3A'))]; o.barre('C9A877', (-.70, -.2, .60), (.15, .05, .58), .03); o.barre('C9A877', (.75, -.48, .02), (.66, -.44, 1.05), .03)
@objet('tapis', 'Tapis usé', 'Maisons', 2, "Tapis rouge et or troué, à poser sous les meubles. Ne gêne pas les déplacements.", '2 x 1')
def _(o): o.p('bloc', '7A2E3A', 0, 0, .012, 1.7, .86, .02).p('bloc', 'B98A35', 0, 0, .016, 1.5, .68, .02).p('bloc', '6A2632', 0, 0, .02, 1.42, .60, .02); [o.p('pan', c, x, 0, .024 + k * .004, .34 - k * .1, .34 - k * .1, .02) for x in (-.45, 0, .45) for k, c in enumerate(('B98A35', '35607A', 'CFC4A8'))]; [o.p('bloc', 'CFC4A8', s * .89, -.40 + i * .08, .01, .09, .025, .012, 0, 0, o.r.uniform(-15, 15)) for s in (-1, 1) for i in range(11)]

# --- dépôt et atelier ---
@objet('pompe-huile', 'Pompe à huile', 'Dépôt et atelier', 2, "Pompe ancienne à cuve de verre pleine d'huile dorée. Donne de l'huile pour les combinaisons, et explose si on la frappe.")
def _(o): o.p('bloc', PI[1], 0, 0, .06, .60, .50, .12).p('bloc', '8A2F2A', 0, 0, .55, .38, .32, .86).p('bloc', '6E2622', 0, 0, 1.0, .44, .38, .06).p('rond', '!E9A44E', 0, 0, 1.20, .26, .26, .34).p('pan', LAI, 0, 0, 1.39, .34, .34, .05).p('boule', LAI, 0, 0, 1.46, .14, .14, .12).p('rond', 'E6DDC4', 0, -.165, .74, .24, .24, .03, 90); [o.barre(LAI, (.145 * C2(i * T / 4)[0], .145 * C2(i * T / 4)[1], 1.03), (.145 * C2(i * T / 4)[0], .145 * C2(i * T / 4)[1], 1.38), .025) for i in range(4)]; o.barre(FER2, (0, -.19, .74), (.06, -.19, .81), .02); P = [(.20, 0, .82), (.36, -.04, .70), (.40, -.06, .40), (.32, -.08, .20), (.22, -.10, .34), (.21, -.10, .52)]; [o.barre('1C2022', P[i], P[i + 1], .045) for i in range(5)]; o.p('bloc', LAI, .22, -.10, .58, .05, .06, .16)
@objet('pile-pneus', 'Pile de pneus', 'Dépôt et atelier', 2, "Pneus empilés et un autre appuyé. Couverture souple, brûle longtemps.")
def _(o):
    def pneu(x, y, z, rx=0, ry=0): q = Objet(1); q.p('anneau', '1C2022', 0, 0, 0, .44, .44, .95); [q.p('bloc', '2A2E30', .265 * C2(i * T / 12)[0], .265 * C2(i * T / 12)[1], 0, .03, .07, .15, 0, 0, i * 30) for i in range(12)]; pose(o, q, x, y, z, rx, ry)
    [pneu(-.12 + o.r.uniform(-.03, .03), .1 + o.r.uniform(-.03, .03), .08 + k * .155) for k in range(4)]; pneu(.30, -.22, .27, 74, 24)
@objet('moteur-palan', 'Moteur au palan', 'Dépôt et atelier', 2, "Portique de bois avec chaîne et gros moteur suspendu. La pièce qui manque au bus-phare.", '2 x 1')
def _(o):
    for s in (-1, 1): [o.barre('5A371E', (s * .72, t * .36, 0), (s * .62, 0, 1.68), .10) for t in (-1, 1)]; o.p('bloc', '5A371E', s * .70, 0, .42, .07, .50, .08)
    o.p('bloc', '4A2C1A', 0, 0, 1.70, 1.60, .14, .14).p('rond', FER, 0, 0, 1.56, .18, .18, .10, 90); [o.p('anneau', FER2, 0, 0, 1.46 - i * .08, .07, .05, .07, 90, 0, 90 * (i % 2)) for i in range(5)]
    o.p('bloc', FER, 0, 0, .82, .56, .34, .34).p('bloc', FER2, 0, 0, 1.02, .48, .26, .08); [o.p('rond', LAI, -.18 + i * .12, 0, 1.09, .08, .08, .10) for i in range(4)]; o.p('rond', FER2, .33, 0, .80, .30, .30, .07, 0, 90).p('rond', LAI, .37, 0, .80, .12, .12, .05, 0, 90); [o.barre('8A4A2A', (-.20 + i * .13, -.17, .86), (-.24 + i * .13, -.28, .62), .05) for i in range(4)]; o.p('bloc', FER2, 0, 0, .60, .40, .24, .10); o.p('bloc', '1A1410', 0, 0, .008, .50, .36, .012)
@objet('etabli-atelier', "Établi d'atelier", 'Dépôt et atelier', 2, "Établi avec étau, outils accrochés au panneau et bidon. Sert à réparer et à combiner les armes.", '2 x 1')
def _(o):
    [planche(o, 0, -.16 + i * .17, .62, 1.55, .165, .08) for i in range(3)]; [o.p('bloc', '5A371E', a * .66, y, .29, .12, .12, .58) for a in (-1, 1) for y in (-.16, .18)]; planche(o, 0, 0, .16, 1.3, .42, .05); o.p('bloc', '5F5038', 0, .30, 1.08, 1.5, .05, .78); [o.p('bloc', '5A371E', 0, .28, z, 1.56, .08, .07) for z in (.70, 1.46)]
    o.p('bloc', FER, -.50, -.12, .73, .18, .16, .14).p('bloc', FER2, -.50, -.24, .77, .20, .05, .16); o.barre(FER, (-.50, -.24, .74), (-.50, -.40, .74), .04); o.barre(FER, (-.58, -.38, .74), (-.42, -.38, .74), .025)
    for x, h, t in ((-.55, .34, 0), (-.36, .30, 1), (-.14, .38, 2), (.08, .28, 0), (.28, .34, 3)): o.p('bloc', BO[t], x, .25, 1.12, .045, .04, h); o.p('bloc', FER, x, .24, 1.12 + h / 2, (.17, .06, .13, .10)[t], .05, (.08, .16, .05, .12)[t])
    o.p('anneau', '1C2022', .56, .25, 1.12, .26, .26, .3, 90).p('bloc', '8A2F2A', .52, .05, .78, .20, .14, .24).p('bloc', LAI, .52, .05, .92, .06, .06, .05).p('bloc', '8A5A32', .05, -.1, .69, .30, .10, .04, 0, 0, 14).p('bloc', FER, .18, -.08, .72, .12, .04, .03, 0, 0, 60); [caisse(o, -.3, .02, .19, .34, .28, .22, 5), o.p('rond', FER, .30, .0, .32, .22, .22, .26)]
@objet('bidons', 'Fûts et bidons', 'Dépôt et atelier', 2, "Trois fûts de tôle et des bidons, un couché qui a coulé. Prennent feu.")
def _(o):
    for x, y, c in ((-.20, .14, '35607A'), (.22, .18, '8A4A2A')): o.rond(c, x, y, 0, .38, .60); [o.rond(FER, x, y, z, .41, .035) for z in (.02, .20, .40, .57)]; o.rond(FER2, x + .08, y, .60, .07, .03)
    o.p('rond', '4F7F6A', -.05, -.26, .18, .36, .36, .56, 0, 90, 14); [o.p('rond', FER, -.05 + t * C2(R3(14))[0], -.26 + t * C2(R3(14))[1], .18, .39, .39, .035, 0, 90, 14) for t in (-.25, 0, .25)]; o.p('pan', '1A1410', .30, -.32, .008, .40, .26, .012).p('bloc', '8A2F2A', .40, -.12, .13, .20, .12, .26, 0, 0, 20).p('bloc', LAI, .37, -.13, .28, .05, .05, .05)
@objet('chariot-outils', 'Chariot à outils', 'Dépôt et atelier', 2, "Servante rouge à roulettes, tiroirs ouverts et clés. À fouiller.")
def _(o): R = '8A2F2A'; o.p('bloc', R, 0, .05, .42, .62, .38, .60).p('bloc', '6E2622', 0, .05, .74, .68, .44, .05); [o.p('bloc', '9A3A32', 0, -.15 - (.12 if k == 1 else 0), .22 + k * .19, .56, .06 + (.24 if k == 1 else 0), .16).p('bloc', LAI, 0, -.20 - (.24 if k == 1 else 0), .25 + k * .19, .24, .03, .03) for k in range(3)]; [o.p('rond', '1C2022', a * .24, b * .14 + .05, .06, .12, .12, .05, 0, 90) for a in (-1, 1) for b in (-1, 1)]; [o.p('bloc', c, x, y, .79, l, .04, .04, 0, 0, a) for x, y, l, a, c in ((-.15, .05, .30, 20, FER), (.10, .12, .24, -30, 'A9B4B8'), (.16, -.04, .18, 70, BO[0]))]; o.barre(FER, (-.36, -.1, .66), (-.36, .2, .66), .035)
@objet('vannes', 'Tuyaux et vannes', 'Dépôt et atelier', 2, "Mur de tuyaux de cuivre avec deux volants rouges et un manomètre. Il faut fermer ces vannes contre la Chaudière.", '2 x 1')
def _(o):
    CU = ['8A4A2A', '9A5A34', '7A4026']; [o.p('rond', CU[k], 0, .20, z, .15, .15, 1.9, 0, 90) for k, z in enumerate((.35, .80, 1.25))]; [o.p('rond', CU[(i + 1) % 3], x, .20, .8, .14, .14, 1.6) for i, x in enumerate((-.70, .0, .66))]; [o.p('rond', LAI, x, .20, z, .21, .21, .08, 0, 90) for x in (-.85, -.45, .32, .85) for z in (.35, 1.25)]; [o.p('boule', CU[0], x, .20, z, .22, .22, .22) for x in (-.70, 0, .66) for z in (.35, .80, 1.25)]
    for x, z in ((-.36, .80), (.36, .35)): o.barre(LAI, (x, .20, z), (x, -.06, z), .05); [o.p('bloc', '8A2F2A', x + .16 * C2(i * T / 10)[0], -.07, z + .16 * C2(i * T / 10)[1], .045, .05, .11, 0, -i * 36) for i in range(10)]; [o.p('bloc', '8A2F2A', x, -.07, z, .03, .03, .30, 0, i * 60) for i in range(3)]; o.p('boule', LAI, x, -.09, z, .07, .05, .07)
    o.p('rond', LAI, .33, .06, 1.0, .28, .28, .10, 90).p('rond', 'E6DDC4', .33, .005, 1.0, .22, .22, .02, 90); o.barre('8A2F2A', (.33, -.01, 1.0), (.39, -.01, 1.07), .018); o.p('bloc', PI[1], 0, .2, .05, 1.9, .4, .10)
