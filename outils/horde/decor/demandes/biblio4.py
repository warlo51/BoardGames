"""Équipement commun tenu par les héros, d'après les illustrations 145 à 160. Écrit à l'échelle de la main (prise à l'origine, objet vers le haut, face vers y négatif), puis doublé pour le PC : le jeu le remet à sa taille."""
from biblio import *
K = 2
def tenu(nom, titre, texte):
    def f(g):
        def double(o): q = Objet(5); q.r = o.r; g(q); pose(o, q, k=K)
        objet('equip-' + nom, titre, 'Équipement', 4, texte, 'dans la main')(double); return g
    return f
COR, CU, VER, LIN = ['A98A58', '947646', 'B89A66'], ['6B4226', '573420', '7A4E2E'], ['2F6B45', '3B7D52', '25573A'], 'CDBE9C'
def manche(o, z0, z1, e=.05, c='7A4C28'): o.p('rond', c, 0, 0, (z0 + z1) / 2, e, e, z1 - z0).p('rond', '5A371E', 0, 0, z0 + .015, e * 1.35, e * 1.35, .045)
def corde(o, z0, n, d=.062, cols=COR, pas=.022): [o.p('rond', cols[i % len(cols)], o.r.uniform(-.002, .002), 0, z0 + i * pas, d * o.r.uniform(.96, 1.06), d * o.r.uniform(.96, 1.06), pas * .86, o.r.uniform(-7, 7), o.r.uniform(-7, 7), 0) for i in range(n)]
def rivet(o, x, y, z, t=.02, c=LAI): o.p('boule', c, x, y, z, t, t, t)
def noeud(o, x, z): o.p('boule', COR[0], x, 0, z, .05, .05, .045).barre(COR[1], (x, 0, z), (x + .05, .01, z - .07), .018).barre(COR[2], (x, 0, z), (x + .015, -.015, z - .08), .018)
def pave(o, z): 
    r = o.r
    for x in (-.072, .072):
        for dz in (-.058, .058): o.p('bloc', r.choice(PI), x, 0, z + dz, .15, .21, .125, r.uniform(-4, 4), r.uniform(-4, 4), r.uniform(-4, 4))
    o.p('bloc', '6E706C', 0, 0, z, .25, .19, .21)
    for x in (-.075, .075): o.p('bloc', FER, x, 0, z, .034, .235, .262)
    o.p('bloc', FER2, 0, 0, z, .312, .23, .034); [rivet(o, x, y, z + dz, .024, '8A949A') for x in (-.075, .075) for y in (-.118, .118) for dz in (-.085, 0, .085)]
@tenu('masse-pave', 'Masse-pavé', "Un gros pavé de rue serré dans des bandes de fer, au bout d'un manche de bois ligoté.")
def _(o): manche(o, -.16, .44); corde(o, -.10, 7); pave(o, .47)
@tenu('masse-grelots', 'Masse à grelots', "La masse-pavé, avec cinq gros grelots de cuivre attachés par une lanière.")
def _(o):
    manche(o, -.16, .44); corde(o, -.10, 7); pave(o, .47)
    for x, y, z in ((-.16, -.05, .60), (.16, -.05, .58), (-.17, .03, .40), (.05, -.13, .47), (-.06, .13, .50)): o.p('boule', 'C77B3A', x, y, z, .10, .10, .10).p('rond', '7A4522', x, y, z, .106, .106, .014).p('bloc', '1C1410', x, y - .046, z - .012, .05, .014, .012).p('anneau', FER, x, y, z + .055, .04, .04, .04, 90)
    o.p('bloc', CU[0], 0, 0, .61, .33, .05, .025)
def crochet(o, z, R=.125, e=.042, c=('8E9AA2', 'A3AFB6', '7B878F')):
    """Arc de métal qui s'amincit : du manche vers une pointe tournée vers le bas."""
    pts = [(R * (1 - math.cos(a)) - R * .2, z + R * 1.25 * math.sin(a) + .05) for a in [i * math.pi * 1.22 / 11 for i in range(12)]]; o.barre(c[0], (0, 0, z - .03), (pts[0][0], 0, pts[0][1]), e * 1.1, e)
    for i, (a, b) in enumerate(zip(pts, pts[1:])): k = 1 - .62 * i / 11; d = [(q - p) * .22 for p, q in zip(a, b)]; o.barre(c[i % 3], (a[0] - d[0], 0, a[1] - d[1]), (b[0] + d[0], 0, b[1] + d[1]), e * 1.15 * k, e * k)
    x, h = pts[-1]; o.p('bloc', c[1], x + .012, 0, h + .05, .05, .018, .02, 0, 40)
