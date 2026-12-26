"""Kullanim: blender --background --python uret.py -- 1 2 3 [--yalniz-kafa]
insan_N.fbx + dokulari uretir."""
import os, sys, time
BU = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, BU)
sys.path.insert(0, os.environ.get("BHELP_DIR", os.path.expanduser("~/.claude/skills/blender/scripts")))
import bpy, bhelp as bh, numpy as np
import kutuphane as kt, karakterler as kr
MOD = os.environ.get("MODELLER_DIR", r"C:\GarajKafe\Assets\Resources\Modeller"); DOKU = os.path.join(MOD, "Doku")
arg = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else ["1", "2", "3", "4", "5", "6"]

BOYUT = int(os.environ.get("BOYUT", "1024"))
AGAC = [("Kalca", None), ("Govde", "Kalca"), ("Kafa", "Govde"), ("UstKolSol", "Govde"), ("AltKolSol", "UstKolSol"), ("UstKolSag", "Govde"), ("AltKolSag", "UstKolSag"),
        ("UstBacakSol", "Kalca"), ("AltBacakSol", "UstBacakSol"), ("UstBacakSag", "Kalca"), ("AltBacakSag", "UstBacakSag")]

def disa_aktar(yol, kok, obs):
    """bh.export("fbx_unity") yerine: Blender'in bake_space_transform secenegi 2+ katli agacta torun
    pivotlarini 90 derece donduruyor (5.3.0 fbx_object_matrix). Burada veri onceden Unity'nin Y-yukari
    uzayina cevrilir ve birim matrisle yazilir; butun yerel donusler tam 0 olur."""
    from io_scene_fbx import export_fbx_bin as ex
    from mathutils import Matrix
    for o in obs:
        v = np.empty(len(o.data.vertices) * 3, np.float32); o.data.vertices.foreach_get("co", v); v = v.reshape(-1, 3)
        o.data.vertices.foreach_set("co", np.stack([v[:, 0], v[:, 2], -v[:, 1]], 1).ravel()); o.data.update()
        l = o.location.copy(); o.location = (l.x, l.z, -l.y)
    bpy.context.view_layer.update()
    class Op:
        def report(self, *a): print("FBX:", a)
    ex.save_single(Op(), bpy.context.scene, bpy.context.evaluated_depsgraph_get(), filepath=yol, global_matrix=Matrix(), apply_unit_scale=True, apply_scale_options='FBX_SCALE_ALL',
                   axis_up='Y', axis_forward='-Z', context_objects=[kok] + obs, object_types={'MESH', 'EMPTY'}, bake_anim=False, use_tspace=False, path_mode='STRIP', embed_textures=False)


for i in map(int, arg):
    t0 = time.time(); bh.reset_scene(); ad = "insan_%d" % i
    c, K, B = kr.HEPSI[i - 1]()
    print("==", ad)
    top = 1.18 * sum(k.ucgen for k in K) + sum(k.ucgen * (2 if k.parca.endswith("Sol") else 1) for k in B); oran = 11700 / top
    P = kt.atlas(K, ad + "_kafa", DOKU, BOYUT, oran * 1.18); P.update(kt.atlas(B, ad + "_beden", DOKU, BOYUT, oran))
    S, E, W = kr.eklem(c); piv = {"Kalca": (0, 0, .90), "Govde": (0, 0, 1.02), "Kafa": (0, -.018, 1.475), "UstKolSol": S, "AltKolSol": E, "UstBacakSol": (kr.HX, 0, kr.HZ), "AltBacakSol": (kr.HX, 0, kr.KZ)}
    piv = {k: np.array([v[0], -v[1], v[2]], float) for k, v in piv.items()}
    for k in ("UstKol", "AltKol", "UstBacak", "AltBacak"):
        V, T, U = P[k + "Sol"]; P[k + "Sag"] = (V * np.array([-1, 1, 1], np.float32), T[:, ::-1], U[:, ::-1]); piv[k + "Sag"] = piv[k + "Sol"] * [-1, 1, 1]
    zmin = min(v[0][:, 2].min() for v in P.values()); zmax = max(v[0][:, 2].max() for v in P.values()); s = c['boy'] / (zmax - zmin)
    kok = bpy.data.objects.new(ad, None); bpy.context.scene.collection.objects.link(kok); obs = {}
    mats = {k: bh.material(ad + k, (1, 1, 1), 0, .7) for k in ("_kafa", "_beden")}
    top = 0
    for n, ust in AGAC:
        V, T, U = P[n]; me = bpy.data.meshes.new(n); pv = piv[n]
        me.from_pydata(((V - pv) * s).tolist(), [], T.tolist()); uv = me.uv_layers.new(name="UVMap"); uv.data.foreach_set("uv", U.reshape(-1).astype(np.float32))
        me.polygons.foreach_set("use_smooth", np.ones(len(T), bool)); me.materials.append(mats["_kafa" if n == "Kafa" else "_beden"]); me.update()
        o = bpy.data.objects.new(n, me); bpy.context.scene.collection.objects.link(o); w = (pv - [0, 0, zmin]) * s
        o.parent = obs[ust] if ust else kok; o.location = w - ((piv[ust] - [0, 0, zmin]) * s if ust else 0); obs[n] = o; top += len(T)
    bpy.context.view_layer.update()
    bpy.ops.object.select_all(action='DESELECT')
    for o in [kok] + list(obs.values()): o.select_set(True)
    disa_aktar(os.path.join(MOD, ad + ".fbx"), kok, list(obs.values()))
    print("SONUC %s ucgen=%d sure=%.0fs" % (ad, top, time.time() - t0))
