"""Suie vivante des Éteints : racines noires qui sortent des cratères et des brèches, avec quelques braises mauves."""
from cour import *
o = Objet(9); r = o.r; NOIR = ['17141B', '1E1A24', '120F15']
def racine(x, y, z, cap, l, ep, monte=.0, n=9):
    """Suite de tronçons ronds de plus en plus fins, qui se chevauchent ; retombe vers le sol."""
    ep *= 1.9
    for i in range(n):
        k = 1 - i / n; pas = l / n; cap += r.uniform(-.5, .5); vz = monte * (1 - 2.1 * i / n); e = ep * (.16 + .84 * k)
        q = (x + math.cos(cap) * pas, y + math.sin(cap) * pas, max(.012, z + vz * pas)); d = [b - a for a, b in zip((x, y, z), q)]; h = math.hypot(*d)
        o.p('rond', r.choice(NOIR), *[(a + b) / 2 for a, b in zip((x, y, z), q)], e, e, h * 1.18 + e * .3, 0, math.degrees(math.acos(d[2] / h)), math.degrees(math.atan2(d[1], d[0])))
        if i in (0, 2): o.p('boule', r.choice(NOIR), *q, e * 1.25, e * 1.25, e * 1.15)
        if i == 4 and r.random() < .75: o.p('boule', '!4A22C8', q[0], q[1], q[2] + e * .35, .06, .06, .045)
        x, y, z = q
def nid(cx, cy, z, n, l, ep, vers, ouvert=math.pi, monte=.8):
    for i in range(n): racine(cx + r.gauss(0, .1), cy + r.gauss(0, .1), z, vers + (i / max(1, n - 1) - .5) * 2 * ouvert, l * r.uniform(.6, 1.1), ep * r.uniform(.7, 1.1), monte * r.uniform(.2, 1))
nid(-2.6, -2.9, .02, 8, 1.15, .055, 0)          # cratère de devant
nid(2.9, -.1, .02, 6, .8, .045, 0)              # cratère de droite
nid(2.45, 2.75, .45, 5, 1.1, .06, -1.7, .7, .3)  # brèche du nord
nid(-3.75, -.45, .5, 5, .95, .055, -.2, .8, .3)  # brèche de l'ouest
nid(-1.03, 2.8, .30, 4, .6, .04, -1.57, .8, .2)  # sous la porte
o.ecrire('suie-vivante')
