"""Pièces communes aux personnages : peau, cheveux, vêtements, chaussures, puis finition (allègement, cuisson, os)."""
from base import *
from PIL import Image

def uv_moyens(c):
    """Coordonnées de texture d'origine, une par sommet : servent à lire les masques lèvres et paupières."""
    T, U = [], {}
    for l in open(f'{DATA}/3dobjs/base.obj'):
        if l.startswith('vt '): T.append([float(x) for x in l.split()[1:3]])
        elif l.startswith('f '):
            for p in l.split()[1:]:
                q = p.split('/')
                if len(q) > 1 and q[1]: U.setdefault(int(q[0]) - 1, T[int(q[1]) - 1])
    return U
def masque(nom, uv):
    im = np.asarray(Image.open(f'{DATA}/textures/mpfb_{nom}.jpg').convert('L')) / 255.; h, w = im.shape
    return np.array([im[min(h - 1, int((1 - v) * h)), min(w - 1, int(u * w))] for u, v in uv])
rgb = lambda h: np.array([int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)])
def lineaire(a): a = np.asarray(a); return np.where(a > 0.04045, ((a + 0.055) / 1.055) ** 2.4, a / 12.92)
def teinter(o, C):
    a = o.data.color_attributes.new('teinte', 'FLOAT_COLOR', 'POINT'); a.data.foreach_set('color', np.c_[lineaire(C), np.ones(len(C))].ravel())
def matiere_peinte(nom, rug, bump=('grain', 160, 0.12)):
    def f(N, Lk, s, lin, melange, seuil, grain):
        a = N.new('ShaderNodeAttribute'); a.attribute_name = 'teinte'
        x = N.new('ShaderNodeMix'); x.data_type = 'RGBA'; x.blend_type = 'MULTIPLY'; x.inputs[0].default_value = 1; Lk.new(a.outputs['Color'], x.inputs[6]); Lk.new(s, x.inputs[7]); return x.outputs[2]
    return matiere(nom, ('#e6e2de', '#ffffff'), rug, bump=bump, ajoute=f)

def peau(c, garde, base, levres, sourcil, orbite, mort=False, cheveux=None, sale=None):
    v, f, ids = c.groupe('body', garde); U = uv_moyens(c); uv = [U.get(i, (0, 0)) for i in ids]
    o = objet('peau', v, f); C = np.tile(rgb(base), (len(v), 1))
    L, P = masque('lips', uv), masque('eyelids', uv)
    if (L.mean() > .5): L = 1 - L
    if (P.mean() > .5): P = 1 - P
    C += (rgb(levres) - C) * L[:, None] * 0.8; C += (rgb(orbite) - C) * P[:, None] * 0.55
    teinter(o, C); subdiv(o, 1)
    a = o.data.color_attributes['teinte']; Q = np.empty(len(o.data.vertices) * 4); a.data.foreach_get('color', Q); Q = Q.reshape(-1, 4); p = pts(o)
    for s, n in ((1, 'l'), (-1, 'r')):
        e = c.groupe(f'helper-{n}-eye')[0].mean(0); d = p - e; x = d[:, 0] * s; devant = p[:, 1] < e[1] + 0.012
        arc = 0.0205 + 0.004 * np.cos((x + 0.002) / 0.021 * 1.2) - 0.0035; k = np.clip(1.25 - np.abs(d[:, 2] - arc) / 0.0042, 0, 1) * (x > -0.017) * (x < 0.025) * devant   # sourcil
        Q[:, :3] += (lineaire(rgb(sourcil)) - Q[:, :3]) * (k * 0.85)[:, None]
        r = np.linalg.norm(d * [0.8, 0.6, 1], axis=1); k = np.clip(1 - (r - 0.012) / (0.026 if mort else 0.012), 0, 1) * devant * (1.0 if mort else 0.45)
        Q[:, :3] += (lineaire(rgb(orbite)) - Q[:, :3]) * k[:, None]
    if cheveux: Q[cheveux[0](p, c.groupe('helper-l-eye')[0].mean(0)), :3] = lineaire(rgb(cheveux[1]))
    if sale:   # crasse, veines et sang : sale(p) renvoie (teinte, force)
        for t, k in sale(p): Q[:, :3] += (lineaire(rgb(t)) - Q[:, :3]) * np.clip(k, 0, 1)[:, None]
    a.data.foreach_set('color', Q.ravel()); return o
