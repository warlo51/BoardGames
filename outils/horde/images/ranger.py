"""Horde, « Les Éteints » : range les 66 images 101 à 166 dans public/horde/eteints (webp), sans toucher à public/horde/img.
  python3 ranger.py <dossier des originaux> [numéros…]     demande Pillow, numpy, scipy
planches 101-116 : <id>-pied (vue de face détourée), <id>-buste (buste détouré), <id>-visage (vignette carrée)
armes 117-122 : détourées + mini ; illustrations 123-138 et objets 139-160 et 301-324 (cartes à usage unique) : allégés ; cadres 161-166 : magenta transparent + cadres.json
"""
import glob, json, os, sys
from concurrent.futures import ProcessPoolExecutor
import numpy as np
from PIL import Image
from scipy import ndimage as N

ICI = os.path.dirname(os.path.abspath(__file__))
SORTIE = os.path.join(ICI, '../../../public/horde/eteints')
NUIT = np.array([24, 33, 44])

def detoure(a, fond):
    """fond : masque du fond. Bord adouci, couleurs du bord reprises à l'intérieur de l'objet (pas de liseré)."""
    plein = N.binary_erosion(~fond, iterations=2)
    # les pointes fines disparaissent à l'érosion : on garde leur cœur
    fines = ~fond & ~N.binary_dilation(plein, iterations=3)
    coeur = plein | fines
    i = N.distance_transform_edt(~coeur, return_distances=False, return_indices=True)
    alpha = np.clip(N.gaussian_filter((~N.binary_dilation(fond) | fines).astype(float), .9), 0, 1)
    alpha[coeur & plein] = 1
    return np.dstack([a[i[0], i[1]], (alpha * 255).round()]).astype(np.uint8)

def fond_gris(a, seuil):
    f = a.astype(float)
    ref = np.median(np.concatenate([f[:40].reshape(-1, 3), f[-40:].reshape(-1, 3)]), 0)
    d = np.sqrt(((N.gaussian_filter(f, (1, 1, 0)) - ref) ** 2).sum(-1))
    # ouverture : le fond ne s'infiltre pas dans un vêtement gris par un passage étroit
    net = d < seuil
    large = N.binary_opening(net, N.generate_binary_structure(2, 1), iterations=3)
    proche = net & N.binary_dilation(large, iterations=3)
    proche |= N.binary_dilation(proche, iterations=30, mask=N.binary_opening(d < 7))  # coins étroits (entre les jambes) : gris exact seulement
    l, n = N.label(proche)
    bord = np.unique(np.concatenate([l[0], l[-1], l[:, 0], l[:, -1]]))
    fond = np.isin(l, bord[bord > 0])
    # trous fermés (anneaux, bras contre le corps) : un aplat de gris pur assez grand
    taille = N.sum(proche, l, range(n + 1)); ecart = N.mean(d, l, range(n + 1)); var = N.standard_deviation(f.mean(-1), l, range(n + 1))
    trous = [k for k in range(1, n + 1) if k not in bord and taille[k] > 150 and ecart[k] < 9 and var[k] < 5]
    return fond | np.isin(l, trous)

def groupes(objet):
    """Boîtes des vues d'une planche, de gauche à droite ; un morceau détaché rejoint la vue la plus proche."""
    l, n = N.label(objet)
    t = N.sum(objet, l, range(n + 1)); s = N.find_objects(l)
    gros = [k for k in range(1, n + 1) if t[k] > 12000]
    vues = {k: [k] for k in gros}
    for k in range(1, n + 1):
        if k in gros or t[k] < 300: continue
        c = (s[k - 1][1].start + s[k - 1][1].stop) / 2
        vues[min(gros, key=lambda g: max(s[g - 1][1].start - c, c - s[g - 1][1].stop, 0))].append(k)
    r = [(min(s[k - 1][1].start for k in v), np.isin(l, v)) for v in vues.values()]
    r = [m for _, m in sorted(r, key=lambda x: x[0])]
    # le buste touche parfois la vue de dos : on coupe à la colonne la plus fine
    H, W = objet.shape; x = np.where(r[-1])[1].min()
    if len(r) == 3 and x < .6 * W:
        c = int(.64 * W) + int(r[-1][:, int(.64 * W):int(.74 * W)].sum(0).argmin())
        dos, buste = r[-1].copy(), r[-1].copy(); dos[:, c:] = False; buste[:, :c] = False
        l, n = N.label(buste); buste = np.isin(l, [k for k in range(1, n + 1) if (l == k).sum() > 400])  # miettes de la coupe
        r[-1:] = [dos, buste]
    return r

def boite(m, marge=4):
    y, x = np.where(m)
    return max(x.min() - marge, 0), max(y.min() - marge, 0), min(x.max() + marge, m.shape[1]), min(y.max() + marge, m.shape[0])

def ecrit(im, nom, taille=None, q=82):
    if taille and max(im.size) > taille: im.thumbnail((taille, taille), Image.LANCZOS)
    p = os.path.join(SORTIE, nom + '.webp'); os.makedirs(os.path.dirname(p), exist_ok=True)
    im.save(p, quality=q, method=6, alpha_quality=90)

