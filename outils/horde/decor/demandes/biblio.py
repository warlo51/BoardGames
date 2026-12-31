"""Bibliothèque de décors de Horde, style de la cour du fournil. Chaque fonction décrite par @objet donne une demande .json, sa description .txt et une fiche dans utils/horde/bibliotheque.json.
Usage : python3 biblio.py [nom ...]   Repère : façade vers y négatif, 1 unité = 1 case."""
import sys, os
from cour import *
STYLE = "Style : figurine de jeu de plateau peinte à la main, volumes épais et un peu irréguliers, couleurs chaudes, arêtes usées. Création originale pour Horde."
OBJETS = {}
def objet(nom, titre, famille, lot, texte, cases='1 x 1', etat='intact'):
    def f(g): OBJETS[nom] = dict(id=nom, nom=titre, famille=famille, lot=lot, etat=etat, cases=cases, texte=texte, f=g); return g
    return f
R3 = lambda a: math.radians(a)
def mat(rx, ry, rz):
    a, b, c = R3(rx), R3(ry), R3(rz); ca, sa, cb, sb, cc, sc = math.cos(a), math.sin(a), math.cos(b), math.sin(b), math.cos(c), math.sin(c)
    return [[cc * cb, cc * sb * sa - sc * ca, cc * sb * ca + sc * sa], [sc * cb, sc * sb * sa + cc * ca, sc * sb * ca - cc * sa], [-sb, cb * sa, cb * ca]]
def pose(o, q, x=0, y=0, z=0, rx=0, ry=0, rz=0, k=1):
    """Ajoute l'objet q dans o, tourné et déplacé."""
    M = mat(rx, ry, rz)
    for f, c, p, d, r in q.P:
        N = mat(*r); S = [[sum(M[i][n] * N[n][j] for n in range(3)) for j in range(3)] for i in range(3)]; v = [sum(M[i][n] * p[n] * k for n in range(3)) for i in range(3)]
        o.p(f, c, x + v[0], y + v[1], z + v[2], *[e * k for e in d], math.degrees(math.atan2(S[2][1], S[2][2])), math.degrees(math.asin(max(-1, min(1, -S[2][0])))), math.degrees(math.atan2(S[1][0], S[0][0])))
    return o
def planche(o, x, y, z, a, b, h, rx=0, ry=0, rz=0, c=None, j=1.2): r = o.r; return o.p('bloc', c or r.choice(BO), x, y, z, a, b, h, rx + r.uniform(-j, j), ry + r.uniform(-j, j), rz + r.uniform(-j, j))
def gravats(o, n, cx, cy, sx, sy, t0=.07, t1=.2, cols=PI):
    r = o.r
    for i in range(n): t = r.uniform(t0, t1); o.p('bloc', r.choice(cols), cx + r.gauss(0, sx), cy + r.gauss(0, sy), t * .32, t * r.uniform(1, 1.5), t, t * .7, r.uniform(-24, 24), r.uniform(-24, 24), r.uniform(-180, 180))
def racines(o, n, cx, cy, z, l, ep, vers=0, ouvert=180, monte=.5, m=7, braise=.7):
    r = o.r; NO = ['17141B', '1E1A24', '120F15']
    for u in range(n):
        x, y, h = cx, cy, z; cap = R3(vers + (u / max(1, n - 1) - .5) * 2 * ouvert); L = l * r.uniform(.65, 1.1); E = ep * r.uniform(.75, 1.1); mo = monte * r.uniform(.3, 1)
        for i in range(m):
            k = 1 - i / m; pas = L / m; cap += r.uniform(-.45, .45); e = E * (.16 + .84 * k); q = (x + math.cos(cap) * pas, y + math.sin(cap) * pas, max(.012, h + mo * (1 - 2.1 * i / m) * pas)); d = [b - a for a, b in zip((x, y, h), q)]; t = math.hypot(*d)
            o.p('rond', r.choice(NO), *[(a + b) / 2 for a, b in zip((x, y, h), q)], e, e, t * 1.18 + e * .3, 0, math.degrees(math.acos(d[2] / t)), math.degrees(math.atan2(d[1], d[0])))
            if i == m // 2 and r.random() < braise: o.p('boule', '!4A22C8', q[0], q[1], q[2] + e * .35, .06, .06, .045)
            x, y, h = q
def lanterne(o, x, y, z, k=1, allume=True):
    v = '!FFB648' if allume else '39444E'
    o.p('pan', FER2, x, y, z + .02 * k, .20 * k, .20 * k, .045 * k).p('pan', v, x, y, z + .13 * k, .125 * k, .125 * k, .18 * k).p('pan', FER2, x, y, z + .24 * k, .19 * k, .19 * k, .04 * k).p('toit', FER, x, y, z + .29 * k, .15 * k, .15 * k, .08 * k).p('anneau', FER, x, y, z + .37 * k, .10 * k, .10 * k, .12 * k, 90)
    for i in range(4): a = i * T / 4 + .78; o.barre(FER2, (x + .085 * k * math.cos(a), y + .085 * k * math.sin(a), z + .03 * k), (x + .085 * k * math.cos(a), y + .085 * k * math.sin(a), z + .23 * k), .02 * k)
def flamme(o, x, y, z, h): o.p('pointe', '!FFB23C', x, y, z + h / 2, h * .42, h * .42, h).p('pointe', '!FFE9A0', x, y, z + h * .3, h * .24, h * .24, h * .6)
def bougie(o, x, y, z, h, d=.06): o.rond('E6DDC4', x, y, z, d, h).rond('D8C99A', x, y, z, d * 1.35, .018); flamme(o, x, y, z + h, .075)

# --- murs, portes et fenêtres : un module = une case de long, ils se posent bout à bout ---
H = .235
def pan(o, haut=lambda x: 1.65, trous=(), c=PI, L=1.):
    r = o.r
    for k in range(9):
        u = -L / 2 - .22 * (k % 2); z = H * (k + .5)
        while u < L / 2:
            w = r.uniform(.34, .54); a, b = max(u, -L / 2), min(u + w, L / 2); u += w; m = (a + b) / 2
            if b - a < .07 or z > haut(m) + r.uniform(-.05, .05): continue
            for x0, x1, z0, z1 in trous:   # la pierre s'arrête au bord de l'ouverture
                if z0 < z < z1:
                    if a < x0 < b: b = x0
                    elif a < x1 < b: a = x1
                    elif a >= x0 and b <= x1: a = b
            if b - a > .05: o.p('bloc', r.choice(c), (a + b) / 2, r.uniform(-.018, .018), z, b - a - .012, .32 * r.uniform(.94, 1.08), H - .012, r.uniform(-2, 2), r.uniform(-1.5, 1.5), r.uniform(-2, 2))
def faite(o, c='857A68'): [o.p('bloc', c, x, 0, 1.69, .325, .40, .09, 0, 0, o.r.uniform(-1.5, 1.5)) for x in (-.333, 0, .333)]
def arche(o, z=1.02, w=.36, manque=()):
    for i in range(7):
        if i in manque: continue
        a = math.pi * (i + .5) / 7; o.p('bloc', o.r.choice(PI), -(w + .06) * math.cos(a), -.02, z + .34 * math.sin(a), .19, .42, .20, 0, math.degrees(a) - 90, 0)
    for s in (-1, 1):
        for k in range(3): o.p('bloc', o.r.choice(PI), s * (w + .07), -.02, .17 + k * .34, .17, .42, .33, 0, 0, o.r.uniform(-2, 2))
def vantail(o, x=0, y=0, w=.70, h=1.22, c=('2F5F78', '28536A', '386C86'), manque=()):
    n = 4
    for i in range(n):
        if i not in manque: planche(o, x + (i - 1.5) * w / n, y, h / 2 + .02, w / n - .01, .08, h, c=c[i % 3], j=.5)
    if manque: return o.p('bloc', FER, x - w * .34, y - .05, h - .24, w * .3, .035, .08, 0, 14)
    for z in (.26, h - .24): o.p('bloc', FER, x, y - .05, z, w * .96, .035, .08); [o.p('boule', LAI, x + (i - 1) * w * .32, y - .07, z, .04, .03, .04) for i in range(3)]
    o.p('anneau', LAI, x + w * .3, y - .07, h * .52, .10, .10, .10, 90)
