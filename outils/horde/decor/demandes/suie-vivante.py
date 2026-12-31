"""Suie vivante des Éteints : racines noires qui sortent des cratères et des brèches, avec quelques braises mauves."""
from cour import *
o = Objet(9); r = o.r; NOIR = ['17141B', '1E1A24', '120F15']
def racine(x, y, z, cap, l, ep, monte=.0, n=6):
    ep *= 1.55
    """Suite de tronçons de plus en plus fins ; retombe vers le sol."""
    for i in range(n):
        k = 1 - i / n; pas = l / n; cap += r.uniform(-.55, .55); vz = monte * (1 - 2.1 * i / n)
        q = (x + math.cos(cap) * pas, y + math.sin(cap) * pas, max(.015, z + vz * pas)); o.barre(r.choice(NOIR), (x, y, z), q, ep * (.25 + .75 * k)); o.p('boule', r.choice(NOIR), *q, *([ep * (.4 + 1.6 * k)] * 3))
        if i == n // 2 and r.random() < .7: o.p('boule', '!8E6BD8', q[0], q[1], q[2] + ep * (.3 + .6 * k), .055, .055, .045)
        x, y, z = q
def nid(cx, cy, z, n, l, ep, vers, ouvert=math.pi, monte=.8):
    for i in range(n): racine(cx + r.gauss(0, .1), cy + r.gauss(0, .1), z, vers + (i / max(1, n - 1) - .5) * 2 * ouvert, l * r.uniform(.6, 1.1), ep * r.uniform(.7, 1.1), monte * r.uniform(.2, 1))
nid(-2.6, -2.9, .02, 8, 1.15, .055, 0)          # cratère de devant
nid(2.9, -.1, .02, 6, .8, .045, 0)              # cratère de droite
nid(2.45, 2.75, .45, 5, 1.1, .06, -1.7, .7, .3)  # brèche du nord
nid(-3.75, -.45, .5, 5, .95, .055, -.2, .8, .3)  # brèche de l'ouest
nid(-1.03, 2.8, .30, 4, .6, .04, -1.57, .8, .2)  # sous la porte
o.ecrire('suie-vivante')
