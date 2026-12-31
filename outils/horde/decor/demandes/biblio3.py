"""Bibliothèque de décors, lot 3 : école, halle, canal, Grand Foyer, suie géante, végétation et objets de mission."""
from biblio2 import *
def lueur(o, x, y, z, k=1): o.rond('!FFD27A', x, y, z + .02 * k, .15 * k, .19 * k).rond('B98A5A', x, y, z + .21 * k, .12 * k, .05 * k).rond('B98A5A', x, y, z, .17 * k, .02 * k)
# --- école ---
@objet('bibliotheque', 'Bibliothèque', 'École', 3, "Grande bibliothèque remplie de livres de couleur, avec une petite échelle.", '2 x 1')
def _(o):
    r = o.r; [o.p('bloc', '5A371E', s * .93, .2, .80, .07, .32, 1.6) for s in (-1, 0, 1)]; o.p('bloc', '4A2C1A', 0, .34, .80, 1.84, .04, 1.56).p('bloc', '5A371E', 0, .2, 1.62, 2.0, .38, .07); [planche(o, 0, .2, .08 + k * .385, 1.84, .30, .05) for k in range(4)]
    for k in range(4):
        for s in (-1, 1):
            x = -.88 if s < 0 else .06
            while x < (-.10 if s < 0 else .84): e, h = r.uniform(.05, .085), r.uniform(.20, .29); o.p('bloc', r.choice(['7A2E2A', '35607A', '3F6B4A', 'B98A35', '5B4636', '8A5A32', '6A4A7A']), x + e / 2, .16, .105 + k * .385 + h / 2, e - .008, .19, h, 0, r.choice([0, 0, 0, 6])); x += e + (.05 if r.random() < .12 else 0)
    [o.barre('99683B', (x, -.30, 0), (x, .02, 1.50), .05) for x in (.25, .55)]; [o.p('bloc', '99683B', .40, -.26 + i * .053, .2 + i * .25, .30, .045, .045) for i in range(5)]
@objet('globe', 'Globe terrestre', 'École', 3, "Globe sur pied de bois, continents verts. Repère de la salle du maître.")
def _(o):
    o.p('pan', '5A371E', 0, 0, .05, .50, .50, .08).p('rond', '6B4224', 0, 0, .28, .10, .10, .42).p('boule', '35607A', 0, 0, .82, .58, .58, .58); [o.p('boule', c, .20 * math.cos(a) * math.cos(b), .20 * math.sin(a) * math.cos(b), .82 + .20 * math.sin(b), .26, .26, t) for a, b, t, c in ((-1.4, .3, .22, '6E7A2E'), (-.4, -.2, .26, '8A8A34'), (-2.4, -.3, .2, '6E7A2E'), (.8, .4, .24, '55662A'), (2.2, .1, .28, '8A8A34'))]
    for i in range(9): a = R3(-70 + i * 40 / 2.2); b = R3(-70 + (i + 1) * 40 / 2.2); o.barre(LAI, (.35 * math.cos(a), 0, .82 + .35 * math.sin(a)), (.35 * math.cos(b), 0, .82 + .35 * math.sin(b)), .04)
@objet('casiers', "Casiers d'écolier", 'École', 3, "Rangée de casiers verts, l'un ouvert avec un cartable. À fouiller.")
def _(o):
    o.p('bloc', '2A4A40', 0, .10, .74, .94, .42, 1.44); C = ['4F7F6A', '44705D']
    for i in range(3):
        for k in range(2):
            x, z = -.305 + i * .305, .38 + k * .70
            if (i, k) == (1, 0): o.p('bloc', '1A1410', x, -.115, z, .27, .02, .64).p('bloc', C[0], x - .16, -.24, z, .03, .27, .64).p('bloc', '8A4A2A', x, -.14, .20, .20, .12, .24).p('bloc', LAI, x, -.21, .20, .05, .02, .05); continue
            o.p('bloc', C[(i + k) % 2], x, -.125, z, .285, .04, .66); [o.p('bloc', '2A4A40', x, -.148, z + .16 + j * .045, .15, .01, .018) for j in range(3)]; o.p('boule', LAI, x + .10, -.16, z - .05, .04, .04, .04)
@objet('portemanteaux', 'Portemanteaux', 'École', 3, "Barre de crochets avec manteaux et cartables d'enfants, au-dessus d'un banc.", '2 x 1')
def _(o):
    [o.p('bloc', '5A371E', x, .30, .62, .08, .08, 1.24) for x in (-.85, .85)]; planche(o, 0, .27, 1.18, 1.8, .06, .14); [planche(o, 0, -.02 + i * .14, .32, 1.7, .13, .05) for i in range(2)]; [o.p('bloc', '5A371E', x, .05, .15, .08, .26, .30) for x in (-.7, 0, .7)]
    for i, c in enumerate(('7A2E3A', '35607A', 'B98A35', None, '4F7F6A')): x = -.66 + i * .33; o.p('bloc', LAI, x, .20, 1.16, .04, .10, .04); c and [o.p('bloc', c, x, .19, .92, .23, .10, .44), o.p('boule', c, x, .18, 1.12, .20, .12, .12), [o.p('bloc', c, x + s * .13, .17, .92, .06, .09, .34, 0, -s * 8) for s in (-1, 1)]]
    o.p('bloc', '8A4A2A', .33, .0, .47, .26, .14, .24).p('bloc', LAI, .33, -.08, .48, .06, .02, .06)
@objet('cloche-ecole', "Cloche d'école", 'École', 3, "Cloche de bronze sous un petit portique. La sonner attire toute la horde : un appât puissant.")
def _(o): [o.p('bloc', '5A371E', s * .36, 0, .66, .11, .11, 1.32) for s in (-1, 1)]; [o.barre('6B4224', (s * .36, t * .28, 0), (s * .36, 0, .5), .07) for s in (-1, 1) for t in (-1, 1)]; o.p('bloc', '4A2C1A', 0, 0, 1.34, .92, .12, .11); [o.p('bloc', o.r.choice(TU), -.40 + i * .2, s * .13, 1.50, .19, .32, .045, s * -36) for s in (-1, 1) for i in range(5)]; o.p('pan', LAI, 0, 0, 1.24, .10, .10, .12); [o.p('pan', c, 0, 0, z, d, d, h) for c, z, d, h in (('B98A35', 1.13, .24, .12), (LAI, .99, .32, .18), ('B98A35', .86, .40, .10), (LAI, .79, .48, .06))]; o.p('boule', FER2, 0, 0, .75, .10, .10, .10); o.barre('C9A877', (.04, -.05, .74), (.10, -.12, .30), .03)
@objet('balancoire', 'Balançoire', 'École', 3, "Portique de bois à deux balançoires, l'une a perdu sa corde. Cour de l'école.", '2 x 1')
def _(o):
    for s in (-1, 1): [o.barre('2F5F78', (s * .92, t * .42, 0), (s * .82, 0, 1.42), .09) for t in (-1, 1)]
    o.p('rond', '7A2E2A', 0, 0, 1.44, .12, .12, 1.8, 0, 90); [o.barre('C9A877', (x, 0, 1.42), (x, -.10, .46), .025) for x in (-.56, -.26)]; o.p('bloc', '99683B', -.41, -.10, .44, .40, .20, .045); o.barre('C9A877', (.26, 0, 1.42), (.30, .06, .30), .025); o.p('bloc', '99683B', .40, .08, .18, .40, .20, .045, 0, 32); gravats(o, 6, 0, -.1, .4, .1, .05, .09)
@objet('marelle', 'Marelle à la craie', 'École', 3, "Marelle dessinée au sol avec un caillou. Un décor plat qui ne gêne pas les cases.", '1 x 3')
def _(o):
    CR = ['D9CFB4', '9CC0C4', 'D9A08A']; n = 0
    def case(x, y, c): [o.p('bloc', c, x + a * .19, y + b * .19, .008, w, h, .012, 0, 0, o.r.uniform(-2, 2)) for a, b, w, h in ((-1, 0, .03, .40), (1, 0, .03, .40), (0, -1, .40, .03), (0, 1, .40, .03))]
    for y, xs in ((-1.15, (0,)), (-.75, (0,)), (-.35, (-.2, .2)), (.05, (0,)), (.45, (-.2, .2)), (.85, (0,))):
        for x in xs: case(x, y, CR[n % 3]); n += 1; [o.p('bloc', CR[n % 3], x - .05 + j * .05, y, .008, .02, .14, .012) for j in range(1 + n % 3)]
    [o.p('bloc', CR[1], .30 * C2(i * math.pi / 8)[0], 1.08 + .26 * C2(i * math.pi / 8)[1], .008, .03, .12, .012, 0, 0, math.degrees(i * math.pi / 8)) for i in range(9)]; o.p('boule', PI[2], .06, .02, .04, .12, .10, .07)