@objet('mur-plein', 'Mur de pierre', 'Murs et portes', 1, "Un pan de mur d'une case, à poser bout à bout. Pierres irrégulières et chaperon de pierre plate.")
def _(o): pan(o); faite(o)
@objet('mur-abime', 'Mur abîmé', 'Murs et portes', 1, "Le même pan de mur après les combats : le haut s'est écroulé en escalier, les pierres sont au pied.", etat='abîmé')
def _(o): pan(o, lambda x: 1.35 - .95 * abs(x + .25) ** .8); gravats(o, 16, .28, -.26, .16, .09); gravats(o, 6, .2, .26, .2, .05)
@objet('mur-perce', 'Mur percé', 'Murs et portes', 1, "Un trou assez grand pour laisser passer un ennemi. Pierres arrachées, poutre brisée et racines de suie dans la brèche.", etat='détruit')
def _(o):
    r = o.r; pan(o, lambda x: 1.65, ((-.30, .32, 0, 1.18),)); faite(o); gravats(o, 18, 0, -.24, .22, .1, .08, .22); planche(o, .1, .02, .52, .10, .10, 1.15, 6, 32, 0, '4A2C1A'); racines(o, 4, -.05, .05, .06, .7, .09, -90, 60, .4, 6)
@objet('mur-porte', 'Porte de quartier', 'Murs et portes', 1, "Porte en arche avec quatre planches bleues, des ferrures et un anneau de laiton. Elle se pose au bout d'un pan de mur.")
def _(o): pan(o, lambda x: 1.65, ((-.40, .40, 0, 1.42),)); arche(o); vantail(o, 0, .03); faite(o); o.p('bloc', '857A68', 0, -.24, .03, .84, .22, .06)
@objet('mur-porte-barricadee', 'Porte barricadée', 'Murs et portes', 1, "La même porte, clouée par les survivants : planches en travers, barre de fer et griffures.", etat='abîmé')
def _(o):
    pan(o, lambda x: 1.65, ((-.40, .40, 0, 1.42),)); arche(o); vantail(o, 0, .03); faite(o)
    for z, a, l in ((.36, 7, .98), (.72, -11, 1.02), (1.04, 5, .94)): planche(o, 0, -.24, z, l, .05, .14, 0, a); [o.p('boule', FER2, s * l * .42, -.27, z - s * math.sin(R3(a)) * l * .42, .04, .02, .04) for s in (-1, 1)]
    for i in range(4): o.barre('B8A98A', (-.26 + i * .05, -.03, .62 - i * .02), (-.18 + i * .05, -.03, .46 - i * .02), .014)
@objet('mur-porte-defoncee', 'Porte défoncée', 'Murs et portes', 1, "La porte a cédé : deux planches restent debout, le reste est au sol avec des éclats de bois.", etat='détruit')
def _(o):
    r = o.r; pan(o, lambda x: 1.65, ((-.40, .40, 0, 1.42),)); arche(o, manque=(4,)); faite(o); vantail(o, -.02, .05, manque=(1, 2, 3))
    planche(o, .27, .03, .30, .165, .08, .52, 0, 9, 0, '28536A'); planche(o, -.02, -.42, .06, .17, .08, 1.0, 84, 0, 25, '386C86'); planche(o, .30, -.38, .05, .16, .07, .7, 86, 0, -38, '2F5F78'); [planche(o, r.gauss(0, .25), -.38 + r.gauss(0, .08), .03, .22, .05, .035, 0, 0, r.uniform(-90, 90)) for i in range(7)]
def fenetre(o, casse=False):
    r = o.r; pan(o, lambda x: 1.65, ((-.27, .27, .52, 1.25),)); faite(o); C = '6B4224'
    o.p('bloc', '857A68', 0, -.12, .50, .72, .30, .08).p('bloc', C, 0, .0, 1.24, .62, .16, .08)
    for s in (-1, 1): o.p('bloc', C, s * .275, 0, .88, .07, .16, .70)
    if casse:
        o.p('bloc', '1A1410', 0, .10, .88, .5, .02, .68).p('bloc', C, .03, 0, .70, .045, .05, .34, 0, 9); [o.p('toit', '7FA39B', s * .19 + i * .03, .0, .60 + i * .05 + (s > 0) * .35, .10, .02, .16, 0, s * 25 * (i + 1), 0) for s in (-1, 1) for i in range(2)]
        planche(o, 0, -.22, .98, .92, .05, .14, 0, -14); planche(o, .24, -.24, .62, .14, .05, .62, 0, 24)
        for i in range(9): o.p('toit', '7FA39B', r.gauss(0, .2), -.34 + r.gauss(0, .06), .015, r.uniform(.04, .09), .05, .015, 0, 0, r.uniform(-180, 180))
    else:
        o.p('bloc', '!F2A648', 0, .06, .88, .5, .02, .68).p('bloc', C, 0, 0, .88, .04, .05, .68).p('bloc', C, 0, 0, .90, .52, .05, .04)
    for s in (-1, 1):
        if casse and s > 0: q = Objet(2); [planche(q, (i - 1) * .10, 0, .35, .094, .05, .72, c='2F6A52') for i in range(3)]; pose(o, q, .42, -.24, .40, 6, 38, 0); continue
        for i in range(3): planche(o, s * (.36 + i * .065) if False else s * .40 + (i - 1) * .072, -.21, .88, .068, .05, .74, c=['2F6A52', '2A5F4A', '37785E'][i], j=.6)
        for z in (.66, 1.1): o.p('bloc', FER, s * .40, -.24, z, .21, .025, .05)
@objet('mur-fenetre', 'Fenêtre éclairée', 'Murs et portes', 1, "Fenêtre à petits carreaux encore éclairée de l'intérieur, volets verts à ferrures. Une source de lumière pour les règles.")
def _(o): fenetre(o)
@objet('mur-fenetre-brisee', 'Fenêtre brisée', 'Murs et portes', 1, "La même fenêtre éteinte : vitres cassées, volet arraché, planches clouées et verre au sol.", etat='détruit')
def _(o): fenetre(o, True)

# --- rue et lumières ---
def mat_lampe(o, h=1.75):
    o.p('pan', FER2, 0, 0, .06, .40, .40, .12).p('pan', FER, 0, 0, .17, .29, .29, .12).p('pan', LAI, 0, 0, .245, .20, .20, .04); o.p('pan', FER2, 0, 0, .25 + h / 2, .105, .105, h); [o.p('pan', FER, 0, 0, z, .16, .16, .05) for z in (.62, 1.45)]
    q = Objet(1); a = 0
    for i in range(7): b = a + 24; q.barre(FER2, (.26 - .26 * math.cos(R3(a)), 0, .26 * math.sin(R3(a))), (.26 - .26 * math.cos(R3(b)), 0, .26 * math.sin(R3(b))), .065); a = b
    return q
@objet('reverbere-crosse', 'Réverbère à crosse', 'Lumières', 1, "Lampadaire de fonte en forme de crosse, grosse lanterne suspendue et bagues de laiton. Une lampe à rallumer ou à éteindre.")
def _(o): pose(o, mat_lampe(o), 0, 0, 1.95); lanterne(o, .50, 0, 1.42, 1.75)
@objet('reverbere-tombe', 'Réverbère abattu', 'Lumières', 1, "Le même réverbère couché en travers de deux cases, lanterne éteinte et cassée. On peut le faire tomber pour bloquer une rue.", '2 x 1', 'détruit')
def _(o):
    q = Objet(1); q2 = mat_lampe(q); pose(q, q2, 0, 0, 1.95); lanterne(q, .46, 0, 1.55, 1.6, False); pose(o, Objet(2).p('pan', FER2, 0, 0, .05, .44, .44, .10), -.98, 0); pose(o, q, -.92, .05, .17, 0, 86, 0); gravats(o, 9, -.95, 0, .15, .15, .05, .12)
    for i in range(12): o.p('toit', '7FA39B', 1.0 + o.r.gauss(0, .14), -.35 + o.r.gauss(0, .12), .015, .07, .05, .015, 0, 0, o.r.uniform(-180, 180))
@objet('lanternes-sol', 'Lanternes et bougies', 'Lumières', 1, "Trois lanternes et des bougies posées sur des pavés, comme un petit autel pour garder la lumière.")
def _(o):
    o.p('bloc', PI[0], -.02, .10, .09, .62, .36, .18, 0, 0, 4).p('bloc', PI[2], .02, .15, .25, .38, .26, .14, 0, 0, -6); lanterne(o, .02, .14, .32, 1.25); lanterne(o, -.24, .06, .18, .85); lanterne(o, .30, -.16, 0, 1.05)
    for x, y, z, h in ((.20, .07, .18, .13), (.13, -.02, .18, .08), (-.10, -.02, .18, .10), (-.30, -.17, 0, .16), (-.20, -.24, 0, .09), (-.06, -.22, 0, .12), (.10, -.26, 0, .07)): bougie(o, x, y, z, h)
