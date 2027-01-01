"""Cartes à usage unique (images 301 à 324 de Maxime) : 24 objets lancés, bus ou posés en pleine partie. Centrés sur l'origine, hauts d'une unité environ, face vers y négatif : le jeu les met à sa taille."""
from biblio import *
TER, LIN, LIEGE, CU, COR = ['A4512E', '8F4426', 'B05A34'], ['D2C19A', 'C2AF86', 'DCCDA8'], ['A8713A', '94602F'], ['B0602F', '9A4F26', 'C2703A'], ['A98A58', '947646', 'B89A66']
CUIR, NOIR, VERRE = ['5E3A24', '4C2E1C', '6E452B'], '241C1A', ['6F8C92', '5E7A82', '83A0A4']
def seul(nom, titre, texte):
    def f(g): objet('unique-' + nom, titre, 'Cartes à usage unique', 7, texte, 'sur une case')(g); return g
    return f
def tige(o, c, a, b, e, f='rond'):
    d = [v - u for u, v in zip(a, b)]; l = math.hypot(*d); return o.p(f, c, *[(u + v) / 2 for u, v in zip(a, b)], e, e, l, 0, math.degrees(math.acos(max(-1, min(1, d[2] / l)))), math.degrees(math.atan2(d[1], d[0])))
def fil(o, c, pts, e): [tige(o, c[i % len(c)] if isinstance(c, list) else c, a, b, e) for i, (a, b) in enumerate(zip(pts, pts[1:]))]; [o.p('boule', c[0] if isinstance(c, list) else c, *p, e, e, e) for p in pts[1:-1]]; return o
def bague(o, c, x, y, z, d, e, rx=0, ry=0): return o.p('anneau', c, x, y, z, d, d, e / .35, rx, ry)
def sur(a, h, R, k=1.): """Point sur une boule de rayon R : a = angle autour (-90 devant), h = hauteur en degrés."""; c = math.cos(R3(h)); return (R * k * c * math.cos(R3(a)), R * k * c * math.sin(R3(a)), R * k * math.sin(R3(h)))
def rivets(o, l, t=.045, c='8A7A66'): [o.p('boule', c, *p, t, t, t) for p in l]
def torsade(o, a, b, e, n, cols=COR):
    for i in range(n): p = [u + (v - u) * i / n for u, v in zip(a, b)]; q = [u + (v - u) * (i + 1.25) / n for u, v in zip(a, b)]; tige(o, cols[i % len(cols)], p, q, e * (1 if i % 2 else .9))
def fumee(o, x, z, k=1, c='!FFD98A'): [o.p('boule', c, x + .05 * k * math.sin(i * 1.15), 0, z + i * .045 * k, (.055 - i * .006) * k, (.055 - i * .006) * k, .07 * k) for i in range(7)]

# --- dégâts ---
@seul('grenade-braise', 'Grenade de braise', "Boule de terre cuite fendue, cerclée de deux bandes de fer, braises dans les fissures et mèche de corde allumée.")
def _(o):
    r = o.r; R = .40; o.p('boule', '9A4A2A', 0, 0, 0, .8, .8, .78)
    for s in (-1, 1):   # deux bandes de fer en croix
        q = Objet(3); [q.p('bloc', FER2 if i % 2 else '3A302C', math.cos(a) * .40, math.sin(a) * .40, 0, .035, .125, .13, 0, 0, math.degrees(a)) for i, a in enumerate(k * T / 22 for k in range(22))]; pose(o, q, ry=s * 45)
    rivets(o, [(x, -.355, z) for x, z in ((.16, .16), (-.16, .16), (.16, -.16), (-.16, -.16))] + [(0, -.425, 0)], .055, '8A6A50')
    for dep in ((-150, 10), (-118, 52), (-60, -38), (-35, 14), (-95, -62), (60, 20), (120, -25), (95, 50), (160, 5)):   # fissures de braise
        a, h = dep
        for i in range(5): b, k = a + r.uniform(-15, 15), h + r.uniform(4, 15) * (-1 if dep[1] > 0 else 1); tige(o, ['!FF7A22', '!FFB23C'][i % 2], sur(a, h, .398), sur(b, k, .398), .034 - .004 * i); a, h = b, k
    o.rond('8F4426', 0, 0, .35, .30, .10).rond(NOIR, 0, 0, .44, .20, .02); torsade(o, (0, 0, .42), (.10, 0, .66), .085, 7); flamme(o, .11, 0, .66, .20)
def flacon(o, v, clair, col=.60):
    """Ventre et col d'une bouteille ronde en verre épais."""
    o.p('boule', v[0], 0, 0, -.12, .74, .70, .70).p('boule', v[1], 0, 0, -.18, .76, .72, .58)
    for i in range(6): d = .44 - .034 * i; o.rond(v[i % 2], 0, 0, .13 + i * .035, d, .045)
    bague(o, clair, 0, 0, .35, .31, .05); tige(o, clair, (-.27, -.20, .02), (-.17, -.17, .18), .035); o.p('boule', 'E8F2EE', -.24, -.25, -.02, .05, .03, .08)
@seul('ampoule-crue', 'Ampoule de crue', "Grosse ampoule de verre turquoise scellée à la cire, une vague enroulée à l'intérieur.")
def _(o):
    flacon(o, ['2E8C94', '247680'], '8FD0CC')
    def peau(x, z): return -math.sqrt(max(.005, 1 - (x / .38) ** 2 - ((z + .16) / .34) ** 2)) * .35
    for i in range(34):   # la vague : un enroulement plein, écume sur la crête
        a = 215 - i * 13; d = .235 - i * .0055; x, z = math.cos(R3(a)) * d, -.15 + math.sin(R3(a)) * d * .86; e = .135 - i * .002; o.p('boule', ['!2FAAB6', '!35B2BC', '!3CBCC4', '!2FA3B0'][i % 4], x, peau(x, z) + .012, z, e, .07, e)
        if i < 19: X, Z = x * 1.24, -.15 + (z + .15) * 1.26; o.p('boule', ['E4F4EE', 'CDEBE6'][i % 2], X, peau(X, Z) + .01, Z, .085 - .02 * (i % 2), .055, .075)
    for i in range(9): x = -.24 + i * .06; z = -.36 + .03 * math.sin(i * 1.3); o.p('boule', ['2FA3B0', '!2FB3BE'][i % 2], x, peau(x, z) + .012, z, .11, .07, .09)
    o.p('boule', 'CFEFEA', .27, -.22, -.25, .07, .05, .10).p('boule', 'CFEFEA', -.20, -.24, .07, .08, .05, .06)
    o.rond('C98428', 0, 0, .37, .36, .17).p('boule', 'D9962F', 0, 0, .54, .35, .35, .07); [o.p('rond', 'C98428', math.cos(a) * .175, math.sin(a) * .175, .34 - h / 2, .055, .055, h).p('boule', 'D9962F', math.cos(a) * .175, math.sin(a) * .175, .34 - h, .07, .07, .08) for a, h in ((-2.3, .12), (-1.2, .19), (-.3, .09), (1.4, .14), (2.6, .08))]
