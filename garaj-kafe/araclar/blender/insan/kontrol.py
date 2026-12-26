"""FBX'i bos sahneye geri alir; boy, agac, pivot, yon yazar; poz ve yuz renderi alir. -- 1 2 [sayisal]"""
import os, sys, math
sys.path.insert(0, os.environ.get("BHELP_DIR", os.path.expanduser("~/.claude/skills/blender/scripts")))
import bpy, bhelp as bh, numpy as np
from mathutils import Matrix, Vector
from io_scene_fbx import parse_fbx
MOD = os.environ.get("MODELLER_DIR", r"C:\GarajKafe\Assets\Resources\Modeller"); DOKU = os.path.join(MOD, "Doku"); ON = os.environ.get("ONIZLEME_DIR", r"C:\GarajKafe\araclar\blender\insan\onizleme")
arg = sys.argv[sys.argv.index("--") + 1:]; sayisal = "sayisal" in arg; arg = [a for a in arg if a.isdigit()]

def al(yol):
    once = set(bpy.data.objects); bpy.ops.import_scene.fbx(filepath=yol); y = [o for o in bpy.data.objects if o not in once]
    return {o.name.split('.')[0]: o for o in y}

def malz(ad):
    m = bpy.data.materials.new(ad); m.use_nodes = True; nt = m.node_tree; b = nt.nodes["Principled BSDF"]
    def im(ek, renk):
        n = nt.nodes.new("ShaderNodeTexImage"); n.image = bpy.data.images.load(os.path.join(DOKU, ad + ek + ".png")); n.image.colorspace_settings.name = 'sRGB' if renk else 'Non-Color'; return n
    nt.links.new(im("_renk", 1).outputs[0], b.inputs["Base Color"]); k = im("_maske", 0); k.image.alpha_mode = 'CHANNEL_PACKED'
    s = nt.nodes.new("ShaderNodeSeparateColor"); nt.links.new(k.outputs[0], s.inputs[0]); nt.links.new(s.outputs[0], b.inputs["Metallic"])
    t = nt.nodes.new("ShaderNodeMath"); t.operation = 'SUBTRACT'; t.inputs[0].default_value = 1; nt.links.new(k.outputs[1], t.inputs[1]); nt.links.new(t.outputs[0], b.inputs["Roughness"])
    n = nt.nodes.new("ShaderNodeNormalMap"); nt.links.new(im("_normal", 0).outputs[0], n.inputs["Color"]); nt.links.new(n.outputs[0], b.inputs["Normal"]); return m

def dondur(o, der):
    """Unity'deki yerel X donusu (derece). Unity x = -Blender x ve el yonu ters: Unity +X acisi, Blender dunya X'inde ayni aciya karsilik gelir (asagida sinandi)."""
    bpy.context.view_layer.update(); p = o.matrix_world.translation.copy()
    o.matrix_world = Matrix.Translation(p) @ Matrix.Rotation(math.radians(der), 4, 'X') @ Matrix.Translation(-p) @ o.matrix_world; bpy.context.view_layer.update()

POZ = {"ayakta": {}, "yuru": dict(UstBacakSol=-30, AltBacakSol=12, UstBacakSag=20, AltBacakSag=40, UstKolSol=22, AltKolSol=-15, UstKolSag=-25, AltKolSag=-25),
       "otur": dict(UstBacakSol=-90, AltBacakSol=90, UstBacakSag=-90, AltBacakSag=90, UstKolSol=-22, AltKolSol=-80, UstKolSag=-22, AltKolSag=-80, Kafa=8)}