@objet('charrette', 'Charrette de livraison', 'Rue', 1, "Charrette à deux roues chargée de sacs et de bois. Peut servir de barricade ou de caisse à fouiller.", '2 x 1')
def roue(o, x, y, z, d, a=0):
    for i in range(10): t = i * T / 10; o.p('bloc', '5A371E', x + d / 2 * math.cos(t), y, z + d / 2 * math.sin(t), .075, .075, d * .34, 0, -math.degrees(t), 0)
    for i in range(5): t = i * math.pi / 5 + .2; o.p('bloc', BO[2], x, y, z, .045, .045, d * .95, 0, 90 - math.degrees(t), 0)
    o.p('rond', FER, x, y, z, .15, .15, .13, 90).p('rond', LAI, x, y - .06 if y < 0 else y + .06, z, .07, .07, .05, 90)
def charrette(o):
    for i in range(5): planche(o, -.05, -.26 + i * .13, .42, 1.25, .122, .05)
    for y in (-.33, .33):
        for k in range(2): planche(o, -.05, y, .52 + k * .13, 1.25, .045, .12)
        for x in (-.6, -.05, .5): o.p('bloc', '5A371E', x, y * 1.07, .53, .07, .05, .34)
        planche(o, .92, y * .8, .40, .85, .06, .07, 0, 4); roue(o, -.15, y * 1.36, .33, .60)
    [planche(o, -.67, 0, .52 + k * .13, .045, .64, .12) for k in range(2)]; o.p('bloc', '3E2E26', -.15, 0, .33, .08, .86, .08).p('bloc', '5A371E', .80, .0, .16, .07, .5, .07); [o.barre('5A371E', (.60, y, .40), (.80, y, .03), .06) for y in (-.24, .24)]
def _(o):
    charrette(o)
    for x, y, z, a in ((-.40, -.12, .55, 20), (-.36, .16, .54, -30), (-.12, .02, .56, 70), (-.32, .02, .72, 10)): o.p('boule', ['8F8058', 'A08F64', '7C6E4C'][int(a) % 3], x, y, z, .34, .27, .24, 0, 8, a).p('boule', 'C08A35', x + .13, y, z + .07, .05, .05, .05)
    [planche(o, .28, -.20 + i * .10, .50 + (i % 2) * .08, .50, .09, .09, 0, 0, 0) for i in range(5)]
OBJETS['charrette']['f'] = _
@objet('charrette-renversee', 'Charrette renversée', 'Rue', 1, "La même charrette basculée sur le côté pour couper la rue, une roue arrachée et les sacs éventrés.", '2 x 1', 'abîmé')
def _(o):
    q = Objet(4); charrette(q); q.P = [p for p in q.P if not (p[2][1] < -.40 and abs(p[2][0] + .15) < .4)]; pose(o, q, 0, .06, .40, -82, 0, 0); w = Objet(3); roue(w, 0, 0, 0, .60); pose(o, w, .72, -.42, .07, 88, 0, 20)
    for x, y, a in ((-.52, -.42, 20), (-.18, -.50, 70)): o.p('boule', '8F8058', x, y, .10, .36, .27, .20, 0, 0, a)
    for i in range(14): o.p('boule', 'C9A35A', -.05 + o.r.gauss(0, .16), -.52 + o.r.gauss(0, .06), .02, .06, .05, .04)
@objet('puits', 'Puits de quartier', 'Rue', 1, "Puits de pierre rond à petit toit de tuiles, treuil et seau. Repère de carrefour et couverture solide.")
def _(o):
    r = o.r
    for k in range(3):
        for i in range(11): a = (i + .5 * (k % 2)) * T / 11; o.p('bloc', r.choice(PI), .36 * math.cos(a), .36 * math.sin(a), .09 + k * .165, .17, .21, .158, r.uniform(-2, 2), r.uniform(-2, 2), math.degrees(a))
    for i in range(10): a = (i + .25) * T / 10; o.p('bloc', '857A68', .37 * math.cos(a), .37 * math.sin(a), .54, .24, .235, .075, 0, 0, math.degrees(a))
    o.rond('17303A', 0, 0, .30, .56, .03)
    for s in (-1, 1): o.p('bloc', '5A371E', s * .37, 0, .95, .10, .10, .80); [o.barre('5A371E', (s * .37, 0, 1.12), (s * .37, e * .26, 1.36), .055) for e in (-1, 1)]
    o.p('rond', BO[1], 0, 0, .98, .12, .12, .70, 0, 90).p('bloc', '5A371E', 0, 0, 1.55, 1.0, .09, .09); [o.p('rond', 'C9A877', x, 0, .98, .155, .155, .05, 0, 90) for x in (-.09, -.04, .01, .06)]
    o.barre(FER, (.44, 0, .98), (.50, 0, .98), .04); o.barre(FER, (.50, 0, .98), (.50, .12, .86), .035); o.barre('C9A877', (0, -.07, .98), (0, -.07, .74), .022)
    for i in range(8): a = i * T / 8; o.p('bloc', BO[i % 4], .075 * math.cos(a), -.07 + .075 * math.sin(a), .66, .025, .062, .15, 0, 6, math.degrees(a))
    for s in (-1, 1):
        for k in range(3):
            for i in range(5): o.p('bloc', ['8A4A38', '7A3E30', '9A5A40', '6E3A30'][r.randrange(4)], -.42 + i * .21, s * (.07 + k * .145), 1.545 - k * .088, .20, .19, .045, s * -31 + r.uniform(-2, 2), 0, r.uniform(-2, 2))
    for i in range(5): o.p('bloc', '6E3A30', -.42 + i * .21, 0, 1.60, .20, .12, .06)
def grille(o, casse=False):
    r = o.r
    for x in (-.45, .45): o.p('bloc', r.choice(PI), x, 0, .30, .16, .20, .60).p('bloc', '857A68', x, 0, .63, .20, .24, .07).p('toit', PI[0], x, 0, .72, .17, .20, .11)
    if not casse: [o.p('bloc', FER2, 0, 0, z, .76, .035, .045) for z in (.18, .72)]
    for i in range(7):
        x = -.33 + i * .11
        if casse and i in (2, 3): continue
        t = (0, 0, 0, 0, 28, 14, 5)[i] if casse else 0; h = .92; o.p('bloc', FER, x + math.sin(R3(t)) * h / 2, -.02 * (t > 0), h / 2 * math.cos(R3(t)), .035, .035, h, 0, t); o.p('toit', LAI if i % 2 else FER, x + math.sin(R3(t)) * (h + .06), -.02 * (t > 0), (h + .06) * math.cos(R3(t)), .07, .05, .13, 0, t)
    if casse: o.p('bloc', FER2, -.24, 0, .72, .30, .035, .045, 0, 12).p('bloc', FER2, -.26, 0, .18, .26, .035, .045).p('bloc', FER2, .24, 0, .20, .28, .035, .045, 0, -10); [o.p('bloc', FER, a, -.24 - .07 * i, .03, .035, .035, .8, 88, 0, 60 + i * 24) for i, a in enumerate((-.05, .06))]
@objet('grille', 'Grille de jardin', 'Rue', 1, "Clôture d'une case : barreaux de fer à pointes entre deux piles de pierre. Elle gêne le passage sans cacher la vue.")
def _(o): grille(o)
@objet('grille-forcee', 'Grille forcée', 'Rue', 1, "La même grille tordue par la horde, deux barreaux arrachés au sol.", etat='abîmé')
def _(o): grille(o, True)

# --- barricades ---
def chaise(o, x, y, z=0, rx=0, ry=0, rz=0, c='7A4C28'):
    q = Objet(o.r.randrange(99)); [q.p('bloc', '6B4224', a, b, .16, .05, .05, .32) for a in (-.13, .13) for b in (-.13, .13)]; q.p('bloc', c, 0, 0, .335, .34, .34, .045); [q.p('bloc', '6B4224', a, .14, .52, .05, .045, .36, -6) for a in (-.13, .13)]; [q.p('bloc', c, 0, .155 + k * .012, .52 + k * .12, .30, .03, .08, -6) for k in range(2)]; pose(o, q, x, y, z, rx, ry, rz)