@objet('cheval-bois', 'Cheval à bascule', 'École', 3, "Petit cheval de bois peint, abandonné. Un détail qui raconte l'histoire du quartier.")
def _(o):
    for s in (-1, 1): [o.p('bloc', '7A2E2A', -.36 + i * .12, s * .15, .035 + .10 * ((i - 3) / 3) ** 2, .135, .05, .05, 0, -(i - 3) * 9) for i in range(7)]; [o.barre('E2CFA0', (x, s * .10, .40), (x * 1.25, s * .15, .06), .07) for x in (-.20, .18)]
    o.p('boule', 'E2CFA0', 0, 0, .45, .56, .26, .26).p('bloc', '35607A', 0, 0, .56, .24, .27, .07).p('bloc', '7A2E2A', 0, 0, .60, .18, .20, .04); o.p('bloc', 'E2CFA0', .28, 0, .62, .15, .13, .36, 0, 28).p('bloc', 'E2CFA0', .41, 0, .76, .28, .12, .13, 0, 24); [o.p('toit', 'E2CFA0', .32, s * .04, .87, .05, .04, .09) for s in (-1, 1)]; [o.p('bloc', '6B4224', .20 - i * .03, 0, .78 - i * .08, .10, .05, .10, 0, 28) for i in range(4)]; o.p('bloc', '6B4224', -.32, 0, .44, .07, .07, .26, 0, 20); o.p('rond', '99683B', .36, 0, .72, .035, .035, .32, 90); [o.p('boule', '1C2022', .42, s * .065, .80, .03, .02, .03) for s in (-1, 1)]