def carre(im, cote, fond=True):
    im = im.copy(); im.thumbnail((cote, cote), Image.LANCZOS)
    c = Image.new('RGBA', (cote, cote), (*NUIT, 255) if fond else (0, 0, 0, 0))
    c.alpha_composite(im, ((cote - im.width) // 2, (cote - im.height) // 2))
    return c

def traite(p):
    nom = os.path.basename(p)[:-4]; num = int(nom[:3]); nom = nom[4:]
    im = Image.open(p).convert('RGB'); a = np.asarray(im)
    if num <= 122:
        
        # le seuil le plus prudent qui sépare bien les vues
        for seuil in (13, 16, 20):
            vues = groupes(~fond_gris(a, seuil))
            if len(vues) >= (3 if num <= 116 else 2): break
        def coupe(m): return Image.fromarray(detoure(a, ~m)).crop(boite(m))
        if num >= 117:
            # l'enfumoir se reconnaît mieux de profil
            v = coupe(vues[1 if num == 121 else 0]); nom = nom.rsplit('-', 1)[0]
            ecrit(v.copy(), f'armes/{nom}', 720); 
            if num <= 120: v = v.rotate(-45, Image.BICUBIC, expand=True); v = v.crop(v.getchannel('A').point(lambda x: 255 * (x > 20)).getbbox())  # manche en travers, comme les objets
            ecrit(carre(v, 160, False), f'armes/{nom}-mini')
            return num, nom, len(vues)
        d = 'heros' if num <= 106 else 'ennemis'
        if num == 104:  # pièce grise du gilet, et filet laissé par la coupe du buste
            vues[0] = N.binary_fill_holes(vues[0]); vues[-1] = N.binary_opening(vues[-1], iterations=4)
        ecrit(coupe(vues[0]), f'{d}/{nom}-pied', 820)
        if num in (107, 110): vues[-1] = N.binary_closing(vues[-1], iterations=12)  # vestes grises, presque la couleur du fond
        b = coupe(vues[-1]); ecrit(b.copy(), f'{d}/{nom}-buste', 480)
        w, h = b.size; c = min(w, h); g = (w - c) // 2
        ecrit(carre(b.crop((g, 0, g + c, c)), 192).convert('RGB'), f'{d}/{nom}-visage')
        return num, nom, len(vues)
    if num <= 138:
        ecrit(im, f"{'heros' if num <= 128 else 'ennemis'}/{nom}", 1200, 80); return num, nom, 1
    if num <= 160 or 301 <= num <= 324:
        ecrit(im.copy(), f'objets/{nom}', 640); ecrit(im, f'objets/{nom}-mini', 160); return num, nom, 1
    f = a.astype(int); magenta = np.sqrt(((f - [255, 0, 255]) ** 2).sum(-1)) < 130
    l, n = N.label(magenta); t = N.sum(magenta, l, range(n + 1))
    magenta = np.isin(l, [k for k in range(1, n + 1) if t[k] > 25])
    x0, y0, x1, y1 = boite(~magenta, 2); W, H = x1 - x0, y1 - y0
    # un dernier reste de rose dans la bande du bord est ramené au neutre
    s = detoure(a, magenta); bande = N.binary_dilation(magenta, iterations=5); rgb = s[..., :3].astype(int)
    rose = (bande & (np.minimum(rgb[..., 0], rgb[..., 2]) - rgb[..., 1] > 40) & (rgb[..., 0] > 110)) | ((rgb[..., 0] > .75 * rgb[..., 2]) & (np.minimum(rgb[..., 0], rgb[..., 2]) - rgb[..., 1] > 70))
    g = rgb[..., 1]
    for c in (0, 2): s[..., c] = np.where(rose, np.minimum(rgb[..., c], g + 25), s[..., c])
    grand = 1600 if W > H else 1280
    ecrit(Image.fromarray(s).crop((x0, y0, x1, y1)), f"cadres/{nom.replace('cadre-', '')}", grand, 84)
    zones = []
    for b in N.find_objects(N.label(magenta)[0]):
        y, x = b
        if x.start == 0 or x.stop - x.start < 40: continue
        zones.append([round(100 * v, 2) for v in ((x.start - x0) / W, (y.start - y0) / H, (x.stop - x.start) / W, (y.stop - y.start) / H)])
    return num, nom.replace('cadre-', ''), {'rapport': round(W / H, 4), 'zones': sorted(zones, key=lambda z: (round(z[1] / 3), z[0]))}

if __name__ == '__main__':
    veut = set(sys.argv[2:])
    f = [p for p in sorted(glob.glob(os.path.join(sys.argv[1], '[13]*'))) if not veut or os.path.basename(p)[:3] in veut]
    cadres = {}
    with ProcessPoolExecutor() as ex:
        for num, nom, x in ex.map(traite, f):
            print(num, nom, x)
            if num >= 161: cadres[nom] = x
    if cadres:
        chemin = os.path.join(ICI, '../../../utils/horde/cadres.json'); tous = {**json.load(open(chemin)), **cadres}
        open(chemin, 'w').write('{\n' + ',\n'.join(f' "{k}": {json.dumps(v)}' for k, v in tous.items()) + '\n}\n')
