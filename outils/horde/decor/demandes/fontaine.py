"""Demande « pieces » de la fontaine, envoyée à IllustrationLab puis fabriquée par Blender sur le PC."""
import json, math, random, sys
r = random.Random(4); P = []; T = math.tau; R = lambda v: round(v, 4)
def p(f, c, x, y, z, a, b, h, rx=0, ry=0, rz=0): P.append([f, c, [R(x), R(y), R(z)], [R(a), R(b), R(h)], [R((v + 180) % 360 - 180) for v in (rx, ry, rz)]])
def anneau(n, r0, r1, z0, z1, teintes, dec=0, joint=.012, par=1, jeu=.004, creux=()):
    """Couronne de pierres : « par » blocs de même teinte par pierre."""
    for i in range(n):
        k = i // par; q = random.Random(k * 31 + int(r0 * 997)); a = (i + .5 + dec) * T / n; m = (r0 + r1) / 2; w = 2 * r1 * math.tan(math.pi / n) - joint * (1 if par == 1 else .5); h = q.uniform(-jeu, jeu) - (.022 if k in creux else 0) + (i % 2) * .0012
        p('bloc', q.choice(teintes), m * math.cos(a), m * math.sin(a), (z0 + z1 + h) / 2, r1 - r0, w, z1 - z0 + h, 0, 0, math.degrees(a))
G = ['5A6068', '646A71', '525962', '6E7277', '5F6469']; C = ['7A7D80', '84868A', '70757B', '8A8A88']; J = '2A3542'
p('rond', J, 0, 0, .045, 1.93, 1.93, .09); anneau(24, .79, .985, 0, .10, G)
p('rond', J, 0, 0, .235, 1.66, 1.66, .27); p('rond', '6E7277', 0, 0, .12, 1.80, 1.80, .05); anneau(24, .70, .855, .145, .405, G, par=2, joint=.014, jeu=.002)
anneau(24, .76, .872, .392, .418, C, joint=0, jeu=.001); anneau(24, .665, .885, .418, .498, C, dec=1, par=2, joint=.01, creux=(3, 8)); anneau(24, .867, .888, .49, .5015, ['A9A79F', '9C9C98'], dec=1, joint=.03, jeu=.001)
p('rond', '15273A', 0, 0, .385, 1.44, 1.44, .032)
for d, c in ((1.22, '244A60'), (.86, '2F6377'), (.56, '3E7F92')): p('anneau', c, 0, 0, .4005, d, d, .008)
for d, z, h, c in ((.46, .415, .05, 0), (.36, .455, .035, 1), (.27, .49, .04, 2), (.20, .60, .20, 0), (.27, .70, .028, 3), (.19, .73, .04, 0), (.27, .752, .022, 1)): p('rond', C[c], 0, 0, z, d, d, h)
for i in range(8): a = i * T / 8; p('bloc', G[2], .098 * math.cos(a), .098 * math.sin(a), .60, .02, .018, .17, 0, 0, math.degrees(a))   # cannelures
p('pointe', C[0], 0, 0, .80, .70, .70, .16, 180); p('rond', C[1], 0, 0, .868, .72, .72, .034); p('anneau', 'A9A79F', 0, 0, .885, .70, .70, .02); p('rond', '244A60', 0, 0, .884, .60, .60, .01)
for i in range(12): a = i * T / 12; p('bloc', C[2], .30 * math.cos(a), .30 * math.sin(a), .838, .05, .05, .03, 0, 0, math.degrees(a))   # godrons sous la vasque
for d, z, h, c in ((.20, .90, .035, 0), (.12, .945, .06, 1), (.17, .985, .025, 3), (.09, 1.01, .03, 0)): p('rond', C[c], 0, 0, z, d, d, h)
p('boule', C[1], 0, 0, 1.085, .15, .15, .14); p('rond', C[3], 0, 0, 1.15, .06, .06, .016); p('pointe', C[0], 0, 0, 1.175, .045, .045, .05)
for i in range(4):   # quatre filets d'eau, deux brins chacun
    for s, w in ((0, .026), (.13, .014)):
        a = i * T / 4 + .35 + s; q = [(.352 + .10 * t ** .6, .885 - .485 * t * t) for t in (0, .25, .45, .62, .77, .89, 1)]
        for (x0, z0), (x1, z1) in zip(q, q[1:]): m = (x0 + x1) / 2; p('bloc', '!7FD4E6' if s else '!A5DEEA', m * math.cos(a), m * math.sin(a), (z0 + z1) / 2, .009, w, math.hypot(x1 - x0, z1 - z0) + .006, 0, -math.degrees(math.atan2(x1 - x0, z0 - z1)), math.degrees(a))
    a = i * T / 4 + .40; p('pan', '!6FB9CC', .455 * math.cos(a), .455 * math.sin(a), .403, .11, .11, .006); p('pan', '!C6EAF1', .455 * math.cos(a), .455 * math.sin(a), .407, .05, .05, .006)
for d, a, z, t in ((.56, -.9, .408, .085), (.60, -1.35, .408, .07), (.775, -1.15, .507, .08), (.52, 2.9, .408, .08), (.78, 3.6, .507, .075), (.90, -2.1, .106, .085), (.90, .4, .106, .07)):   # feuilles : trois lobes
    for k in (-1, 0, 1): b = a * 3 + k * .9; p('toit', ['B98A4E', 'A8682E', 'C9803A'][k + 1], d * math.cos(a) + t * .28 * math.cos(b), d * math.sin(a) + t * .28 * math.sin(b), z + .004 + k * .001, t * .85, t * .36, .008, 0, 0, math.degrees(b))
for i in range(44):   # mousse au pied
    a = r.choice(range(24)) * T / 24 + r.uniform(-.04, .04); d, z = r.choice(((.885, .104), (.985, .004), (.868, .15))); s = r.uniform(.03, .065); p('toit', r.choice(['4C5A34', '3E4B2E', '5C6B3C']), d * math.cos(a), d * math.sin(a), z, s, s * 1.3, s * .35, 0, 0, math.degrees(a))
json.dump({'pieces': P}, open(sys.argv[1], 'w'), separators=(',', ':')); print(len(P), 'pièces')
