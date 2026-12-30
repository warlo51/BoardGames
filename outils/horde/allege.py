"""Recompresse les images des modèles : relief en 512, couleur plus légère. Usage : allege.py fichier.glb..."""
import sys, io, json, struct
from PIL import Image
for f in sys.argv[1:]:
    d = open(f, 'rb').read(); n = struct.unpack('<I', d[12:16])[0]; j = json.loads(d[20:20 + n]); b = d[28 + n:]; m = j['materials'][0]; src = lambda t: j['textures'][t['index']].get('source', j['textures'][t['index']].get('extensions', {}).get('EXT_texture_webp', {}).get('source'))
    role = {j['images'][src(m['pbrMetallicRoughness']['baseColorTexture'])]['bufferView']: (1024, 76), j['images'][src(m['normalTexture'])]['bufferView']: (512, 82), j['images'][src(m['pbrMetallicRoughness']['metallicRoughnessTexture'])]['bufferView']: (384, 72)}
    o = b''
    for i, v in enumerate(j['bufferViews']):
        x = b[v.get('byteOffset', 0):v.get('byteOffset', 0) + v['byteLength']]
        if i in role:
            t, q = role[i]; im = Image.open(io.BytesIO(x))
            if im.width > t or i == list(role)[0] and not j.get('extras', {}).get('allege'): s = io.BytesIO(); im.resize((min(t, im.width),) * 2, Image.LANCZOS).save(s, 'WEBP', quality=q, method=6); x = s.getvalue()
        o += b'\0' * (-len(o) % 4); v['byteOffset'] = len(o); v['byteLength'] = len(x); o += x
    j.setdefault('extras', {})['allege'] = 1; o += b'\0' * (-len(o) % 4); j['buffers'][0]['byteLength'] = len(o); t = json.dumps(j, separators=(',', ':'), ensure_ascii=False).encode(); t += b' ' * (-len(t) % 4)
    open(f, 'wb').write(struct.pack('<4sIII4s', b'glTF', 2, 28 + len(t) + len(o), len(t), b'JSON') + t + struct.pack('<I4s', len(o), b'BIN\0') + o); print(f.split('/')[-1], len(d) // 1024, '->', (28 + len(t) + len(o)) // 1024, 'Ko')