@tenu('croc-gouttiere', 'Croc de gouttière', "Un crochet de gouttière en acier, bagué de fer sur un manche court entouré de corde.")
def _(o): manche(o, -.15, .22, .055); corde(o, -.09, 8, .07); [o.rond(FER, 0, 0, z, .075, .03) for z in (.12, .19)]; noeud(o, .04, -.10); crochet(o, .24)
@tenu('grappin-toit', 'Grappin de toit', "Le croc de gouttière réuni au barreau pointu : un crochet et une pique sur le même manche.")
def _(o): manche(o, -.16, .24, .055); corde(o, -.10, 6, .07, [LIN, 'B8A884']); corde(o, .04, 5, .068); [o.rond(FER, 0, 0, z, .078, .035) for z in (.15, .21)]; noeud(o, .04, -.11); crochet(o, .26, .135, .046); o.p('pointe', '5A656C', .02, 0, .48, .07, .03, .30).p('bloc', '4A555C', .01, 0, .33, .035, .035, .16)
def eclat(o, feu=False):
    r = o.r; o.p('rond', CU[0], 0, 0, -.03, .062, .055, .22).p('rond', CU[1], 0, 0, -.145, .08, .07, .05); corde(o, -.08, 6, .068, CU); corde(o, .05, 3, .074, COR)
    # lame : losanges de verre superposés, l'arête au milieu
    for w, e, z, h, c in ((.15, .030, .17, .15, VER[2]), (.185, .036, .25, .17, VER[0]), (.15, .042, .33, .17, VER[1]), (.105, .032, .41, .16, VER[0])): o.p('bloc', c, r.uniform(-.006, .006), 0, z, w, e, h, 0, r.uniform(-5, 5), 0)
    o.p('pointe', VER[1], .004, 0, .53, .10, .036, .20).p('bloc', '7FC79A', 0, 0, .30, .016, .056, .34, 0, 3).p('bloc', VER[2], .085, 0, .20, .06, .03, .08, 0, 32).p('bloc', VER[2], -.085, 0, .23, .05, .03, .09, 0, -28)
    if feu:
        for i in range(7):
            z = .18 + i * .058; w = .105 - abs(i - 1.5) * .012
            for s in (-1, 1): h = r.uniform(.07, .11); o.p('pointe', r.choice(['!FFB23C', '!FF8A28']), s * w, 0, z + .03, .038, .03, h, 0, s * 16)
        o.p('pointe', '!FFD46A', 0, 0, .68, .05, .04, .14); o.barre(LIN, (.03, -.03, .07), (.09, -.05, -.05), .03, .012)
@tenu('eclat-vitre', 'Éclat de vitre', "Un grand éclat de verre vert monté en lame sur une poignée de cuir et de ficelle.")
def _(o): eclat(o)
@tenu('lame-feu', 'Lame de feu', "L'éclat de vitre trempé dans l'huile : des flammes courent sur ses deux bords.")
def _(o): eclat(o, True)
@tenu('barreau-grille', 'Barreau de grille', "Un barreau de grille torsadé, terminé par sa pointe de fer, avec une prise en toile.")
def _(o): o.p('bloc', '4A4440', 0, 0, .14, .036, .036, .64); corde(o, -.15, 9, .058, [LIN, 'B8A884', 'D8CBAA']); [o.p('bloc', ['5A504A', '6A5A50'][i % 2], 0, 0, .09 + i * .026, .046, .046, .02, 0, 0, i * 24) for i in range(13)]; o.rond('6A5A50', 0, 0, .43, .07, .03).p('pointe', '6F7A80', 0, 0, .58, .085, .035, .26).p('bloc', '5A656C', 0, 0, .47, .07, .034, .06, 0, 45).barre('5A656C', (0, 0, .46), (.065, 0, .52), .022)
def arbalete(o):
    r = o.r; o.p('bloc', '8A5A32', 0, 0, .14, .085, .075, .62).p('bloc', '7A4C28', 0, .02, -.18, .10, .10, .16, 14).p('bloc', FER, 0, 0, .06, .10, .09, .09).p('bloc', '5A371E', 0, .065, -.02, .045, .11, .05, 30)
    for s in (-1, 1):
        for i in range(8): a = i / 7; o.p('rond', ['4A3A30', '5D4A3C'][i % 2], s * (.05 + .21 * a), 0, .36 - .10 * a * a, .05 - .012 * a, .05 - .012 * a, .030, 0, s * (72 + 22 * a), 0)
        o.barre('D8CBAA', (s * .26, 0, .26), (0, -.05, .13), .010)
    corde(o, .20, 3, .11); [rivet(o, x, -.048, .06 + z, .018, '8A949A') for x in (-.035, .035) for z in (-.03, .03)]