def yeux(c, iris, blanc, vide_=False):
    os = []
    for n in 'lr':
        v, f, _ = c.groupe(f'helper-{n}-eye'); o = objet('oeil', v, f); d = (v - v.mean(0)); d /= np.linalg.norm(d, axis=1)[:, None]; k = -d[:, 1]
        C = np.tile(rgb(blanc), (len(v), 1)); C[k > 0.84] = rgb(iris)
        if not vide_: C[k > 0.965] = rgb('#050505')
        teinter(o, C); os.append(o)
    return peint(joindre('yeux', *os), matiere_peinte('oeil', 0.15, None))

def bouche_trous(o):
    b = bmesh.new(); b.from_mesh(o.data); bmesh.ops.holes_fill(b, edges=[e for e in b.edges if e.is_boundary], sides=0); bmesh.ops.triangulate(b, faces=[f for f in b.faces if len(f.verts) > 4]); bmesh.ops.recalc_face_normals(b, faces=b.faces); b.to_mesh(o.data); b.free(); return o
def mannequin(c):
    v, f, _ = c.groupe('helper-tights'); return subdiv(objet('_mannequin', v, f), 1)
def volume(c, zbas, ample, jupe=0, evase=0.0, voxel=0.013, jambes=True):
    """Haut de vêtement fermé : torse et bras gonflés, prolongés au besoin par une basque évasée."""
    v, f, _ = c.groupe('helper-tights', lambda p, q: p[2] > min(zbas if jambes else 9, c.tete('pelvis')[2] - 0.02) - 0.03 or abs(p[0]) > 0.3)
    o = bouche_trous(gonfle(objet('v', v, f), ample)); piece = [o]
    if jupe:
        v, f, _ = c.groupe('helper-skirt', lambda p, q: p[2] > jupe - 0.04); v = v.copy(); t, b = v[:, 2].max(), v[:, 2].min(); v[:, 2] = t - (t - v[:, 2]) * max(1, (t - jupe) / (t - b)); h = np.clip((v[:, 2].max() - v[:, 2]) / (v[:, 2].max() - jupe), 0, 1)
        v[:, :2] *= (1 + evase * h)[:, None]; piece.append(bouche_trous(gonfle(objet('j', v, f), ample * 1.1)))
    o = joindre('vetement', *piece); return lisse(remaille(o, voxel), 3)
def pantalon(c, ample, zhaut, zbas, voxel=0.012, evase=0.0):
    v, f, _ = c.groupe('helper-tights', lambda p, q: p[2] < zhaut and abs(p[0]) < 0.3); o = objet('p', v, f)
    a = np.where(v[:, 2] < c.tete('calf_l')[2], ample + evase * (c.tete('calf_l')[2] - v[:, 2]), ample); o = remaille(bouche_trous(gonfle(o, a)), voxel)
    return enleve(lisse(o, 3), lambda p: p.z < zbas or p.z > zhaut - 0.035)
def poignets(o, c, k):
    """Coupe les manches à la fraction k de l'avant-bras."""
    for s in 'lr':
        a, b = Vector(c.tete(f'lowerarm_{s}')), Vector(c.tete(f'hand_{s}')); d = (b - a).normalized(); m = a + (b - a) * k; x0 = c.tete(f'lowerarm_{s}')[0]
        enleve(o, lambda p: (p - m).dot(d) > 0 and (p.x > x0 * 0.9 if s == 'l' else p.x < x0 * 0.9) and ((p - a) - d * (p - a).dot(d)).length < 0.1 and abs(p.x) > abs(m.x) - 0.09)
    return o
