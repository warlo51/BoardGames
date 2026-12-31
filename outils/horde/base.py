"""Horde : outils communs pour fabriquer les personnages 3D dans Blender (module Python bpy).
L'anatomie de départ est le corps neutre de MakeHuman (domaine public, CC0), fourni par le paquet « anny ».
Tout le reste (visage, vêtements, accessoires, matières) est fait ici, d'après les illustrations du jeu."""
import gzip, json, os, math, sys
import bpy, bmesh
import numpy as np
from mathutils import Vector, Matrix, noise
from scipy.spatial import cKDTree

DATA = os.environ.get('MPFB', '/tmp/w/pip/anny/x/anny/data/mpfb2')
# teintes demandées pour une variante, par nom de matière : {'tablier': ['#4f2b74', '#6b4094']}
TEINTES = json.loads(os.environ.get('TEINTES') or '{}')

def vide():
    bpy.ops.wm.read_factory_settings(use_empty=True)

def cible(chemin, n):
    d = np.zeros((n, 3))
    with gzip.open(f'{DATA}/targets/{chemin}.target.gz', 'rt') as f:
        for l in f:
            p = l.split()
            if len(p) == 4 and p[0][0] != '#': d[int(p[0])] = [float(p[1]), float(p[2]), float(p[3])]
    return d

class Corps:
    """Le corps complet, avec ses maillages d'aide (collant, jupe, cheveux, yeux), déformé par des cibles pondérées."""
    def __init__(self, cibles):
        V, F, G = [], [], []; g = ''
        for l in open(f'{DATA}/3dobjs/base.obj'):
            if l.startswith('v '): V.append([float(x) for x in l.split()[1:4]])
            elif l.startswith('g '): g = l.split()[1]
            elif l.startswith('f '): F.append([int(p.split('/')[0]) - 1 for p in l.split()[1:]]); G.append(g)
        v = np.array(V)
        for c, k in cibles.items():
            for nom in ([c.replace('*', 'l'), c.replace('*', 'r')] if '*' in c else [c]): v = v + k * cible(nom, len(v))
        v = np.stack([v[:, 0], -v[:, 2], v[:, 1]], 1) * 0.1   # y vers l'arrière, z vers le haut
        self.F, self.G = F, np.array(G)
        self.sol = v[:13380, 2].min(); v[:, 2] -= self.sol
        self.v = v; self.taille = v[:13380, 2].max()
        w = json.load(open(f'{DATA}/rigs/standard/weights.game_engine.json'))['weights']
        self.os = json.load(open(f'{DATA}/rigs/standard/rig.game_engine.json'))
        self.noms = list(self.os); self.W = np.zeros((len(v), len(self.noms)))
        for i, n in enumerate(self.noms):
            for a, b in w.get(n, []): self.W[a, i] = b
        self.cubes = {}
        for f, g in zip(F, G):
            if g.startswith('joint'): self.cubes.setdefault(g, set()).update(f)
    def point(self, spec):
        if spec['strategy'] == 'CUBE': return self.v[list(self.cubes[spec['cube_name']])].mean(0)
        if spec['strategy'] == 'MEAN': return self.v[spec['vertex_indices']].mean(0)
        if spec['strategy'] == 'VERTEX': return self.v[spec['vertex_index']]
        raise ValueError(spec['strategy'])
    def tete(self, n): return self.point(self.os[n]['head'])
    def queue(self, n): return self.point(self.os[n]['tail'])
    def groupe(self, nom, garde=None):
        """Sous-maillage d'un groupe ; garde(centre, sommets) filtre les faces."""
        fs = [f for f, g in zip(self.F, self.G) if g == nom]
        if garde: fs = [f for f in fs if garde(self.v[f].mean(0), f)]
        ids = sorted({i for f in fs for i in f}); m = {a: b for b, a in enumerate(ids)}
        return self.v[ids], [[m[i] for i in f] for f in fs], ids

def objet(nom, v, f):
    m = bpy.data.meshes.new(nom); m.from_pydata([tuple(p) for p in v], [], f); m.update(); m.validate()
    o = bpy.data.objects.new(nom, m); bpy.context.scene.collection.objects.link(o); return o
def actif(o):
    bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o
def mod(o, genre, **k):
    m = o.modifiers.new(genre, genre)
    for a, b in k.items(): setattr(m, a, b)
    actif(o); bpy.ops.object.modifier_apply(modifier=m.name); return o
def pts(o):
    a = np.empty(len(o.data.vertices) * 3); o.data.vertices.foreach_get('co', a); return a.reshape(-1, 3)
def pose(o, a): o.data.vertices.foreach_set('co', np.asarray(a).ravel()); o.data.update()
def nor(o):
    a = np.empty(len(o.data.vertices) * 3); o.data.vertices.foreach_get('normal', a); return a.reshape(-1, 3)