@tenu('lance-tuiles', 'Lance-tuiles', "Une arbalète de bric et de broc, à ressorts, chargée d'une tuile ronde.")
def _(o): arbalete(o); [o.p('bloc', c, x, -.062, .33, .045, .022, .24, 0, 0, a) for x, a, c in ((-.045, 34, 'A8532E'), (0, 0, 'B8633A'), (.045, -34, 'A8532E'))]
@tenu('lance-lueurs', 'Lance-lueurs', "L'arbalète à ressorts, chargée d'un bocal de lueur qui éclaire là où il tombe.")
def _(o): arbalete(o); o.p('rond', '!FFC25A', 0, -.085, .28, .115, .115, .15).p('rond', LAI, 0, -.085, .37, .10, .10, .035).p('rond', 'B87A30', 0, -.085, .205, .12, .12, .02).p('pointe', '!FFF0B0', 0, -.145, .29, .04, .02, .09)
@tenu('fronde-braises', 'Fronde à braises', "Une poche de cuir pleine de braises, pendue à deux lanières nouées autour du poing.")
def _(o):
    o.p('anneau', CU[1], 0, 0, .04, .12, .12, .03, 90); corde(o, -.05, 5, .05, CU)
    for s in (-1, 1): o.barre(CU[s > 0], (0, 0, .06), (s * .05, 0, .22), .026, .012).barre(CU[s < 0], (s * .05, 0, .21), (s * .10, 0, .38), .026, .012)
    o.p('boule', CU[0], 0, 0, .40, .24, .17, .17).p('rond', CU[1], 0, 0, .44, .23, .165, .04)
    for i in range(9): a = i * 2.4; o.p('boule', ['!FF8A28', '3A2A24', '!FFB23C'][i % 3], .065 * math.cos(a) * (i % 3) / 2 * 1.3, .045 * math.sin(a), .475 + .01 * (i % 2), .065, .06, .055)
    o.barre(COR[1], (0, 0, -.06), (.05, .01, -.20), .020, .010); noeud(o, .05, -.20)
def soufflet(o, brasier=False):
    for s in (-1, 1): o.p('rond', '7A4C28', s * .035, 0, -.08, .04, .04, .20, 0, s * 8).p('bloc', ['8A5A32', '7A4C28'][s > 0], s * .088, 0, .16, .03, .22, .32, 0, s * 9).p('bloc', '8A5A32', s * .06, 0, .32, .03, .14, .08, 0, -s * 24); [rivet(o, s * .112, y, z, .018) for y in (-.085, .085) for z in (.05, .15, .25)]
    for i in range(6): z = .04 + i * .048; o.p('bloc', ['35513A', '2C4431'][i % 2], 0, 0, z, .15 - .012 * abs(i - 2), .235 - .018 * (i % 2), .044)
    o.rond(CU[0], 0, 0, .33, .09, .05).p('rond', '7A4522', 0, 0, .415, .065, .065, .08).p('rond', 'A5683A', 0, 0, .475, .10, .10, .05).p('rond', '!FF7A28', 0, 0, .502, .078, .078, .012)
    if brasier:
        o.p('boule', '!E8A030', 0, -.12, .12, .15, .13, .17).p('rond', LAI, 0, -.12, .21, .06, .06, .04); [o.p('pointe', c, x, 0, .50 + h / 2, w, w, h, 0, a) for c, x, w, h, a in (('!FF8A28', 0, .09, .24, 0), ('!FFB23C', .03, .06, .17, 14), ('!FFD46A', -.025, .05, .14, -12))]; o.barre(LIN, (.03, -.10, .22), (.07, -.16, .08), .03, .012)
    else: [o.p('boule', '!FFC25A', x, y, z, .016, .016, .016) for x, y, z in ((.02, 0, .56), (-.03, .01, .60), (.04, -.01, .64), (-.005, 0, .69))]
