"""Horde, « Les Éteints » : corps, mains, et passage des pièces sculptées (argile.py) vers la finition du jeu."""
from argile import *

def prepare(c, haut=0., tete=1., bras=1., mains=1., jambes=1.):
    """Proportions de la planche : semelles, grosse tête, bras et jambes allongés. Les os suivent, le reste du jeu ne voit aucune différence."""
    I = lambda *p: [j for j, n in enumerate(c.noms) if n.startswith(p)]; doigts = ('index', 'middle', 'ring', 'pinky', 'thumb'); v = c.v.copy()
    def cubes(noms): return {i for n in noms for b in ('head', 'tail') for sp in [c.os[n][b]] if sp['strategy'] == 'CUBE' for i in c.cubes[sp['cube_name']]}
    def etire(noms, pivot, k):
        w = c.W[:, [c.noms.index(n) for n in noms]].sum(1); w[13380:15328] = np.where(w[13380:15328] > 0, w[13380:15328], 0); w[list(cubes([n for n in noms]) - cubes([n for n in c.noms if n not in noms and c.os[n]['tail'].get('cube_name') == c.os[noms[0]]['head'].get('cube_name')]))] = 1; return w[:, None] * (v - pivot) * (k - 1)
    if jambes != 1:   # les jambes s'allongent vers le bas, le corps remonte ensuite
        z = c.tete('thigh_l')[2]; v[:, 2] += np.minimum(v[:, 2] - z, 0) * (jambes - 1) * (v[:, 2] > -9)
        v[:, 2] -= v[:13380, 2].min()
    c.v = v
    if bras != 1:
        for s in 'lr': N = [n for n in c.noms if n in (f'upperarm_{s}', f'lowerarm_{s}', f'hand_{s}') or n.endswith('_' + s) and n.startswith(doigts)]; c.v = v = v + etire(N, c.tete(f'upperarm_{s}'), bras)
    if mains != 1:
        for s in 'lr': N = [n for n in c.noms if n == f'hand_{s}' or n.endswith('_' + s) and n.startswith(doigts)]; c.v = v = v + etire(N, c.tete(f'hand_{s}'), mains)
    if tete != 1:
        p = c.tete('head') * [0, 1, 1] + A(0, 0, .02); w = c.W[:, c.noms.index('head')].copy()
        for g in ('helper-l-eye', 'helper-r-eye', 'helper-hair', 'helper-upper-teeth', 'helper-lower-teeth', 'helper-tongue', 'helper-l-eyelashes-1', 'helper-l-eyelashes-2', 'helper-r-eyelashes-1', 'helper-r-eyelashes-2'): w[c.groupe(g)[2]] = 1
        c.v = v = v + w[:, None] * (v - p) * (tete - 1)
    c.v = v + A(0, 0, haut); c.arbre = cKDTree(c.v[:13380]); c.taille = c.v[:13380, 2].max()
    c.cou, c.bassin, c.genou, c.taillez = c.tete('neck_01')[2], c.tete('pelvis')[2], c.tete('calf_l')[2], c.tete('spine_01')[2]; c.oeil = c.groupe('helper-l-eye')[0].mean(0); return c

def tourner(p, o, axe, angle):
    a = unit(axe); q = p - o; return o + q * np.cos(angle) + np.cross(a, q) * np.sin(angle) + a * (q @ a)[:, None] * (1 - np.cos(angle))
def main_repere(c, s):
    """Creux de la prise, axe index vers auriculaire, sens des doigts, côté paume."""
    t = lambda n: c.tete(f'{n}_{s}'); q = lambda n: c.queue(f'{n}_{s}'); ax = unit(t('pinky_01') - t('index_01')); d = unit(t('middle_01') - t('hand')); n = unit(np.cross(d, ax))
    if n @ (q('middle_03') - t('middle_01')) < n @ ((t('middle_02') - t('middle_01')) * 2.5): n = -n
    return (t('index_01') + t('pinky_01')) / 2, ax, d, n
def poids_corps(c, v):
    d, i = c.arbre.query(v, 6, workers=-1); k = 1 / (d + .003) ** 2; return (c.W[i] * k[..., None]).sum(1) / k.sum(1)[:, None]
def plier(c, v, s, angles, pouce=(10, 15, 10)):
    """Plie les doigts, comme vetements.plie, sur des points."""
    W = poids_corps(c, v); ce, ax, d, n = main_repere(c, s); r = np.zeros_like(v); reste = np.ones(len(v))
    for doigt in ('index', 'middle', 'ring', 'pinky', 'thumb'):
        M = []
        for i, a in enumerate(pouce if doigt == 'thumb' else angles, 1):
            o = c.tete(f'{doigt}_0{i}_{s}'); f = unit(c.queue(f'{doigt}_0{i}_{s}') - o); M.append((o, np.cross(f, unit(n + ax * .8) if doigt == 'thumb' else n), np.radians(a))); p = v
            for x in M[::-1]: p = tourner(p, *x)
            w = W[:, c.noms.index(f'{doigt}_0{i}_{s}')]; r += w[:, None] * p; reste -= w
    return r + v * reste[:, None]
def en_main(c, v, s, recul=.026, long=.004):
    """Objet sculpté debout sur z : z suit la prise vers le petit doigt, l'origine est au creux de la paume."""
    ce, ax, d, n = main_repere(c, s); R = np.stack([d, np.cross(ax, d), ax], 1); return v @ R.T + ce + n * recul + d * long
def oeil(c, iris, blanc):
    V, T, C, k = [], [], [], 0
    for q in 'lr':
        v, f, _ = c.groupe(f'helper-{q}-eye'); v, t = affine(v, triangles(f), 1); d = unit(v - v.mean(0)); x = -d[:, 1]; col = np.where((x > .965)[:, None], teinte('#050505'), np.where((x > .84)[:, None], teinte(iris), teinte(blanc))); V.append(v); T.append(t + k); C.append(col); k += len(v)
    return np.concatenate(V), np.concatenate(T), np.concatenate(C)

def vers_blender(P):
    """Pièces {nom: dict(v, t, C, rug, metal, os, source, …)} vers les objets attendus par vetements.finir."""
    from vetements import objet, teinter, peint, matiere_peinte
    R = {}
    for nom, p in P.items():
        o = objet(nom, p['v'], [tuple(map(int, x)) for x in p['t']])
        if len(o.data.vertices) != len(p['v']): raise ValueError('Points perdus : ' + nom)
        teinter(o, np.clip(p['C'], 0, 1)); m = matiere_peinte(nom, p.get('rug', .8), p.get('bump', ('grain', 120, .12))); m['metal'] = p.get('metal', 0.); R[nom] = peint(o, m)
        for k in ('os', 'source', 'jupe', 'lissew', 'sansmain'):
            if k in p: o[k] = p[k]
    return R