def epaisseur(o, e=0.006): return mod(o, 'SOLIDIFY', thickness=e, offset=-1)
def chaussures(c, haut, enfle, semelle=0.022, voxel=0.007):
    os = []
    for s in 'lr':
        g = 1 if s == 'l' else -1
        v, f, _ = c.groupe('body', lambda p, q: p[2] < haut + 0.02 and p[0] * g > 0); o = objet('c', v, f); o = remaille(bouche_trous(gonfle(o, enfle)), voxel); lisse(o, 14, 0.6)
        p = pts(o); p[:, 2] = np.maximum(p[:, 2], 0.004); bout = np.clip((-p[:, 1] - 0.05) / 0.12, 0, 1); p[:, 2] += (p[:, 2] > 0.03) * bout * 0.008; pose(o, p); enleve(o, lambda q: q.z > haut)
        b = p[p[:, 2] < 0.05]; from scipy.spatial import ConvexHull; h = b[ConvexHull(b[:, :2]).vertices][:, :2]; m = h.mean(0); h = m + (h - m) * 1.05; n = len(h)
        S = objet('s', [(*q, 0) for q in h] + [(*q, semelle) for q in h], [list(range(n))[::-1], list(range(n, 2 * n))] + [[i, (i + 1) % n, n + (i + 1) % n, n + i] for i in range(n)]); os += [o, S]
    return os
def bonnet(c, zbord, ample=0.012, pointe=0.03):
    v, f, _ = c.groupe('body', lambda p, q: p[2] > zbord - 0.03 and abs(p[0]) < 0.2); o = gonfle(objet('b', v, f), ample); o = lisse(remaille(bouche_trous(o), 0.007), 25, 0.6); p = pts(o)
    k = np.clip((p[:, 2] - zbord) / (p[:, 2].max() - zbord), 0, 1); p[:, 2] += k ** 2 * pointe; p[:, 1] += k ** 2 * pointe * 0.9; pose(o, p); return enleve(o, lambda q: q.z < zbord)
def meches(graines, r0, n=7, plat=0.5):
    return joindre('meches', *[tube('m', ch, [r0 * k * (1 - (i / (len(ch) - 1)) ** 2 * 0.9) for i in range(len(ch))], n, plat) for ch, k in graines])

# --- finition ---
def poids(c, o):
    """Poids des os, pris sur le corps le plus proche ; o['os'] force un seul os (chapeau, arme), o['jupe'] répartit un bas de manteau entre les jambes."""
    p = pts(o)
    if 'os' in o: W = np.zeros((len(p), len(c.noms))); W[:, c.noms.index(o['os'])] = 1; return W
    libre = slice(0, 13380) if o.get('source') == 'corps' else np.r_[0:13380, 15328:18002, 18002:18722] if o.get('source') == 'tout' else slice(15328, 18002)
    d, i = cKDTree(c.v[libre]).query(p, 8); k = 1 / (d + 0.004) ** 2; W = (c.W[libre][i] * k[..., None]).sum(1) / k.sum(1)[:, None]; I = c.noms.index
    if 'sansmain' in o:   # cape : posée sur le haut du bras, l'avant-bras en sort
        for s in 'lr':
            J = [j for j, n in enumerate(c.noms) if n.endswith('_' + s) and n.split('_')[0] in ('lowerarm', 'hand', 'index', 'middle', 'ring', 'pinky', 'thumb')]; m = W[:, J].sum(1); W[:, J] = 0; W[:, I(f'upperarm_{s}')] += m * .55; W[:, I('spine_02')] += m * .45
    if 'jupe' in o:
        z0 = c.tete('pelvis')[2]; bas = p[:, 2].min(); h = np.clip((z0 + .04 - p[:, 2]) / 0.14, 0, 1); h = h * h * (3 - 2 * h)
        if 'sansmain' not in o: h *= W[:, [j for j, n in enumerate(c.noms) if n.split('_')[0] in ('lowerarm', 'hand')]].sum(1) < .3
        f = np.clip((z0 - p[:, 2]) / (z0 - bas), 0, 1); q = np.clip(p[:, 0] / 0.2 + .5, 0, 1); q = q * q * (3 - 2 * q); b = 1 - (0.35 + .3 * f) * o['jupe']; g = np.clip((c.tete('calf_l')[2] - p[:, 2]) / .3, 0, 1) * .3
        J = np.zeros_like(W); J[:, I('pelvis')] = b
        for s, k in (('l', q), ('r', 1 - q)): J[:, I(f'thigh_{s}')] = (1 - b) * k * (1 - g); J[:, I(f'calf_{s}')] = (1 - b) * k * g
        W = W * (1 - h)[:, None] + J * h[:, None]
    if o.get('lissew'):
        e = np.array([x.vertices[:] for x in o.data.edges]); n = np.bincount(e.ravel(), minlength=len(p))[:, None].clip(1)
        for _ in range(int(o['lissew'])): S = np.zeros_like(W); np.add.at(S, e[:, 0], W[e[:, 1]]); np.add.at(S, e[:, 1], W[e[:, 0]]); W = W * .4 + S / n * .6
        W /= W.sum(1)[:, None]
    return W