def table(o, x, y, z=0, rx=0, ry=0, rz=0, w=.9, d=.5):
    q = Objet(o.r.randrange(99)); [planche(q, 0, (i - 1) * d / 3, .43, w, d / 3 - .012, .06) for i in range(3)]; [q.p('bloc', '5A371E', a * (w / 2 - .09), b * (d / 2 - .08), .20, .075, .075, .40) for a in (-1, 1) for b in (-1, 1)]; q.p('bloc', '5A371E', 0, 0, .36, w - .16, .06, .08); pose(o, q, x, y, z, rx, ry, rz)
@objet('barricade-meubles', 'Barricade de meubles', 'Barricades', 1, "Tables renversées, chaises, tiroirs et matelas empilés à la hâte pour fermer une rue.", '2 x 1')
def _(o):
    table(o, -.42, .02, .28, 80, 0, 6); table(o, .45, .06, .30, 78, 4, -8, .8); chaise(o, .02, -.18, .0, 0, 0, 20); chaise(o, -.55, .16, .66, 160, 10, 30, '8A5A32'); chaise(o, .72, -.22, .20, 95, 0, -30); chaise(o, .22, .10, .52, 20, 65, 10, '99683B')
    o.p('bloc', 'B9AE94', -.05, .20, .36, 1.1, .16, .60, 12, -5, 2).p('bloc', '8F6A62', -.05, .195, .52, 1.12, .165, .07, 12, -5, 2).p('bloc', '8F6A62', -.05, .23, .24, 1.12, .165, .07, 12, -5, 2)
    o.p('bloc', '6B4224', -.72, -.24, .10, .36, .24, .18, 0, 0, 24).p('bloc', '2A1A10', -.72, -.24, .19, .29, .18, .02, 0, 0, 24).p('boule', LAI, -.67, -.36, .10, .05, .05, .05); caisse(o, .95, .12, 0, .36, .34, .32, -14); planche(o, .1, -.30, .55, 1.5, .05, .13, 8, -9)
@objet('chevaux-frise', 'Chevaux de frise', 'Barricades', 1, "Pieux taillés croisés sur une poutre, liés par des cordes. Bas, pour laisser voir les figurines derrière.")
def _(o):
    o.p('bloc', '5A371E', 0, 0, .33, 1.0, .11, .11)
    for i in range(5):
        x = -.40 + i * .20
        for s in (-1, 1): X = x + s * .035; t = s * 48; h = .92; o.p('bloc', o.r.choice(BO), X, 0, .33, .075, .075, h, t); k = h / 2 + .06; o.p('toit', 'C9A877', X, -math.sin(R3(t)) * k, .33 + math.cos(R3(t)) * k, .075, .075, .13, t)
        o.p('bloc', 'C9A877', x, 0, .33, .06, .15, .15, 0, 0, 0)
@objet('sacs-sable', 'Mur de sacs', 'Barricades', 1, "Trois rangs de sacs de sable avec une petite meurtrière et une lanterne accrochée. Bonne couverture.")
def _(o):
    for k in range(4):
        for i in range(3 - (k % 2)):
            if (k, i) == (3, 0): continue
            o.p('boule', ['8F8058', 'A08F64', '7C6E4C'][(k + i * 2) % 3], -.32 + i * .32 + (k % 2) * .16, o.r.uniform(-.02, .02), .09 + k * .155, .40, .32, .21, 0, o.r.uniform(-6, 6), o.r.uniform(-8, 8))
    for i in range(3): o.p('boule', '8F8058', -.30 + i * .30, .24, .09, .30, .36, .20, 0, 0, o.r.uniform(-9, 9))
    planche(o, .10, 0, .72, .92, .22, .05); lanterne(o, .30, 0, .74, .9)

