"""Déformations locales de Tiago en mètres, repère Blender (Z vertical)."""
import numpy as np


def courbe(t):
    t = np.clip(t, 0., 1.)
    return t * t * (3 - 2 * t)


def sculpter(points, piece):
    p = np.array(points, dtype=float, copy=True)
    x, y, z = np.asarray(points, dtype=float).T
    # Une enveloppe commune garde la bavette, ses bretelles et les boutons en surface.
    proche = 1 - courbe((abs(x) - .235) / .205)
    torse = proche * courbe((z - .82) / .34) * (1 - courbe((z - 1.43) / .15))
    taille = proche * np.exp(-((z - 1.01) / .24)**2)
    if piece not in ('barbe', 'cheveux', 'yeux', 'arme'):
        p[:, 0] *= 1 + .21 * torse + .08 * taille
        p[:, 1] *= 1 + .22 * torse + .16 * taille
    if piece == 'chemise':
        # Volume des manches sans déplacer les poignets.
        manches = courbe((abs(x) - .17) / .13)
        p[:, 1] *= 1 + .16 * manches
    if piece == 'barbe':
        p[:, 0] *= 1.10
        p[:, 1] -= .012 * courbe((1.64 - z) / .10)
        p[:, 2] -= .022 * courbe((1.61 - z) / .10)
    if piece == 'cheveux':
        p[:, 0] *= 1.14
        p[:, 1] *= 1.08
        p[:, 2] += .009 * courbe((z - 1.68) / .11)
    return p
