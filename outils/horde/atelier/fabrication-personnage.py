"""Fabrique un personnage articulé dans Blender, sans interface. Lancé par blender-pc.mjs, jamais directement.
Arguments : dossier de travail, dossier installé sur le PC (scripts, libs, anatomie). La demande ne contient que des données :
le nom d'un script déjà installé et, si besoin, des teintes. Aucun code ne vient du NAS au moment du calcul."""
import json, math, os, re, runpy, sys
from pathlib import Path
work, local = map(Path, sys.argv[-2:])
sys.path[:0] = [str(local / 'libs'), str(local / 'scripts')]
req = json.loads((work / 'input.json').read_text(encoding='utf-8')); nom = req['personnage']
if not re.fullmatch('[a-z][a-z0-9-]{0,47}', nom): raise ValueError('Nom')
script = local / 'scripts' / (nom.replace('-', '_') + '.py'); glb = work / 'modele.glb'
os.environ.update(MPFB=str(local / 'anatomie'), SORTIE=str(glb), TEINTES=json.dumps({k: ['#' + t for t in v] for k, v in req.get('teintes', {}).items()}))
sys.argv = [str(script)]; runpy.run_path(str(script), run_name='__main__')
import bpy
from mathutils import Vector
bpy.context.preferences.filepaths.save_version = 0
bpy.ops.wm.save_as_mainfile(filepath=str(work / 'modele.blend'), compress=True)
sys.argv = ['allege.py', str(glb)]; runpy.run_path(str(local / 'scripts' / 'allege.py'), run_name='__main__')
# contrôle : le fichier du jeu est relu, puis montré de face, de trois quarts et de dos
bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.gltf(filepath=str(glb))
mesh = [o for o in bpy.context.scene.objects if o.type == 'MESH' and o.find_armature()]; os_ = [o for o in bpy.context.scene.objects if o.type == 'ARMATURE']
if len(mesh) != 1 or len(os_) != 1: raise ValueError('Personnage incomplet')
m = mesh[0]; m.data.calc_loop_triangles(); co = [m.matrix_world @ Vector(v) for v in m.bound_box]; lo, hi = [Vector([f(v[i] for v in co) for i in range(3)]) for f in (min, max)]
for o in bpy.context.scene.objects:
    if o not in (m, os_[0]): o.hide_render = True
import base
from PIL import Image
vues = []
for i, a in enumerate((0, 35, 180)): f = str(work / f'vue{i}.png'); base.photo(f, centre=((lo.x + hi.x) / 2, 0, (lo.z + hi.z) / 2), dist=4.6, angle=a, px=720, n=8); vues.append(Image.open(f).convert('RGB'))
im = Image.new('RGB', (sum(v.width for v in vues), 720)); x = 0
for v in vues: im.paste(v, (x, 0)); x += v.width
im.save(work / 'apercu.png')
info = dict(personnage=nom, triangles=len(m.data.loop_triangles), os=len(os_[0].data.bones), dimensions=list(hi - lo), blender=bpy.app.version_string)
if not info['triangles'] or not math.isfinite(sum(info['dimensions'])): raise ValueError('Maillage vide')
(work / 'controle.json').write_text(json.dumps(info), encoding='utf-8')