def gonfle(o, d): pose(o, pts(o) + nor(o) * (d if np.isscalar(d) else np.asarray(d)[:, None])); return o
def lisse(o, n=5, f=0.5): return mod(o, 'SMOOTH', iterations=n, factor=f)
def remaille(o, t): return mod(o, 'REMESH', mode='VOXEL', voxel_size=t)
def subdiv(o, n=1): return mod(o, 'SUBSURF', levels=n) if n else o
def joindre(nom, *os):
    actif(os[0]); [o.select_set(True) for o in os]; bpy.ops.object.join(); o = bpy.context.object; o.name = nom; return o
def copie(o, nom):
    c = o.copy(); c.data = o.data.copy(); c.name = nom; bpy.context.scene.collection.objects.link(c); return c
def enleve(o, test):
    """Supprime les faces dont le centre vérifie test(p)."""
    b = bmesh.new(); b.from_mesh(o.data)
    bmesh.ops.delete(b, geom=[f for f in b.faces if test(f.calc_center_median())], context='FACES'); b.to_mesh(o.data); b.free(); o.data.update(); return o
def bruit(p, e, g=0): return noise.fractal(Vector(p) * e + Vector((g, g * 1.7, g * 0.3)), 1.0, 2.0, 3)
def deplace(o, f):
    v, n = pts(o), nor(o); pose(o, np.array([a + b * f(a) for a, b in zip(v, n)])); return o

def tube(nom, chemin, rayons, n=10, plat=1.0, ferme=False, bouts=True):
    """Tube le long d'un chemin, rayon variable."""
    P = [Vector(p) for p in chemin]; V, F = [], []; k = len(P); u = None
    for i, p in enumerate(P):
        t = ((P[(i + 1) % k] if ferme or i < k - 1 else p) - (P[i - 1] if ferme or i else p)).normalized()
        if u is None: u = t.orthogonal().normalized()
        u = (u - t * u.dot(t)).normalized(); w = t.cross(u); r = rayons[i] if hasattr(rayons, '__len__') else rayons
        V += [p + u * math.cos(a) * r + w * math.sin(a) * r * plat for a in (2 * math.pi * j / n for j in range(n))]
    for i in range(k if ferme else k - 1):
        for j in range(n): a, b = i * n, ((i + 1) % k) * n; F.append([a + j, a + (j + 1) % n, b + (j + 1) % n, b + j])
    if bouts and not ferme: F += [list(range(n))[::-1], [(k - 1) * n + j for j in range(n)]]
    return objet(nom, V, F)

def tissu(o, corps, fige, images=30, ampleur=0.06, raideur=6, plis=0.3, masse=0.3, gravite=1.0, ecart=0.004):
    """Vraie simulation de tissu : le vêtement, un peu trop grand, retombe sur le corps et se plisse."""
    sc = bpy.context.scene; sc.frame_start, sc.frame_end = 1, images; sc.gravity = (0, 0, -9.81 * gravite)
    corps.modifiers.new('c', 'COLLISION'); corps.collision.thickness_outer = ecart; corps.collision.cloth_friction = 12
    g = o.vertex_groups.new(name='fige')
    for i, p in enumerate(pts(o)):
        k = fige(p)
        if k > 0: g.add([i], k, 'REPLACE')
    m = o.modifiers.new('t', 'CLOTH'); s = m.settings
    s.quality = 5; s.mass = masse; s.tension_stiffness = s.compression_stiffness = raideur * 3; s.shear_stiffness = raideur; s.bending_stiffness = plis
    s.vertex_group_mass = 'fige'; s.shrink_min = -ampleur; s.air_damping = 2
    m.collision_settings.distance_min = 0.004; m.collision_settings.use_self_collision = False; m.collision_settings.collision_quality = 3
    m.point_cache.frame_start, m.point_cache.frame_end = 1, images
    for i in range(1, images + 1): sc.frame_set(i)
    e = o.evaluated_get(bpy.context.evaluated_depsgraph_get()); a = np.array([v.co[:] for v in e.data.vertices])
    o.modifiers.remove(m); corps.modifiers.remove(corps.modifiers['c']); sc.frame_set(1); pose(o, a); o.vertex_groups.clear(); return o

