"""Aide commune aux demandes « pieces » : pose des formes, repère z vers le haut, façade vers y négatif, 1 unité = 1 case."""
import json, math, random
T = math.tau
class Objet:
    def __init__(s, graine=1): s.P, s.r = [], random.Random(graine)
    def p(s, f, c, x, y, z, a, b, h, rx=0, ry=0, rz=0):
        q = lambda v: round(v, 4); s.P.append([f, c, [q(x), q(y), q(z)], [q(a), q(b), q(h)], [q((v + 180) % 360 - 180) for v in (rx, ry, rz)]]); return s
    def bloc(s, c, x0, x1, y0, y1, z0, z1): return s.p('bloc', c, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2, x1 - x0, y1 - y0, z1 - z0)
    def rond(s, c, x, y, z, d, h): return s.p('rond', c, x, y, z + h / 2, d, d, h)
    def barre(s, c, a, b, e, e2=None):
        d = [v - u for u, v in zip(a, b)]; l = math.hypot(*d); return s.p('bloc', c, *[(u + v) / 2 for u, v in zip(a, b)], e, e2 or e, l, 0, math.degrees(math.acos(d[2] / l)), math.degrees(math.atan2(d[1], d[0])))
    def mot(s, texte, c, x, y, z, h, e, l=None):
        """Lettres bâton en relief, sur une façade tournée vers y négatif."""
        G = {'B': 'gthmbad', 'O': 'gthbad', 'U': 'gbad', 'L': 'gb', 'A': 'gthmad', 'N': 'gadn', 'G': 'gthbdj', 'E': 'gthmb', 'R': 'gthmak', 'I': 'c', 'C': 'gthb', 'F': 'gthm', 'P': 'gthma', 'H': 'gmad', 'M': 'gadn', 'S': 'htmdbq', 'T': 'htc', 'Q': 'gthbadk', 'V': 'gbad', '-': 'm', '2': 'tameb', '7': 'tad'}
        w = l or h * .62; pas = w + h * .24; x -= pas * (len(texte) - 1) / 2; t = h * .17
        for i, k in enumerate(texte):
            X = x + i * pas; b = lambda u0, u1, v0, v1: s.bloc(c, X + (u0 - .5) * w, X + (u1 - .5) * w, y - e, y, z + v0 * h, z + v1 * h); g = set(G.get(k, '')); a = t / w; f = t / h
            if 'g' in g: b(0, a, 0, 1)
            if 'c' in g: b(.5 - a / 2, .5 + a / 2, 0, 1)
            if 't' in g: b(a if 'g' in g else 0, 1, 1 - f, 1)
            if 'b' in g: b(a if 'g' in g else 0, 1, 0, f)
            if 'm' in g: b(a if 'g' in g else 0, .9, .5 - f / 2, .5 + f / 2)
            if 'a' in g: b(1 - a, 1, .5, 1 - f * ('t' in g))
            if 'd' in g: b(1 - a, 1, f * ('b' in g), .5)
            if 'q' in g: b(0, a, .5, 1 - f)
            if 'e' in g: b(0, a, f, .5)
            if 'j' in g: b(.55, 1 - a, .5 - f, .5)
            for j, (u, v) in {'n': ((.12, 1), (.88, 0)), 'k': ((.45, .45), (.95, 0))}.items():
                if j in g: s.barre(c, (X + (u[0] - .5) * w, y - e / 2, z + u[1] * h), (X + (v[0] - .5) * w, y - e / 2, z + v[1] * h), t * .95, e)
        return s
    def ecrire(s, nom):
        assert len(s.P) <= 500, (nom, len(s.P)); json.dump({'pieces': s.P}, open(nom + '.json', 'w'), separators=(',', ':'))
        k = {'rond': 92, 'bloc': 12, 'boule': 288, 'anneau': 288, 'pointe': 46, 'toit': 10, 'pan': 20}; print(nom, len(s.P), 'pièces,', sum(k[q[0]] for q in s.P), 'triangles')