def borde(o, n=12):
    """Lisse les bords coupés d'un vêtement, sans toucher au reste."""
    b = bmesh.new(); b.from_mesh(o.data); B = [(v, [e.other_vert(v) for e in v.link_edges if e.is_boundary]) for v in b.verts if v.is_boundary]
    for _ in range(n):
        q = [(v, (v.co + sum((w.co for w in l), Vector())) / (1 + len(l))) for v, l in B if len(l) == 2]
        for v, p in q: v.co = p
    b.to_mesh(o.data); b.free(); o.data.update(); return o

def main_(c, s):
    """Repère d'une main : centre de prise, axe des phalanges (index vers auriculaire), côté paume."""
    t = lambda n: Vector(c.tete(f'{n}_{s}')); q = lambda n: Vector(c.queue(f'{n}_{s}'))
    ax = (t('pinky_01') - t('index_01')).normalized(); d = (t('middle_01') - t('hand')).normalized(); n = d.cross(ax).normalized()
    if n.dot(q('middle_03') - t('middle_01')) < n.dot((t('middle_02') - t('middle_01')) * 2.5): n = -n
    return (t('index_01') + t('pinky_01')) / 2, ax, d, n
def plie(c, objets, s, angles, pouce=(10, 15, 10), ecart=0.0):
    """Plie les doigts (en degrés, par phalange) et fige le résultat dans les maillages."""
    ce, ax, d, n = main_(c, s); T = {}
    for k, doigt in enumerate(('index', 'middle', 'ring', 'pinky', 'thumb')):
        M_ = Matrix.Identity(4); an = pouce if doigt == 'thumb' else angles[k] if hasattr(angles[0], '__len__') else angles
        for i, a in enumerate(an, 1):
            p = Vector(c.tete(f'{doigt}_0{i}_{s}')); e = ax if doigt != 'thumb' else d
            v = (n if doigt != 'thumb' else (n + ax * 0.8)).normalized(); dirn = (Vector(c.queue(f'{doigt}_0{i}_{s}')) - p).normalized(); e = dirn.cross(v).normalized()
            M_ = M_ @ (Matrix.Translation(p) @ Matrix.Rotation(math.radians(a), 4, e) @ Matrix.Translation(-p)); T[f'{doigt}_0{i}_{s}'] = np.array(M_)
    for o in objets:
        W = poids(c, o); p = np.c_[pts(o), np.ones(len(o.data.vertices))]; r = np.zeros((len(p), 3)); reste = np.ones(len(p))
        for k, M_ in T.items(): w = W[:, c.noms.index(k)]; r += w[:, None] * (p @ M_.T)[:, :3]; reste -= w
        pose(o, r + p[:, :3] * reste[:, None])

OS = ['Root', 'pelvis', 'spine_01', 'spine_02', 'spine_03', 'neck_01', 'head', 'clavicle_l', 'upperarm_l', 'lowerarm_l', 'hand_l', 'clavicle_r', 'upperarm_r', 'lowerarm_r', 'hand_r', 'thigh_l', 'calf_l', 'foot_l', 'ball_l', 'thigh_r', 'calf_r', 'foot_r', 'ball_r']
def endroit(o):
    """Volumes fermés remis à l'endroit : à l'envers, la cuisson prend leur intérieur, noir ou vide."""
    b = bmesh.new(); b.from_mesh(o.data); vus = set(); F = []
    for f in b.faces:
        if f in vus: continue
        ile, pile, ferme = [], [f], True; vus.add(f)
        while pile:
            g = pile.pop(); ile.append(g)
            for e in g.edges:
                if len(e.link_faces) != 2: ferme = False
                for h in e.link_faces:
                    if h not in vus: vus.add(h); pile.append(h)
        if ferme: F += ile
    if F: bmesh.ops.recalc_face_normals(b, faces=F); b.to_mesh(o.data)
    b.free()