for i in arg:
    ad = "insan_" + i; yol = os.path.join(MOD, ad + ".fbx"); bh.reset_scene()
    d = al(yol); bpy.context.view_layer.update(); ob = [o for o in d.values() if o.type == 'MESH']
    pts = [o.matrix_world @ v.co for o in ob for v in o.data.vertices]; z = [p.z for p in pts]
    print("KONTROL %s boy=%.3f taban=%.4f genislik=%.3f derinlik=%.3f ucgen=%d boyutKB=%d" % (ad, max(z) - min(z), min(z), max(p.x for p in pts) - min(p.x for p in pts), max(p.y for p in pts) - min(p.y for p in pts), sum(len(o.data.polygons) for o in ob), os.path.getsize(yol) // 1024))
    def yaz(o, g=0):
        w = o.matrix_world.translation; bd = [o.matrix_world @ Vector(q) for q in o.bound_box] if o.type == 'MESH' else [w]
        print("  %s%-12s Unity pivot (%.3f; %.3f; %.3f) ucgen=%d malzeme=%s" % ("  " * g, o.name, -w.x, w.z, -w.y, len(o.data.polygons) if o.type == 'MESH' else 0, [m.name for m in o.data.materials] if o.type == 'MESH' else '-'))
        for ch in sorted(o.children, key=lambda q: q.name): yaz(ch, g + 1)
    yaz(d[ad])
    k = d["Kafa"]; kz = [k.matrix_world @ v.co for v in k.data.vertices]; sol = d["UstKolSol"].matrix_world.translation
    ay = [d["AltBacakSol"].matrix_world @ v.co for v in d["AltBacakSol"].data.vertices]; ay = [p for p in ay if p.z < .05]
    print("  yon: ayak ucu Unity z=%.3f, topuk z=%.3f; Sol kol Unity x=%.3f (negatif olmali)" % (max(-p.y for p in ay), min(-p.y for p in ay), -sol.x))
    kokf, ver = parse_fbx.parse(yol); mx = 0; olc = set()
    for e in kokf.elems:
        if e.id == b'Objects':
            for m in e.elems:
                if m.id == b'Model':
                    for pp in m.elems:
                        if pp.id == b'Properties70':
                            for q in pp.elems:
                                if q.props[0] in (b'Lcl Rotation', b'PreRotation'): mx = max(mx, max(abs(x) for x in q.props[4:7]))
                                if q.props[0] == b'Lcl Scaling': olc.add(tuple(round(x, 4) for x in q.props[4:7]))
        if e.id == b'GlobalSettings':
            gs = {q.props[0]: q.props[4] for pp in e.elems if pp.id == b'Properties70' for q in pp.elems if q.props[0] in (b'UnitScaleFactor', b'UpAxis', b'FrontAxis')}
    print("  ham FBX: en buyuk yerel donus=%.4f derece, yerel olcek=%s, %s" % (mx, olc or "1", gs))
    if sayisal: continue
    M = {e: malz(ad + e) for e in ("_kafa", "_beden")}
    def giy(d):
        for o in d.values():
            if o.type == 'MESH': o.data.materials[0] = M["_kafa" if o.name.startswith("Kafa") else "_beden"]
    giy(d); kur = [("ayakta", -28, -1.95), ("ayakta", 155, -1.0), ("yuru", -62, 0.0), ("otur", -50, 1.0), ("otur", 125, 1.95)]; setler = []
    for j, (pz, aci, x) in enumerate(kur):
        q = d if j == 0 else al(yol); giy(q); setler.append(q)
        for a, v in POZ[pz].items(): dondur(q[a], v)
        r = q[ad]; r.matrix_world = Matrix.Translation((x, 0, -.35 * (pz == "otur"))) @ Matrix.Rotation(math.radians(aci), 4, 'Z') @ r.matrix_world
    bpy.context.view_layer.update()
    if j:
        h = setler[3]; dz = h["AltBacakSol"].matrix_world.translation - h["UstBacakSol"].matrix_world.translation; print("  otur: diz-kalca dz=%.3f yatay=%.3f" % (dz.z, math.hypot(dz.x, dz.y)))
    bh.studio_lights(world=(.55, .57, .62), strength=.55); bh.preview_settings((1500, 720), 24); sc = bpy.context.scene; sc.view_settings.view_transform = 'Standard'
    cam = bpy.data.objects.new("C", bpy.data.cameras.new("C")); sc.collection.objects.link(cam); sc.camera = cam; cam.data.lens = 50
    def bak(yer, hed): cam.location = yer; cam.rotation_euler = (Vector(hed) - Vector(yer)).to_track_quat('-Z', 'Y').to_euler()
    bak((.12, -7.2, 1.25), (.12, 0, .82)); cam.data.lens = 49; bh.render(os.path.join(ON, ad + "_pozlar.png"))
    # yakin yuz: iki aci
    for q in setler[1:]:
        for o in q.values(): o.hide_render = True
    kf = setler[0][ad]; tb = Matrix.Rotation(math.radians(28), 4, 'Z') @ Matrix.Translation((1.95, 0, 0)) @ kf.matrix_world; yy = setler[0]["Kafa"].matrix_world.translation.z + .10; cam.data.lens = 85; bh.preview_settings((640, 640), 24); im = []
    for nn, a in enumerate((0, 38, 90, 180)):
        kf.matrix_world = Matrix.Rotation(math.radians(-a), 4, 'Z') @ tb; bak((0, -1.45, yy + .04), (0, 0, yy - .02)); y = os.path.join(ON, "_t%d.png" % nn); bh.render(y)
        g = bpy.data.images.load(y, check_existing=False); A = np.empty(640 * 640 * 4, np.float32); g.pixels.foreach_get(A); im.append(A.reshape(640, 640, 4)); bpy.data.images.remove(g); os.remove(y)
    import importlib.util
    A = np.concatenate(im, 1)[..., :3]; sp = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, sp); import kutuphane as kt; kt.png(os.path.join(ON, ad + "_yuz.png"), A)
