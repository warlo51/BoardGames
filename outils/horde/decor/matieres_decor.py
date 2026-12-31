"""Matières peintes du décor : huit carrés répétables empilés dans une image. Rouge et vert = pente, bleu = valeur peinte.
Ordre : 0 pierre de taille, 1 enduit, 2 planches, 3 zinc, 4 pavés, 5 carrelage, 6 toile, 7 gouache."""
import os, numpy as np
from PIL import Image
from scipy import ndimage as nd
N = 512; g = np.random.default_rng(27); Y, X = np.mgrid[0:N, 0:N] / N
flou = lambda a, s: nd.gaussian_filter(a, s, mode='wrap')
def bruit(sx, sy=None): a = flou(g.standard_normal((N, N)), (sy or sx, sx)); return a / a.std()
def touches(n, long, larg, angle=None):
    """Coups de pinceau : de petites ellipses de valeurs différentes, comme une gouache posée à plat."""
    im = np.zeros((N, N)); yy, xx = np.mgrid[-long:long + 1, -long:long + 1]
    for _ in range(n):
        a = g.uniform(0, 3.14) if angle is None else angle + g.normal(0, .12); u, v = xx * np.cos(a) + yy * np.sin(a), -xx * np.sin(a) + yy * np.cos(a)
        m = (np.abs(u) < long * g.uniform(.4, 1)) & (np.abs(v + 1.5 * np.sin(u / 9)) < larg * g.uniform(.4, 1)); cy, cx = g.integers(0, N, 2); val = g.normal()
        ys, xs = (cy + yy[m]) % N, (cx + xx[m]) % N; im[ys, xs] = im[ys, xs] * .35 + val * .65
    im = flou(im, .7); return im / im.std()
def grille(l, h, decale=True, usure=2.2, joint=.03):
    """Blocs en quinconce : distance au joint et numéro de bloc, bords ondulés à la main."""
    dx, dy = bruit(14) * usure / N, bruit(14) * usure / N; y = (Y + dy) % 1 * h; r = np.floor(y); x = ((X + dx) % 1 * l + (r % 2) * .5 * decale) % l; c = np.floor(x)
    fx, fy = np.abs(x - c - .5) / l, np.abs(y - r - .5) / h; d = np.minimum(.5 / l - fx, .5 / h - fy); return d, (r * 37 + c * 11).astype(int) % 997
def couche(haut, val, force=2.2):
    nx = (np.roll(haut, 1, 1) - np.roll(haut, -1, 1)) * force; ny = (np.roll(haut, -1, 0) - np.roll(haut, 1, 0)) * force
    return np.stack([np.clip(.5 + nx, 0, 1), np.clip(.5 + ny, 0, 1), np.clip(val, 0, 1)], -1)
pas = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
teinte = lambda n, k: np.random.default_rng(5).normal(0, k, 997)[n]
P = touches(5200, 15, 4); S = []
def blocs(l, h, j, ecart, relief=1., **k):
    d, n = grille(l, h, **k); creux = pas(0, j, d); val = .6 + teinte(n, ecart) + P * .045 + bruit(26) * .02
    val += .12 * (pas(j, j * 1.6, d) - pas(j * 1.7, j * 3.2, d)) * (g.random(997)[n] > .25); return couche(creux * relief + P * .035 + teinte(n, .06), val * (.24 + .76 * creux)), d, n
S.append(blocs(2, 4, .012, .055)[0])                                             # pierre de taille
fis = np.abs(bruit(30)) < .035; eclat = pas(1.35, 1.5, bruit(22) + bruit(5) * .25)     # enduit écaillé
S.append(couche(P * .05 - eclat * .5, .62 + P * .05 + bruit(40) * .03 - eclat * .2 - flou(fis * (bruit(50) > .6), .8) * .22))
b = np.floor(X * 6); fibres = touches(4200, 26, 2, np.pi / 2); dj = np.minimum(X * 6 - b, 1 - (X * 6 - b)) / 6; q = pas(0, .008, dj)   # planches verticales
S.append(couche(q + fibres * .05, (.6 + np.array([.02, -.07, .05, -.02, .07, -.05])[b.astype(int)] + fibres * .06) * (.25 + .75 * q)))
z = np.minimum(X * 2 % 1, 1 - X * 2 % 1) / 2; z = 1 - pas(.006, .016, z); S.append(couche(z * .8 + P * .03, .6 + z * .16 + P * .05 - bruit(6, 60) * .035))   # zinc à tasseaux
# pavés de Paris en rangs, dessus bombé
d, n = grille(8, 8, usure=3.2); bomb = pas(0, .016, d) * .55 + pas(0, .05, d) * .45
S.append(couche(bomb * 1.5 + teinte(n, .12) + P * .04, (.6 + teinte(n, .075) + P * .04) * (.16 + .84 * pas(0, .012, d)) + .07 * pas(.02, .05, d), 1.8))
d, n = grille(4, 4, False, .4); cc = (np.floor(X * 4) + np.floor(Y * 4)) % 2; S.append(couche(pas(0, .006, d) * .5 + P * .015, (np.where(cc, .74, .3) + teinte(n, .02) + P * .03) * (.45 + .55 * pas(0, .005, d))))   # damier
r = np.abs(X * 4 % 1 - .5) < .25; S.append(couche(np.sin(X * 4 * 2 * np.pi) * .1 + P * .02, np.where(r, .7, .4) + P * .035 + bruit(5, 50) * .02))   # toile rayée
S.append(couche(P * .06, .62 + P * .06 + bruit(34) * .02))                             # gouache
o = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../../public/horde/3d/decor/matieres.jpg'); os.makedirs(os.path.dirname(o), exist_ok=True)
Image.fromarray((np.concatenate(S) * 255).astype('uint8')).save(o, quality=84, subsampling=0); print(os.path.getsize(o) // 1024, 'Ko')
