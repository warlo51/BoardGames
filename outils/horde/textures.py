"""Matières répétables (brique, enduit, bois, zinc, bitume, dalle) : rouge et vert = relief, bleu = clarté. Une bande de 6 carrés."""
import numpy as np, os
from PIL import Image
from scipy.ndimage import gaussian_filter as flou, map_coordinates
N = 512; r = np.random.default_rng(4); Y, X = np.mgrid[0:N, 0:N] / N
def bruit(e, o=5, g=0):   # bruit fractal répétable
    f = np.zeros((N, N)); fx = np.fft.fftfreq(N) * N; k = np.hypot(*np.meshgrid(fx, fx)); s = np.fft.ifft2(np.fft.fft2(np.random.default_rng(int(e * 7 + g)).normal(size=(N, N))) * (k > 0) * np.exp(-(e / np.maximum(k, .5)) ** 2) / np.maximum(k, e) ** 1.25).real
    return s / s.std()
def norme(a): return (a - a.min()) / np.ptp(a)
def brique():
    n = 12; v = Y * n; l = np.floor(v); u = X * 4 + (l % 2) * .5 + bruit(6) * .006; c = np.floor(u) % 4; fu, fv = u % 1, (v + bruit(5, g=2) * .02) % 1
    d = np.minimum(np.minimum(fu, 1 - fu) * 3, np.minimum(fv, 1 - fv)); m = np.clip((d - .07) / .07, 0, 1); t = np.random.default_rng(1).random((n, 4))[l.astype(int) % n, c.astype(int)]
    h = m * (.75 + .3 * t) + bruit(20) * .05 + bruit(90) * .03; return h, .3 + m * (.32 + .38 * t) + bruit(12) * .07 + bruit(80) * .05
def enduit():
    f = np.abs(bruit(5, g=5)); fissure = np.clip(1 - f * 26, 0, 1) * (bruit(3, g=8) > .1); trou = np.clip((bruit(4, g=11) - 1.35) * 6, 0, 1)
    return bruit(14) * .06 + bruit(70) * .05 - fissure * .35 - trou * .4, .72 + bruit(3) * .09 + bruit(25) * .05 - fissure * .4 - trou * .3
def bois():
    n = 6; p = np.floor(X * n); f = (X * n) % 1; j = np.clip(np.minimum(f, 1 - f) / .05, 0, 1); g = map_coordinates(bruit(40, g=3), [(Y * N * .06 + p * 77) % N, (X * N) % N], order=1, mode='wrap'); t = np.random.default_rng(2).random(n)[p.astype(int)]
    ec = np.clip((bruit(9, g=6) - .9) * 3, 0, 1); return j * .8 + g * .06 - ec * .1, .35 + j * (.25 + .2 * t) + g * .06 + ec * .2
def zinc(): c = np.clip(1 - np.abs((X * 2) % 1 - .5) * 24, 0, 1); return c * .5 + bruit(4) * .05 + bruit(60) * .012, .62 + bruit(3) * .1 + bruit(30) * .05 - np.clip(bruit(6, g=2) - .8, 0, 1) * .25
def bitume():
    g = bruit(110) * .1 + np.clip(bruit(75, g=4), 0, 3) * .12; f = np.clip(1 - np.abs(bruit(3, g=9)) * 34, 0, 1) * (bruit(2, g=1) > -.2); rap = np.clip((bruit(2, g=14) - .7) * 8, 0, 1)
    return g * (1 - rap * .5) - f * .5 + rap * .1, .62 + bruit(100) * .1 + np.clip(bruit(75, g=4) - 1, 0, 2) * .16 + bruit(3) * .07 - f * .4 - rap * .14
def dalle(): return bruit(8) * .05 + bruit(80) * .05 - np.clip(bruit(30, g=7) - 1.6, 0, 1) * .4, .68 + bruit(4) * .08 + bruit(60) * .06 - np.clip(bruit(30, g=7) - 1.6, 0, 1) * .3
S = []
for f, force in ((brique, 5), (enduit, 6), (bois, 5), (zinc, 4), (bitume, 4.5), (dalle, 5)):
    h, a = f(); h = flou(h, .8, mode='wrap'); gx, gy = (np.roll(h, 1, 1) - np.roll(h, -1, 1)) * force, (np.roll(h, -1, 0) - np.roll(h, 1, 0)) * force * 1.0; z = 1 / np.sqrt(1 + gx ** 2 + gy ** 2); S.append(np.stack([gx * z * .5 + .5, gy * z * .5 + .5, np.clip(a, 0, 1)], -1))
o = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../public/horde/3d/matieres.jpg'); Image.fromarray((np.concatenate(S) * 255).astype('uint8')).save(o, quality=82, subsampling=0); print(os.path.getsize(o) // 1024, 'Ko')
