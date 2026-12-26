# FBX'leri geri alip garaja yerlestirir, goz hizasindan render alir. -- kare adlari
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from ortak import *
sifirla()
def al(ad, yer=(0, 0, 0), rz=0):
    y = os.path.join(KOK, ad + ".fbx")
    if not os.path.exists(y): return []
    e = set(bpy.data.objects); bpy.ops.import_scene.fbx(filepath=y); yeni = [o for o in bpy.data.objects if o not in e]
    for o in yeni:
        if o.type == "MESH":
            for s in o.material_slots:
                a = s.material.name.split(".")[0]; s.material = malzeme(a if a.endswith("_isik") else a[6:])
        if o.parent is None: o.matrix_world = M.Translation(V(yer)) @ D(0, 0, rz) @ o.matrix_world
    return yeni
YER = dict(garaj=[((0, 0, 0), 0)], masa=[((-1.0, .2, 0), 0), ((.35, .2, 0), 0)], sandalye=[((-.95, -.45, 0), 200), ((.4, -.5, 0), 165)], tezgah=[((3.6, .6, 0), -90)], kisisel_masa=[((1.2, -2.62, 0), 180)],
  yatak=[((3.45, -1.9, 0), 180)], raf=[((-.9, -2.72, 0), 180)], kargo_kutu=[((-.9, -2.72, 1.045), 175), ((-2.2, 1.6, 0), 30), ((-1.2, -2.72, .59), 185)], elektrik_panosu=[((-3.35 + 1.75, 2.93, 1.3), 0)], lamba=[((.8, 0, 2.0), 0), ((-.8, 0, 2.0), 0)],
  buzdolabi=[((-3.6, -2.6, 0), 135)], bisiklet=[((-3.55, 1.0, 0), 80)], lastikler=[((3.4, 2.4, 0), 20)], boya_kutulari=[((2.5, 2.6, 0), 10)], hali=[((-.3, -.5, 0), 0)], tabela=[((0, 2.68, 2.2), 0)], soba=[((2.2, -1.2, 0), 200)],
  kablo_yigini=[((-1.9, -2.2, 0), 30)], poster_1=[((2.0, -2.99, 1.25), 180)], poster_2=[((-3.99, 1.6, 1.3), 90)])
KAM = dict(a=((-3.2, -2.3, 1.65), (1.2, 1.6, .9), 20), b=((2.6, 2.3, 1.65), (-1.5, -2.2, .9), 20), c=((-1.5, 2.2, 1.65), (2.6, -2.0, .8), 20), d=((2.3, .2, 1.65), (3.8, .7, 1.1), 24), e=((1.1, -1.25, 1.65), (1.1, -2.6, .85), 24),
  f=((2.3, -1.0, 1.65), (3.5, -2.2, .4), 24), g=((-.2, -1.5, 1.4), (-.95, -.4, .6), 30), h=((-.9, -1.4, 1.65), (-.9, -2.7, .95), 24), i=((-1.2, 1.2, 1.65), (-2.4, 3, 1.1), 22), j=((2., 1.0, 1.65), (2.9, 2.6, .4), 26), k=((-2.2, .4, 1.6), (-3.8, 1.0, .7), 22), l=((-2.4, -1.2, 1.65), (-3.6, -2.6, .8), 24),
  m=((-1.9, 1.0, 1.5), (-1.6, 2.0, 0), 28), n=((1.5, -1.9, 1.6), (1.3, -3.0, 1.2), 28), z=((0, 1., 1.65), (.4, -.6, 0), 24), t=((-2, 0, 1.5), (1.5, 1.5, 2.9), 20))
arg = sys.argv[sys.argv.index("--") + 1:]; res = (960, 540)
if arg and arg[0].startswith("tek:"):                                     # tek tek urun karesi: tek:ad,ad
    adlar = arg[0][4:].split(","); x = 0; pos = []
    for ad in adlar:
        n = al(ad); bpy.context.view_layer.update(); ks = [o.matrix_world @ V(c) for o in n if o.type == "MESH" for c in o.bound_box]; a = V(min(k[i] for k in ks) for i in range(3)); b = V(max(k[i] for k in ks) for i in range(3)); r = (b - a).length / 2
        for o in n:
            if o.parent is None: o.matrix_world = M.Translation(V((x + r, 0, 0))) @ o.matrix_world
        pos.append((ad, V((x + r, 0, 0)) + (a + b) / 2, r)); x += 2 * r + 3
    z = Parca("z"); z.kutu((x / 2, 0, -.02), (x + 20, 20, .02), "beyaz", 0); z.bitir(); W_ = .9
else:
    pos = None
    for ad, l in YER.items():
        for y, r in l: al(ad, y, r)
sc = bpy.context.scene; w = bpy.data.worlds.new("w"); sc.world = w; w.use_nodes = True; w.node_tree.nodes["Background"].inputs[0].default_value = (.62, .72, .85, 1); w.node_tree.nodes["Background"].inputs[1].default_value = .7 if pos else .45
def isik(t, yer, guc, renk, b=.3, hedef=None):
    l = bpy.data.lights.new("l", t); l.energy = guc; l.color = renk
    if t == "AREA": l.size = b
    elif t == "POINT": l.shadow_soft_size = b
    o = bpy.data.objects.new("l", l); sc.collection.objects.link(o); o.location = yer
    if hedef: o.rotation_euler = (V(hedef) - V(yer)).to_track_quat("-Z", "Y").to_euler()
if pos:
    for ad, c, r in pos: isik("AREA", c + V((-2.2 * r, -2.4 * r, 2.6 * r)), 140 * r * r, (1, .95, .88), 1.6 * r, c); isik("AREA", c + V((2.6 * r, -1.2 * r, 1.2 * r)), 45 * r * r, (.8, .88, 1), 2 * r, c)
else:
    for x, y in ((.8, 0), (-.8, 0), (2.6, -1.2)): isik("POINT", (x, y, 1.98), 62, (1, .87, .70), .10)
    isik("AREA", (-3.9, 0, 1.55), 45, (.8, .9, 1), 1.0, (0, 0, .8)); isik("AREA", (0, 0, 2.6), 40, (1, .95, .9), 4, (0, 0, 0))
sc.render.engine = "BLENDER_EEVEE"; sc.render.resolution_x, sc.render.resolution_y = res; sc.eevee.taa_render_samples = 24; sc.view_settings.view_transform = "AgX"; sc.view_settings.look = "AgX - Medium High Contrast"
try: sc.eevee.use_raytracing = True
except Exception as e: print(e)
c = bpy.data.cameras.new("c"); co = bpy.data.objects.new("c", c); sc.collection.objects.link(co); sc.camera = co; c.clip_start = .02
def cek(ad, yer, hedef, mm):
    co.location = yer; co.rotation_euler = (V(hedef) - V(yer)).to_track_quat("-Z", "Y").to_euler(); c.lens = mm; sc.render.filepath = os.path.join(BURASI, "onizleme", ad + ".png"); bpy.ops.render.render(write_still=True); print("KARE", ad, flush=True)
if pos:
    res2 = 640; sc.render.resolution_x = sc.render.resolution_y = res2
    for ad, m, r in pos:
        for ek, yon in (("", (-.75, -1.15, .75)), ("_arka", (.9, 1.1, .6)))[:2 if len(arg) > 1 else 1]: cek("u_" + ad + ek, m + V(yon).normalized() * r * 3.0, m, 50 * .98)
else:
    for k in (arg or KAM): cek("oda_" + k, *KAM[k])
