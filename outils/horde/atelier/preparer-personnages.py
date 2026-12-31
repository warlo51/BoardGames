"""Prépare le dossier local du PC : bibliothèques, anatomie et scripts, pris dans les paquets du NAS. Lancé dans Blender par activer-personnages.mjs."""
import sys, zipfile
from pathlib import Path
paquets, scripts, sortie = map(Path, sys.argv[-3:])
if sys.version_info[:2] != (3, 13): raise SystemExit(f'Python {sys.version.split()[0]} dans ce Blender, 3.13 attendu : changer les paquets scipy et pillow')
def extrait(motif, dest, garde):
    r = [p for p in paquets.glob(motif)]
    if len(r) != 1: raise SystemExit(f'Paquet attendu une fois : {motif}')
    with zipfile.ZipFile(r[0]) as z:
        for i in z.infolist():
            n = garde(i.filename)
            if n is None or i.is_dir(): continue
            f = (dest / n).resolve()
            if not f.is_relative_to(dest.resolve()): raise SystemExit('Chemin refusé')
            f.parent.mkdir(parents=True, exist_ok=True); f.write_bytes(z.read(i))
extrait('scipy-*.whl', sortie / 'libs', lambda n: None if '/tests/' in n else n)
extrait('pillow-*.whl', sortie / 'libs', lambda n: n)
P = 'anny/data/mpfb2/'; utile = ('3dobjs/base.obj', 'rigs/standard/', 'targets/', 'textures/', 'LICENSE')
extrait('anny-*.whl', sortie / 'anatomie', lambda n: n[len(P):] if n.startswith(P) and n[len(P):].startswith(utile) else None)
for f in [*scripts.glob('*.py'), *scripts.glob('visages/*.webp')]: d = sortie / 'scripts' / f.relative_to(scripts); d.parent.mkdir(parents=True, exist_ok=True); d.write_bytes(f.read_bytes())
sys.path.insert(0, str(sortie / 'libs'))
import scipy.spatial, scipy.ndimage
from PIL import Image, features
if not features.check('webp'): raise SystemExit('Pillow sans WebP')
print('Dossier prêt')