@seul('bourrasque-bouteille', 'Bourrasque en bouteille', "Bouteille trapue de verre pâle, bouchon tenu par du fil de fer, un tourbillon blanc enfermé dedans.")
def _(o):
    flacon(o, ['7F9C9E', '6E8C90'], 'B9CFCC')
    for i in range(66): a = i * .30; d = .09 + .17 * (i / 66); z = -.38 + i * .0078; x = math.sin(a) * d; y = -math.sqrt(max(.01, 1 - (x / .38) ** 2 - ((z + .15) / .35) ** 2)) * .35; o.p('boule', ['!DDE9E6', 'F0F4EF', 'C6D8D8'][i // 3 % 3], x, y - .01 * math.cos(a), z, .11, .05, .05, 0, math.cos(a) * 14)
    [o.p('bloc', c, x, -.375, z, .06, .014, .035, 0, t, 20) for x, z, t, c in ((-.17, .02, 30, 'B8692C'), (.18, -.10, -25, '9A5424'), (.05, -.30, 50, 'C27A30'), (-.05, -.06, -40, 'A85E28'))]
    o.p('rond', LIEGE[0], 0, 0, .47, .23, .23, .22).p('rond', LIEGE[1], 0, 0, .58, .21, .21, .02); bague(o, FER2, 0, 0, .31, .36, .03); bague(o, FER2, 0, 0, .27, .38, .03)
    for a in range(4): u = a * T / 4 + .78; fil(o, '4A3A30', [(math.cos(u) * .175, math.sin(u) * .175, .29), (math.cos(u) * .135, math.sin(u) * .135, .50), (0, 0, .61)], .022)
    o.p('boule', '4A3A30', 0, 0, .61, .06, .06, .05).p('boule', '4A3A30', .12, -.14, .28, .06, .05, .06)
@seul('graine-roc', 'Graine de roc', "Gros noyau de pierre brune ligoté de ficelle, qui s'ouvre sur trois pointes de roche aux veines vertes.")
def _(o):
    r = o.r; o.p('boule', '6E5138', 0, 0, -.12, .70, .64, .76)
    for i in range(16): a = i * 2.4; h = -60 + i * 7; x, y, z = sur(math.degrees(a), h, .262); o.p('boule', ['7A5B40', '5F4530', '6A4E37'][i % 3], x, y, z * 1.1 - .12, .24, .24, .22)
    for a, n in ((-90, 0), (0, 0)):
        pts = [(math.cos(R3(t)) * .36 * math.cos(R3(a + 45)), math.cos(R3(t)) * .34 * math.sin(R3(a + 45)) , -.12 + math.sin(R3(t)) * .39) for t in range(-90, 260, 25)]; fil(o, COR, pts, .045)
    bague(o, COR[0], 0, 0, -.13, .76, .05); o.p('boule', COR[2], 0, -.36, -.12, .10, .08, .09); tige(o, COR[1], (0, -.37, -.14), (.05, -.38, -.30), .035); tige(o, COR[0], (0, -.37, -.14), (-.05, -.38, -.27), .035)
    for i in range(9): a = i * T / 9; o.p('bloc', ['6A4E37', '7A5B40'][i % 2], math.cos(a) * .21, math.sin(a) * .20, .20 + .03 * (i % 3), .13, .09, .17, r.uniform(-14, 14), r.uniform(-14, 14), math.degrees(a) + 90)
    for x, y, h, e, t in ((0, 0, .50, .20, 4), (-.14, .02, .32, .15, -20), (.15, -.03, .36, .16, 22)):
        c, s = math.cos(R3(t)), math.sin(R3(t)); pan = lambda d, k: (x + s * d, y, .20 + c * d); o.p('pan', '77756C', *pan(h * .30, 0), e, e, h * .62, 0, t).p('toit', '8C8A80', *pan(h * .78, 0), e, e, h * .36, 0, t)
        q = [(x + s * h * f + w * e, y - e * .47 * (1 - max(0, f - .6) * 1.4), .20 + c * h * f) for f, w in ((.05, -.1), (.24, .12), (.42, -.14), (.60, .06), (.78, 0))]; fil(o, '!5FE08A', q, .022)
    gravats(o, 7, 0, -.1, .14, .05, .04, .07, ['6A4E37', '77756C'])
    for p in o.P[-7:]: p[2][2] += .24
@seul('clous-toiture', 'Clous de toiture', "Poignée de très gros clous tordus et soudés en étoile, liés par un chiffon huileux.")
def _(o):
    for i, (a, h, l) in enumerate(((-150, 28, .55), (-40, 24, .52), (-95, 62, .50), (150, 50, .48), (40, 46, .5), (-120, -38, .55), (-20, -34, .52), (100, -35, .5), (-70, -52, .46), (180, -20, .5))):
        b = sur(a, h, l); u = [v / l for v in b]; tige(o, ['4A403A', '574A42', '3E3632'][i % 3], (0, 0, 0), b, .075, 'bloc')
        if i % 2 == 0: p = [v * (l + .01) for v in u]; tige(o, '6E5A4C', p, [v * (l + .05) for v in u], .20)
        else: tige(o, '5A4E46', [v * l * .98 for v in u], [v * (l + .17) for v in u], .075, 'pointe')
    o.p('boule', '3A332F', 0, 0, 0, .30, .30, .28)
    for i in range(9): o.p('rond', ['5A4026', '4A3420', '6A4C2E'][i % 3], 0, 0, -.08 + i * .02, .37 - .012 * abs(i - 4), .37 - .012 * abs(i - 4), .035, (i % 3 - 1) * 16, (i % 2 * 2 - 1) * 14)
    o.p('boule', '5A4026', .03, -.19, -.02, .13, .10, .11); [o.p('bloc', c, .03 + s * .06, -.22, -.18, .11, .025, .28, -8, -s * 16) for s, c in ((-1, '4A3420'), (1, '6A4C2E'))]
@seul('petard-foire', 'Pétard de foire', "Gros pétard de carton rayé rouge et crème, ceinturé de ficelle, mèche qui crache des étincelles.")
def _(o):
    for i in range(10): o.p('rond', ['A5342C', 'DCCBA2'][i % 2], 0, 0, -.30 + i * .066, .40, .40, .072, 0, 0) if 0 < i < 9 else o.p('rond', ['A5342C', 'DCCBA2'][i % 2], 0, 0, -.30 + i * .066, .36, .36, .066)
    for s in (-1, 1): z = s * .38; o.p('pointe', 'C9B58A', 0, 0, z, .34, .34, .16, 0 if s > 0 else 180).rond(COR[0], 0, 0, z + s * .05 - .02, .17, .05); [o.p('bloc', LIN[i % 3], math.cos(i * T / 7) * .075, math.sin(i * T / 7) * .075, z + s * .13, .09, .03, .15, 0, 0, i * 360 / 7 + 90) for i in range(7)]
    for i in range(4): bague(o, COR[i % 3], 0, 0, -.05 + i * .034, .435, .036)
    o.p('boule', COR[1], .03, -.22, 0, .09, .07, .08); tige(o, COR[0], (.03, -.23, 0), (.08, -.24, -.15), .032); tige(o, COR[2], (.03, -.23, 0), (-.02, -.24, -.13), .032)
    torsade(o, (0, 0, .46), (.07, 0, .64), .04, 5, ['7A4E2E', '5E3A24']); o.p('boule', '!FFE9A0', .08, 0, .66, .09, .09, .09); [tige(o, ['!FFB23C', '!FF8A28'][i % 2], (.08, 0, .66), [v + w for v, w in zip((.08, 0, .66), sur(i * 51, 20 + 23 * (i % 3), .17 + .03 * (i % 2)))], .014) for i in range(11)]

# --- soins ---
@seul('tisane-tilleul', 'Tisane de tilleul', "Petite gourde de cuivre cabossée, bouchon de liège, brins de tilleul séchés au col, vapeur dorée.")
def _(o):
    r = o.r; o.p('boule', CU[0], 0, 0, -.13, .74, .66, .70); [o.p('boule', CU[i % 3], *[v * k + w for v, k, w in zip(sur(i * 137, -50 + i * 9, .312), (1, .92, .98), (0, 0, -.13))], .13, .13, .13) for i in range(12)]
    [o.rond(CU[i % 2], 0, 0, .15 + i * .045, .32 - .04 * min(i, 3), .05) for i in range(6)]; o.rond(CU[2], 0, 0, .40, .27, .05); o.p('rond', LIEGE[0], 0, 0, .50, .18, .18, .15); fumee(o, .03, .60)
    fil(o, 'B8B0A4', [(-.16, -.31, -.30), (-.06, -.345, -.18), (.03, -.345, -.10), (.10, -.33, .0)], .035); [bague(o, COR[1], 0, 0, z, .25, .035) for z in (.25, .285)]
    for a, h in ((-.20, .30), (-.13, .40), (-.27, .24)): tige(o, '8A8A48', (-.08, -.13, .26), (a, -.16, h + .05), .016); [o.p('boule', ['E8D79A', 'D9C27A'][i % 2], a + r.uniform(-.035, .035), -.16 + r.uniform(-.03, .03), h + .06 + r.uniform(-.03, .03), .045, .045, .045) for i in range(6)]
    o.p('boule', '8C9450', -.17, -.17, .17, .05, .03, .22, 0, 25).p('boule', '7A8244', -.02, -.18, .15, .06, .03, .24, 0, -14)
    o.p('boule', CUIR[0], .15, -.02, .27, .07, .07, .07); fil(o, CUIR[2], [(.16, 0, .26), (.26, -.02, .16), (.35, -.02, -.02), (.37, -.02, -.22), (.34, -.02, -.38)], .045); bague(o, LAI, .24, -.03, .17, .10, .02, 90)
@seul('pansement-toile', 'Pansement de toile', "Rouleau épais de toile écrue, épingle de laiton et pastille de cire dorée qui luit au centre.")
def _(o):
    o.p('rond', LIN[1], 0, .02, 0, .74, .74, .52, 90)
    for i in range(7): d = .74 - i * .088; o.p('rond', [LIN[2], '8F7D5A'][i % 2], 0, -.235 - i * .004, 0, d, d, .05, 90); bague(o, LIN[i % 3], 0, -.266 - i * .004, 0, d * .97, .03, 90)
    o.p('boule', '!FFB23C', 0, -.285, 0, .17, .10, .17).p('boule', '!FFE9A0', 0, -.32, .01, .09, .05, .09); [bague(o, 'A8966E', 0, y, 0, .75, .018, 90) for y in (-.14, .06, .2)]
    for i in range(6): a = -i * .33; x, z = .335 + .08 * math.sin(i * .9) + i * .035, -.02 - i * .095; o.p('bloc', LIN[i % 3], x, .02, z, .04, .42, .12, 0, -18 + i * 9)
    tige(o, LAI, (.16, -.10, .30), (.30, -.10, .52), .04); o.p('boule', 'D9A648', .32, -.10, .55, .15, .15, .15)
@seul('etincelle-coeur', 'Étincelle de cœur', "Petite cage de laiton en forme de goutte, entrouverte, une flamme crème prête à en sortir.")
def _(o):
    o.rond('8A6426', 0, 0, -.46, .52, .05).rond(LAI, 0, 0, -.42, .62, .06).rond('5A3A1C', 0, 0, -.37, .52, .02); prof = ((.30, -.37), (.34, -.22), (.32, -.06), (.24, .12), (.14, .27), (.09, .34))
    for k in range(8):
        if k == 7: continue
        u = -T / 4 + k * T / 8 + .39; fil(o, [LAI, '9A7030', 'D09A44'], [(math.cos(u) * a, math.sin(u) * a, z) for a, z in prof], .05)
    o.rond(LAI, 0, 0, .31, .26, .06).rond('9A7030', 0, 0, .37, .20, .05).p('boule', LAI, 0, 0, .44, .12, .12, .10); bague(o, LAI, 0, 0, .57, .24, .04, 90); [o.p('boule', 'D9B060', math.cos(i * T / 8) * .31, math.sin(i * T / 8) * .31, -.39, .05, .05, .05) for i in range(8)]
    for a in (0, 1, 2): fil(o, [LAI, '9A7030'], [(.33 + a * .07, -.02 - a * .10, z * .8 - .04) for z in (-.38, -.2, 0, .18)], .04)   # porte ouverte
    for z in (-.34, -.16, .10): tige(o, LAI, (.32, -.01, z), (.48, -.23, z), .035)
    o.p('boule', '!FFD98A', 0, 0, -.20, .26, .26, .28).p('pointe', '!FFC25A', 0, 0, .05, .22, .22, .34).p('boule', '!FFF3CC', 0, -.07, -.22, .17, .17, .2)
@seul('pain-epices', "Pain d'épices partagé", "Gros pain d'épices brun cassé en deux, glacé de miel luisant, posé dans un linge noué.")
def _(o):
    r = o.r; M = ['6A3A1E', '5A3018', '784524']
    for i in range(7):   # linge
        for k in range(5): x, y = -.48 + i * .16, -.34 + k * .17; o.p('bloc', LIN[(i + k) % 3], x, y, -.20 + .10 * (abs(x) / .48) ** 2 + .07 * (abs(y) / .34) ** 2, .172, .18, .035, (y * 35), -x * 30, 0)
    for s in (-1, 1): o.p('boule', LIN[2], s * .56, 0, -.04, .13, .13, .12); [o.p('bloc', LIN[i], s * .62, (i - 1) * .06, .05, .05, .07, .16, 0, s * 24, (i - 1) * 20) for i in range(3)]
    for s, t in ((-1, 9), (1, -7)):
        c = .255 * s; o.p('bloc', M[0], c, 0, -.02, .38, .44, .30, 0, 0, t).p('boule', M[2], c, 0, .12, .42, .48, .18, 0, 0, t)
        for i in range(16): o.p('boule', ['8A5A32', '7A4A28', '966238'][i % 3], c - s * .19, r.uniform(-.19, .19), r.uniform(-.13, .12), .075, .07, .07)
        o.p('boule', 'D98A28', c, -.01, .175, .36, .42, .10, 0, 0, t).p('boule', '!E8A030', c - .04, -.07, .205, .16, .16, .06)
        for x, h in ((-.10, .17), (.03, .11), (.12, .2)): o.p('rond', 'D98A28', c + x, -.225, .14 - h / 2, .05, .05, h).p('boule', 'E8A030', c + x, -.232, .14 - h, .06, .05, .07)
    gravats(o, 12, 0, -.24, .2, .06, .03, .055, M)
    for p in o.P[-12:]: p[2][2] -= .17

# --- protections ---
@seul('craie-veilleur', 'Craie de veilleur', "Gros bâton de craie ivoire enveloppé de cuir, poudre lumineuse qui tombe de la pointe.")
def _(o):
    o.p('rond', 'E4D8BC', 0, 0, -.17, .26, .26, .34).p('pan', 'D6C8A8', 0, 0, -.35, .24, .24, .08); [o.rond(['E4D8BC', 'CFC0A0'][i % 2], .005 * i, 0, -.42 + i * .015 - .03, .20 - .0 * i, .02) for i in range(3)]; o.p('pointe', 'E4D8BC', 0, 0, -.44, .2, .2, .12, 180)
    o.p('bloc', '8A7E68', .05, -.125, -.22, .05, .02, .12, 0, 20).p('rond', CUIR[0], 0, 0, .25, .32, .32, .50).p('rond', CUIR[2], 0, 0, .03, .36, .36, .13).p('boule', CUIR[1], 0, 0, .49, .32, .32, .14)
    [tige(o, COR[i % 3], (-.045 if i % 2 else -.05, -.165, .13 + i * .045), (.045, -.165, .10 + i * .045 + .04 * (i % 2)), .02) for i in range(8)]; tige(o, NOIR, (0, -.16, .11), (0, -.16, .47), .02)
    for z in (.085, -.02): [o.p('bloc', COR[i % 3], math.cos(i * T / 12) * .182, math.sin(i * T / 12) * .182, z, .02, .02, .045, 0, 20, i * 30) for i in range(12)]
    fil(o, CUIR[2], [(.05, .02, .53), (.20, .02, .55), (.30, .02, .40), (.31, .02, .22), (.24, .02, .16), (.18, .02, .26), (.12, .02, .46)], .035)
    for i in range(18): h = i / 18; o.p('boule', ['!FFD98A', '!FFB648', '!FFE9A0'][i % 3], o.r.gauss(0, .015 + .05 * h), o.r.gauss(0, .015 + .05 * h), -.50 - .20 * h, .03 - .012 * h, .03 - .012 * h, .03 - .012 * h)
@seul('parapluie-fer', 'Parapluie de fer', "Vieux parapluie fermé aux baleines de fer et à la toile de cuir rapiécée, poignée de bois courbe.")
def _(o):
    for i in range(12): z = -.20 + i * .062; d = .24 * math.sin(math.pi * (.30 + .62 * i / 11)) + .05; o.p('pan', CUIR[i % 3], 0, 0, z, d, d, .075, 0, 0, i * 7)
    for k in range(8): u = k * T / 8; tige(o, FER2, (math.cos(u) * .125, math.sin(u) * .125, -.22), (math.cos(u) * .135, math.sin(u) * .135, .12), .024); tige(o, FER2, (math.cos(u) * .135, math.sin(u) * .135, .12), (math.cos(u) * .03, math.sin(u) * .03, .50), .024); tige(o, '3A302C', (math.cos(u) * .12, math.sin(u) * .12, -.08 + .07 * (k % 4)), (math.cos(u) * .20, math.sin(u) * .20, -.05 + .07 * (k % 4)), .028)
    for k in range(9): u = k * T / 9; o.p('bloc', CUIR[k % 3], math.cos(u) * .12, math.sin(u) * .12, -.27, .10, .03, .12, 0, 0, math.degrees(u) + 90)
    o.p('rond', CUIR[2], 0, 0, -.14, .30, .30, .05).p('bloc', LAI, .02, -.155, -.14, .07, .02, .075).p('bloc', CUIR[2], .09, -.155, -.20, .05, .02, .15, 0, -18)
    o.p('bloc', '7A4E30', -.02, -.135, .07, .14, .02, .13, 0, 8); [o.p('bloc', COR[2], x, -.148, z, .012, .012, .035, 0, t) for x, z, t in ((-.08, .11, 70), (-.08, .05, 70), (.05, .10, 70), (.05, .04, 70), (-.03, .14, 0), (.01, .14, 0))]
    o.p('rond', FER, 0, 0, .52, .09, .09, .07).p('pointe', FER, 0, 0, .60, .07, .07, .13); o.p('rond', FER, 0, 0, -.34, .10, .10, .08).p('rond', FER2, 0, 0, -.38, .12, .12, .03); fil(o, ['6B4224', '5A371E', '7A4C28'], [(0, 0, -.38), (0, 0, -.56), (-.02, 0, -.64), (-.08, 0, -.70), (-.16, 0, -.71), (-.22, 0, -.66), (-.23, 0, -.59)], .07)
@seul('flacon-brume', 'Flacon de brume', "Flacon plat de verre fumé, bouchon d'argent terni, une brume pâle qui déborde et coule.")
def _(o):
    V = ['4E5452', '444A48']; o.p('boule', V[0], 0, 0, .02, .58, .30, .40).p('bloc', V[0], 0, 0, -.14, .50, .25, .44).p('boule', V[1], 0, 0, -.32, .56, .30, .26); [o.p('rond', V[1], s * .25, 0, -.14, .11, .23, .44) for s in (-1, 1)]
    tige(o, 'A8B4B0', (-.22, -.125, -.28), (-.22, -.125, .02), .025); [o.rond(V[i % 2], 0, 0, .19 + i * .035, .20 - .01 * i, .04) for i in range(4)]; bague(o, '8A9490', 0, 0, .33, .24, .05)
    o.p('rond', 'A8A8A0', .03, 0, .40, .13, .13, .07, 0, 12).p('pan', 'B8B8AE', .05, 0, .48, .24, .24, .08, 0, 12).p('boule', 'C6C6BC', .06, 0, .52, .20, .20, .06, 0, 12)
    for i in range(44):   # la brume coule en nappe, plus large en bas
        t = i / 44; x = .12 * math.sin(t * 6.5) - .03; z = .37 - t * .82; l = .06 + .10 * t; o.p('boule', ['!B4C0BA', 'BAC6C0', '!AEBBB6'][i % 3], x + l * math.sin(i * 2.1), -.13 - .02 * math.cos(i * 1.3), z, .15 + .03 * math.sin(i * 1.7), .07, .12)
    for i in range(16): a = i * 1.9; o.p('boule', ['!B4C0BA', '!AEBBB6'][i % 2], .12 + .013 * i + .05 * math.sin(a), .04 * math.cos(a), .36 + .013 * i + .03 * math.cos(a), .15 - .004 * i, .13, .13)

# --- actions et déplacements ---
@seul('ressorts-galoche', 'Ressorts de galoche', "Grosse semelle de bois ferrée, deux énormes ressorts vissés dessous, lanières de cuir épaisses.")
def _(o):
    B = ['6B4A2C', '5C3E24', '7A5632']; o.p('bloc', B[0], -.26, 0, .07, .34, .28, .16).p('bloc', B[1], .02, 0, .10, .32, .26, .11, 0, -6).p('bloc', B[0], .28, 0, .12, .34, .30, .14, 0, -4).p('rond', B[2], .44, 0, .135, .26, .29, .13).p('rond', B[1], -.42, 0, .07, .20, .27, .16)
    for s in (-1, 1): o.p('bloc', FER2, -.26, s * .148, .05, .40, .02, .06).p('bloc', FER2, .28, s * .158, .115, .38, .02, .055, 0, -4); rivets(o, [(x, s * .165, z) for x, z in ((-.40, .05), (-.26, .05), (-.12, .05), (.14, .10), (.28, .115), (.42, .125))], .035, '9A8A78')
    for x in (-.27, .30):   # ressorts
        o.p('rond', FER2, x, 0, -.02, .26, .26, .03).p('rond', FER2, x, 0, -.50, .28, .28, .03).p('rond', '3A302C', x, 0, -.24, .07, .07, .42); pts = [(x + .115 * math.cos(i * T / 10), .115 * math.sin(i * T / 10), -.03 - i * .0093) for i in range(51)]
        for i, (a, b) in enumerate(zip(pts, pts[1:])): tige(o, ['7A7672', '66625E', '8C8782'][i // 2 % 3], a, b, .042)
    for x, h in ((-.22, .30), (.16, .24)):
        pts = [(x + .02 * math.sin(a * 2), -.15 * math.cos(a), .14 + h * math.sin(a)) for a in [i * math.pi / 8 for i in range(9)]]
        for i, (a, b) in enumerate(zip(pts, pts[1:])): d = [q - p for p, q in zip(a, b)]; o.p('bloc', CUIR[i % 3], *[(p + q) / 2 for p, q in zip(a, b)], .11, math.hypot(*d) * 1.15, .03, math.degrees(math.atan2(d[2], d[1])))
        o.p('bloc', LAI, x, -.15, .26, .14, .03, .10, 12).p('bloc', CUIR[1], x, -.165, .26, .08, .03, .05, 12)
    for s in (-1, 1): fil(o, CUIR, [(-.22, s * .13, .26), (-.38, s * .12, .28), (-.48, s * .06, .28)], .05)
    tige(o, CUIR[0], (-.48, -.06, .28), (-.48, .06, .28), .05)
@seul('cafe-nuit', 'Café de nuit', "Petite cafetière de fer émaillé bleu nuit, écaillée, couvercle attaché par un fil, café fumant au bec.")
def _(o):
    E = ['23406E', '1D365E', '2A4A7C']; [o.rond(E[i % 3], 0, 0, -.42 + i * .07, .60 - .026 * i, .075) for i in range(10)]; o.rond('7A5232', 0, 0, -.45, .64, .045).rond('7A5232', 0, 0, .27, .38, .035).p('boule', E[0], 0, 0, .31, .36, .36, .20).p('rond', '7A5232', 0, 0, .42, .05, .05, .06).p('boule', '8A6440', 0, 0, .47, .10, .10, .08)
    fil(o, E, [(-.24, 0, -.22), (-.36, 0, -.14), (-.42, 0, .0), (-.43, 0, .14), (-.47, 0, .27)], .115); o.p('rond', '7A5232', -.48, 0, .30, .12, .09, .03, 0, -24); fumee(o, -.48, .36, .95)
    fil(o, '7A5232', [(.23, 0, .18), (.34, 0, .20), (.43, 0, .12)], .04); pts = [(.36, 0, .19), (.43, 0, .14), (.47, 0, .04), (.46, 0, -.07), (.41, 0, -.17), (.34, 0, -.24)]; [torsade(o, a, b, .085, 4) for a, b in zip(pts, pts[1:])]; tige(o, '7A5232', (.36, 0, -.22), (.25, 0, -.28), .04)
    fil(o, '8A7A68', [(-.10, -.18, .30), (-.02, -.24, .16), (.10, -.25, .12), (.22, -.17, .17), (.27, -.05, .24)], .02)
    for a, z, t in ((-120, -.30, .07), (-60, -.12, .06), (-95, .02, .05), (-30, -.33, .08), (-140, -.05, .05), (80, -.2, .08), (140, .05, .06)): d = .30 - .018 * ((z + .42) / .07) / 2 * 1.4; o.p('boule', '4A3428', math.cos(R3(a)) * d, math.sin(R3(a)) * d, z, t, t, t * .8)
    tige(o, '8FB0DC', (-.17, -.20, -.30), (-.13, -.185, .10), .03)
@seul('sifflet-rappel', 'Sifflet de rappel', "Gros sifflet de laiton à deux tubes, cordon de cuir tressé, petites ondes ambre à la sortie.")
def _(o):
    L = [LAI, 'A87A30', 'D09A44']
    for s in (-1, 1):
        x = s * .115; o.p('rond', L[s > 0], x, 0, .08, .23, .23, .56); [o.p('rond', 'D9A648', x, 0, z, .265, .265, .045) for z in (.35, .28, -.18, -.12)]; o.p('rond', NOIR, x, 0, .375, .18, .18, .012).p('bloc', 'D9A648', x, -.10, .16, .15, .05, .13).p('bloc', NOIR, x, -.115, .155, .10, .05, .08)
    o.p('bloc', L[0], 0, 0, -.26, .40, .22, .14).p('bloc', L[1], 0, -.01, -.37, .32, .17, .14, 8).p('bloc', 'D9A648', 0, -.03, -.45, .34, .11, .04); [o.p('rond', L[2], s * .21, 0, -.25, .10, .10, .05, 0, 90) for s in (-1, 1)]
    bague(o, LAI, -.27, 0, -.24, .15, .03, 90); c = ['6E3A22', '5A2E1A', '7E4630']; fil(o, c, [(-.33, 0, -.25), (-.43, .01, -.34), (-.47, .02, -.48), (-.40, .03, -.60), (-.26, .03, -.64), (-.14, .03, -.60)], .045); fil(o, c, [(-.33, 0, -.25), (-.38, .05, -.38), (-.38, .06, -.50), (-.28, .06, -.55), (-.14, .03, -.60)], .04); o.p('boule', c[0], -.34, 0, -.26, .09, .08, .09)
    for i, d in enumerate((.20, .30, .40)):
        pts = [(math.cos(a) * d * .8, 0, .42 + math.sin(a) * d * .6) for a in [math.pi * (.15 + .1 * k) for k in range(8)]]; fil(o, ['!FFE9A0', '!FFC25A', '!FFB648'][i], pts, .02 - .004 * i)
@seul('passe-partout', 'Passe-partout', "Trousseau de trois grosses clés de fer sur un anneau de laiton, l'une rafistolée au fil de cuivre.")
def _(o):
    for k in range(20): a = k * T / 20; tige(o, [LAI, 'D09A44'][k % 2], (math.cos(a) * .18, 0, .38 + math.sin(a) * .18), (math.cos(a + .33) * .18, 0, .38 + math.sin(a + .33) * .18), .04)
    def cle(n, t, l, tete, dents, cu):
        q = Objet(n); c = ['5A4E46', '4A403A', '6A5C52'][n % 3]; bague(q, c, 0, 0, -.06, .21, .05, 90); bague(q, c, 0, .0, -.06, .17, .05, 90); tige(q, c, (0, 0, -.15), (0, 0, -l), .055); q.p('rond', '7A6A5E', 0, 0, -.18, .09, .09, .035).p('rond', '7A6A5E', 0, 0, -l + .01, .075, .075, .03)
        [q.p('bloc', c, .075, 0, -l + .05 + i * .062, .12 - .03 * (i == 1), .04, .038) for i in range(dents)]; q.p('bloc', c, .045, 0, -l + .05 + (dents - 1) * .031, .05, .035, dents * .062)
        if cu: [q.p('rond', ['C8743A', 'B0602F'][i % 2], 0, 0, -.34 + i * .024, .08, .08, .026) for i in range(6)]
        pose(o, q, .0 + t[0], t[1], .22, 0, t[2])
    cle(1, (-.03, -.02, 24), .66, 0, 3, False); cle(2, (0, -.06, 0), .74, 0, 2, False); cle(3, (.04, -.02, -22), .60, 0, 3, True)

# --- lumière et ville ---
@seul('fusee-detresse', 'Fusée de détresse', "Tube de laiton trapu à poignée de bois, une étoile ambre éclatante sort de la gueule.")
def _(o):
    o.p('rond', LAI, 0, 0, .14, .24, .24, .46); [o.p('rond', c, 0, 0, z, d, d, e) for z, d, e, c in ((.37, .31, .06, 'D9A648'), (.24, .27, .035, '6E4A24'), (.08, .28, .05, '6E4A24'), (-.10, .28, .06, 'D9A648'), (.41, .33, .03, LAI))]; o.p('rond', NOIR, 0, 0, .427, .25, .25, .01)
    for i in range(5): d = (.18, .165, .15, .17, .20)[i]; o.p('rond', BO[i % 4], 0, 0, -.18 - i * .075, d, d, .082)
    [o.p('rond', '6E4A24', 0, 0, z, .20, .20, .03) for z in (-.15, -.50)]; rivets(o, [(math.cos(i * T / 8) * .145, math.sin(i * T / 8) * .145, -.10) for i in range(8)], .035); bague(o, LAI, .0, 0, -.57, .09, .02, 90); [tige(o, COR[i % 3], (0, 0, -.60), (-.03 + i * .02, 0, -.74), .022) for i in range(4)]
    o.p('boule', '!FFF3CC', 0, 0, .50, .17, .17, .17); [tige(o, ['!FFC25A', '!FFE9A0', '!FF9A30'][i % 3], (0, 0, .50), [v + w for v, w in zip((0, 0, .50), sur(i * 47, 12 + 24 * (i % 4), .20 + .04 * (i % 3)))], .03, 'pointe') for i in range(15)]; [o.p('boule', '!FFB648', *[v + w for v, w in zip((0, 0, .5), sur(i * 77, 30 + 11 * i, .30))], .025, .025, .025) for i in range(6)]
@seul('meche-eternelle', 'Mèche éternelle', "Grosse mèche tressée roulée en spirale dans une coupelle de laiton, flamme crème parfaitement droite.")
def _(o):
    o.rond('8A6426', 0, 0, -.36, .40, .05).rond(LAI, 0, 0, -.31, .30, .05).rond('9A7030', 0, 0, -.27, .22, .09); [o.rond([LAI, 'A87A30'][i % 2], 0, 0, -.19 + i * .035, .46 + .09 * i, .04) for i in range(5)]
    for k in range(28): a = k * T / 28; tige(o, ['D09A44', LAI][k % 2], (math.cos(a) * .41, math.sin(a) * .41, -.01), (math.cos(a + .24) * .41, math.sin(a + .24) * .41, -.01), .05)
    o.rond('5A3E1E', 0, 0, -.03, .74, .02); pts = [(math.cos(i * .42) * (.33 - i * .0058), math.sin(i * .42) * (.33 - i * .0058), .02 + i * .0022) for i in range(52)]; [tige(o, LIN[i % 3], a, b, .088) for i, (a, b) in enumerate(zip(pts, pts[1:]))]; torsade(o, (0, 0, .06), (0, 0, .24), .07, 4, LIN)
    o.p('boule', '!FFD98A', 0, 0, .31, .13, .13, .18).p('pointe', '!FFC25A', 0, 0, .46, .115, .115, .30).p('boule', '!FFF3CC', 0, -.03, .31, .08, .08, .12); bague(o, LAI, -.50, 0, -.08, .18, .035, 90); o.p('boule', LAI, -.41, 0, -.04, .08, .07, .07)
@seul('eponge-suie', 'Éponge à suie', "Grosse éponge beige serrée dans une pince de cuivre, une moitié gorgée de suie noire qui s'égoutte.")
def _(o):
    r = o.r; o.p('boule', 'B8965E', 0, 0, .28, .44, .38, .46)
    for i in range(70):
        a, h = i * 137.5, math.degrees(math.asin(1 - 2 * (i + .5) / 70)); x, y, z = sur(a, h, .20); sale = x > .02 + .05 * math.sin(i); o.p('boule', r.choice(['1A171C', '241F24', '141216']) if sale else r.choice(['C9A870', 'B8965E', 'D6B882']), x * 1.06, y * .95, .28 + z * 1.12, .10, .10, .10)
    [o.p('boule', '5E4426', *[v * k + w for v, k, w in zip(sur(190 + i * 31, -30 + i * 13, .245), (1, .92, 1.06), (0, 0, .28))], .035, .035, .035) for i in range(7)]
    for x, z, h in ((.16, .02, .12), (.09, .0, .17), (.21, .10, .09)): o.p('rond', '1A171C', x, -.05, z - h / 2 + .03, .035, .035, h).p('boule', '1A171C', x, -.05, z - h + .03, .05, .05, .07)
    for s in (-1, 1): fil(o, CU, [(s * .03, 0, -.26), (s * .10, 0, -.13), (s * .22, -.02, .02), (s * .27, -.03, .17), (s * .24, -.05, .30)], .055); o.p('bloc', CU[2], s * .235, -.05, .31, .05, .13, .14)
    o.p('boule', CU[2], 0, 0, -.20, .12, .11, .12).p('rond', CU[0], 0, 0, -.28, .11, .11, .05); [o.p('rond', BO[i % 4], 0, 0, -.35 - i * .06, .10 + .008 * i, .10 + .008 * i, .066) for i in range(5)]; [o.rond(CU[1], 0, 0, -.33 - i * .025, .115, .022) for i in range(4)]; o.rond(CU[0], 0, 0, -.66, .12, .035)
@seul('plume-muette', 'Plume muette', "Grande plume de chouette crème et brune, tige entourée de feutre et de laiton, un grelot sans battant au bout.")
def _(o):
    P = ['D8C6A0', 'CBB68C', 'E2D4B4'], ['5E4630', '6E543A', '4E3A28']; n = 26
    for i in range(n):
        t = i / (n - 1); z = -.20 + t * .82; w = .19 * math.sin(math.pi * (.16 + .80 * t)) ** .75; c = P[1 if i % 4 > 1 else 0]
        for s in (-1, 1): o.p('boule', c[i % 3], s * w * .52, .015 * s, z + w * .25, w * 1.15, .035, .085, 0, -s * 32)
    tige(o, '8A6A44', (0, -.012, -.35), (.0, -.012, .62), .026); o.p('boule', P[0][2], 0, 0, .64, .09, .03, .10)
    for i in range(6): o.p('boule', P[0][i % 3], (i % 2 * 2 - 1) * (.05 + .012 * i), 0, -.20 - .012 * i, .05, .03, .11, 0, (i % 2 * 2 - 1) * 30)
    o.p('rond', '4A4038', 0, 0, -.40, .075, .075, .25); [o.rond([LAI, '8A6A44'][i % 2], 0, 0, -.51 + i * .03, .085, .016) for i in range(8)]; o.p('boule', 'B88A40', 0, 0, -.62, .17, .17, .17).p('rond', 'D09A44', 0, 0, -.62, .178, .178, .02).p('bloc', NOIR, 0, -.075, -.655, .09, .03, .018).p('bloc', NOIR, 0, -.06, -.67, .018, .06, .05)
@seul('sablier-fele', 'Sablier fêlé', "Sablier trapu en bois et laiton, verre fêlé réparé à la cire, sable ambre arrêté en pleine chute.")
def _(o):
    for s in (-1, 1): o.p('rond', '5E3E24', 0, 0, s * .44, .58, .58, .07).p('rond', LAI, 0, 0, s * .395, .54, .54, .03).p('rond', '8A6030', 0, 0, s * .485, .50, .50, .03); bague(o, 'D09A44', 0, 0, s * .44, .61, .035)
    for k in range(4): u = k * T / 4 + .78; x, y = math.cos(u) * .235, math.sin(u) * .235; tige(o, '8A6030', (x, y, -.39), (x, y, .39), .045); [o.p('rond', LAI, x, y, z, .07, .07, .03) for z in (-.34, -.12, .12, .34)]
    G = ['8A9A92', '7C8C86']; prof = (.155, .165, .16, .14, .10, .06, .04)
    for i, d in enumerate(prof):
        for s in (-1, 1): z = s * (.345 - i * .053); bas = s < 0; c = ['!E8A030', 'D99028'][i % 2] if (bas and i < 4) or (not bas and i in (4, 5)) else G[i % 2]; o.p('rond', c, 0, 0, z, d * 2, d * 2, .058)
    o.p('pointe', '!F0B040', 0, 0, -.14, .20, .20, .09).p('boule', '!FFD98A', 0, -.045, 0, .05, .05, .09); fil(o, ['!FFC25A', 'E8A030'], [(-.10, -.135, .33), (-.03, -.165, .25), (-.07, -.155, .18), (.03, -.125, .12)], .022); fil(o, 'E8A030', [(-.03, -.165, .25), (.07, -.15, .27), (.11, -.12, .31)], .018)
    o.p('boule', 'F2F4EC', -.10, -.13, -.20, .025, .02, .10)
# --- rares ---
@seul('fragment-aube', "Fragment d'aube", "Éclat de cristal ambre et rose serti dans une griffe de laiton, un lever de soleil brille à l'intérieur.")
def _(o):
    for z, d, h, c in ((-.30, .22, .14, '!FF9A30'), (-.18, .32, .16, '!FFB04A'), (-.03, .38, .18, '!FFC07A'), (.13, .38, .18, 'F2A48C'), (.28, .32, .16, 'E8949A')): o.p('pan', c, 0, 0, z, d, d * .8, h)
    o.p('toit', 'F0A8AC', 0, 0, .48, .32, .256, .26).p('toit', '!FF8A28', 0, 0, -.44, .22, .18, .16, 180); [tige(o, 'FFD9C4', a, b, .016) for a, b in (((-.16, -.135, .35), (-.01, -.02, .60)), ((.16, -.135, .35), (.01, -.02, .60)), ((-.17, -.15, .05), (-.16, -.135, .35)), ((.19, -.15, .05), (.16, -.135, .35)))]
    o.p('boule', '!FFF3CC', 0, -.145, -.10, .15, .08, .15); [tige(o, '!FFE9A0', (0, -.16, -.10), (math.cos(a) * .15, -.16, -.10 + math.sin(a) * .18), .02, 'pointe') for a in [math.pi * k / 6 for k in range(7)]]; o.p('bloc', 'B8602C', 0, -.155, -.20, .26, .03, .05)
    for u in (-150, -30, 90, 205): c, s = math.cos(R3(u)), math.sin(R3(u)) * .85; fil(o, [LAI, 'A87A30', 'D09A44'], [(c * .04, s * .04, -.56), (c * .18, s * .18, -.46), (c * .25, s * .25, -.28), (c * .255, s * .255, -.08), (c * .22, s * .22, .06)], .065); o.p('pointe', 'D9A648', c * .20, s * .20, .12, .055, .055, .13, 0, 0)
    o.p('boule', LAI, 0, 0, -.57, .14, .14, .10); bague(o, LAI, .0, .20, .30, .17, .03, 90); tige(o, LAI, (0, .20, .05), (0, .20, .22), .045)
@seul('cloche-minuit', 'Cloche de minuit', "Petite cloche de bronze sombre ornée d'une lune, ruban bleu nuit, une onde dorée en sort.")
def _(o):
    BR = ['6A4C2C', '5C4026', '785836']; prof = (.345, .30, .265, .24, .225, .215, .205, .19, .165, .12)
    [o.rond(BR[i % 3], 0, 0, -.36 + i * .055, d * 2, .06) for i, d in enumerate(prof)]; bague(o, '9A7440', 0, 0, -.33, .71, .05); bague(o, '8A6636', 0, 0, -.20, .55, .03); bague(o, '8A6636', 0, 0, .08, .44, .03); o.rond(NOIR, 0, 0, -.366, .58, .012); o.p('boule', '9A7440', 0, 0, -.40, .15, .15, .15)
    for i in range(9): a = R3(70 + i * 27.5); w = .035 * math.sin(math.pi * (i + .5) / 9) + .015; o.p('boule', '!FFC25A', .02 + math.cos(a) * .085, -.232 - .0 * i, -.05 + math.sin(a) * .085, w * 1.6, .035, w * 1.6)
    o.p('boule', '!FFE9A0', .07, -.225, .02, .03, .03, .03); o.p('rond', '8A6636', 0, 0, .22, .10, .10, .06); bague(o, '9A7440', 0, 0, .29, .15, .035, 90)
    R = ['24365E', '1C2B4C', '2E4474']; o.p('boule', R[0], 0, -.02, .36, .13, .11, .11)
    for s in (-1, 1): [o.p('bloc', R[i % 3], s * (.08 + .045 * i), -.02, .40 + .045 * math.sin(i * 1.2), .07, .10, .025, 0, -s * (30 - 22 * i)) for i in range(4)]; [o.p('bloc', R[i % 3], s * (.10 + .05 * i), -.04 - .012 * i, .31 - i * .075, .10, .025, .095, 0, -s * (38 - 9 * i)) for i in range(5)]
    for d in (.86, 1.0):
        for k in range(30): a = k * T / 30; tige(o, '!FFC25A' if d < .9 else '!FFB648', (math.cos(a) * d / 2, math.sin(a) * d / 2, -.28), (math.cos(a + .2) * d / 2, math.sin(a + .2) * d / 2, -.28), .016 if d < .9 else .01)
