"""Salle témoin fixe. Deux recettes locales sans chemin ni code fournis par la file."""
import bpy, sys, json, struct, time, zlib
import numpy as np
from pathlib import Path
from mathutils import Vector

def exige(ok,msg):
    if not ok: raise ValueError(msg)

def png(pixels):
    def chunk(tag,data):
        return struct.pack('>I',len(data))+tag+data+struct.pack('>I',zlib.crc32(tag+data))
    h,w,c=pixels.shape
    return (b'\x89PNG\r\n\x1a\n'+chunk(b'IHDR',struct.pack('>IIBBBBB',w,h,8,6 if c==4 else 2,0,0,0))+
            chunk(b'IDAT',zlib.compress(b''.join(b'\0'+row.tobytes() for row in pixels[::-1])))+chunk(b'IEND',b''))

def joindre(file,atlas):
    raw=file.read_bytes()
    n=struct.unpack_from('<I',raw,12)[0]
    doc=json.loads(raw[20:20+n])
    data=raw[n+28:]
    exige(len(doc['meshes'])==1,'Salle absente')
    for pr in doc['meshes'][0]['primitives']:
        attrs=pr['attributes']
        exige('TEXCOORD_0' in attrs and 'TEXCOORD_1' in attrs,'Second canal UV absent')
        for k in ['TEXCOORD_0','TEXCOORD_1']:
            a=doc['accessors'][attrs[k]]
            v=doc['bufferViews'][a['bufferView']]
            uv=np.ndarray((a['count'],2),'<f4',buffer=data,offset=v.get('byteOffset',0)+a.get('byteOffset',0),strides=(v.get('byteStride',8),4))
            exige(np.isfinite(uv).all() and uv.min()>=0 and uv.max()<=1,'UV invalides')
            if k=='TEXCOORD_1': exige(uv.min()>0 and uv.max()<1,'Marge UV manquante')
    view=len(doc['bufferViews'])
    doc['bufferViews'].append(dict(buffer=0,byteOffset=len(data),byteLength=len(atlas)))
    doc.setdefault('extras',{})['forge55']=dict(bufferView=view,mimeType='image/png',uv=1,decode='RGB ** 2 * 4',alpha='AO',flipY=False)
    data+=atlas
    doc['buffers'][0]['byteLength']=len(data)
    data+=b'\0'*(-len(data)%4)
    head=json.dumps(doc,separators=(',',':')).encode()
    head+=b' '*(-len(head)%4)
    file.write_bytes(struct.pack('<4sIII4s',b'glTF',2,28+len(head)+len(data),len(head),b'JSON')+head+struct.pack('<I4s',len(data),b'BIN\0')+data)