@tenu('soufflet-etincelles', 'Soufflet à étincelles', "Un soufflet de cheminée en bois et toile verte, dont la bouche de cuivre crache des étincelles.")
def _(o): soufflet(o)
@tenu('souffle-brasier', 'Souffle-brasier', "Le soufflet avec un réservoir d'huile au flanc : il souffle une longue flamme.")
def _(o): soufflet(o, True)
def volet(o, phare=False):
    r = o.r; BL = ['3E6E90', '35617F', '4A7D9F']
    for i in range(5): x = -.168 + i * .084; o.p('bloc', BL[i % 3], x, 0, r.uniform(-.008, .008), .080, .036, .56 + r.uniform(-.03, .02), 0, r.uniform(-.8, .8))
    for z in (-.20, .20): o.p('bloc', FER, 0, -.024, z, .43, .022, .046); [rivet(o, x, -.038, z, .022, '8A949A') for x in (-.17, 0, .17)]
    for s in (-1, 1): o.p('bloc', FER2, s * .205, 0, 0, .022, .05, .52)
    o.p('bloc', '8A949A', .13, -.024, -.10, .09, .014, .09, 0, 8); [o.barre('1D3344', (-.02 + i * .03, -.021, .17), (.06 + i * .035, -.021, .04), .010, .006) for i in range(3)]
    if phare: o.p('bloc', FER2, 0, -.03, .0, .20, .03, .24).p('bloc', '!FFB648', 0, -.045, 0, .13, .03, .16).p('pointe', '!FFF0B0', 0, -.066, .005, .05, .02, .10); [o.p('bloc', LAI, 0, -.052, z, .17, .04, .028) for z in (-.095, .095)]; [o.p('bloc', LAI, x, -.060, 0, .014, .02, .18) for x in (-.05, .05)]
    else: o.p('anneau', FER, 0, -.045, -.02, .13, .13, .03, 90); [o.p('bloc', FER2, x, -.028, .035, .035, .02, .04) for x in (-.055, .055)]
@tenu('bouclier-volet', 'Bouclier-volet', "Un volet bleu arraché à sa fenêtre, cerclé de fer, griffé, avec sa poignée.")
def _(o): volet(o)
@tenu('volet-phare', 'Volet-phare', "Le même volet, percé d'une lucarne où brûle une lanterne qui éclaire devant.")
def _(o): volet(o, True)
@tenu('lanterne-poing', 'Lanterne de poing', "Une petite lanterne de laiton pendue au poing par son anneau.")
def _(o): o.p('anneau', FER, 0, 0, 0, .09, .09, .03, 90); o.rond(LAI, 0, 0, -.085, .05, .04).p('toit', LAI, 0, 0, -.10, .13, .13, .05).p('rond', '!FFC25A', 0, 0, -.19, .09, .09, .13).p('pointe', '!FFF0B0', 0, 0, -.19, .04, .10, .09).p('rond', LAI, 0, 0, -.268, .135, .135, .03).p('rond', 'B87A30', 0, 0, -.13, .12, .12, .02); [o.barre(LAI, (.055 * math.cos(a), .055 * math.sin(a), -.26), (.055 * math.cos(a), .055 * math.sin(a), -.12), .012) for a in [i * T / 4 + .78 for i in range(4)]]
@tenu('plastron-casseroles', 'Plastron de casseroles', "Une plaque de cuir cousue de trois couvercles de casserole en cuivre, tenue par deux sangles.")
def _(o):
    for i, x in enumerate((-.11, 0, .11)): o.p('bloc', CU[i], x, .012 * abs(i - 1) * 2, 0, .118, .03, .34, 0, 0, (-16, 0, 16)[i])
    for x, z, d in ((-.072, .085, .125), (.075, .060, .105), (0, -.085, .175)): o.p('rond', 'A5683A', x, -.026, z, d, d, .024, 90).p('rond', 'C98A4E', x, -.038, z, d * .68, d * .68, .018, 90).p('boule', FER, x, -.050, z, .03, .02, .03); [rivet(o, x + d * .42 * math.cos(a), -.038, z + d * .42 * math.sin(a), .014, FER) for a in [j * T / 5 for j in range(5)]]
    for s in (-1, 1): o.barre('3F2618', (s * .10, .0, .15), (s * .13, .06, .25), .035, .014)
