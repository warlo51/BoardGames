"""Prépare les dix textures d'effets de Mansuy : bords fondus au noir, 512 pixels, cercle rendu blanc pour être teinté dans le jeu."""
import os
import numpy as np
from PIL import Image
S = os.environ.get('EFFETS', '/mnt/project-files/effets-3d'); D = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../public/horde/effets')
CADRES = {'flamme': (.22, .06, .78, .8), 'glace': (.18, .05, .82, .95), 'cercle': (.15, .15, .85, .85)}   # recadrages : plus de détail à taille égale
for n in ('brume', 'cercle', 'eau', 'eclair', 'etincelles', 'flamme', 'fumee', 'glace', 'impact', 'ombre'):
    im = Image.open(f'{S}/{n}.webp').convert('RGB'); w = im.width
    if n in CADRES: im = im.crop([int(c * w) for c in CADRES[n]])
    c = max(im.size); q = Image.new('RGB', (c, c)); q.paste(im, ((c - im.width) // 2, (c - im.height) // 2)); a = np.asarray(q.resize((512, 512), Image.LANCZOS)) / 255.
    a = np.clip((a - .02) / .98, 0, 1); x = np.abs(np.linspace(-1, 1, 512)); marge = .45 if n == 'brume' else .14; f = np.clip((1 - x) / marge, 0, 1); f = f * f * (3 - 2 * f); v = np.clip((1 - x) / .14, 0, 1); a = a * (f[None, :] * v[:, None])[..., None]
    if n == 'cercle': a = np.repeat(a.max(2, keepdims=True), 3, 2)
    Image.fromarray((a * 255).astype('uint8')).save(f'{D}/{n}.webp', quality=82, method=6)
