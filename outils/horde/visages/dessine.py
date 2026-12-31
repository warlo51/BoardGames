"""Visages dessinés : aplats, ombres franches et traits d'encre, tracés ici sur les repères des planches (yeux et bouche). Écrit <nom>-encre.webp.
python outils/horde/visages/dessine.py"""
import os
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
ICI = os.path.dirname(os.path.abspath(__file__)); E = 4
# peau : lumière, base, ombre ; age 0 à 1 ; f = traits féminins
VISAGES = {
    'tiago': dict(peau=('#c98a5c', '#b0713f', '#6d3f26'), sourcil=('#120d0c', 7.5, .35), levre='#8a4a38', iris='#3a2012', age=.25, f=0),
    'nadia': dict(peau=('#a8703f', '#8a5530', '#4f2d1e'), sourcil=('#140d0b', 4.2, .1), levre='#8c3c35', iris='#2c170c', age=0, f=1),
    'marcel': dict(peau=('#e8b08a', '#d0906a', '#8f5440'), sourcil=('#efe9dc', 7, .3), levre='#a35a48', iris='#4c6272', age=1, f=0),
    'ines': dict(peau=('#d39a6c', '#bb7f54', '#77462f'), sourcil=('#1a0f0b', 4.4, .2), levre='#a04c40', iris='#3a2012', age=0, f=1),
    'soline': dict(peau=('#f4c9a6', '#e2ab86', '#a5684e'), sourcil=('#8a3a16', 3.8, .05), levre='#c0523f', iris='#4c7a50', age=0, f=1),
    'anselme': dict(peau=('#d5a683', '#b98665', '#6e4836'), sourcil=('#6d665c', 5.5, .2), levre='#8d5546', iris='#4a3a28', age=1, f=0),
}
def dessine(nom, og, od, bo):
    v = VISAGES[nom]; L, B, O = v['peau']; w, h = 240 * E, 280 * E; im = Image.new('RGB', (w, h), B); d = ImageDraw.Draw(im); m = (od[0] - og[0]) / 44; cx = (og[0] + od[0]) / 2; ye = (og[1] + od[1]) / 2; f, age = v['f'], v['age']
    P = lambda *q: [((cx + x * m) * E, (ye + y * m) * E) for x, y in q]
    def courbe(q, n=24):   # Catmull-Rom
        q = [np.array(p, float) for p in q]; q = [2 * q[0] - q[1]] + q + [2 * q[-1] - q[-2]]; r = []
        for i in range(1, len(q) - 2):
            for t in np.linspace(0, 1, n, False): a, b, c, e = q[i - 1:i + 3]; r.append(tuple(.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - e) * t * t + (3 * b - a - 3 * c + e) * t ** 3)))
        return r + [tuple(q[-2])]
    def plein(q, c): d.polygon(P(*courbe(q + [q[0]])), fill=c)
    def trait(q, c, l0, l1=None):   # plein et délié
        q = P(*courbe(q)); l1 = l0 * .25 if l1 is None else l1
        for i, (x, y) in enumerate(q): t = i / (len(q) - 1); r = (l0 + (l1 - l0) * t) * m * E / 2; d.ellipse([x - r, y - r, x + r, y + r], fill=c)
    noir = '#1a0f0c'; by = (bo[1] - ye) / m
    # grands plans : front et pommettes éclairés, un côté dans l'ombre, dessous du menton
    plein([(-30, -34), (0, -42), (24, -34), (20, -16), (0, -13), (-26, -16)], L); plein([(-34, 10), (-18, 8), (-10, 16), (-16, 27), (-28, 24)], L); plein([(12, 9), (22, 8), (28, 13), (20, 22), (13, 18)], L); plein([(-5, 38 + by * .35), (6, 38 + by * .35), (8, by + 22), (-4, by + 24)], L)
    # orbites, nez
    for s in (-1, 1): plein([(s * 8, -7), (s * 20, -11), (s * 33, -5), (s * 31, 3), (s * 22, 6), (s * 11, 4)], O)
    plein([(3, -8), (7, 0), (6, 14), (12, by * .5 + 1), (9, by * .5 + 5), (0, by * .5 + 6), (2, 12)], O); plein([(-3, -4), (2, -5), (3, 12), (4, by * .5 - 1), (-3, by * .5), (-4, 10)], L)
    n = by * .5 + 4; trait([(-9, n - 4), (-10, n), (-5, n + 1)], noir, 1.6, 1); trait([(9, n - 4), (10, n), (5, n + 1)], noir, 1.6, 1); trait([(-5, n + 1), (0, n + 3), (5, n + 1)], noir, 1.4, 1.4)
    # yeux en amande, cil épais
    for s in (-1, 1):
        c = 22 * s; plein([(c - s * 10, 2), (c - s * 3, -4.5), (c + s * 6, -4), (c + s * 11, 0), (c + s * 4, 4), (c - s * 5, 4.4)], '#efe6d6'); x, y = P((c + 1, -.4))[0]; r = 4.6 * m * E; d.ellipse([x - r, y - r, x + r, y + r], fill=v['iris']); r *= .5; d.ellipse([x - r, y - r, x + r, y + r], fill='#080505'); r *= .5; x, y = P((c - .8, -2.4))[0]; d.ellipse([x - r, y - r, x + r, y + r], fill='#ffffff')
        trait([(c - s * 11, 2.4), (c - s * 4, -5), (c + s * 6, -5), (c + s * (13 if f else 12), -1 if not f else -2.6)], noir, 2, 3.4 if f else 2.4); trait([(c + s * 10, 2), (c + s * 2, 5), (c - s * 6, 4.6)], noir, 1.2, .5)
        col, l, colere = v['sourcil']; trait([(c - s * 13, -10 + colere * 10), (c - s * 4, -14 - f), (c + s * 6, -15.5 - f), (c + s * 15, -10)], col, l, l * .35)
        if not f: trait([(c - s * 16, -8), (c - s * 17, -14)], noir, 1.3, .4)
        if age > .5:
            for k in range(3): trait([(c + s * 14, 1 + k * 2.5), (c + s * 20, (k - 1) * 5 + 1)], O, 1.3, .4)
            trait([(c - s * 9, 9), (c, 11), (c + s * 9, 7.5)], O, 1.6, .5); trait([(s * 12, n - 2), (s * 19, n + 9), (s * 20, by + 5)], noir, 1.8, .5); trait([(s * 27, 14), (s * 24, 26), (s * 25, 36)], O, 3, .6)
    if age > .5:
        for k in range(3): trait([(-20 + k * 2, -26 - k * 6), (0, -28 - k * 6), (19 - k * 2, -25 - k * 6)], O, 1.5, .5)
    # bouche
    if f: plein([(-11, by), (-4, by - 4.2), (0, by - 2.8), (4, by - 4.2), (11, by), (5, by + 5.4), (-5, by + 5.4)], v['levre'])
    else: plein([(-10, by + 1), (0, by), (10, by + 1), (5, by + 5), (-5, by + 5)], v['levre'])
    trait([(-13, by - .6), (-5, by + .6), (0, by + .1), (6, by + .7), (13, by - .4)], noir, 1.4, 1.8); trait([(-5, by + 9), (0, by + 10), (6, by + 8.6)], O, 2, .8)
    for k in range(4): trait([(29 - k, 16 + k * 5), (21 - k * .6, 21 + k * 5)], O, 1.4, .3)   # hachures de joue
    return im.resize((240, 280), Image.LANCZOS)
if __name__ == '__main__':
    import re
    R = eval(re.search(r"^REPERES = (\{.*?\n?.*?\})\s*$", open(f'{ICI}/../personnages.py').read(), re.M | re.S).group(1))
    o = Image.new('RGB', (1440, 280))
    for i, n in enumerate(VISAGES):
        a, b, c = R[n]; x, y = max(0, int((a[0] + b[0]) / 2 - 120)), max(0, int((a[1] + b[1]) / 2 - 120)); j = dessine(n, *[(p[0] - x, p[1] - y) for p in (a, b, c)]); j.save(f'{ICI}/{n}-encre.webp', quality=92); o.paste(j, (i * 240, 0))
    if os.path.isdir('/tmp/w'): o.save('/tmp/w/encre.png')
