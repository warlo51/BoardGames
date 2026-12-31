"""Outils du style BD (maquette « Horde, quartier Saint-Loup ») : carrure sans toucher aux os, faces remises à l'endroit, boucles, farine et boue."""
from personnages import *

def carrure(c, bras=0, avant=0, torse=(0, 0), ventre=0, cou=0, cuisses=0):
    """Épaissit le corps autour des os, sans déplacer une seule articulation."""
    fixe = {i for s in c.cubes.values() for i in s}; T = {n: (np.array(c.tete(n)), np.array(c.queue(n))) for n in c.noms}; v = c.v.copy(); d = np.zeros_like(v); I = c.noms.index
    for n, k in (('upperarm', bras), ('lowerarm', avant), ('thigh', cuisses), ('calf', cuisses * .6)):
        for q in 'lr':
            a, b = T[f'{n}_{q}']; L = np.linalg.norm(b - a); u = (b - a) / L; t = (v - a) @ u; f = np.sin(np.pi * np.clip(t / L * .8 + .3, 0, 1)) if n == 'lowerarm' else 1; d += (v - a - t[:, None] * u) * (c.W[:, I(f'{n}_{q}')] * k * f)[:, None]
    y = T['spine_02'][0][1]
    for n, f in (('pelvis', .6), ('spine_01', .8), ('spine_02', 1), ('spine_03', 1), ('clavicle_l', .8), ('clavicle_r', .8)): w = c.W[:, I(n)] * f; d[:, 0] += v[:, 0] * w * torse[0]; d[:, 1] += (v[:, 1] - y) * w * torse[1]
    if cou: w = c.W[:, I('neck_01')]; d[:, 0] += v[:, 0] * w * cou; d[:, 1] += (v[:, 1] - T['neck_01'][0][1]) * w * cou
    if ventre: w = c.W[:, [I(n) for n in ('pelvis', 'spine_01', 'spine_02')]].sum(1); z = T['spine_01'][0][2]; d[:, 1] -= ventre * w * np.exp(-((v[:, 2] - z - .03) / .13) ** 2) * np.clip((y + .02 - v[:, 1]) / .08, 0, 1) * np.exp(-(v[:, 0] / .13) ** 2)
    d[list(fixe)] = 0; c.v = v + d; assert all(np.allclose(c.tete(n), T[n][0]) and np.allclose(c.queue(n), T[n][1]) for n in c.noms), 'les os ont bougé'; return c

def devant(o, vers=(0, -1, 0)):
    """Nappe ouverte : normales vers l'avant."""
    b = bmesh.new(); b.from_mesh(o.data); b.normal_update(); w = Vector(vers)
    if sum(f.normal.dot(w) for f in b.faces) < 0: bmesh.ops.reverse_faces(b, faces=b.faces)
    b.to_mesh(o.data); b.free(); return o

def poudre(teinte, ou=.57, dose=.8, gros=6.5, bas=None):
    """Farine, boue ou usure : grandes zones criblées de grain fin ; bas=(z, hauteur) la concentre au bas du vêtement."""
    def f(N, Lk, s, lin, melange, seuil, grain):
        def mul(a, b): m = N.new('ShaderNodeMath'); m.operation = 'MULTIPLY'; Lk.new(a, m.inputs[0]); Lk.new(b, m.inputs[1]) if hasattr(b, 'links') else setattr(m.inputs[1], 'default_value', b); return m.outputs[0]
        m = mul(seuil(grain(gros, 4, .55), ou, ou + .09), seuil(grain(70, 5, .75), .4, .6))
        if bas: x = N.new('ShaderNodeSeparateXYZ'); Lk.new(N.new('ShaderNodeTexCoord').outputs['Object'], x.inputs[0]); m = mul(m, seuil(x.outputs[2], bas[0] + bas[1], bas[0]))
        return melange(mul(m, dose), s, lin(teinte))
    return f

def boucles(G, r, h=(.012, .03), R=(.011, .016), g=(.0075, .0105), n=9, tours=8):
    """Boucles rondes plantées sur la tête."""
    b = []
    for p, m in G:
        u = m.orthogonal().normalized(); w = m.cross(u); a = r.uniform(0, 6.28); H = r.uniform(*h); Q = r.uniform(*R); q = r.uniform(*g)
        b.append(tube('b', [p + m * (.012 + H * t) + (u * math.cos(a + tours * t) + w * math.sin(a + tours * t)) * Q for t in np.linspace(0, 1, n)], [q] * (n - 1) + [q * .6], 5, .85))
    return b
def fond(o, voxel=.01, n=1): return lisse(remaille(copie(o, 'fond_' + o.name), voxel), n)   # une seule peau bosselée, le détail est cuit dessus
def anneau(c, q, os_, t, r, ep, plat=1.5, n=24, k=10):
    """Bourrelet autour d'un membre, à la fraction t de l'os."""
    a, b = Vector(c.tete(f'{os_}_{q}')), Vector(c.queue(f'{os_}_{q}')); d = (b - a).normalized(); u = d.orthogonal().normalized(); w = d.cross(u); m = a + (b - a) * t
    return tube('r', [m + (u * math.cos(x) + w * math.sin(x)) * r for x in np.linspace(0, 6.283, n, False)], ep, k, plat, True)
def bande(c, S, q, os_, t, larg, ep=.004, r=.14):
    """Bande plaquée tout autour d'un membre."""
    a, b = Vector(c.tete(f'{os_}_{q}')), Vector(c.queue(f'{os_}_{q}')); d = (b - a).normalized(); u = d.orthogonal().normalized(); w = d.cross(u); m = a + (b - a) * t; B = []
    for x in np.linspace(0, 6.283, 20, False): v = u * math.cos(x) + w * math.sin(x); h, _ = S.tir(m + v * r, -v); B.append((h if h and (h - m).length < r else m + v * .07, v))
    return ruban('bande', [x[0] for x in B], [x[1] for x in B], larg, ep, True, .003)
def gants(c, coul, marge=.06, ep=.005):
    x = abs(c.tete('lowerarm_l')[0]); z = c.tete('lowerarm_l')[2]; v, f, _ = c.groupe('body', lambda p, q: abs(p[0]) > x + marge and p[2] < z); o = peint(subdiv(gonfle(objet('gants', v, f), ep)), matiere('gant', coul, .6, bump=('grain', 60, .3))); o['source'] = 'corps'; return o
def lacets(c, z0, z1, bottes, coul='#b9ab90'):
    """Laçage croisé sur le devant des bottes."""
    bpy.context.view_layer.update(); S = Surface(bottes); q = pts(bottes); l = []
    for g in (-1, 1):
        for z in np.arange(z0, z1, .028):
            k = q[(np.abs(q[:, 2] - z) < .02) & (q[:, 0] * g > 0)]
            if not len(k): continue
            x0 = (k[:, 0].min() + k[:, 0].max()) / 2
            for s in (-1, 1):
                H = [S.face(x0 + s * j * .02, z + j * .01)[0] for j in (-1, 0, 1)]
                if all(H): l.append(tube('l', [h + Vector((0, -.003, 0)) for h in H], .0036, 5))
    return l