def finir(c, P, sortie, faces, details=None, allege=None, taille=1024, teintes=(), infos=None):
    """Allège chaque pièce, cuit couleur, relief et matière dans des images, puis écrit un fichier GLB articulé.
    details : place donnée à une pièce dans l'image ; teintes : pièces dont le jeu peut changer la couleur."""
    import struct, tempfile, time; t0 = time.time(); sc = bpy.context.scene; bas = {}
    for o in {*P.values(), *(allege or {}).values()}: endroit(o)
    for i, (n, o) in enumerate(P.items()):
        b = copie((allege or {}).get(n, o), 'bas_' + n); b.data.materials.clear(); mod(b, 'TRIANGULATE'); k = faces[n] / len(b.data.polygons)
        if k < 1: mod(b, 'DECIMATE', ratio=k)
        W = poids(c, dict_objet(b, o)); b.data['W'] = 0; W2 = np.zeros((len(W), len(OS)))
        for j, nom in enumerate(c.noms): q = nom if nom in OS else 'hand_' + nom[-1]; W2[:, OS.index(q)] += W[:, j]
        for j, nom in enumerate(OS):
            g = b.vertex_groups.new(name=nom); I = np.nonzero(W2[:, j] > 0.01)[0]
            for a in I: g.add([int(a)], float(W2[a, j]), 'REPLACE')
        a = b.data.attributes.new('piece', 'INT', 'FACE'); a.data.foreach_set('value', [i] * len(b.data.polygons)); b.data.polygons.foreach_set('use_smooth', [True] * len(b.data.polygons)); bas[n] = b
    for o in (allege or {}).values(): o.hide_render = True
    tout = joindre('bas', *bas.values()); actif(tout); bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.smart_project(angle_limit=math.radians(60), island_margin=0.002)
    bpy.ops.uv.average_islands_scale(); bpy.ops.object.mode_set(mode='OBJECT'); m = tout.data; noms = list(P)
    pc = np.empty(len(m.polygons), int); m.attributes['piece'].data.foreach_get('value', pc); uv = np.empty(len(m.loops) * 2); m.uv_layers.active.data.foreach_get('uv', uv); uv = uv.reshape(-1, 2)
    uv *= np.array([(details or {}).get(noms[k], 1) for k in pc]).repeat(3)[:, None]; m.uv_layers.active.data.foreach_set('uv', uv.ravel())
    bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.uv.select_all(action='SELECT'); bpy.ops.uv.pack_islands(margin=0.004, rotate=True); bpy.ops.object.mode_set(mode='OBJECT')
    # une copie par pièce, pour cuire sans que les pièces voisines se mélangent
    sc.render.engine = 'CYCLES'; sc.cycles.samples = 6; sc.render.bake.use_selected_to_active = True; sc.render.bake.margin = 6; sc.render.bake.use_clear = False
    img = {k: bpy.data.images.new(k, taille, taille, float_buffer=False) for k in ('couleur', 'relief', 'matiere')}
    img['relief'].colorspace_settings.name = img['matiere'].colorspace_settings.name = 'Non-Color'
    img['relief'].pixels.foreach_set(np.tile(np.array([.5, .5, 1, 1], 'f'), taille * taille)); mb = bpy.data.materials.new('cuisson'); mb.use_nodes = True; ni = mb.node_tree.nodes.new('ShaderNodeTexImage'); mb.node_tree.nodes.active = ni
    tout.hide_render = True; L = []
    for i, n in enumerate(noms): b = copie(tout, 'q_' + n); a = [None] * len(b.data.polygons); bm = bmesh.new(); bm.from_mesh(b.data); la = bm.faces.layers.int['piece']; bmesh.ops.delete(bm, geom=[f for f in bm.faces if f[la] != i], context='FACES'); bm.to_mesh(b.data); bm.free(); b.data.materials.append(mb); b.hide_render = True; L.append(b)
    for quoi in ('relief', 'couleur', 'matiere'):
        ni.image = img[quoi]
        for n, b in zip(noms, L):
            o = P[n]; ma = o.data.materials[0]; T = ma.node_tree; out = next(x for x in T.nodes if x.type == 'OUTPUT_MATERIAL'); pb = T.nodes['Principled BSDF']; em = T.nodes.get('E') or T.nodes.new('ShaderNodeEmission'); em.name = 'E'
            if quoi == 'relief': T.links.new(pb.outputs[0], out.inputs[0])
            else:
                if quoi == 'couleur': T.links.new(pb.inputs['Base Color'].links[0].from_socket, em.inputs[0])
                else:
                    for l in list(em.inputs[0].links): T.links.remove(l)
                    em.inputs[0].default_value = (1.0 if n in teintes else 0.0, ma['rug'], ma['metal'], 1)
                T.links.new(em.outputs[0], out.inputs[0])
            bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); b.hide_render = False; b.select_set(True); bpy.context.view_layer.objects.active = b
            bpy.ops.object.bake(type='NORMAL' if quoi == 'relief' else 'EMIT', cage_extrusion=0.02 if n not in ('yeux', 'peau', 'cle', 'boucle', 'arme', 'arme2') else 0.006, max_ray_distance=0.06, use_selected_to_active=True, margin=6, use_clear=False); b.hide_render = True
    # points manqués par la cuisson (noirs, et lisses comme un miroir) : repris sur le point cuit le plus proche
    from scipy.ndimage import distance_transform_edt
    a = np.empty(taille * taille * 4, 'f'); img['matiere'].pixels.foreach_get(a); pris = tuple(distance_transform_edt(a.reshape(taille, taille, 4)[..., 1] < .3, return_distances=False, return_indices=True))
    os.makedirs(os.path.dirname(sortie), exist_ok=True); fichiers = {}
    for k, im in img.items():
        a = np.empty(taille * taille * 4, 'f'); im.pixels.foreach_get(a); a = a.reshape(taille, taille, 4)[pris]; a = (np.clip(a.reshape(taille, taille, 4)[::-1, :, :3], 0, 1) * 255 + .5).astype('uint8'); I = Image.fromarray(a)
        if k != 'couleur': I = I.resize((taille // 2 if k == 'matiere' else taille * 3 // 4,) * 2, Image.LANCZOS)
        f = os.path.join(tempfile.gettempdir(), f'{os.getpid()}-{k}.webp'); I.save(f, quality={'couleur': 84, 'relief': 86, 'matiere': 80}[k], method=6); fichiers[k] = open(f, 'rb').read()
    # sommets dédoublés aux coutures
    m = tout.data; nb = len(m.loops); lv = np.empty(nb, int); m.loops.foreach_get('vertex_index', lv); uv = np.empty(nb * 2, 'f'); m.uv_layers.active.data.foreach_get('uv', uv); uv = uv.reshape(-1, 2)
    N_ = np.empty(nb * 3, 'f'); m.corner_normals.foreach_get('vector', N_); N_ = N_.reshape(-1, 3); W = np.zeros((len(m.vertices), len(OS)), 'f')
    for v in m.vertices:
        for g in v.groups: W[v.index, g.group] = g.weight
    cle = np.c_[lv, np.round(uv * 8192), np.round(N_ * 40)]; _, pr, inv = np.unique(cle, axis=0, return_index=True, return_inverse=True); inv = inv.ravel()
    yup = lambda a: np.stack([a[:, 0], a[:, 2], -a[:, 1]], 1); V = yup(pts(tout))[lv[pr]].astype('f'); Nn = yup(N_[pr]); T = uv[pr].copy(); T[:, 1] = 1 - T[:, 1]; w = W[lv[pr]]
    J = np.argsort(-w, 1)[:, :4]; w4 = np.take_along_axis(w, J, 1); w4 /= np.maximum(w4.sum(1)[:, None], 1e-6); w8 = np.round(w4 * 255).astype(int); w8[:, 0] += 255 - w8.sum(1)
    Pj = yup(np.array([c.tete(n) for n in OS])); par = {n: c.os[n]['parent'] for n in OS}; nodes = []
    for i, n in enumerate(OS):
        q = OS.index(par[n]) if par[n] else None; d = {'name': n, 'translation': [round(float(x), 5) for x in (Pj[i] - (Pj[q] if q is not None else 0))]}; e = [OS.index(x) for x in OS if par[x] == n]
        if e: d['children'] = e
        nodes.append(d)
    # repères lus par le jeu : axe de l'arme dans la main, points lumineux (place par rapport à leur os)
    y1 = lambda a: [round(float(x), 4) for x in (a[0], a[2], -a[1])]; extras = {'lueurs': []}
    for l in (infos or {}).get('lueurs', []): extras['lueurs'].append({**l, 'p': y1(np.array(l['p']) - c.tete(l['os']))})
    for s_ in 'lr': extras['axe_' + s_] = y1(main_(c, s_)[1]); extras['paume_' + s_] = y1(main_(c, s_)[3])
    extras['taille'] = round(float(V[:, 1].max()), 3); blob, vues, acc = b'', [], []
    def ajoute(b, cible_=None, pas=None):
        nonlocal blob; v = {'buffer': 0, 'byteOffset': len(blob), 'byteLength': len(b)}; v.update({'target': cible_} if cible_ else {}); v.update({'byteStride': pas} if pas else {}); blob += b + bytes(1) * (-len(b) % 4); vues.append(v); return len(vues) - 1
    def acces(a, ct, ty, cible_=None, norme=False, pas=None, **k): acc.append({'bufferView': ajoute(a.tobytes(), cible_, pas), 'componentType': ct, 'count': len(a), 'type': ty, **({'normalized': True} if norme else {}), **k}); return len(acc) - 1
    n8 = np.zeros((len(Nn), 4), 'i1'); n8[:, :3] = np.round(Nn * 127)
    at = {'POSITION': acces(V, 5126, 'VEC3', 34962, min=V.min(0).tolist(), max=V.max(0).tolist()), 'NORMAL': acces(n8, 5120, 'VEC3', 34962, True, 4), 'TEXCOORD_0': acces(np.round(np.clip(T, 0, 1) * 65535).astype('u2'), 5123, 'VEC2', 34962, True), 'JOINTS_0': acces(J.astype('u1'), 5121, 'VEC4', 34962), 'WEIGHTS_0': acces(w8.astype('u1'), 5121, 'VEC4', 34962, True)}
    idx = acces(inv.astype('u2' if len(V) < 65536 else 'u4'), 5123 if len(V) < 65536 else 5125, 'SCALAR', 34963)
    ib = np.tile(np.eye(4, dtype='f'), (len(OS), 1, 1)); ib[:, 3, :3] = -Pj; ibm = acces(ib, 5126, 'MAT4')
    imgs = [{'mimeType': 'image/webp', 'name': k, 'bufferView': ajoute(b)} for k, b in fichiers.items()]
    g = {'asset': {'version': '2.0', 'generator': 'Horde'}, 'extensionsUsed': ['KHR_mesh_quantization', 'EXT_texture_webp'], 'extensionsRequired': ['KHR_mesh_quantization', 'EXT_texture_webp'], 'scene': 0, 'scenes': [{'nodes': [0, len(OS)]}], 'nodes': nodes + [{'name': 'corps', 'mesh': 0, 'skin': 0, 'extras': extras}],
         'meshes': [{'primitives': [{'attributes': at, 'indices': idx, 'material': 0}]}], 'skins': [{'joints': list(range(len(OS))), 'inverseBindMatrices': ibm, 'skeleton': 0}], 'materials': [{'doubleSided': True, 'normalTexture': {'index': 1}, 'pbrMetallicRoughness': {'baseColorTexture': {'index': 0}, 'metallicRoughnessTexture': {'index': 2}}}],
         'images': imgs, 'samplers': [{'magFilter': 9729, 'minFilter': 9987}], 'textures': [{'sampler': 0, 'extensions': {'EXT_texture_webp': {'source': i}}} for i in range(3)], 'accessors': acc, 'bufferViews': vues, 'buffers': [{'byteLength': len(blob)}]}
    j = json.dumps(g, separators=(',', ':')).encode(); j += b' ' * (-len(j) % 4)
    with open(sortie, 'wb') as f: f.write(struct.pack('<III', 0x46546C67, 2, 28 + len(j) + len(blob)) + struct.pack('<II', len(j), 0x4E4F534A) + j + struct.pack('<II', len(blob), 0x4E4942) + blob)
    print(sortie, os.path.getsize(sortie) // 1024, 'Ko', len(inv) // 3, 'triangles', len(V), 'sommets', {k: len(b) // 1024 for k, b in fichiers.items()}, round(time.time() - t0), 's')
def dict_objet(b, o):
    for k in ('os', 'source', 'jupe', 'sansmain', 'lissew'):
        if k in o: b[k] = o[k]
    return b