# --- halle ---
@objet('pilier-halle', 'Pilier de halle', 'Marché', 3, "Poteau de bois à quatre bras sur socle de pierre. Porte la grande charpente du marché.")
def _(o): o.p('bloc', PI[0], 0, 0, .14, .44, .44, .28).p('bloc', '857A68', 0, 0, .31, .36, .36, .07).p('bloc', '5A371E', 0, 0, 1.20, .22, .22, 1.75).p('bloc', '4A2C1A', 0, 0, 2.12, 1.0, .20, .16).p('bloc', '4A2C1A', 0, 0, 2.13, .20, 1.0, .16); [o.barre('6B4224', (.08 * a, .08 * b, 1.48), (.44 * a, .44 * b, 2.06), .11) for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1))]; [o.p('bloc', FER, 0, 0, z, .25, .25, .05) for z in (.45, 1.40)]; o.barre(FER2, (0, -.12, 1.15), (0, -.30, 1.20), .035); lanterne(o, 0, -.30, .84, .8)
def comptoir_bas(o, c, w=1.5): [planche(o, -w / 2 + (i + .5) * w / 6, -.28, .24, w / 6 - .01, .05, .44, c=c[i % len(c)], j=.6) for i in range(6)]; [o.p('bloc', '5A371E', a * (w / 2 - .04), b * .26, .24, .08, .08, .48) for a in (-1, 1) for b in (-1, 1)]; planche(o, 0, 0, .50, w + .05, .66, .06, 5)
@objet('etal-poisson', 'Étal de poissonnier', 'Marché', 3, "Étal bleu couvert de glace, poissons, caisse de coquillages et balance pendue.", '2 x 1')
def _(o):
    r = o.r; comptoir_bas(o, ['35607A', '3E6E8A', 'CFC4A8']); o.p('bloc', 'BCD0D2', 0, .0, .56, 1.42, .56, .07, 5); [o.p('bloc', r.choice(['C8DADB', 'A9C2C6', 'BCD0D2']), r.uniform(-.65, .65), r.uniform(-.25, .25), .61, .09, .08, .06, r.uniform(-40, 40), r.uniform(-40, 40), r.uniform(0, 90)) for i in range(40)]
    for i in range(8): x, y, a = -.55 + (i % 4) * .34, -.12 + (i // 4) * .24, r.uniform(-20, 20); c = ['8FA6AE', 'C8744A', '6F8E9A'][i % 3]; o.p('boule', c, x, y, .66, .28, .11, .08, 0, 0, a).p('toit', c, x - .15 * C2(R3(a))[0], y - .15 * C2(R3(a))[1], .66, .10, .10, .06, 0, -90, a).p('boule', '1C2022', x + .10, y, .70, .02, .02, .02)
    [o.p('bloc', '5A371E', s * .70, .28, .98, .07, .07, .98) for s in (-1, 1)]; o.p('bloc', '5A371E', 0, .28, 1.48, 1.5, .08, .08); o.barre(FER, (.36, .28, 1.46), (.36, .28, 1.18), .03); o.p('rond', 'E6DDC4', .36, .24, 1.24, .18, .18, .05, 90).rond(LAI, .36, .28, .98, .26, .03); [o.barre(LAI, (.36 + s * .11, .28, 1.0), (.36, .28, 1.16), .014) for s in (-1, 1)]
@objet('etal-tissus', 'Étal de tissus', 'Marché', 3, "Étal de rouleaux et de draps colorés pendus à une corde, sous une toile bleue.", '2 x 1')
def _(o):
    comptoir_bas(o, ['7A2E3A', '8F3A46', 'B98A35']); CO = ['7A2E3A', 'B98A35', '4F7F6A', '35607A', '6A4A7A', 'CFC4A8', 'C8744A']; [o.p('rond', CO[i % 7], -.60 + (i % 7) * .20, -.02, .60 + (i // 7) * .15, .17, .17, .58, 90, 0, o.r.uniform(-4, 4)) for i in range(12)]; [o.p('bloc', '5A371E', a * .74, b * .30, .78, .07, .07, 1.56 + b * .1) for a in (-1, 1) for b in (-1, 1)]
    [o.p('bloc', ['35607A', '3E6E8A'][i % 2], -.68 + i * .194, 0, 1.58, .19, .86, .045, 9) for i in range(8)]; o.barre('C9A877', (-.74, .28, 1.42), (.74, .28, 1.42), .025); [o.p('bloc', CO[(i * 3) % 7], -.55 + i * .28, .28, 1.16, .24, .03, .50, 0, o.r.uniform(-3, 3)) for i in range(5)]
@objet('etal-fromage', 'Étal de fromages', 'Marché', 3, "Meules, parts coupées et cloche de verre sur un étal vert.", '2 x 1')
def _(o):
    comptoir_bas(o, ['4F7F6A', 'CFC4A8']); r = o.r
    for x, y, d, h, c in ((-.52, .08, .36, .16, 'D9A441'), (-.52, .08, .30, .14, 'E2C06A'), (-.14, .12, .30, .12, 'C98B3E'), (.22, .10, .32, .18, 'E8D9A8'), (.56, .14, .26, .11, 'B8472E')): o.rond(c, x, y, .55 + (.16 if d == .30 and x < -.5 else 0), d, h)
    [o.p('toit', 'E2C06A', x, -.18, .60, .20, .16, .12, 0, 0, a) for x, a in ((-.40, 10), (-.16, 40))]; o.rond('99683B', .20, -.18, .54, .30, .03).p('boule', 'B9D2CC', .20, -.18, .66, .24, .24, .22).p('boule', LAI, .20, -.18, .78, .04, .04, .04); o.p('bloc', FER, .52, -.18, .57, .22, .05, .02, 0, 0, 20); [o.p('bloc', '5A371E', s * .72, .28, .95, .07, .07, .9) for s in (-1, 1)]; o.p('bloc', '5A371E', 0, .28, 1.4, 1.52, .08, .08); [o.barre('C9A877', (x, .28, 1.38), (x, .28, 1.24), .015) and o.p('boule', c, x, .28, 1.12, .12, .12, .26) for x, c in ((-.45, '9A5A40'), (-.2, 'C98B3E'), (.1, '9A5A40'), (.4, 'E8D9A8'))]
@objet('cageots', 'Pile de cageots', 'Marché', 3, "Cageots empilés avec des choux et des courges. Couverture et vivres à rapporter.")
def _(o):
    def cageot(x, y, z, a, c, n=6): q = Objet(o.r.randrange(99)); q.p('bloc', '6B4224', 0, 0, .025, .50, .36, .03); [q.p('bloc', '99683B', 0, s * .18, .06 + k * .09, .52, .025, .065) for s in (-1, 1) for k in range(2)]; [q.p('bloc', '8A5A32', s * .25, 0, .06 + k * .09, .025, .36, .065) for s in (-1, 1) for k in range(2)]; c and [q.p('boule', c, -.16 + (i % 3) * .16, -.08 + (i // 3) * .17, .16, .17, .17, .15) for i in range(n)]; pose(o, q, x, y, z, 0, 0, a)
    cageot(-.18, .16, 0, 4, None); cageot(-.18, .16, .19, -5, None); cageot(-.17, .16, .38, 8, '7A8A3A'); cageot(.30, .10, 0, 84, None); cageot(.30, .10, .19, 92, 'D08A35'); cageot(.06, -.32, 0, -12, '55662A')
@objet('balance-publique', 'Grande balance', 'Marché', 3, "Balance de marché à plateau de fer, plus haute qu'un héros, avec ses poids.")
def _(o): o.p('bloc', PI[1], 0, 0, .06, .80, .70, .12); o.p('bloc', '2F6A52', 0, .22, .70, .18, .16, 1.2).p('rond', '2F6A52', 0, .20, 1.44, .52, .52, .16, 90).p('rond', 'E6DDC4', 0, .11, 1.44, .42, .42, .02, 90); o.barre('8A2F2A', (0, .09, 1.44), (.09, .09, 1.58), .025); [o.p('bloc', FER2, .17 * C2(i * T / 12)[0], .095, 1.44 + .17 * C2(i * T / 12)[1], .02, .01, .02) for i in range(12)]; o.p('bloc', FER, 0, -.08, .20, .64, .44, .06); [o.rond(LAI, x, -.12, .23, d, h) for x, d, h in ((-.20, .14, .16), (-.03, .11, .12), (.10, .09, .09))]; o.p('boule', '8F8058', .20, .02, .33, .24, .22, .22)

# --- canal ---
def pont(o, casse=False):
    r = o.r; n = 10
    for i in range(n):
        y = -1.8 + i * .4; z = .52 * math.cos(y / 2 * 1.25) - .16
        if casse and 3 <= i <= 6: continue
        [o.p('bloc', r.choice(SO), -.5 + j * .5 , y, z, .485, .385, .14, -math.degrees(math.atan(.52 * .625 * math.sin(y * .625))) * 1.0, 0, r.uniform(-1, 1)) for j in range(3)]
        for s in (-1, 1): o.p('bloc', r.choice(PI), s * .84, y, z + .17, .20, .385, .42, -math.degrees(math.atan(.325 * math.sin(y * .625)))); o.p('bloc', '857A68', s * .84, y, z + .41, .28, .39, .08, -math.degrees(math.atan(.325 * math.sin(y * .625))))
    for i in range(9):
        a = math.pi * (i + .5) / 9; y, z = -1.35 * math.cos(a), -.45 + .62 * math.sin(a)
        if casse and 3 <= i <= 5: continue
        [o.p('bloc', r.choice(PI), s * .80, y, z, .30, .26, .46, math.degrees(math.atan2(math.cos(a) * 1.35, .62 * math.sin(a) + .3)) , 0, 0) for s in (-1, 1)]
    [o.p('bloc', r.choice(PI), s * .82, e * 1.72, -.22 - k * .2, .32, .46, .19) for s in (-1, 1) for e in (-1, 1) for k in range(2)]
    if casse: gravats(o, 18, 0, 0, .5, .4, .14, .30); racines(o, 5, 0, -.9, .3, .8, .10, 90, 60, .1, 6)
    else: [o.p('bloc', PI[0], s * .84, e * 1.86, .36, .30, .30, .72) for s in (-1, 1) for e in (-1, 1)]; [lanterne(o, s * .84, -1.86, .72, .85) for s in (-1, 1)]
@objet('pont-pierre', 'Pont de pierre', 'Canal', 3, "Pont en dos d'âne à parapets et lanternes. Passe au-dessus de deux cases d'eau.", '2 x 4')
def _(o): pont(o)
@objet('pont-rompu', 'Pont détruit', 'Canal', 3, "Le même pont coupé au milieu, blocs tombés dans l'eau. Une rive est protégée, mais on ne passe plus.", '2 x 4', 'détruit')
def _(o): pont(o, True)
@objet('peniche', 'Péniche', 'Canal', 3, "Longue péniche habitée : cabine à hublots éclairés, linge, pots de fleurs et caisses. On peut monter à bord.", '2 x 5')
def _(o):
    r = o.r; V, C = '24443A', 'E2CFA0'
    for i in range(12):
        y = -2.2 + i * .4; w = .86 * (1 - max(0, (abs(y) - 1.4) / 1.5) ** 1.6); up = .16 * max(0, abs(y) - 1.2)
        L = lambda v: .86 * (1 - max(0, (abs(v) - 1.4) / 1.5) ** 1.6); a, b = L(y - .2), L(y + .2); t = math.degrees(math.atan2(a - b, .4)); lg = math.hypot(a - b, .4) + .09
        for s in (-1, 1): o.p('bloc', V, s * (a + b) / 2, y, .22 + up, .12, lg, .46, 0, 0, s * t).p('bloc', C, s * (a + b) / 2, y, .47 + up, .15, lg, .07, 0, 0, s * t)
        planche(o, 0, y, .40 + up * .8, w * 1.9, .39, .06)
    [o.p('bloc', V, 0, e * 2.42, .42, .98, .13, .52).p('bloc', C, 0, e * 2.42, .70, 1.02, .16, .07) for e in (-1, 1)]; o.p('bloc', '7A2E2A', 0, .75, .82, 1.16, 1.9, .78).p('bloc', C, 0, .75, 1.25, 1.34, 2.1, .09)
    for s in (-1, 1): [o.p('rond', LAI, s * .59, .15 + i * .42, .88, .28, .28, .05, 0, 90).p('rond', '!F2A648', s * .61, .15 + i * .42, .88, .20, .20, .05, 0, 90) for i in range(4)]
    o.p('bloc', '5A371E', 0, -.21, .80, .42, .05, .66).p('boule', LAI, .13, -.25, .80, .05, .05, .05); o.p('rond', FER2, .32, 1.35, 1.52, .16, .16, .46).p('rond', FER, .32, 1.35, 1.77, .22, .22, .06); [o.p('boule', r.choice(['55662A', '6E7A2E']), -.40, .1 + i * .28, 1.40, .24, .24, .20).p('boule', ['D8702E', 'C8452E', 'E8A03A'][i % 3], -.40, .1 + i * .28, 1.52, .09, .09, .08) for i in range(4)]
    caisse(o, -.36, -1.0, .44, .48, .42, .36, 9); caisse(o, .30, -1.25, .44, .40, .38, .32, -12); o.barre('5A371E', (0, -1.75, .45), (0, -1.75, 1.55), .08); o.barre('C9A877', (0, -1.75, 1.48), (0, -.24, 1.24), .025); [o.p('bloc', c, 0, -1.45 + i * .30, 1.24 - i * .045, .03, .22, .30) for i, c in enumerate(('CFC4A8', '7A2E3A', '35607A'))]; lanterne(o, 0, -2.2, .74, 1.0)
@objet('grue-quai', 'Grue de quai', 'Canal', 3, "Petite grue de bois à roue, avec une caisse suspendue. On peut lâcher la caisse sur la horde.", '2 x 2')
def _(o):
    o.p('pan', PI[1], 0, .2, .10, 1.1, 1.1, .20).p('pan', '857A68', 0, .2, .23, .95, .95, .07); o.p('bloc', '5A371E', 0, .2, 1.0, .22, .22, 1.5); o.barre('6B4224', (0, .2, 1.65), (0, -1.0, 2.15), .15); o.barre('5A371E', (0, .2, .75), (0, -.55, 1.92), .10); o.barre('6B4224', (0, .2, 1.65), (0, .72, 1.35), .13); caisse(o, 0, .72, 1.02, .42, .34, .34); w = Objet(1); roue(w, 0, 0, 0, .70); pose(o, w, .26, .2, .82, 0, 0, 90); o.p('rond', FER, 0, -.98, 2.14, .18, .18, .10, 0, 90); o.barre('C9A877', (0, -1.0, 2.10), (0, -1.0, 1.12), .035); [o.barre('C9A877', (0, -1.0, 1.12), (a * .20, -1.0 + b * .18, .86), .025) for a in (-1, 1) for b in (-1, 1)]; caisse(o, 0, -1.0, .44, .46, .42, .40, 8)
@objet('ecluse', "Porte d'écluse", 'Canal', 3, "Deux vantaux de bois noirci avec roue de fer. L'ouvrir change le niveau de l'eau et noie une rue.", '3 x 1')
def _(o):
    for s in (-1, 1):
        [o.p('bloc', o.r.choice(PI), s * 1.28, 0, .13 + k * .24, .44, .72, .23, 0, 0, o.r.uniform(-2, 2)) for k in range(5)]; o.p('bloc', '857A68', s * 1.28, 0, 1.25, .54, .84, .09); q = Objet(3); [planche(q, 0, 0, .10 + k * .165, 1.06, .09, .155) for k in range(7)]; [q.p('bloc', FER, x, -.06, .62, .07, .03, 1.16) for x in (-.42, .42)]; q.p('bloc', '5A371E', 0, 0, 1.24, 1.12, .15, .10); pose(o, q, s * .53, -.08, 0, 0, 0, s * 9)
    [o.p('bloc', '8A2F2A', .22 * C2(i * T / 12)[0], -.24, 1.42 + .22 * C2(i * T / 12)[1], .05, .05, .13, 0, -i * 30) for i in range(12)]; [o.p('bloc', '8A2F2A', 0, -.24, 1.42, .035, .035, .42, 0, i * 45) for i in range(4)]; o.barre(FER, (0, -.26, 1.42), (0, .05, 1.42), .06); o.p('bloc', '5A371E', 0, 0, 1.30, .16, .16, .30); o.p('bloc', '55662A', 0, -.16, .06, 2.0, .05, .10)
@objet('filets', 'Filets et casiers', 'Canal', 3, "Filets qui sèchent sur une perche, casiers à écrevisses et bouée rouge.")
def _(o):
    [o.barre('5A371E', (s * .42, t * .16, 0), (s * .38, 0, 1.12), .06) for s in (-1, 1) for t in (-1, 1)]; o.barre('5A371E', (-.48, 0, 1.12), (.48, 0, 1.12), .06); N_ = '9A8F6A'; [o.barre(N_, (-.36 + i * .09, -.03, 1.10), (-.34 + i * .085, -.10, .30 + .10 * math.sin(i * 1.7)), .016) for i in range(9)]; [o.barre(N_, (-.36, -.03 - k * .01, 1.0 - k * .13), (.36, -.03 - k * .01, 1.0 - k * .13 + .03 * (-1) ** k), .016) for k in range(6)]; [o.p('boule', 'B8472E', -.34 + i * .17, -.10, .30, .09, .09, .09) for i in range(5)]
    q = Objet(1); [q.p('bloc', '99683B', a * .17, b * .13, .13, .03, .03, .26) for a in (-1, 0, 1) for b in (-1, 1)]; [q.p('bloc', '99683B', 0, b * .13, z, .38, .03, .03) for b in (-1, 1) for z in (.02, .13, .25)]; [q.p('bloc', '8A5A32', -.15 + i * .1, 0, z, .03, .28, .025) for i in range(4) for z in (.02, .26)]; pose(o, q, .22, -.34, 0, 0, 0, 14); pose(o, q, -.24, -.34, 0, 0, 0, -20); o.p('anneau', 'B8472E', -.24, -.36, .34, .30, .30, .26, 12)

# --- rue des Lilas et place ---
@objet('reverbere-noir', "Réverbère de l'Allumeur Noir", 'Lumières', 3, "Réverbère tordu dont la flamme violette répand le noir. Il faut le retourner contre son maître.", etat='abîmé')
def _(o):
    pose(o, mat_lampe(o), 0, 0, 1.95); lanterne(o, .50, 0, 1.42, 1.75, False); o.P = [p for p in o.P if not (p[1] == '39444E')]; o.p('pan', '!4A22C8', .5, 0, 1.63, .14, .14, .26).p('pointe', '!7A4BE8', .5, 0, 1.66, .09, .09, .24); racines(o, 7, 0, 0, .10, .55, .10, 0, 160, .5, 7, .5)
    for i in range(14): a, b = i * .75, (i + 1) * .75; o.barre('17141B', (.085 * math.cos(a), .085 * math.sin(a), .25 + i * .11), (.085 * math.cos(b), .085 * math.sin(b), .36 + i * .11), .055)
@objet('etendoir', 'Linge étendu', 'Rue', 3, "Draps et vêtements sur une corde entre deux poteaux. Cache la vue, laisse passer.", '2 x 1')
def _(o): [o.p('bloc', '5A371E', s * .90, 0, .72, .08, .08, 1.44).p('bloc', '5A371E', s * .90, 0, 1.40, .07, .44, .07) for s in (-1, 1)]; [o.barre('C9A877', (-.9, y, 1.40), (.9, y, 1.40), .02) for y in (-.16, .16)]; [o.p('bloc', c, x, y, 1.40 - h / 2, w, .03, h, o.r.uniform(-4, 4), o.r.uniform(-2, 2)) for x, y, w, h, c in ((-.48, -.16, .62, .86, 'CFC4A8'), (.18, -.16, .30, .50, '7A2E3A'), (.58, -.16, .28, .44, '35607A'), (-.30, .16, .28, .40, 'B98A35'), (.35, .16, .66, .80, 'BDB294'))]; [o.p('bloc', '99683B', x, -.16, 1.42, .03, .05, .08) for x in (-.76, -.2, .06, .3, .47, .69)]; o.p('pan', 'B08A50', .1, -.36, .10, .36, .28, .20)
@objet('landau', 'Landau vide', 'Rue', 3, "Landau bleu à capote, roues hautes et doudou oublié.")
def _(o):
    B = '35607A'; o.p('bloc', B, 0, 0, .52, .62, .34, .24).p('bloc', '28475C', 0, 0, .39, .48, .28, .06).p('bloc', 'CFC4A8', .08, 0, .64, .42, .28, .04); [o.p('bloc', ['3E6E8A', B][i % 2], -.10 - .24 * math.sin(R3(i * 24)), 0, .64 + .26 * math.cos(R3(i * 24)), .13, .38, .04, 0, -i * 24) for i in range(5)]
    for x in (-.22, .22):
        for s in (-1, 1): [o.p('bloc', '1C2022', x + .15 * C2(i * T / 10)[0], s * .20, .16 + .15 * C2(i * T / 10)[1], .03, .03, .10, 0, -i * 36) for i in range(10)]; [o.p('bloc', 'A9B4B8', x, s * .20, .16, .014, .014, .28, 0, i * 60) for i in range(3)]
    o.barre(FER, (-.22, 0, .16), (.18, 0, .40), .035); o.barre(FER, (.22, 0, .16), (-.18, 0, .40), .035); [o.barre(LAI, (.30, s * .14, .56), (.56, s * .14, .84), .03) for s in (-1, 1)]; o.barre('8A5A32', (.56, -.16, .84), (.56, .16, .84), .045); o.p('boule', '9A6A3A', .12, .02, .74, .14, .13, .15).p('boule', '9A6A3A', .12, .02, .86, .13, .12, .12); [o.p('boule', '9A6A3A', .12, .02 + s * .05, .92, .05, .04, .05) for s in (-1, 1)]
@objet('lavoir', 'Lavoir et baquets', 'Rue', 3, "Bac de pierre plein d'eau, planche à laver, baquet et pompe à bras. De quoi remplir un seau.", '2 x 1')
def _(o):
    [o.p('bloc', o.r.choice(PI), -.62 + i * .31, s * .30 + .05, .22, .30, .13, .44) for i in range(5) for s in (-1, 1)]; [o.p('bloc', o.r.choice(PI), s * .78, .05, .22, .13, .72, .44) for s in (-1, 1)]; o.p('bloc', '26545E', 0, .05, .34, 1.46, .50, .03); o.p('bloc', '99683B', -.35, -.16, .52, .34, .05, .50, -28); [o.p('bloc', '6B4224', -.35, -.23 + k * .035, .42 + k * .065, .28, .02, .025, -28) for k in range(5)]; o.p('bloc', FER2, .55, .36, .60, .14, .14, 1.2).p('boule', FER, .55, .36, 1.22, .18, .18, .16); o.barre(FER, (.55, .36, .92), (.55, .06, .86), .07); o.barre(FER, (.55, .36, 1.12), (.86, .36, 1.30), .045)
    [o.p('bloc', BO[i % 4], .35 + .16 * C2(i * T / 10)[0], -.42 + .16 * C2(i * T / 10)[1], .13, .03, .11, .24, 0, 8, i * 36) for i in range(10)]; o.rond('26545E', .35, -.42, .18, .28, .02); o.p('bloc', 'CFC4A8', .40, -.36, .22, .16, .12, .08, 10, 14, 20)
@objet('tonnelle', 'Tonnelle de guinguette', 'Rue', 3, "Tonnelle de bois couverte de vigne, avec table et lampions. Un coin de fête abandonné.", '2 x 2')
def _(o):
    r = o.r; [o.p('bloc', '6B4224', a * .85, b * .85, .85, .10, .10, 1.7) for a in (-1, 1) for b in (-1, 1)]; [o.p('bloc', '5A371E', 0, s * .85, 1.72, 2.0, .09, .10) for s in (-1, 1)]; [o.p('bloc', '6B4224', -.8 + i * .4, 0, 1.80, .08, 2.0, .07) for i in range(5)]
    for i in range(190): x, y = r.uniform(-.95, .95), r.uniform(-.95, .95); t = r.uniform(.13, .22); o.p('pan', r.choice(['6E7A2E', '8A8A34', '55662A', 'A8963C']), x, y, 1.86 + r.uniform(-.05, .09), t, t * .7, .014, r.uniform(-28, 28), r.uniform(-28, 28), r.uniform(-180, 180))
    for a, b in ((-1, -1), (1, -1), (1, 1)): [o.p('pan', r.choice(['6E7A2E', '55662A']), a * .85 + r.gauss(0, .07), b * .85 + r.gauss(0, .07), r.uniform(.2, 1.7), .14, .10, .014, 0, 70, r.uniform(-180, 180)) for i in range(18)]
    table(o, 0, 0, 0, 0, 0, 10); chaise(o, -.1, .46, 0, 0, 0, 8); chaise(o, .5, -.40, .17, 90, 0, 40); [o.rond('B8772E', x, y, .46, .09, .12).p('boule', 'EFE6CC', x, y, .59, .11, .11, .06) for x, y in ((-.2, .05), (.15, -.1))]
    for x, c in ((-.5, '!E8703A'), (0, '!FFD27A'), (.5, '!FFB648')): o.barre(FER2, (x, -.85, 1.68), (x, -.85, 1.54), .015); o.p('pan', c, x, -.85, 1.43, .17, .17, .19)

# --- végétation ---
@objet('arbre-automne', "Arbre d'automne", 'Végétation', 3, "Arbre vivant à feuillage doré et rouille, tronc épais. Le dernier du quartier à tenir.")
def _(o):
    r = o.r; o.p('pan', '4A3828', 0, 0, .10, .30, .30, .20).p('rond', '5A371E', 0, 0, .55, .20, .20, .95); [o.barre('5A371E', (0, 0, .8), (.34 * C2(i * 1.57)[0], .34 * C2(i * 1.57)[1], 1.30), .10) for i in range(4)]; F = ['A8963C', 'B8772E', 'C8742E', '8A8A34']
    for cx, cy, cz, R, n in ((0, 0, 1.72, .46, 120), (.36, .08, 1.42, .34, 80), (-.34, .16, 1.46, .34, 80), (.02, -.34, 1.40, .32, 75), (-.02, .36, 1.40, .30, 60)):
        for i in range(n): z = 1 - (i + .5) / n * 1.6; a = i * 2.39996; q = math.sqrt(max(0, 1 - z * z)); k = R * r.uniform(.86, 1.08); t = r.uniform(.13, .20); o.p('pan', r.choice(F), cx + k * q * math.cos(a), cy + k * q * math.sin(a), cz + k * z, t, t * .62, .014, 0, math.degrees(math.acos(z)) - 22, math.degrees(a))
    [o.p('pan', r.choice(F), r.gauss(0, .32), r.gauss(0, .32), .012, .13, .08, .012, 0, 0, r.uniform(-180, 180)) for i in range(14)]
@objet('lilas', 'Lilas en fleur', 'Végétation', 3, "Lilas aux grappes mauves, emblème de la rue des Lilas.")
def _(o):
    r = o.r; [o.barre('5A371E', (0, 0, 0), (.26 * C2(i * 1.26)[0], .26 * C2(i * 1.26)[1], .75), .06) for i in range(5)]
    for cx, cy, cz, R, n in ((0, 0, 1.05, .36, 80), (.28, .06, .82, .28, 60), (-.26, .12, .84, .28, 60), (0, -.26, .78, .26, 50)):
        for i in range(n): z = 1 - (i + .5) / n * 1.6; a = i * 2.39996; q = math.sqrt(max(0, 1 - z * z)); t = r.uniform(.12, .17); o.p('pan', r.choice(['55662A', '6E7A2E', '4E5E28']), cx + R * q * math.cos(a), cy + R * q * math.sin(a), cz + R * z, t, t * .66, .013, 0, math.degrees(math.acos(z)) - 20, math.degrees(a))
    for i in range(22): a, z = i * 2.4, .72 + (i % 7) * .10; R = .50 - max(0, z - 1.0) * .8; x, y = R * C2(a)[0], R * C2(a)[1]; [o.p('pan', r.choice(['9A7AB8', 'B596CC', '86669E']), x, y, z + j * .055, .13 - j * .035, .13 - j * .035, .06, 0, 0, j * 20) for j in range(3)]
@objet('champignons', 'Champignons lumineux', 'Végétation', 3, "Champignons à chapeau orangé qui brillent doucement dans le noir. Une lumière naturelle, faible mais sûre.")
def _(o):
    for x, y, h, d in ((-.08, .08, .52, .40), (.22, -.04, .34, .28), (-.30, -.10, .28, .24), (.06, -.26, .20, .18), (.34, .22, .22, .18), (-.20, .32, .18, .16), (-.04, -.12, .12, .11)): t = o.r.uniform(-6, 6); o.p('rond', 'DDD0B0', x, y, h / 2, d * .26, d * .26, h, t).p('boule', 'C8742E', x, y, h, d, d, d * .52, t).p('rond', '!FFB648', x, y, h - d * .06, d * .84, d * .84, .025, t); [o.p('boule', '!FFD27A', x + d * .30 * C2(k * 2.1)[0], y + d * .30 * C2(k * 2.1)[1], h + d * .16, d * .13, d * .13, d * .08) for k in range(3)]
    [o.p('pan', o.r.choice(['55662A', '6E7A2E']), o.r.gauss(0, .24), o.r.gauss(0, .24), .03, .16, .10, .03, 0, 0, o.r.uniform(-180, 180)) for i in range(16)]
@objet('souche', 'Souche et bûches', 'Végétation', 3, "Souche avec une hache plantée et un tas de bois fendu. Bois pour les barricades.")
def _(o): o.p('rond', '5A371E', -.12, .10, .18, .46, .46, .36).p('rond', 'C9A877', -.12, .10, .365, .40, .40, .02).p('rond', 'B08A50', -.12, .10, .378, .22, .22, .01); [o.barre('4A3828', (-.12 + .2 * C2(i * 1.26)[0], .10 + .2 * C2(i * 1.26)[1], .12), (-.12 + .42 * C2(i * 1.26)[0], .10 + .42 * C2(i * 1.26)[1], .01), .10) for i in range(5)]; o.p('bloc', FER, -.08, .10, .44, .06, .05, .18, 0, 24).p('bloc', 'A9B4B8', -.12, .10, .40, .05, .13, .10, 0, 24); o.barre('99683B', (-.10, .10, .50), (.24, .10, .74), .045); [o.p('rond', BO[i % 4], .28, -.30 + (i % 3) * .15 + (i // 3) * .075, .08 + (i // 3) * .13, .14, .14, .44, 0, 90, 0) for i in range(5)]
@objet('potager', 'Carré potager', 'Végétation', 3, "Bac de bois avec choux, citrouilles et tuteurs. Des vivres à récolter.", '2 x 1')
def _(o):
    r = o.r; [planche(o, 0, s * .42, .12, 1.7, .06, .22) for s in (-1, 1)]; [planche(o, s * .84, 0, .12, .06, .80, .22) for s in (-1, 1)]; o.p('bloc', '3E2E26', 0, 0, .12, 1.62, .78, .16)
    for x, y in ((-.62, -.18), (-.62, .20), (-.28, .02)): [o.p('pan', r.choice(['6E7A2E', '8A8A34']), x + .09 * C2(i * 1.05)[0], y + .09 * C2(i * 1.05)[1], .27, .20, .15, .014, 0, 40, i * 60) for i in range(6)]; o.p('boule', '8A9A4A', x, y, .30, .17, .17, .15)
    for x, y, d in ((.12, -.18, .24), (.24, .16, .30)): [o.p('boule', 'C8702A', x + d * .22 * C2(i * 1.05)[0], y + d * .22 * C2(i * 1.05)[1], .20 + d * .38, d * .62, d * .62, d * .8) for i in range(6)]; o.p('bloc', '55662A', x, y, .22 + d * .85, .04, .04, .09)
    for x, y in ((.58, -.18), (.70, .18), (.46, .16)): o.barre('99683B', (x, y, .15), (x, y, .92), .03); [o.p('pan', '6E7A2E', x + r.gauss(0, .06), y + r.gauss(0, .06), .3 + i * .07, .12, .08, .014, 0, 50, i * 100) for i in range(8)]; [o.p('boule', 'B8472E', x + .07 * C2(i * 2)[0], y + .07 * C2(i * 2)[1], .42 + i * .15, .08, .08, .08) for i in range(3)]

# --- Grand Foyer (sous la fontaine) ---
FO = ['6E706C', '63635F', '7B776D']
@objet('foyer-pilier', 'Pilier du Foyer', 'Grand Foyer', 3, "Colonne ancienne cerclée de laiton, avec quatre niches où brûlent des lueurs.")
def _(o): o.p('pan', FO[0], 0, 0, .12, .88, .88, .24).p('pan', FO[1], 0, 0, .30, .72, .72, .14); [o.p('pan', o.r.choice(FO), 0, 0, .52 + k * .30, .54, .54, .29, 0, 0, o.r.uniform(-3, 3)) for k in range(6)]; [o.p('pan', LAI, 0, 0, z, .60, .60, .06) for z in (.40, 1.18, 2.14)]; o.p('pan', FO[1], 0, 0, 2.24, .72, .72, .14).p('pan', FO[0], 0, 0, 2.38, .90, .90, .16); [o.p('bloc', '1A1410', .24 * C2(i * T / 6 + T / 12)[0], .24 * C2(i * T / 6 + T / 12)[1], .84, .05, .18, .34, 0, 0, i * 60 + 30).p('pointe', '!FFB648', .27 * C2(i * T / 6 + T / 12)[0], .27 * C2(i * T / 6 + T / 12)[1], .82, .09, .09, .22) for i in range(0, 6)]
@objet('foyer-pilier-brise', 'Pilier abattu', 'Grand Foyer', 3, "La même colonne cassée, tambours roulés au sol, lueurs éteintes.", '2 x 1', 'détruit')
def _(o): o.p('pan', FO[0], -.5, .02, .12, .88, .88, .24).p('pan', FO[1], -.5, .02, .30, .72, .72, .14).p('pan', LAI, -.5, .02, .40, .60, .60, .06).p('pan', FO[2], -.5, .02, .56, .54, .54, .29, 0, 0, 8).p('pan', FO[0], -.46, .0, .80, .50, .50, .22, 9, 13, 20); [o.p('pan', FO[i % 3], .10 + i * .33, -.05 + .05 * i, .27, .54, .54, .29, 90, 0, 82 + i * 7) for i in range(3)]; o.p('pan', LAI, .62, -.42, .03, .56, .56, .05, 4, 3); gravats(o, 16, .1, -.3, .35, .1, .06, .16, FO)
def tuyau(o, p, q, d=.24, c='8A4A2A'): v = [b - a for a, b in zip(p, q)]; l = math.hypot(*v); o.p('rond', c, *[(a + b) / 2 for a, b in zip(p, q)], d, d, l, 0, math.degrees(math.acos(v[2] / l)), math.degrees(math.atan2(v[1], v[0])))
@objet('foyer-tuyau', 'Gros tuyau', 'Grand Foyer', 3, "Tuyau de cuivre à brides, à poser bout à bout dans les souterrains.", '2 x 1')
def _(o): tuyau(o, (-1, 0, .32), (1, 0, .32), .38); [tuyau(o, (x - .04, 0, .32), (x + .04, 0, .32), .50, LAI) for x in (-.92, 0, .92)]; [o.p('boule', FER2, x + .05, .215 * C2(i * T / 8)[0], .32 + .215 * C2(i * T / 8)[1], .04, .05, .05) for x in (-.92, 0, .92) for i in range(8)]; [o.p('bloc', FER, x, 0, .07, .14, .40, .14) for x in (-.5, .5)]
@objet('foyer-tuyau-perce', 'Tuyau percé', 'Grand Foyer', 3, "Le même tuyau éventré d'où coule la suie vivante. À reboucher pour ralentir les vagues.", '2 x 1', 'abîmé')
def _(o): tuyau(o, (-1, 0, .32), (-.22, 0, .32), .38); tuyau(o, (.28, 0, .29), (1, 0, .32), .38); [tuyau(o, (x - .04, 0, .32), (x + .04, 0, .32), .50, LAI) for x in (-.92, .92)]; [o.p('bloc', '9A5A34', -.18 + .05 * (i % 2), .20 * C2(i * 1.05)[0], .32 + .20 * C2(i * 1.05)[1], .20, .11, .025, 90 - i * 60, -28) for i in range(6)]; [o.p('bloc', FER, x, 0, .07, .14, .40, .14) for x in (-.6, .6)]; racines(o, 8, .02, -.02, .26, .85, .14, -90, 95, .2, 7)
@objet('foyer-cuve', 'Cuve à pression', 'Grand Foyer', 3, "Grosse cuve rivetée avec hublot de feu, soupape et volant. Elle alimente la Chaudière.", '2 x 2')
def _(o):
    o.p('pan', FO[1], 0, 0, .10, 1.7, 1.7, .20); [o.p('rond', c, 0, 0, z, d, d, h) for c, z, d, h in (('8A4A2A', .72, 1.26, 1.04), ('9A5A34', 1.30, 1.18, .16))]; o.p('boule', '8A4A2A', 0, 0, 1.36, 1.14, 1.14, .62); [o.p('rond', LAI, 0, 0, z, 1.33, 1.33, .07) for z in (.26, .74, 1.22)]; [o.p('boule', FER2, .65 * C2(i * T / 16)[0], .65 * C2(i * T / 16)[1], z, .06, .06, .06) for i in range(16) for z in (.36, 1.12)]
    o.p('rond', FER2, 0, -.62, .74, .52, .52, .12, 90).p('rond', LAI, 0, -.67, .74, .44, .44, .06, 90).p('rond', '!FF7A22', 0, -.695, .74, .34, .34, .04, 90); [o.p('bloc', FER2, -.09 + i * .09, -.72, .74, .025, .02, .34) for i in range(3)]; o.p('rond', LAI, 0, 0, 1.74, .16, .16, .24).p('rond', FER, 0, 0, 1.88, .30, .30, .06); tuyau(o, (.55, .1, 1.0), (.86, .1, 1.0), .16); tuyau(o, (.86, .1, 1.05), (.86, .1, .1), .16); [o.p('bloc', '8A2F2A', -.70 + .0 * i, .17 * C2(i * T / 10)[0], .74 + .17 * C2(i * T / 10)[1], .05, .11, .045, i * 36 + 90) for i in range(10)]; o.barre(LAI, (-.6, 0, .74), (-.74, 0, .74), .05)
@objet('foyer-porte', 'Porte du Foyer', 'Grand Foyer', 3, "Porte ronde de bronze dans un mur ancien, gravée d'un soleil. Dernière porte avant Mère-Suie.", '3 x 1')
def _(o):
    r = o.r; [o.p('bloc', r.choice(FO), s * (1.22 - .02 * (k % 2)), .05, .15 + k * .30, .56 + .04 * (k % 2), .50, .29) for s in (-1, 1) for k in range(8)]; [o.p('bloc', r.choice(FO), -.74 + i * .37, .05, 2.32, .36, .50, .26) for i in range(5)]
    for i in range(16): a = i * T / 16; o.p('bloc', r.choice(FO), 1.0 * C2(a)[0], -.02, 1.08 + 1.0 * C2(a)[1], .26, .56, .40, 0, -math.degrees(a)) if C2(a)[1] > -.9 else None
    o.p('rond', 'A0702C', 0, .0, 1.08, 1.78, 1.78, .20, 90).p('rond', LAI, 0, -.10, 1.08, 1.60, 1.60, .06, 90).p('rond', 'A0702C', 0, -.13, 1.08, 1.44, 1.44, .06, 90).p('rond', LAI, 0, -.17, 1.08, .56, .56, .08, 90).p('rond', '!FF9A3A', 0, -.20, 1.08, .34, .34, .06, 90)
    [o.p('toit', LAI, .47 * C2(i * T / 12)[0], -.17, 1.08 + .47 * C2(i * T / 12)[1], .15, .06, .26, 0, 90 - i * 30) for i in range(12)]; [o.p('boule', FER2, .86 * C2(i * T / 12 + .26)[0], -.12, 1.08 + .86 * C2(i * T / 12 + .26)[1], .08, .06, .08) for i in range(12)]
@objet('foyer-brasier', 'Le Grand Foyer', 'Grand Foyer', 3, "L'immense feu qui gardait toutes les lueurs de la ville, dans sa vasque de pierre à marches. Rallumé, il termine le jeu.", '4 x 4')
def foyer(o, feu=True):
    r = o.r
    for k, (R, n) in enumerate(((1.86, 22), (1.52, 18), (1.16, 14))): [o.p('bloc', r.choice(FO), R * C2(i * T / n)[0], R * C2(i * T / n)[1], .09 + k * .17, .40, T * R / n - .015, .18 + k * .02, 0, 0, i * 360 / n + r.uniform(-1, 1)) for i in range(n)]
    o.rond(FO[1], 0, 0, .0, 2.1, .50); [o.p('bloc', LAI if i % 2 else 'A0702C', .86 * C2(i * T / 12)[0], .86 * C2(i * T / 12)[1], .72, .10, .44, .42, 0, 16, i * 30) for i in range(12)]; [o.p('bloc', FER2, .95 * C2(i * T / 12)[0], .95 * C2(i * T / 12)[1], .95, .12, .50, .08, 0, 0, i * 30) for i in range(12)]; o.rond('2A1A14', 0, 0, .55, 1.5, .20)
    if feu: [o.p('bloc', '!FF6A1C' if i % 2 else '4A2C1A', .42 * C2(i * .7)[0], .42 * C2(i * .7)[1], .80, .72, .15, .15, 0, r.uniform(-16, 16), i * 40) for i in range(9)]; [o.p('pointe', c, x, y, .78 + h / 2, d, d, h, r.uniform(-6, 6), r.uniform(-6, 6)) for x, y, h, d, c in ((0, 0, 1.75, .74, '!FFB23C'), (0, 0, 1.1, .50, '!FFE9A0'), (.34, .1, 1.15, .46, '!FF8A24'), (-.32, .16, 1.25, .48, '!FF8A24'), (.08, -.36, 1.05, .46, '!FF9A3A'), (-.12, .38, 1.0, .44, '!FF7418'), (.44, -.26, .70, .30, '!FFB23C'), (-.44, -.22, .78, .32, '!FFB23C'), (.36, .40, .62, .28, '!FF7418'))]
    else: [o.p('bloc', '1C1A1E', .42 * C2(i * .7)[0], .42 * C2(i * .7)[1], .80, .72, .15, .15, 0, r.uniform(-16, 16), i * 40) for i in range(9)]; racines(o, 13, 0, 0, .95, 1.75, .20, 0, 172, .55, 9, .9); [o.p('boule', r.choice(['17141B', '1E1A24', '120F15']), r.gauss(0, .2), r.gauss(0, .2), .9 + r.uniform(0, .25), t, t, t * .8) for t in (.6, .5, .45, .5, .4)]; [o.p('boule', '!4A22C8', .30 * C2(i * 1.3)[0], .30 * C2(i * 1.3)[1], 1.16, .11, .11, .11) for i in range(5)]
OBJETS['foyer-brasier']['f'] = lambda o: foyer(o)
@objet('foyer-etouffe', 'Le Foyer étouffé', 'Grand Foyer', 3, "Le même Foyer noyé par la suie vivante. C'est l'état du début du jeu et la salle de Mère-Suie.", '4 x 4', 'abîmé')
def _(o): foyer(o, False)
@objet('sol-foyer', 'Dalle du Foyer', 'Grand Foyer', 3, "Sol ancien gravé d'un cercle de laiton, pour le souterrain sous la fontaine.", '2 x 2')
def _(o): dalles(o, ['55524E', '5E5C58', '4E4C4A'], .48, .54, .48, .52); [o.p('bloc', LAI, .72 * C2(i * T / 24)[0], .72 * C2(i * T / 24)[1], .003, .05, .17, .012, 0, 0, i * 15) for i in range(24)]; [o.p('bloc', LAI, .44 * C2(i * T / 8)[0], .44 * C2(i * T / 8)[1], .003, .30, .04, .012, 0, 0, i * 45) for i in range(8)]
@objet('escalier-souterrain', 'Escalier du souterrain', 'Grand Foyer', 3, "Trappe de pierre ouverte au pied de la fontaine, marches qui descendent vers une lumière orange.", '2 x 2')
def _(o): r = o.r; [o.p('bloc', r.choice(PI), s * .82, -.75 + i * .38, .10, .30, .37, .28) for s in (-1, 1) for i in range(5)]; [o.p('bloc', r.choice(PI), -.5 + i * .5, .86, .10, .49, .28, .28) for i in range(3)]; [o.p('bloc', r.choice(SO), 0, -.72 + i * .22, .02 - i * .02, 1.3, .215, .10 - i * .008) for i in range(3)]; [o.p('bloc', ['4A4846', '3A3836', '2C2A2A', '1E1C1E'][i], 0, -.06 + i * .22, -.03 - i * .012, 1.3, .215, .05) for i in range(4)]; o.p('bloc', '!B85A1C', 0, .68, .06, 1.2, .03, .16); [o.p('bloc', PI[0], s * .82, -.80, .42, .26, .26, .40) for s in (-1, 1)]; [lanterne(o, s * .82, -.80, .62, .8) for s in (-1, 1)]; o.p('bloc', '857A68', 0, 1.02, .46, 1.3, .12, .86, 12); [o.p('bloc', LAI, .20 * C2(i * T / 8)[0], .94, .46 + .20 * C2(i * T / 8)[1], .04, .03, .15, 12, -i * 45) for i in range(8)]

# --- suie géante ---
def toile(o, L, H_, n, haut=0):
    r = o.r; NO = ['17141B', '1E1A24', '120F15']
    for i in range(n):
        x, z = r.uniform(-L / 2, L / 2), 0; a = R3(90 + r.uniform(-25, 25)); e = r.uniform(.12, .20)
        for k in range(7):
            l = H_ / 7 * r.uniform(.9, 1.2); a += r.uniform(-.35, .35); q = (x + l * math.cos(a), z + l * math.sin(a)); t = e * (1 - k / 9); y = r.uniform(-.08, .08); d = (q[0] - x, q[1] - z); o.p('rond', r.choice(NO), (x + q[0]) / 2, y, (z + q[1]) / 2, t, t, l * 1.2, 0, math.degrees(math.atan2(d[0], d[1]))); k == 3 and r.random() < .7 and o.p('boule', '!4A22C8', q[0], y - t * .5, q[1], .08, .07, .08); x, z = q
@objet('suie-rideau', 'Rideau de suie', 'Suie vivante', 3, "Mur de racines entrelacées qui ferme une rue de deux cases. Seule une forte lumière le fait reculer.", '2 x 1')
def _(o): toile(o, 1.8, 1.5, 15); racines(o, 9, 0, 0, .06, .55, .12, -90, 170, .2, 6, .4)
@objet('suie-arche', "Porte des vagues", 'Suie vivante', 3, "Arche de racines épaisses avec un cœur violet : l'entrée d'où sort la horde.", '3 x 1')
def _(o):
    r = o.r; NO = ['17141B', '1E1A24', '120F15']
    for s in range(5):
        R, e, y = 1.0 + r.uniform(-.16, .16), r.uniform(.15, .25), (s - 2) * .13; P = [(-(R + .1 * math.sin(k * 1.9 + s)) * math.cos(math.pi * k / 11), y + .08 * math.sin(k * 1.3 + s), (1.75 + .10 * math.sin(k * 2.1 + s)) * math.sin(math.pi * k / 11)) for k in range(12)]
        for a, b in zip(P, P[1:]): d = [v - u for u, v in zip(a, b)]; l = math.hypot(*d); o.p('rond', r.choice(NO), *[(u + v) / 2 for u, v in zip(a, b)], e, e, l * 1.2, 0, math.degrees(math.acos(d[2] / l)), math.degrees(math.atan2(d[1], d[0])))
    o.p('boule', '1E1A24', 0, -.05, 1.76, .52, .52, .46).p('boule', '!4A22C8', 0, -.27, 1.74, .26, .20, .26); [o.p('pointe', '17141B', .95 * C2(a)[0], 0, 1.72 * C2(a)[1] + .12, .13, .13, .42, 0, 90 - math.degrees(a)) for a in (.7, 1.1, 2.0, 2.45)]; [racines(o, 5, s * 1.02, 0, .08, .55, .13, 90 + s * -90, 110, .3, 6, .4) for s in (-1, 1)]
@objet('suie-cocon', 'Lueur prisonnière', 'Suie vivante', 3, "Cage de racines autour d'une lueur volée. La libérer affaiblit Mère-Suie et rend un habitant à la ville.")
def _(o):
    for i in range(8):
        a = i * T / 8; P = [(R * C2(a + z * .5)[0], R * C2(a + z * .5)[1], z) for R, z in ((.34, .02), (.40, .30), (.36, .60), (.22, .88), (.05, 1.06))]
        for k, (p, q) in enumerate(zip(P, P[1:])): d = [v - u for u, v in zip(p, q)]; l = math.hypot(*d); o.p('rond', ['17141B', '1E1A24'][(i + k) % 2], *[(u + v) / 2 for u, v in zip(p, q)], .10 - k * .012, .10 - k * .012, l * 1.2, 0, math.degrees(math.acos(d[2] / l)), math.degrees(math.atan2(d[1], d[0])))
    o.p('boule', '!FFD27A', 0, 0, .50, .34, .34, .40).p('boule', '!FFE9A0', 0, 0, .52, .20, .20, .26).p('pan', '120F15', 0, 0, .10, .56, .56, .20); racines(o, 7, 0, 0, .08, .58, .10, 0, 160, .2, 6, .4)
@objet('suie-flaque', 'Flaque de suie', 'Suie vivante', 3, "Nappe noire et plate avec des bulles violettes. Marque une case dangereuse sans rien cacher.")
def _(o): [o.p('pan', ['17141B', '1E1A24', '120F15'][i % 3], .24 * C2(i * 1.1)[0] * (i > 0), .22 * C2(i * 1.1)[1] * (i > 0), .012 + i * .002, d, d * .85, .02, 0, 0, i * 25) for i, d in enumerate((.66, .42, .38, .44, .36, .40, .34))]; [o.p('boule', c, x, y, .04, d, d, d * .8) for x, y, d, c in ((.1, .1, .14, '1E1A24'), (-.18, .05, .10, '!4A22C8'), (.22, -.14, .08, '!4A22C8'), (-.05, -.22, .12, '17141B'), (-.28, -.18, .07, '!4A22C8'), (.02, .28, .09, '1E1A24'))]
@objet('suie-mur', 'Mur infesté', 'Suie vivante', 3, "Un pan de mur mangé par la suie, avec un trou d'où sort le Conduit.", etat='abîmé')
def _(o): pan(o, lambda x: 1.65, ((-.22, .24, .50, 1.2),)); faite(o); o.p('bloc', '0F0D12', 0, .10, .85, .52, .04, .74); q = Objet(5); toile(q, .9, 1.4, 7); pose(o, q, 0, -.20, 0); racines(o, 6, 0, -.15, .8, .55, .11, -90, 85, -.6, 6, .6)

# --- objets de mission ---
@objet('lampe-socle', 'Lampe à rallumer', 'Missions', 3, "Grosse lampe de quartier éteinte sur son socle à levier. L'objectif de la première mission.")
def lampe(o, feu=False): o.p('pan', PI[1], 0, 0, .09, .84, .84, .18).p('pan', '857A68', 0, 0, .22, .64, .64, .08).p('pan', FER2, 0, 0, .42, .34, .34, .34).p('pan', LAI, 0, 0, .61, .52, .52, .06); lanterne(o, 0, 0, .64, 2.3, feu); o.barre(FER, (.20, 0, .42), (.42, -.05, .62), .05); o.p('boule', '8A2F2A', .44, -.055, .64, .10, .10, .10)
OBJETS['lampe-socle']['f'] = lambda o: lampe(o)
@objet('lampe-socle-allumee', 'Lampe rallumée', 'Missions', 3, "La même lampe une fois rallumée. Elle ralentit la horde autour d'elle.")
def _(o): lampe(o, True)
@objet('bocaux-lueur', 'Bocaux de lueur', 'Missions', 3, "Étagère basse avec cinq bocaux de lueur. Soigne ou recharge une lampe.")
def _(o): caisse(o, 0, .02, 0, .72, .46, .34, 0); [lueur(o, x, y, .39, k) for x, y, k in ((-.22, .06, 1.1), (0, .10, 1.4), (.22, .04, 1.0), (-.10, -.12, .8), (.14, -.12, .85))]
@objet('vivres', 'Caisse de vivres', 'Missions', 3, "Caisse ouverte avec pains, pommes, jambon et bouteilles. À rapporter du marché.")
def _(o): caisse(o, 0, 0, 0, .74, .54, .36, 4, True); o.p('bloc', 'C9A35A', 0, 0, .28, .60, .42, .04); [o.p('boule', 'C98B3E', x, y, .38, .30, .15, .13, 0, 0, a) for x, y, a in ((-.16, .10, 20), (-.18, -.08, -10))]; [o.p('boule', 'B8472E', .10 + (i % 3) * .10, -.14 + (i // 3) * .09, .35, .10, .10, .10) for i in range(5)]; o.p('boule', '9A4A3A', .16, .10, .42, .28, .19, .19, 0, -16, 30).p('rond', 'E8D9A8', .03, .02, .45, .05, .05, .14, 0, 70, 30); [o.rond('3F6B4A', x, .17, .28, .09, .22).rond('3F6B4A', x, .17, .50, .04, .08) for x in (-.05, .28)]
@objet('lentille', 'Lentille du bus-phare', 'Missions', 3, "Grande lentille de verre dans un cadre de laiton, posée sur un chariot. Une des pièces à rapporter au bus.")
def _(o): [planche(o, 0, -.16 + i * .16, .16, .84, .15, .05) for i in range(3)]; [o.p('rond', '1C2022', a * .30, b * .20, .08, .16, .16, .06, 90) for a in (-1, 1) for b in (-1, 1)]; o.p('rond', LAI, 0, 0, .62, .84, .84, .14, 90).p('rond', '!E8D9A8', 0, 0, .62, .68, .68, .17, 90).p('rond', '7FB0AA', 0, -.09, .62, .50, .50, .04, 90).p('rond', '!FFE9A0', 0, -.115, .62, .26, .26, .03, 90); [o.barre('5A371E', (s * .36, 0, .18), (s * .42, 0, .50), .08) for s in (-1, 1)]; o.barre('99683B', (.42, 0, .18), (.78, 0, .62), .05)
@objet('cage', "Cage d'habitant", 'Missions', 3, "Cage de fer ouverte par un cadenas, avec une couverture et un bol. Un survivant à libérer.")
def _(o): o.p('bloc', '5A371E', 0, 0, .05, .86, .80, .10); [o.p('bloc', FER, -.38 + i * .126, s * .36, .62, .035, .035, 1.06) for i in range(7) for s in (-1, 1)]; [o.p('bloc', FER, s * .38, -.24 + i * .12, .62, .035, .035, 1.06) for i in range(5) for s in (-1, 1)]; [o.p('bloc', FER2, 0, s * .36, z, .84, .05, .06) for s in (-1, 1) for z in (.14, 1.16)]; [o.p('bloc', FER2, s * .38, 0, z, .05, .76, .06) for s in (-1, 1) for z in (.14, 1.16)]; planche(o, 0, 0, 1.22, .92, .86, .06); o.p('bloc', LAI, .06, -.41, .62, .14, .06, .16).p('anneau', FER, .06, -.41, .73, .11, .11, .12, 90); o.p('bloc', '7A2E3A', -.12, .12, .13, .40, .30, .07, 0, 0, 14).rond('B9AE94', .20, -.12, .10, .15, .06)
@objet('levier', 'Levier de quartier', 'Missions', 3, "Grand levier dans une caisse d'engrenages. Ouvre une grille, une écluse ou un pont.")
def _(o):
    o.p('bloc', PI[1], 0, 0, .06, .70, .56, .12).p('bloc', '5A371E', 0, 0, .30, .56, .40, .36); [o.p('bloc', FER, s * .27, 0, .30, .05, .44, .40) for s in (-1, 1)]; o.barre(FER, (0, -.05, .40), (.28, -.05, 1.05), .07); o.p('boule', '8A2F2A', .31, -.05, 1.12, .17, .17, .17)
    for x, z, d, n in ((-.10, .32, .28, 9), (.13, .24, .18, 7)): o.p('rond', LAI, x, -.23, z, d, d, .06, 90); [o.p('bloc', LAI, x + d * .54 * C2(i * T / n)[0], -.23, z + d * .54 * C2(i * T / n)[1], .055, .06, .055, 0, -i * 360 / n) for i in range(n)]; o.p('rond', FER2, x, -.27, z, .07, .07, .04, 90)
@objet('coffre-fort', 'Coffre-fort', 'Missions', 3, "Coffre de fer à grosse molette. Long et bruyant à ouvrir, mais il cache un objet rare.")
def _(o): o.p('bloc', FER, 0, .04, .42, .72, .60, .74).p('bloc', FER2, 0, -.26, .42, .60, .05, .62); [o.p('bloc', LAI, a * .32, -.25, .42 + b * .33, .12, .08, .12) for a in (-1, 1) for b in (-1, 1)]; o.p('rond', LAI, -.08, -.31, .46, .24, .24, .06, 90).p('rond', FER2, -.08, -.35, .46, .13, .13, .05, 90); [o.barre(LAI, (.16, -.33, .46), (.16 + .10 * C2(i * T / 3)[0], -.33, .46 + .10 * C2(i * T / 3)[1]), .035) for i in range(3)]; [o.p('bloc', FER2, a * .26, b * .20 + .04, .03, .13, .13, .07) for a in (-1, 1) for b in (-1, 1)]; [o.p('rond', LAI, .30, -.29, z, .05, .05, .14) for z in (.22, .62)]
@objet('drapeau-depart', 'Fanion de départ', 'Missions', 3, "Fanion orange sur socle de pierre avec lanterne. Marque la case de départ ou d'arrivée.")
def _(o): o.p('pan', PI[0], 0, 0, .08, .56, .56, .16).p('pan', '857A68', 0, 0, .19, .40, .40, .07); o.p('rond', '99683B', 0, 0, .90, .06, .06, 1.44).p('boule', LAI, 0, 0, 1.66, .11, .11, .11); [o.p('bloc', 'D8702E', .08 + i * .125, .02 * math.sin(i * 1.5), 1.40 - i * .012, .13, .03, .40 - i * .065, 0, 0, 12 * math.cos(i * 1.5)) for i in range(5)]; o.p('pan', '!FFD27A', .14, -.02, 1.41, .13, .13, .02, 90); lanterne(o, -.12, -.14, .22, .6)