def run(work):
    start=time.monotonic()
    req=json.loads((work/'input.json').read_text(encoding='utf8'))
    exige(set(req)=={'personnage'},'Recette fixe uniquement')
    nom=req['personnage']
    size,samples={'forge55-test':(192,4),'forge55-salle':(384,64)}[nom]
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s=bpy.context.scene
    s.render.engine='CYCLES'
    s.render.threads_mode='FIXED'
    s.render.threads=4
    s.cycles.samples=samples
    s.cycles.seed=55
    s.cycles.max_bounces=4
    s.cycles.diffuse_bounces=3
    s.cycles.use_denoising=False
    s.cycles.device='CPU'
    backend='CPU'
    if sys.platform=='win32':
        prefs=bpy.context.preferences.addons['cycles'].preferences
        for kind in ['OPTIX','CUDA']:
            try:
                prefs.compute_device_type=kind
                prefs.refresh_devices()
                if any(d.type==kind for d in prefs.devices):
                    for d in prefs.devices: d.use=d.type==kind
                    s.cycles.device='GPU'
                    backend=kind
                    break
            except (TypeError,RuntimeError,AttributeError): pass
    verts=[]; faces=[]
    def quad(origin,a,b):
        o=Vector(origin);u=Vector(a);v=Vector(b);i=len(verts)
        verts.extend([o,o+u,o+u+v,o+v])
        faces.append((i,i+1,i+2,i+3))
    # Sol en quatre dalles, deux parois fixes et trois faces d'un banc de pierre.
    for y in [-2,0]:
        for x in [-2,0]: quad((x,y,0),(2,0,0),(0,2,0))
    quad((-2,2,0),(4,0,0),(0,0,2.4))
    quad((-2,-2,0),(0,4,0),(0,0,2.4))
    quad((-2,1.3,.55),(2,0,0),(0,.7,0))
    quad((-2,1.3,0),(2,0,0),(0,0,.55))
    quad((0,1.3,0),(0,.7,0),(0,0,.55))
    mesh=bpy.data.meshes.new('Dalles')
    mesh.from_pydata(verts,[],faces);mesh.update()
    obj=bpy.data.objects.new('Forge55',mesh)
    s.collection.objects.link(obj)
    bpy.context.view_layer.objects.active=obj
    obj.select_set(True)
    mesh.uv_layers.new(name='UVMap')
    mesh.uv_layers.new(name='Lightmap')
    uv,atlas=mesh.uv_layers
    cell=size//3
    for i,face in enumerate(mesh.polygons):
        for j,(u,v) in zip(face.loop_indices,[(0,0),(1,0),(1,1),(0,1)]):
            uv.data[j].uv=(u,v)
            atlas.data[j].uv=((i%3*cell+5+u*(cell-10))/size,(i//3*cell+5+v*(cell-10))/size)
    mesh.uv_layers.active_index=1
    uv.active_render=True
    mat=bpy.data.materials.new('Pierre')
    mat.use_nodes=True
    mat.node_tree.nodes.get('Principled BSDF').inputs['Base Color'].default_value=(.48,.39,.30,1)
    mesh.materials.append(mat)
    nodes=mat.node_tree.nodes
    node=nodes.new('ShaderNodeTexImage')
    node.location=(-420,-400)
    nodes.active=node
    def lampe(pos,target,color,power):
        lamp=bpy.data.lights.new('Essai fixe','AREA')
        lamp.energy=power;lamp.size=1.3;lamp.color=color
        ob=bpy.data.objects.new('Source fixe',lamp)
        s.collection.objects.link(ob);ob.location=pos
        ob.rotation_euler=(Vector(target)-Vector(pos)).to_track_quat('-Z','Y').to_euler()
    lampe((.2,.4,1.6),(-1.3,1.9,.7),(1,.418,.122),165)
    lampe((1,-1,3),(0,0,0),(.292,.356,.503),52)
    def bake(kind):
        img=bpy.data.images.new(kind,size,size,float_buffer=True)
        img.colorspace_settings.name='Non-Color'; node.image=img
        opts=dict(type=kind,margin=3,margin_type='EXTEND',uv_layer='Lightmap')
        if kind=='DIFFUSE': opts['pass_filter']={'INDIRECT'}
        result=bpy.ops.object.bake(**opts)
        exige('FINISHED' in result,kind+' interrompu')
        buf=np.empty(size*size*4,dtype=np.float32);img.pixels.foreach_get(buf)
        a=buf.reshape(size,size,4)[:,:,:3]
        exige(np.isfinite(a).all() and np.ptp(a)>.005 and a.max()>.01,kind+' vide')
        for i in range(9):
            x=i%3*cell;y=i//3*cell
            exige(a[y+6:y+cell-6,x+6:x+cell-6].mean()>.0001,'Ilot vide '+str(i))
        img.pack()
        return a
    # Filtre séparable par îlot, sans emprunter de lumière au voisin.
    def lisse(a,passes):
        output=np.zeros_like(a)
        for i in range(9):
            x=i%3*cell;y=i//3*cell
            tile=a[y+5:y+cell-5,x+5:x+cell-5]
            for _ in range(passes):
                for axis in (0,1):
                    pad=[(0,0)]*3;pad[axis]=(2,2)
                    t=np.pad(tile,pad,mode='edge')
                    tile=sum(w*np.take(t,range(j,j+cell-10),axis=axis) for j,w in enumerate((1,4,6,4,1)))/16
            output[y:y+cell,x:x+cell]=np.pad(tile,((5,5),(5,5),(0,0)),mode='edge')
        return output
    indirect=lisse(bake('DIFFUSE'),3)
    ao=lisse(bake('AO'),1)[:,:,0]
    values=np.dstack((np.sqrt(np.clip(indirect/4,0,1)),np.clip(ao,0,1)))
    encoded=png(np.rint(values*255).astype('uint8'))
    (work/'apercu.png').write_bytes(png(np.rint(np.sqrt(np.clip(indirect,0,1))*255).astype('uint8')))
    mesh.uv_layers.active_index=0
    bpy.ops.wm.save_as_mainfile(filepath=str(work/'modele.blend'),compress=True)
    file=work/'modele.glb'
    bpy.ops.export_scene.gltf(filepath=str(file),export_format='GLB',use_selection=True,export_texcoords=True,export_lights=False)
    joindre(file,encoded)
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=str(file))
    objets=[o for o in bpy.context.scene.objects if o.type=='MESH']
    exige(len(objets)==1 and len(objets[0].data.uv_layers)==2,'Réimport GLB invalide')
    report=dict(recette=nom,revision=1,cycles=backend,taille=size,echantillons=samples,ilots=9,triangles=18,
        maximum=float(indirect.max()),saturation=float(np.mean(indirect>4)),secondes=round(time.monotonic()-start,2),blender=bpy.app.version_string)
    (work/'controle.json').write_text(json.dumps(report),encoding='utf8')

if __name__=='__main__': run(Path(sys.argv[sys.argv.index('--')+1]))