# --- matières : couleur et relief calculés, cuits ensuite dans une image ---
def matiere(nom, couleur, rug=0.8, metal=0.0, bump=None, tache=None, ajoute=None):
    """couleur : une ou deux teintes mélangées par du bruit ; bump=(genre, échelle, force) ; tache=(teinte, échelle, seuil)."""
    couleur = TEINTES.get(nom, couleur); m = bpy.data.materials.new(nom); m.use_nodes = True; T = m.node_tree; N, Lk = T.nodes, T.links; b = N['Principled BSDF']
    lin = lambda h: tuple(((int(h[i:i + 2], 16) / 255 + 0.055) / 1.055) ** 2.4 if int(h[i:i + 2], 16) > 10 else int(h[i:i + 2], 16) / 255 / 12.92 for i in (1, 3, 5)) + (1,)
    co = N.new('ShaderNodeTexCoord').outputs['Object']
    def grain(e, d=6, r=0.6): n = N.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = e; n.inputs['Detail'].default_value = d; n.inputs['Roughness'].default_value = r; Lk.new(co, n.inputs['Vector']); return n.outputs['Fac']
    def melange(f, a, c):
        x = N.new('ShaderNodeMix'); x.data_type = 'RGBA'; Lk.new(f, x.inputs[0])
        for s, q in ((6, a), (7, c)): Lk.new(q, x.inputs[s]) if hasattr(q, 'links') else setattr(x.inputs[s], 'default_value', q)
        return x.outputs[2]
    def seuil(f, a, c): r = N.new('ShaderNodeMapRange'); r.inputs[1].default_value = a; r.inputs[2].default_value = c; Lk.new(f, r.inputs[0]); return r.outputs[0]
    c1, c2 = (couleur, couleur) if isinstance(couleur, str) else couleur
    s = melange(seuil(grain(9), 0.32, 0.68), lin(c1), lin(c2))
    if tache:
        for t, e, k in (tache if isinstance(tache, list) else [tache]): s = melange(seuil(grain(e, 8, 0.7), k, k + 0.07), s, lin(t))
    if ajoute: s = ajoute(N, Lk, s, lin, melange, seuil, grain)
    # creux assombris, arêtes usées
    ao = N.new('ShaderNodeAmbientOcclusion'); ao.inputs['Distance'].default_value = 0.035; ao.samples = 12; ao.only_local = True   # la pièce seule : ses voisines la noircissaient en grand
    fonce = N.new('ShaderNodeMix'); fonce.data_type = 'RGBA'; fonce.blend_type = 'MULTIPLY'; fonce.inputs[0].default_value = 1; Lk.new(s, fonce.inputs[6]) if hasattr(s, 'links') else setattr(fonce.inputs[6], 'default_value', s); fonce.inputs[7].default_value = (.2, .18, .26, 1)
    s = melange(seuil(ao.outputs['AO'], 0.25, 0.85), fonce.outputs[2], s)
    Lk.new(s, b.inputs['Base Color']); b.inputs['Roughness'].default_value = rug; b.inputs['Metallic'].default_value = metal
    m['rug'], m['metal'] = rug, metal
    if bump:
        genre, e, f = bump
        if genre == 'grain': h = grain(e, 4)
        else:
            w = N.new('ShaderNodeTexWave'); w.inputs['Scale'].default_value = e; w.inputs['Distortion'].default_value = 2.5 if genre == 'maille' else 0.3; w.inputs['Detail Scale'].default_value = 3
            w.bands_direction = {'maille': 'DIAGONAL', 'cotes': 'X', 'toile': 'DIAGONAL'}[genre]; Lk.new(co, w.inputs['Vector']); h = w.outputs['Fac']
        u = N.new('ShaderNodeBump'); u.inputs['Strength'].default_value = f * (.5 if genre == 'toile' else 1); u.inputs['Distance'].default_value = 0.004; Lk.new(h, u.inputs['Height']); Lk.new(u.outputs[0], b.inputs['Normal'])
    return m
def peint(o, m): o.data.materials.clear(); o.data.materials.append(m); o.data.polygons.foreach_set('use_smooth', [True] * len(o.data.polygons)); return o

def photo(chemin, centre=(0, 0, 0.85), dist=4.6, angle=20, haut=0.1, px=560, n=24, focale=60):
    sc = bpy.context.scene; sc.render.engine = 'CYCLES'; sc.render.threads_mode = "FIXED"; sc.render.threads = 2; sc.cycles.samples = n; sc.cycles.use_denoising = True; sc.render.resolution_x = int(px * 0.62); sc.render.resolution_y = px
    for o in [o for o in bpy.data.objects if o.name.startswith('_')]: bpy.data.objects.remove(o)
    c = Vector(centre); a = math.radians(angle); p = c + Vector((math.sin(a), -math.cos(a), haut)) * dist
    cam = bpy.data.objects.new('_cam', bpy.data.cameras.new('c')); cam.data.lens = focale; cam.location = p; cam.rotation_euler = (c - p).to_track_quat('-Z', 'Y').to_euler(); sc.collection.objects.link(cam); sc.camera = cam
    for i, (l, e, t, k) in enumerate([((-2.5, -2.5, 3.2), 190, 1.2, (1, .8, .6)), ((3, 1.5, 2.6), 160, 1.5, (.55, .75, 1)), ((2, -4, 1.5), 50, 2.5, (.8, .9, 1))]):
        L = bpy.data.objects.new(f'_l{i}', bpy.data.lights.new('l', 'AREA')); L.data.energy = e; L.data.size = t; L.data.color = k; L.location = l; L.rotation_euler = (c - Vector(l)).to_track_quat('-Z', 'Y').to_euler(); sc.collection.objects.link(L)
    if not sc.world: sc.world = bpy.data.worlds.new('w')
    sc.world.use_nodes = True; sc.world.node_tree.nodes['Background'].inputs[0].default_value = (.03, .035, .045, 1)
    sc.render.filepath = chemin; bpy.ops.render.render(write_still=True)