# --- marché ---
def etal(o, toile=True, denrees=True):
    for x in (-.60, .60):
        for y in (-.24, .30): o.p('bloc', '5A371E', x, y, .66 + (y > 0) * .10, .08, .08, 1.32 + (y > 0) * .2)
    [planche(o, 0, -.24 + i * .135, .46 + i * .02, 1.36, .13, .05, 6) for i in range(5)]; [planche(o, 0, -.31, .12 + k * .14, 1.24, .045, .13) for k in range(3)]; planche(o, 0, -.33, .50, 1.40, .045, .11)
    if toile:
        for i in range(8): c = ['A33B2E', 'E2CFA0'][i % 2]; x = -.63 + i * .18; o.p('bloc', c, x, .0, 1.475, .176, .92, .045, 19).p('bloc', c, x, -.445, 1.26, .176, .035, .16, 4).p('toit', c, x, -.45, 1.165, .176, .035, .07, 180)
    if denrees:
        r = o.r
        for cx, c, d in ((-.46, 'B8472E', .11), (-.15, '7A8A3A', .13), (.16, 'D08A35', .10), (.47, '8A5A8A', .11)):
            q = Objet(1); q.p('bloc', '6B4224', 0, 0, .03, .28, .40, .05); [q.p('bloc', '8A5A32', a, b, .07, w, e, .11) for a, b, w, e in ((-.14, 0, .025, .42), (.14, 0, .025, .42), (0, -.2, .28, .025), (0, .2, .28, .025))]
            [q.p('boule', c, -.08 + (i % 3) * .08, -.13 + (i // 3) * .085, .12 + r.uniform(-.01, .03), d, d, d) for i in range(12)]; pose(o, q, cx, .02, .51, 6)
@objet('etal', 'Étal de primeurs', 'Marché', 1, "Étal de marché à toile rayée rouge et crème, quatre cageots de fruits et de légumes.", '2 x 1')
def _(o): etal(o)
@objet('etal-pille', 'Étal pillé', 'Marché', 1, "Le même étal après le pillage : toile arrachée, un pied cassé, cageots renversés et fruits écrasés.", '2 x 1', 'abîmé')
def _(o):
    r = o.r; q = Objet(2); etal(q, False, False); pose(o, q, 0, .06, -.04, 0, 9, 0); 
    for i in range(6): c = ['A33B2E', 'E2CFA0'][i % 2]; o.p('bloc', c, -.50 + i * .17, -.34, .62 - i * .045, .17, .035, .55 + .1 * (i % 2), 24, 9, 0).p('bloc', c, -.50 + i * .17, .02, 1.02 - i * .03, .17, .60, .035, 38, 9, 0)
    caisse(o, .60, -.62, 0, .32, .28, .20, 30, True); [o.p('boule', ['B8472E', 'D08A35', '7A8A3A'][i % 3], r.uniform(-.7, .7), -.62 + r.gauss(0, .1), .045, .10, .10, .09) for i in range(13)]
@objet('comptoir', 'Comptoir de boutique', 'Boutiques', 1, "Comptoir de bois et laiton avec balance, bocaux et cloche. Sert à la boulangerie, au café ou à la pharmacie.", '2 x 1')
def _(o):
    for i in range(6): planche(o, -.55 + i * .22, -.17, .30, .21, .06, .52, c=['4A6A5A', '3F5D4F', '55776A'][i % 3], j=.4)
    o.p('bloc', '5A371E', 0, .03, .05, 1.40, .46, .10); [planche(o, 0, -.13 + i * .15, .60, 1.50, .145, .07) for i in range(3)]; [o.p('bloc', '5A371E', s * .66, .03, .32, .07, .42, .50) for s in (-1, 1)]; o.p('bloc', LAI, 0, -.215, .56, 1.38, .03, .045); planche(o, 0, .05, .30, 1.26, .34, .04)
    o.p('bloc', FER2, -.42, .0, .68, .26, .16, .08).rond(LAI, -.42, 0, .72, .04, .20).p('bloc', LAI, -.42, 0, .92, .38, .035, .035, 0, 6); [o.rond(LAI, -.42 + s * .17, 0, .83 - s * .02, .17, .02) for s in (-1, 1)]; [o.barre(LAI, (-.42 + s * .17, 0, .92 - s * .018), (-.42 + s * .17, 0, .83 - s * .02), .012) for s in (-1, 1)]
    for x, c in ((.12, 'B8472E'), (.30, 'D9A441'), (.48, '5E8F88')): o.rond(c, x, .05, .635, .14, .17).rond('B9C7C2', x, .05, .805, .15, .05).rond('6B4224', x, .05, .855, .12, .035)
    o.p('boule', LAI, -.10, -.08, .64, .13, .13, .11).p('boule', LAI, -.10, -.08, .71, .03, .03, .04); [o.p('boule', 'C98B3E', .60, -.05 + i * .1, .67, .16, .085, .08, 0, 0, 20) for i in range(2)]
@objet('etagere-fioles', "Étagère d'apothicaire", 'Boutiques', 1, "Haute étagère de bois remplie de fioles, de bocaux et de livres, avec une petite lampe. À poser contre un mur.")
def rayons(o, vide=False):
    r = o.r; C = '5A371E'; [o.p('bloc', C, s * .43, .20, .74, .07, .28, 1.48) for s in (-1, 1)]; o.p('bloc', '4A2C1A', 0, .33, .74, .84, .035, 1.44).p('bloc', C, 0, .20, 1.50, 1.0, .34, .07).p('toit', C, 0, .2, 1.57, .86, .26, .10)
    for k in range(4): planche(o, 0, .19, .10 + k * .36, .82, .27, .05, 0, 9 if vide and k == 2 else 0)
def _(o):
    r = o.r; rayons(o)
    for k in range(4):
        x = -.36; z = .125 + k * .36
        while x < .33:
            if r.random() < .38:
                for i in range(3): h = r.uniform(.17, .24); o.p('bloc', r.choice(['7A2E2A', '35607A', '3F6B4A', 'B98A35', '5B4636']), x + .02, .17, z + h / 2, .045, .16, h, 0, r.uniform(-3, 5)); x += .05
                x += .03
            else: c = r.choice(['3F6B4A', '8A2F2A', '35607A', 'B98A35', '6A4A7A']); d = r.uniform(.09, .13); h = r.uniform(.09, .15); o.rond(c, x + d / 2, .15, z, d, h).rond(c, x + d / 2, .15, z + h, d * .45, .04).rond('B98A5A', x + d / 2, .15, z + h + .035, d * .5, .03); x += d + .025
    lanterne(o, 0, .20, 1.60, .6)
OBJETS['etagere-fioles']['f'] = _
@objet('etagere-pillee', 'Étagère pillée', 'Boutiques', 1, "La même étagère vidée, penchée, une planche décrochée et le verre brisé au sol.", etat='abîmé')
def _(o):
    r = o.r; q = Objet(3); rayons(q, True); [q.rond(c, x, .16, z, .11, .12) for x, z, c in ((-.3, .125, '3F6B4A'), (.22, .485, '8A2F2A'))]; [q.p('bloc', c, -.2 + i * .06, .17, .50 + .08, .045, .16, .19, 0, 14 * i) for i, c in enumerate(('7A2E2A', '35607A', 'B98A35'))]; pose(o, q, 0, .02, .02, 6, -7, 0)
    for i in range(16): o.p('toit', r.choice(['7FA39B', '5E8F88', '3F6B4A']), r.gauss(0, .2), -.22 + r.gauss(0, .09), .015, .07, .05, .018, 0, 0, r.uniform(-180, 180))
    [o.p('bloc', c, x, y, .03, .20, .15, .045, 0, 0, a) for x, y, a, c in ((-.3, -.2, 20, '7A2E2A'), (.28, -.3, -35, '35607A'), (.02, -.36, 60, 'B98A35'))]
@objet('four-pain', 'Four à pain', 'Boutiques', 1, "Grand four de briques et de pierre, bouche en arche avec le feu dedans, pelle et miches. Lumière et chaleur.", '2 x 1')
def _(o):
    r = o.r; BR = ['8A4A38', '7A3E30', '9A5A40', '6E3A30']
    for k in range(3):
        u = -.72 - .1 * (k % 2)
        while u < .70: w = r.uniform(.24, .36); a, b = max(u, -.72), min(u + w, .72); u += w; b - a > .06 and o.p('bloc', r.choice(PI), (a + b) / 2, 0, .09 + k * .17, b - a - .012, .92 + r.uniform(-.02, .03), .16, 0, 0, r.uniform(-1, 1))
    for i in range(9): a = math.pi * (i + .5) / 9; [o.p('bloc', r.choice(BR), -.56 * math.cos(a), y, .52 + .56 * math.sin(a) * .95, .19, .25, .13, 0, math.degrees(a) - 90 + r.uniform(-2, 2), 0) for y in (-.27, .02, .30)]
    for i in range(7): a = math.pi * (i + .5) / 7; o.p('bloc', r.choice(PI), -.33 * math.cos(a), -.43, .55 + .33 * math.sin(a), .16, .14, .14, 0, math.degrees(a) - 90)
    o.p('bloc', '2A1A14', 0, -.36, .72, .96, .06, .5).p('bloc', '!FF8A24', 0, -.41, .58, .46, .03, .09); [flamme(o, x, -.43, .56, h) for x, h in ((-.13, .22), (0, .30), (.13, .20))]
    o.p('bloc', '857A68', 0, -.52, .53, .84, .22, .06); [o.p('bloc', r.choice(BR), 0, .12, 1.12 + k * .115, .36 - .02 * (k % 2), .36 - .02 * (k % 2), .11, 0, 0, r.uniform(-2, 2)) for k in range(5)]; o.p('bloc', '857A68', 0, .12, 1.71, .46, .46, .07)
    [o.p('boule', 'C98B3E', x, -.55, .60, .19, .14, .11, 0, 0, a) for x, a in ((-.28, 10), (.27, -14))]; o.barre('8A5A32', (.74, -.52, .02), (.66, -.44, 1.05), .04); o.p('bloc', '99683B', .65, -.43, 1.15, .22, .03, .28, 6, -4)
    for i in range(3): planche(o, -.62 + .10 * (i % 2), -.56, .05 + i * .085, .11, .34, .085, c='6B4224')

# --- maisons et école ---
@objet('lit', 'Lit de fer', 'Maisons', 1, "Lit simple à barreaux de fer, couverture rapiécée et oreiller, une valise dessous. Pour les étages.", '1 x 2')
def _(o):
    for y, h in ((.72, .82), (-.72, .58)):
        for x in (-.32, .32): o.p('rond', FER, x, y, h / 2, .06, .06, h).p('boule', LAI, x, y, h + .03, .08, .08, .08)
        o.p('bloc', FER, 0, y, h - .06, .64, .04, .045); [o.p('bloc', FER, x, y, h * .62, .03, .03, h * .55) for x in (-.16, 0, .16)]
    o.p('bloc', FER2, 0, 0, .25, .62, 1.42, .06).p('bloc', 'CFC4A8', 0, 0, .35, .64, 1.38, .15).p('bloc', 'E6DDC4', 0, .50, .47, .46, .26, .11, 6)
    CO = ['7A2E3A', '35607A', 'B98A35', '4F7F6A']
    for i in range(4):
        for j in range(5): o.p('bloc', CO[(i * 3 + j * 2) % 4], -.255 + i * .17, -.60 + j * .185, .44, .168, .183, .05, o.r.uniform(-2, 2), o.r.uniform(-2, 2))
    for s in (-1, 1): [o.p('bloc', CO[(j + (s > 0)) % 4], s * .345, -.60 + j * .185, .34, .035, .183, .20, 0, s * 5) for j in range(5)]
    o.p('bloc', '7A4C28', .16, -.45, .10, .34, .30, .16, 0, 0, 12).p('bloc', LAI, .13, -.605, .12, .06, .02, .05, 0, 0, 12)
@objet('table-chaises', 'Table servie', 'Maisons', 1, "Petite table avec deux chaises, une bougie, une miche et deux bols. Pour les logements et la guinguette.")
def _(o):
    table(o, 0, 0, 0, 0, 0, 0, .62, .5); chaise(o, -.02, .36, 0, 0, 0, 4); chaise(o, .06, -.36, 0, 0, 0, 172); bougie(o, .02, .02, .46, .12); o.p('boule', 'C98B3E', -.18, .03, .50, .20, .13, .10, 0, 0, 30); [o.rond('B9AE94', x, y, .46, .12, .05).rond('8A5A2A', x, y, .50, .09, .015) for x, y in ((.2, .1), (-.12, -.14))]
@objet('cheminee', 'Cheminée allumée', 'Maisons', 1, "Cheminée de pierre avec un vrai feu, manteau de bois, chandelier et pot de cuivre. L'ennemi appelé Conduit pourra en sortir quand elle s'éteint.")
def chem(o, feu=True):
    r = o.r
    for k in range(7):
        w = 1.0 if k < 4 else .74 - .03 * k; z = .12 + k * .23
        if k < 3: [o.p('bloc', r.choice(PI), s * .39, .15, z, .22 + r.uniform(-.01, .02), .50, .22, 0, 0, r.uniform(-2, 2)) for s in (-1, 1)]
        else: [o.p('bloc', r.choice(PI), (i - 1) * w / 3, .20, z + .05, w / 3 - .012, .42, .22, 0, 0, r.uniform(-1.5, 1.5)) for i in range(3)]
    o.p('bloc', '1A1410', 0, .36, .38, .60, .05, .72).p('bloc', '857A68', 0, -.10, .03, .98, .46, .07); o.p('bloc', '5A371E', 0, .06, .80, 1.12, .60, .10)
    [o.p('rond', '4A2C1A', x, .10, .12, .11, .11, .44, 0, 90, a) for x, a in ((0, 14), (.02, -16))]
    if feu: [flamme(o, x, .10, .14, h) for x, h in ((-.12, .26), (.02, .36), (.13, .22))]; o.p('bloc', '!FF7A22', 0, .10, .075, .40, .22, .03)
def _(o):
    chem(o); bougie(o, -.42, -.05, .85, .16); bougie(o, -.32, -.10, .85, .10); o.p('boule', LAI, .34, -.02, .93, .20, .20, .17).p('anneau', FER, .34, -.02, 1.02, .16, .16, .10, 90)
OBJETS['cheminee']['f'] = _
@objet('cheminee-eteinte', 'Cheminée infestée', 'Maisons', 1, "La même cheminée éteinte : la suie vivante sort du foyer et rampe sur la pierre. Entrée possible d'un ennemi.", etat='abîmé')
def _(o): chem(o, False); racines(o, 6, 0, .05, .30, .85, .12, -90, 85, .5, 7); racines(o, 3, 0, .0, .85, .4, .07, -90, 80, .2, 5)
@objet('pupitres', "Pupitres d'école", 'École', 1, "Deux pupitres d'écolier avec banc, encrier et cahier ouvert.")
def _(o):
    for x, a in ((-.25, 3), (.26, -5)):
        q = Objet(5); [q.p('bloc', FER2, s * .17, -.02, .20, .035, .40, .04) if 0 else q.p('bloc', FER2, s * .17, y, h / 2, .04, .04, h) for s in (-1, 1) for y, h in ((-.10, .40), (.12, .46), (.36, .24))]
        q.p('bloc', '99683B', 0, .02, .46, .44, .36, .05, 12).p('bloc', '7A4C28', 0, .0, .38, .38, .28, .10).p('bloc', '8A5A32', 0, .38, .26, .44, .18, .045).p('bloc', '8A5A32', 0, .46, .42, .42, .035, .14, -8); [q.barre(FER2, (s * .17, -.1, .05), (s * .17, .4, .05), .035) for s in (-1, 1)]
        q.p('bloc', 'E2D9BC', -.03, .0, .495, .20, .16, .015, 12, 0, 8).rond('1F2A44', .16, .12, .50, .055, .05); pose(o, q, x, -.12, 0, 0, 0, a)
@objet('tableau-noir', 'Tableau de classe', 'École', 1, "Tableau noir sur pied avec des dessins à la craie : une maison, un soleil et des bâtons de compte. Le seul dessin joyeux du quartier.")
def _(o):
    [o.barre('6B4224', (s * .42, -.02, 1.32), (s * .46, -.20, .02), .06) for s in (-1, 1)]; [o.barre('6B4224', (s * .40, .02, 1.25), (s * .42, .28, .02), .05) for s in (-1, 1)]; q = Objet(1); q.p('bloc', '26382F', 0, 0, 0, .86, .04, .62); [q.p('bloc', '99683B', 0, 0, s * .33, .96, .07, .06) for s in (-1, 1)]; [q.p('bloc', '99683B', s * .45, 0, 0, .06, .07, .66) for s in (-1, 1)]; C = 'E6E2D2'; y = -.026
    for a, b in (((-.30, -.18), (-.30, .02)), ((-.30, .02), (-.18, .13)), ((-.18, .13), (-.06, .02)), ((-.06, .02), (-.06, -.18)), ((-.06, -.18), (-.30, -.18)), ((-.20, -.18), (-.20, -.08)), ((-.16, -.18), (-.16, -.08))): q.barre(C, (a[0], y, a[1]), (b[0], y, b[1]), .014)
    for i in range(8): t = i * T / 8; q.barre('E8C860', (.20 + .07 * math.cos(t), y, .12 + .07 * math.sin(t)), (.20 + .11 * math.cos(t), y, .12 + .11 * math.sin(t)), .014)
    q.p('rond', 'E8C860', .20, y, .12, .09, .09, .014, 90); [q.barre(C, (.06 + i * .05, y, -.17), (.06 + i * .05, y, -.06), .012) for i in range(4)]; q.barre(C, (.04, y, -.15), (.24, y, -.08), .012); pose(o, q, 0, -.12, .86, -9); o.p('bloc', '8A5A32', 0, -.20, .50, .80, .12, .035); [o.p('bloc', c, x, -.22, .53, .08, .025, .025, 0, 0, 20) for x, c in ((-.2, C), (.05, 'E8C860'), (.2, 'B8472E'))]

# --- canal ---
@objet('barque', 'Barque du canal', 'Canal', 1, "Barque à fond plat avec rames, filet et lanterne de proue. Sur l'eau ou échouée sur le quai.", '1 x 2')
def _(o):
    n = 9
    for i in range(n):
        y = -.80 + (i + .5) * 1.6 / n; v = 1 - abs(y / .92) ** 2.6; w = .08 + .30 * v; zz = .14 * abs(y) ** 2
        o.p('bloc', BO[i % 4], 0, y, .06 + zz, w * 1.8, .185, .05); dy = .5 * .30 * 2.6 * abs(y / .92) ** 1.6 / .92 * (1 if y > 0 else -1)
        for s in (-1, 1): [o.p('bloc', ['2F6A52', '99683B'][k == 1] if k < 2 else '5A371E', s * (w + .02 + k * .03), y, .13 + k * .12 + zz, .05, .215, .115, 0, s * 14, s * math.degrees(math.atan(dy * 1.5))) for k in range(3)]
    for y in (-.32, .30): planche(o, 0, y, .32, .66, .17, .045)
    [o.p('bloc', '5A371E', 0, s * .86, .38, .10, .09, .46, -s * 14) for s in (-1, 1)]; lanterne(o, 0, .86, .60, .75)
    for s in (-1, 1): o.barre('99683B', (s * .12, -.70, .40), (s * .20, .55, .40), .035); o.p('bloc', '99683B', s * .11, -.80, .40, .10, .26, .03)
    for i in range(12): o.p('anneau', '9A8F6A', o.r.gauss(0, .08), .02 + o.r.gauss(0, .09), .14 + .03 * (i % 4), .22, .22, .12, o.r.uniform(-20, 20), o.r.uniform(-20, 20))
@objet('ponton', 'Passerelle de bois', 'Canal', 1, "Passerelle de planches sur pilotis avec garde-corps de corde. Deux cases de long, à enchaîner au-dessus de l'eau. On peut la tenir ou la détruire.", '1 x 2')
def ponton(o, casse=False):
    r = o.r
    for i in range(12):
        y = -.92 + i * .167
        if casse and 4 <= i <= 7: continue
        planche(o, 0, y, .22, .92, .155, .055, c=r.choice(BO), j=2 if not casse else 4)
    for s in (-1, 1):
        for y0, y1 in (((-1, 1),) if not casse else ((-1, -.38), (.42, 1))): o.p('bloc', '5A371E', s * .34, (y0 + y1) / 2, .15, .09, y1 - y0, .10)
        for y in (-.85, 0, .85):
            if casse and y == 0: o.p('rond', '5A371E', s * .42, y, .06, .10, .10, .34, 12 * s, 9); continue
            o.p('rond', '5A371E', s * .42, y, .30, .10, .10, .74, s * (4 if casse else 0)).p('rond', '3E2E26', s * .42, y, .62, .125, .125, .05)
        for a, b in (((-.85, 0), (0, .85)) if not casse else ()): m = (a + b) / 2; o.barre('C9A877', (s * .42, a, .58), (s * .42, m, .48), .03); o.barre('C9A877', (s * .42, m, .48), (s * .42, b, .58), .03)
    if casse: [planche(o, r.uniform(-.3, .3), r.uniform(-.3, .35), .03, .6, .15, .05, 0, r.uniform(-8, 8), r.uniform(-70, 70)) for i in range(4)]; [o.barre('C9A877', (s * .42, y, .58), (s * .44, y * .6, .10), .03) for s in (-1, 1) for y in (-.85, .85)]
OBJETS['ponton']['f'] = lambda o: ponton(o)
@objet('ponton-rompu', 'Passerelle rompue', 'Canal', 1, "La même passerelle coupée au milieu, planches tombées et cordes pendantes. Le passage est fermé.", '1 x 2', 'détruit')
def _(o): ponton(o, True)

# --- végétation ---
def branche(o, x, y, z, cap, pente, l, e, n):
    q = (x + l * math.cos(cap) * math.cos(pente), y + l * math.sin(cap) * math.cos(pente), z + l * math.sin(pente)); d = [b - a for a, b in zip((x, y, z), q)]
    o.p('rond', o.r.choice(['4A3828', '4A2C1A', '5A371E']), *[(a + b) / 2 for a, b in zip((x, y, z), q)], e, e, l * 1.12, 0, math.degrees(math.acos(d[2] / l)), math.degrees(math.atan2(d[1], d[0])))
    if n: [branche(o, *q, cap + s * o.r.uniform(.4, 1.1), pente + o.r.uniform(-.35, .3), l * o.r.uniform(.66, .85), e * .66, n - 1) for s in (-1, 1)]
@objet('arbre-mort', 'Arbre mort', 'Végétation', 1, "Arbre sec et tordu, étouffé par la suie, avec de grosses racines et quelques feuilles qui tiennent encore.")
def _(o):
    r = o.r; branche(o, 0, 0, 0, .4, 1.45, .55, .24, 0); branche(o, .03, .02, .52, .9, 1.25, .42, .19, 4); branche(o, 0, 0, .50, 3.6, .95, .38, .13, 3)
    for i in range(6): a = i * T / 6 + .3; o.barre('4A3828', (.06 * math.cos(a), .06 * math.sin(a), .16), (.34 * math.cos(a), .34 * math.sin(a), .01), .10)
    for i in range(14): o.p('pan', r.choice(['A8963C', '7A7030', '8A8A34']), r.gauss(0, .32), r.gauss(0, .32), .012 if i < 9 else r.uniform(1.2, 1.6), .13, .08, .014, r.uniform(-20, 20), r.uniform(-20, 20), r.uniform(-180, 180))
@objet('jardiniere', 'Jardinière fleurie', 'Végétation', 1, "Bac de pierre rempli de feuillage et de fleurs orange. Une couverture basse et un peu de vie dans les ruines.")
def _(o):
    r = o.r; F = ['6E7A2E', '8A8A34', '55662A']; o.p('bloc', PI[0], 0, 0, .15, .88, .38, .26).p('bloc', '857A68', 0, 0, .30, .96, .46, .07).p('bloc', '857A68', 0, 0, .03, .94, .44, .06).p('bloc', '2A2622', 0, 0, .335, .82, .32, .02)
    for i in range(150): x = r.uniform(-.42, .42); a = r.uniform(-180, 180); b = r.uniform(20, 70); y = r.gauss(0, .10); z = .36 + r.uniform(0, .24) * (1 - abs(y) * 2.5); t = r.uniform(.10, .17); o.p('pan', r.choice(F), x, y, z, t, t * .55, .013, 0, b, a)
    for i in range(16): x, y, z = r.uniform(-.38, .38), r.gauss(-.05, .10), r.uniform(.52, .68); c = r.choice(['D8702E', 'E8A03A', 'C8452E']); [o.p('pan', c, x + .035 * math.cos(j * T / 5), y + .035 * math.sin(j * T / 5), z, .06, .045, .014, 0, 20, j * 72) for j in range(5)]; o.p('boule', 'E8C860', x, y, z + .012, .035, .035, .03)
@objet('haie-ronces', 'Haie de ronces', 'Végétation', 1, "Haie folle qui a mangé une clôture, avec de longues ronces. Elle bloque la vue mais pas la lumière.")
def _(o):
    r = o.r; F = ['55662A', '6E7A2E', '4E5E28', '7A7030']
    [o.p('bloc', '5A371E', x, 0, .30, .07, .07, .62, r.uniform(-6, 6), r.uniform(-6, 6)) for x in (-.4, 0, .4)]
    for cx, cz, R in ((-.30, .34, .30), (.04, .42, .33), (.33, .32, .29)):
        for i in range(105): z = 1 - (i + .5) / 105 * 1.7; a = i * 2.39996; q = math.sqrt(max(0, 1 - z * z)); t = r.uniform(.10, .17); k = R * r.uniform(.85, 1.08); o.p('pan', r.choice(F), cx + k * q * math.cos(a), k * q * math.sin(a) * .8, max(.04, cz + k * z), t, t * .6, .013, 0, math.degrees(math.acos(z)) - 20, math.degrees(a))
    for i in range(7): x, y, z, a, p = r.uniform(-.4, .4), r.choice([-.2, .2]), r.uniform(.4, .6), r.uniform(0, 6.28), .8; [None for _ in ()]; \
        [(o.barre('6B4224', (x + .1 * j * math.cos(a), y + .1 * j * math.sin(a), z + .11 * j - .035 * j * j), (x + .1 * (j + 1) * math.cos(a), y + .1 * (j + 1) * math.sin(a), z + .11 * (j + 1) - .035 * (j + 1) ** 2), .024)) for j in range(4)]

# --- suie vivante ---
@objet('suie-nid', 'Nid de suie', 'Suie vivante', 1, "Boursouflure noire d'où partent des racines, avec des yeux de braise violette. Tant qu'il vit, la suie monte. À brûler.")
def _(o):
    r = o.r; [o.p('boule', r.choice(['17141B', '1E1A24', '120F15']), (.05 + .19 * (i % 3 > 0)) * math.cos(i * 2.4), (.05 + .19 * (i % 3 > 0)) * math.sin(i * 2.4), .10 + (.26 if i % 3 == 0 else .05 * (i % 4)), t, t, t * .85) for i, t in enumerate([r.uniform(.20, .34) for i in range(18)])]
    racines(o, 9, 0, 0, .12, .62, .12, 0, 160, .5, 7, .5); [o.p('boule', '!4A22C8', (.36 - z * .3) * math.cos(a), (.36 - z * .3) * math.sin(a), z + .04, .075, .075, .075) for a, z in ((-1.2, .38), (-1.75, .30), (-.6, .26), (-1.45, .20), (-2.4, .36), (.9, .33), (2.2, .28))]; [o.p('pointe', '1E1A24', .1 * math.cos(a), .1 * math.sin(a), .52, .10, .10, .34, -18 * math.sin(a), 18 * math.cos(a)) for a in (.4, 1.9, 3.3, 4.8)]
@objet('suie-colonne', 'Pilier de suie', 'Suie vivante', 1, "Grosse torsade de racines noires qui monte du pavé comme une fumée figée. Marque l'entrée des vagues.")
def _(o):
    r = o.r
    for s in range(4):
        a0 = s * T / 4; pts = [((.24 - .15 * math.sin(k / 9 * 2.6)) * math.cos(a0 + k * .42), (.24 - .15 * math.sin(k / 9 * 2.6)) * math.sin(a0 + k * .42), k * .185) for k in range(10)]
        for k in range(9): a, b = pts[k], pts[k + 1]; d = [v - u for u, v in zip(a, b)]; l = math.hypot(*d); e = .15 - .011 * k; o.p('rond', r.choice(['17141B', '1E1A24', '120F15']), *[(u + v) / 2 for u, v in zip(a, b)], e, e, l * 1.2, 0, math.degrees(math.acos(d[2] / l)), math.degrees(math.atan2(d[1], d[0]))); k in (2, 5, 7) and (k + s) % 2 and o.p('boule', '!4A22C8', b[0] * 1.25, b[1] * 1.25, b[2], .08, .08, .08)
    racines(o, 9, 0, 0, .10, .60, .13, 0, 160, .3, 6, .4); [o.p('bloc', r.choice(PI), .33 * math.cos(a), .33 * math.sin(a), .07, .20, .16, .10, 24 * math.sin(a), -24 * math.cos(a), math.degrees(a)) for a in (.3, 1.4, 2.6, 3.9, 5.2)]

# --- à fouiller, bus-phare ---
@objet('coffre-lueurs', 'Coffre à lueurs', 'À fouiller', 1, "Coffre bombé entrouvert d'où sort une lumière chaude, avec trois bocaux de lueur. Le butin rare.")
def _(o):
    [planche(o, 0, -.22, .09 + k * .14, .70, .06, .135) for k in range(2)]; [planche(o, 0, .22, .09 + k * .14, .70, .06, .135) for k in range(2)]; [planche(o, s * .33, 0, .16, .06, .42, .28) for s in (-1, 1)]; o.p('bloc', '4A2C1A', 0, 0, .04, .66, .44, .05).p('bloc', '!FFB648', 0, 0, .22, .58, .38, .03); q = Objet(3)
    for i in range(5): a = math.pi * (i + .5) / 5; q.p('bloc', BO[i % 4], 0, -.235 * math.cos(a), .16 * math.sin(a), .72, .165, .055, 90 - math.degrees(a) if 0 else math.degrees(math.atan2(.235 * math.sin(a), .16 * math.cos(a))) - 90 if 0 else (90 - math.degrees(a)) * .75)
    for x in (-.24, .24): [q.p('bloc', LAI, x, -.25 * math.cos(math.pi * (i + .5) / 5), .175 * math.sin(math.pi * (i + .5) / 5), .07, .165, .055, (90 - 180 * (i + .5) / 5) * .75) for i in range(5)]
    pose(o, q, 0, .16, .42, -38); [o.p('bloc', LAI, x, y, .16, .07, .07, .32) for x in (-.24, .24) for y in (-.23, .23)]; o.p('bloc', LAI, 0, -.265, .23, .13, .04, .13).p('bloc', FER2, 0, -.29, .22, .03, .02, .05)
    for x, y in ((-.17, -.02), (.02, .05), (.18, -.04)): o.rond('!FFD27A', x, y, .23, .11, .13).rond('B98A5A', x, y, .36, .10, .04)
@objet('tas-bagages', 'Bagages abandonnés', 'À fouiller', 1, "Valises, sac à dos et baluchon laissés par des habitants en fuite. Fouille rapide, butin modeste.")
def _(o):
    def valise(x, y, z, w, d, h, c, a, rx=0): q = Objet(2); q.p('bloc', c, 0, 0, h / 2, w, d, h); [q.p('bloc', '4A2C1A', s * w * .28, 0, h / 2, .05, d + .025, h + .02) for s in (-1, 1)]; [q.p('bloc', LAI, s * w / 2, t * d / 2, k, .06, .06, .06) for s in (-1, 1) for t in (-1, 1) for k in (.03, h - .03)]; q.p('bloc', '4A2C1A', 0, -d / 2 - .02, h * .75, .14, .03, .035); pose(o, q, x, y, z, rx, 0, a)
    valise(-.08, .10, 0, .58, .36, .20, '7A4C28', 6); valise(-.05, .12, .21, .46, .30, .16, '35607A', -14); valise(.32, -.14, .0, .40, .16, .32, '7A2E2A', 24, -9); o.p('boule', 'A08F64', -.10, .11, .46, .28, .26, .22).p('boule', 'A08F64', -.10, .11, .60, .10, .09, .10); [o.p('pan', 'C9B27A', -.10 + s * .06, .11, .65, .10, .05, .03, 0, s * 40) for s in (-1, 1)]
    o.p('boule', '4F6A3A', -.30, -.24, .18, .32, .26, .38).p('boule', '3F5830', -.30, -.33, .13, .24, .14, .19).p('bloc', '5A371E', -.30, -.40, .20, .05, .03, .05).p('rond', '8A3A2E', -.30, -.22, .40, .13, .13, .36, 0, 90, 0)
@objet('bus-phare', 'Bus-phare', 'Véhicules', 1, "Le vieux bus du quartier transformé en phare : grosse lanterne sur le toit, plaques de tôle, pare-buffle et sacs sur la galerie. L'objectif des dernières missions.", '2 x 5')
def _(o):
    r = o.r; V, C, D = '1F5A5A', 'E2CFA0', '17403F'; L = 2.3
    for s in (-1, 1):
        for i in range(9): y = -2.05 + i * .51; o.p('bloc', r.choice([V, V, '256665']), s * .84, y, .56, .08, .50, .50, 0, 0, 0).p('bloc', C, s * .84, y, 1.40, .08, .50, .17).p('bloc', D, s * .84, y - .25, 1.06, .095, .07, .56)
        for i in range(8):
            y = -1.79 + i * .51
            if i in (2, 5) and s < 0 or i == 3 and s > 0: [planche(o, s * .885, y, .92 + k * .16, .04, .56, .13, 0, 0, 0) for k in range(3)]
            else: o.p('bloc', '!E9A44E' if (i + s) % 3 else '39444E', s * .83, y - .0, 1.06, .04, .43, .48)
        for y in (-1.45, 1.35): o.p('rond', '1C2022', s * .80, y, .27, .54, .54, .20, 0, 90).p('rond', C, s * .905, y, .27, .28, .28, .03, 0, 90).p('bloc', D, s * .87, y, .58, .13, .72, .10); 
        o.p('bloc', LAI, s * .89, 0, .80, .03, 4.5, .05); [o.p('bloc', FER, s * .895, y, .45, .04, .5, .30, 0, 0, 0) for y in (-.5, .45)]; [o.p('boule', LAI, s * .92, y + a, z, .025, .035, .035) for y in (-.5, .45) for a in (-.2, .2) for z in (.35, .55)]
    o.p('bloc', FER2, 0, 0, .27, 1.62, 4.5, .12).p('bloc', '5A371E', 0, 0, .36, 1.60, 4.5, .05)
    for e in (-1, 1):
        o.p('bloc', V, 0, e * 2.30, .56, 1.76, .10, .52).p('bloc', C, 0, e * 2.30, 1.40, 1.76, .10, .17); [o.p('bloc', D, x, e * 2.31, 1.06, .08, .10, .56) for x in (-.80, 0, .80)]; [o.p('bloc', '6F8E8C' if e < 0 else '39444E', x, e * 2.30, 1.06, .72, .04, .50) for x in (-.4, .4)]
    for i in range(10): o.p('bloc', C if i % 2 else 'D6C191', 0, -2.10 + i * .467, 1.52, 1.84, .465, .10)
    for s in (-1, 1): o.p('rond', LAI, s * .55, -2.38, .58, .30, .30, .08, 90).p('rond', '!FFE3A8', s * .55, -2.43, .58, .22, .22, .04, 90).p('bloc', LAI, s * .86, 0, 1.63, .05, 3.6, .05)
    [o.p('bloc', FER2, x, -2.40, .58, .05, .05, .34) for x in (-.24, -.12, 0, .12, .24)]; o.p('bloc', FER, 0, -2.50, .30, 1.90, .12, .16); [o.p('toit', FER, -.75 + i * .30, -2.62, .30, .16, .16, .26, 90) for i in range(6)]; [o.barre(FER, (s * .62, -2.50, .34), (s * .62, -2.44, .86), .06) for s in (-1, 1)]; o.p('bloc', FER, 0, -2.46, .86, 1.30, .06, .06)
    o.p('pan', FER2, 0, -.55, 1.63, .92, .92, .14).p('pan', LAI, 0, -.55, 1.72, .80, .80, .05).p('pan', '!FFB648', 0, -.55, 2.02, .56, .56, .55).p('pan', '!FFE9A0', 0, -.55, 2.02, .30, .30, .57).p('pan', LAI, 0, -.55, 2.32, .78, .78, .06).p('toit', FER, 0, -.55, 2.48, .62, .62, .28).p('boule', LAI, 0, -.55, 2.66, .13, .13, .13)
    [o.barre(FER2, (.33 * math.cos(i * T / 6), -.55 + .33 * math.sin(i * T / 6), 1.72), (.33 * math.cos(i * T / 6), -.55 + .33 * math.sin(i * T / 6), 2.32), .05) for i in range(6)]
    for x, y, a in ((-.4, .6, 10), (.1, .7, 80), (.45, .5, 30), (-.1, 1.1, 0)): o.p('boule', ['8F8058', 'A08F64', '7C6E4C'][int(a) % 3], x, y, 1.68, .46, .34, .26, 0, 0, a)
    caisse(o, -.42, 1.55, 1.57, .52, .46, .36, 8); caisse(o, .35, 1.50, 1.57, .60, .48, .30, -6); [planche(o, .1 + i * .13, -1.55, 1.62 + (i % 2) * .05, .11, 1.1, .05) for i in range(4)]; o.p('anneau', '1C2022', -.45, -1.5, 1.64, .46, .46, .5)

if __name__ == '__main__':
    ici = os.path.dirname(os.path.abspath(__file__)); os.chdir(ici); fiches = []
    for i, (nom, q) in enumerate(OBJETS.items()):
        if not sys.argv[1:] or nom in sys.argv[1:]:
            o = Objet(11 + i); q['f'](o); o.ecrire(nom); open(nom + '.txt', 'w').write(f"{q['nom']} ({q['etat']}). {q['texte']}\nPlace au sol : {q['cases']} case(s).\n{STYLE}\n")
        fiches.append({k: v for k, v in q.items() if k != 'f'})
    json.dump(fiches, open('../../../../utils/horde/bibliotheque.json', 'w'), ensure_ascii=False, indent=1); print(len(fiches), 'objets')
