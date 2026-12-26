# FBX'leri bos sahneye geri alir; olcu, pivot, alt nesne, eksen, normal, UV yogunlugu yazar. Degerler UNITY ekseninde.
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from ortak import *
from mathutils.bvhtree import BVHTree
from io_scene_fbx import parse_fbx
U = lambda p: V((-p.x, p.z, -p.y)); s3 = lambda v: "(" + "; ".join(f"{c:+.3f}" for c in v) + ")"
hedef = dict(garaj=None, masa=(1.2, .75, .65), tezgah=(1.8, .9, .75), kisisel_masa=(1.4, .75, .7), raf=(1.2, 2., .45), kargo_kutu=(.45, .35, .35), elektrik_panosu=(.35, .5, .12), hali=(2, None, 1.4), tabela=(.9, .35, None))
ist = dict(garaj=["GarajKapisi", "Kapi"], kisisel_masa=["EkranYuzu"], kargo_kutu=["Kanat1", "Kanat2", "Kanat3", "Kanat4"], elektrik_panosu=["Salter"]); hata = 0; kul = set(); YER = {}
yuva = "garaj masa sandalye tezgah kisisel_masa yatak raf kargo_kutu elektrik_panosu lamba buzdolabi bisiklet lastikler boya_kutulari hali tabela soba kablo_yigini poster_1 poster_2".split()
for ad in yuva:
    yol = os.path.join(KOK, ad + ".fbx"); sifirla(); bpy.ops.import_scene.fbx(filepath=yol); bpy.context.view_layer.update(); O = [o for o in bpy.data.objects]; kok = [o for o in O if o.parent is None]; tri = 0; vs = []; fs = []; bozuk = 0
    for o in O:
        me = o.data; b = len(vs); vs += [o.matrix_world @ v.co for v in me.vertices]; me.calc_loop_triangles(); tri += len(me.loop_triangles)
        for p in me.polygons: fs.append([b + i for i in p.vertices]); bozuk += p.area < 1e-10
        for s in o.material_slots: kul.add(s.material.name.split(".")[0])
        if not me.uv_layers: print("  HATA UV yok", o.name); hata += 1
    uv = [U(v) for v in vs]; a = V(min(v[i] for v in uv) for i in range(3)); b = V(max(v[i] for v in uv) for i in range(3)); bvh = BVHTree.FromPolygons(vs, fs); n = t = 0; r = random.Random(3)
    c = (V(-.5 * (a.x + b.x) if 0 else 0) if 0 else V((-(a.x + b.x) / 2, -(a.z + b.z) / 2, (a.y + b.y) / 2))); R = (b - a).length
    for k in range(6000):
        d = V((r.gauss(0, 1), r.gauss(0, 1), r.gauss(0, 1))).normalized()
        if ad == "garaj": o0 = V((r.uniform(-3.6, 3.6), r.uniform(-2.5, 2.5), r.uniform(.2, 2.6)))
        else: h = c + V(r.uniform(-.5, .5) * (b - a)[i] for i in (0, 2, 1)); o0 = h - d * R * 2
        q = bvh.ray_cast(o0, d)
        if q[0] is None: n += ad == "garaj"; continue
        t += 1; n += q[1].dot(d) > 1e-4
        if q[1].dot(d) > 1e-4 and ad in ('garaj', 'poster_2', 'hali', 'yatak') and r.random() < .3: YER.setdefault(ad, []).append(s3(U(q[0])))
    el, _ = parse_fbx.parse(yol); gs = {p.props[0]: p.props[4:] for e in el.elems if e.id == b"GlobalSettings" for q in e.elems for p in q.elems}
    mod = [(m.props[1].split(b"\0")[0].decode(), {p.props[0].decode(): p.props[4:] for q in m.elems if q.id == b"Properties70" for p in q.elems}) for e in el.elems if e.id == b"Objects" for m in e.elems if m.id == b"Model"]
    don = [(x, [round(z, 3) for z in q.get("Lcl Rotation", (0, 0, 0))], [round(z, 3) for z in q.get("Lcl Scaling", (1, 1, 1))]) for x, q in mod if any(abs(z) > .01 for z in q.get("Lcl Rotation", (0, 0, 0))) or any(abs(z - 1) > 1e-4 for z in q.get("Lcl Scaling", (1, 1, 1)))]
    print(f"{ad}: ucgen={tri} olcu(x,y,z)={s3(b - a)} min={s3(a)} max={s3(b)} kok={[o.name for o in kok]} ters_isin={n}/{t} sifir_alan={bozuk} donus/olcek={don or 'temiz'} KB={os.path.getsize(yol) // 1024}")
    if len(kok) != 1 or kok[0].name != ad: print("  HATA kok"); hata += 1
    al = {o.name: o for o in O if o.parent}
    if sorted(al) != sorted(ist.get(ad, [])): print("  HATA alt nesneler", list(al)); hata += 1
    for x, o in al.items():
        q = [U(o.matrix_world @ v.co) for v in o.data.vertices]; nn = U(sum((p.normal * p.area for p in o.data.polygons), V())); print(f"   {x}: pivot={s3(U(o.matrix_world.translation))} min={s3([min(v[i] for v in q) for i in range(3)])} max={s3([max(v[i] for v in q) for i in range(3)])}" + (f" normal(+Z olmali)={s3(nn.normalized())}" if x == "EkranYuzu" else ""))
    if ad == "garaj":
        print("   FBX eksen:", {k.decode(): v for k, v in gs.items() if b"Axis" in k or b"Unit" in k}); g = [o for o in O if o.name == "garaj"][0]; me = g.data; d = {}
        for p in me.polygons:
            m = me.materials[p.material_index].name.split(".")[0]
            if m[:9] in ("mekan_bet", "mekan_duv") and p.area > .2:
                L = list(p.loop_indices); ko = [me.vertices[me.loops[i].vertex_index].co for i in L]; uu = [me.uv_layers[0].data[i].uv for i in L]; k = abs(sum((uu[i].x * uu[(i + 1) % len(L)].y - uu[(i + 1) % len(L)].x * uu[i].y) for i in range(len(L)))) / 2; d.setdefault(m, set()).add(round(1024 * math.sqrt(k / p.area)))
        print("   piksel/m:", d)
        # Unity yonleri: hangi duvarda ne var
        for nm, s in (("GarajKapisi", None), ("Kapi", None)): pass
        ca = [U(g.matrix_world @ me.vertices[i].co) for p in me.polygons if "cam" in me.materials[p.material_index].name for i in p.vertices]; print("   pencere cami merkez:", s3(sum(ca, V()) / len(ca)))
print({k: v[:10] for k, v in YER.items()}); print("eksik doku:", [m for m in sorted(kul) if m.startswith("mekan_") and m[6:] not in DUZ and not os.path.exists(os.path.join(DOKU, m + "_renk.png"))], "| bilinmeyen:", [m for m in sorted(kul) if not m.startswith("mekan_") and m not in ("ampul_isik", "led_isik", "rezistans_isik")])
print("kullanilmayan doku:", sorted({f.rsplit("_", 1)[0] for f in os.listdir(DOKU) if f.startswith("mekan_") and f.endswith(".png")} - kul)); print("HATA sayisi", hata)
