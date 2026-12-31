"""Tiago SL-04 : épaules et manches renforcées, grande barbe, tête nue, pelle de 1,50 m."""
from tiago_fournil import fabrique as fournil
from personnages import rendu
from base import pts, pose
from volumes_sl04 import sculpter


def fabrique():
    c, pieces, leger = fournil(saint_loup=True)
    for groupe in (pieces, leger):
        for nom, objet in groupe.items():
            if nom != 'arme':
                pose(objet, sculpter(pts(objet), nom))
    return c, pieces, leger


if __name__ == '__main__':
    rendu('tiago-sl04', fabrique, {
        'peau': 2200, 'yeux': 100, 'pantalon': 650, 'chemise': 1850,
        'tablier': 900, 'liens': 360, 'boutons': 60, 'torchon': 150,
        'cheveux': 1350, 'barbe': 850, 'bottes': 420, 'semelles': 90, 'arme': 150,
    }, {'peau': 1.8, 'yeux': 2, 'semelles': .4, 'cheveux': 1.1, 'tablier': 1.2})
