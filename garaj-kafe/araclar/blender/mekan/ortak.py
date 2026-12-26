# Geometri yardimcilari. Blender ekseni: on = -Y, yukari = Z. Unity: x_u = -x_b, y_u = z_b, z_u = -y_b.
import bpy, bmesh, os, sys, math, random
import numpy as np
from mathutils import Vector as V, Matrix as M, Euler
sys.path.insert(0, os.path.expanduser("~/.claude/skills/blender/scripts"))
KOK = r"C:\GarajKafe\Assets\Resources\Modeller"; DOKU = os.path.join(KOK, "Doku"); BURASI = os.path.dirname(os.path.abspath(__file__))
rnd = random.Random(1)
# doku adi -> (u metre, v metre)
OLCEK = dict(ahsap_eski=(1.2, .6), ahsap_tavan=(1.2, .6), ahsap_boyali=(1.2, .6), laminat=(1.2, 1.2), deri_siyah=(.5, .5), deri_kirmizi=(.5, .5), kumas_yorgan=(.8, .8),
  kumas_carsaf=(.5, .5), kumas_yastik=(.5, .5), karton=(.6, .6), plastik_sari=(.5, .5), plastik_siyah=(.5, .5), lastik=(.5, .5), delikli_pano=(.36, .36))
for k in "gri krem yesil mavi kirmizi siyah".split(): OLCEK["sac_" + k] = (1., 1.)
OLCEK["celik"] = (1., 1.); OLCEK["boya_etiket"] = (.5, .125)
# dokusuz malzemeler: renk(sRGB), metalik, puruz, [isik gucu]
DUZ = dict(krom=((.80, .80, .80), 1, .22), pirinc=((.72, .56, .30), 1, .35), siyah_mat=((.055, .055, .06), 0, .7), derz=((.16, .15, .14), 0, .95), dis_duvar=((.62, .58, .51), 0, .95),
  ekran_kapali=((.035, .04, .045), 0, .12), kupa=((.78, .26, .20), 0, .25), kahve=((.12, .065, .04), 0, .15), beyaz=((.86, .85, .81), 0, .45), kirmizi=((.68, .10, .08), 0, .4),
  yesil=((.16, .42, .24), 0, .45), sari=((.86, .64, .14), 0, .45), mavi=((.14, .32, .58), 0, .45), turuncu=((.84, .38, .10), 0, .45), kablo_siyah=((.05, .05, .055), 0, .5), kablo_gri=((.45, .45, .44), 0, .55),
  kablo_mavi=((.10, .26, .55), 0, .5), kablo_sari=((.80, .66, .18), 0, .5), bant=((.70, .58, .40), 0, .3), tus=((.74, .70, .60), 0, .55), ampul_isik=((1., .84, .58), 0, .3, 6.), rezistans_isik=((1., .36, .10), 0, .5, 3.),
  led_isik=((.25, .95, .35), 0, .4, 2.), reflektor=((.86, .85, .82), 1, .18), kupur=((.80, .77, .68), 0, .9), cam=((.72, .78, .76), 0, .12))
def lin(c): return tuple(x / 12.92 if x <= .04045 else ((x + .055) / 1.055) ** 2.4 for x in c) + (1,)

def malzeme(ad):
    tam = ad if ad.endswith("_isik") else "mekan_" + ad
    m = bpy.data.materials.get(tam)
    if m: return m
    m = bpy.data.materials.new(tam); m.use_nodes = True; nt = m.node_tree; b = nt.nodes["Principled BSDF"]
    if ad in DUZ:
        d = DUZ[ad]; b.inputs["Base Color"].default_value = lin(d[0]); b.inputs["Metallic"].default_value = d[1]; b.inputs["Roughness"].default_value = d[2]
        m.diffuse_color = lin(d[0])
        if len(d) > 3: b.inputs["Emission Color"].default_value = lin(d[0]); b.inputs["Emission Strength"].default_value = d[3]
        if ad == "cam": b.inputs["Alpha"].default_value = .28
        return m
    def tex(ek, veri):
        y = os.path.join(DOKU, tam + ek + ".png")
        if not os.path.exists(y): return None
        t = nt.nodes.new("ShaderNodeTexImage"); t.image = bpy.data.images.load(y, check_existing=True)
        if veri: t.image.colorspace_settings.name = "Non-Color"; t.image.alpha_mode = "CHANNEL_PACKED"
        return t
    t = tex("_renk", False); nt.links.new(t.outputs[0], b.inputs["Base Color"])
    t = tex("_normal", True)
    if t: n = nt.nodes.new("ShaderNodeNormalMap"); nt.links.new(t.outputs[0], n.inputs["Color"]); nt.links.new(n.outputs[0], b.inputs["Normal"])
    t = tex("_maske", True)
    if t:
        s = nt.nodes.new("ShaderNodeSeparateColor"); nt.links.new(t.outputs[0], s.inputs[0]); nt.links.new(s.outputs[0], b.inputs["Metallic"])
        i = nt.nodes.new("ShaderNodeMath"); i.operation = "SUBTRACT"; i.inputs[0].default_value = 1; nt.links.new(t.outputs[1], i.inputs[1]); nt.links.new(i.outputs[0], b.inputs["Roughness"])
    return m

def sifirla():
    bpy.ops.wm.read_factory_settings(use_empty=True); rnd.seed(7)

def D(rx=0, ry=0, rz=0): return Euler([math.radians(a) for a in (rx, ry, rz)]).to_matrix().to_4x4()

class Parca:
    """Tek mesh nesnesi biriktirir. tum konumlar model uzayinda; pivot sonda cikarilir."""
    def __init__(s, ad, pivot=(0, 0, 0), ana=None):
        s.ad, s.pivot, s.ana = ad, V(pivot), ana; s.v = []; s.f = []; s.uv = []; s.mi = []; s.mats = []; s.duz = []; s.X = M()
    def _m(s, mat):
        if mat not in s.mats: s.mats.append(mat)
        return s.mats.index(mat)
    def yuz(s, vs, fs, uvs, mat, duz=False):
        b = len(s.v); X = s.X; s.v += [X @ V(p) for p in vs]; i = s._m(mat)
        for f, u in zip(fs, uvs): s.f.append([b + k for k in f]); s.uv.append(u); s.mi.append(i); s.duz.append(duz)
    def bm(s, bm, mat, mw=None, tahil=None, uv=True, kay=True, duz=False, isle=None):
        """bmesh ekle; kutu izdusumu UV (yerel eksen, tahil ekseni U'ya), sonra mw donusumu."""
        bm.normal_update(); ou, ov = OLCEK.get(mat, (1, 1)); of = (rnd.random(), rnd.random()) if kay else (0, 0); lay = bm.loops.layers.uv.active
        vs = [tuple((mw @ v.co) if mw else v.co) for v in bm.verts]; bm.verts.index_update(); fs = []; us = []
        for f in bm.faces:
            fs.append([l.vert.index for l in f.loops])
            if not uv: us.append([tuple(l[lay].uv) for l in f.loops]); continue
            n = [abs(c) for c in f.normal]; a = n.index(max(n)); e = [k for k in (0, 1, 2) if k != a]
            if tahil is not None and tahil in e: e = [tahil] + [k for k in e if k != tahil]
            elif tahil is None and a != 2: pass
            us.append([(l.vert.co[e[0]] / ou + of[0], l.vert.co[e[1]] / ov + of[1]) for l in f.loops])
        s.yuz(vs, fs, us, mat, duz); bm.free()
    def kutu(s, c, b, mat, pah=.004, seg=1, don=None, tahil="uzun", ust=None):
        bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1)
        for v in bm.verts:
            v.co = V(v.co[i] * b[i] for i in range(3))
            if ust and v.co.z > 0: v.co.x *= ust[0]; v.co.y *= ust[1]
        pah = min(pah, min(b) * .45)
        if pah > 0: bmesh.ops.bevel(bm, geom=bm.edges[:], offset=pah, segments=seg, affect="EDGES", profile=.5)
        if tahil == "uzun": tahil = list(b).index(max(b)) if mat.startswith("ahsap") or mat == "laminat" else None
        s.bm(bm, mat, M.Translation(V(c)) @ (don or M()), tahil)
    def yastik(s, c, b, mat, t=.45, n=6, don=None, bicim=None):
        """Kup->kure karisimi yumusak hacim. bicim(q)->V yer degistirme, q -1..1"""
        bm = bmesh.new(); bmesh.ops.create_cube(bm, size=2); bmesh.ops.subdivide_edges(bm, edges=bm.edges[:], cuts=n - 1, use_grid_fill=True)
        for v in bm.verts:
            q = v.co.copy(); q = V(math.sin(k * math.pi / 2 * .92) / math.sin(math.pi / 2 * .92) for k in q); x, y, z = q
            k = V((x * math.sqrt(max(0, 1 - y * y / 2 - z * z / 2 + y * y * z * z / 3)), y * math.sqrt(max(0, 1 - z * z / 2 - x * x / 2 + z * z * x * x / 3)), z * math.sqrt(max(0, 1 - x * x / 2 - y * y / 2 + x * x * y * y / 3))))
            p = q.lerp(k, t); v.co = V(p[i] * b[i] / 2 for i in range(3)); 
            if bicim: v.co += V(bicim(q))
        s.bm(bm, mat, M.Translation(V(c)) @ (don or M()))
    def donel(s, prof, o, mat, seg=16, yon=(0, 0, 1), kapat=True, us=None, kay=True):
        """prof: [(r,h)...] ekseni yon. Tek yuzlu; profil sirasi disaridan asagidan yukari ise normal disari."""
        z = V(yon).normalized(); R = z.to_track_quat("Z", "Y").to_matrix().to_4x4() if abs(z.z) < .999 else (M() if z.z > 0 else D(180)); mw = M.Translation(V(o)) @ R
        ou, ov = OLCEK.get(mat, (1, 1)); L = [0]
        for a, b in zip(prof[:-1], prof[1:]): L.append(L[-1] + math.dist(a, b))
        rm = max(p[0] for p in prof); cev = us or max(1, round(2 * math.pi * rm / ou)) if 2 * math.pi * rm > ou * .5 else 2 * math.pi * rm / ou
        o1, o2 = (rnd.random(), rnd.random()) if kay else (0, 0); vs = []; fs = []; uv = []
        for r, h in prof:
            for i in range(seg): a = 2 * math.pi * i / seg; vs.append(mw @ V((r * math.cos(a), r * math.sin(a), h)))
        for j in range(len(prof) - 1):
            for i in range(seg):
                k = (i + 1) % seg; q = [j * seg + i, j * seg + k, (j + 1) * seg + k, (j + 1) * seg + i]
                u = [(i / seg * cev + o1, L[j] / ov + o2), ((i + 1) / seg * cev + o1, L[j] / ov + o2), ((i + 1) / seg * cev + o1, L[j + 1] / ov + o2), (i / seg * cev + o1, L[j + 1] / ov + o2)]
                if prof[j][0] < 1e-6: q, u = q[1:], u[1:]; 
                elif prof[j + 1][0] < 1e-6: q, u = q[:3], u[:3]
                fs.append(q); uv.append(u)
        s.yuz(vs, fs, uv, mat)
    def silindir(s, p1, p2, r, mat, seg=14, r2=None, pah=.002):
        p1, p2 = V(p1), V(p2); h = (p2 - p1).length; r2 = r if r2 is None else r2; pah = min(pah, r * .4, r2 * .4, h * .3)
        s.donel([(0, 0), (r - pah, 0), (r, pah), (r2, h - pah), (r2 - pah, h), (0, h)], p1, mat, seg, p2 - p1)
    def boru(s, pts, r, mat, seg=8, kapali=False, uc=True):
        P = [V(p) for p in pts]; n = len(P); vs = []; fs = []; uv = []; ou, ov = OLCEK.get(mat, (1, 1)); L = [0]
        for a, b in zip(P[:-1], P[1:]): L.append(L[-1] + (b - a).length)
        def tg(i):
            if kapali: return (P[(i + 1) % n] - P[i - 1]).normalized()
            return (P[min(i + 1, n - 1)] - P[max(i - 1, 0)]).normalized()
        t = tg(0); nn = t.orthogonal().normalized(); of = rnd.random()
        for i in range(n):
            t2 = tg(i); nn = (t.rotation_difference(t2) @ nn); nn = (nn - t2 * nn.dot(t2)).normalized(); t = t2; bb = t.cross(nn); rr = r[i] if hasattr(r, "__len__") else r
            for k in range(seg): a = 2 * math.pi * k / seg; vs.append(P[i] + (nn * math.cos(a) + bb * math.sin(a)) * rr)
        for i in range(n if kapali else n - 1):
            j = (i + 1) % n; la = L[i]; lb = L[i + 1] if i + 1 < n else L[-1] + (P[0] - P[-1]).length
            for k in range(seg):
                m = (k + 1) % seg; fs.append([i * seg + k, i * seg + m, j * seg + m, j * seg + k]); c = lambda q: q / seg * 6.28 * .03 / ov
                uv.append([(la / ou + of, c(k)), (la / ou + of, c(k + 1)), (lb / ou + of, c(k + 1)), (lb / ou + of, c(k))])
        if uc and not kapali:
            for i, ters in ((0, True), (n - 1, False)):
                q = [i * seg + k for k in range(seg)]; fs.append(q[::-1] if ters else q); uv.append([(k * .01, .0) for k in range(seg)])
        s.yuz(vs, fs, uv, mat)
    def levha(s, c, w, h, mat, don=None, uv=(0, 0, 1, 1)):
        """-Y'ye bakan duz dortgen (x genislik, z yukseklik), UV 0..1 dik."""
        R = M.Translation(V(c)) @ (don or M()); a, b = w / 2, h / 2; u0, v0, u1, v1 = uv
        s.yuz([R @ V(p) for p in ((-a, 0, -b), (a, 0, -b), (a, 0, b), (-a, 0, b))], [[0, 1, 2, 3]], [[(u0, v0), (u1, v0), (u1, v1), (u0, v1)]], mat, True)
    def bitir(s, aci=40):
        me = bpy.data.meshes.new(s.ad); me.from_pydata([v - s.pivot for v in s.v], [], s.f); l = me.uv_layers.new(name="UVMap")
        l.data.foreach_set("uv", [c for f in s.uv for p in f for c in p]); me.polygons.foreach_set("material_index", s.mi)
        for m in s.mats: me.materials.append(malzeme(m))
        me.polygons.foreach_set("use_smooth", [not d for d in s.duz]); me.validate(); me.update(); me.set_sharp_from_angle(angle=math.radians(aci))
        o = bpy.data.objects.new(s.ad, me); bpy.context.scene.collection.objects.link(o); o.location = s.pivot
        w = o.modifiers.new("wn", "WEIGHTED_NORMAL"); w.keep_sharp = True; w.weight = 60
        bpy.context.view_layer.objects.active = o; o.select_set(True); bpy.ops.object.modifier_apply(modifier="wn"); o.select_set(False)
        if s.ana: o.parent = s.ana; o.location = s.pivot - ana_piv(s.ana)
        return o
def ana_piv(o): return o.matrix_world.translation.copy() if o.parent is None else o.location

def egri(pts, n=6, kapali=False):
    """Catmull-Rom ara noktalar"""
    P = [V(p) for p in pts]; m = len(P); out = []
    for i in range(m if kapali else m - 1):
        g = (lambda k: P[k % m]) if kapali else (lambda k: P[max(0, min(m - 1, k))]); a, b, c, d = g(i - 1), g(i), g(i + 1), g(i + 2)
        for j in range(n):
            t = j / n; out.append(.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3))
    if not kapali: out.append(P[-1])
    return out

def ucgen(o): return sum(len(p.vertices) - 2 for p in o.data.polygons) if o.type == "MESH" else 0

def aktar(ad):
    """bhelp fbx_unity ile ayni eksen/olcek; doku gomulmez (Doku klasorunde ayri duruyor), goreli yol yazilir."""
    yol = os.path.join(KOK, ad + ".fbx"); n = sum(ucgen(o) for o in bpy.data.objects)
    bpy.ops.export_scene.fbx(filepath=yol, apply_scale_options="FBX_SCALE_ALL", axis_forward="-Z", axis_up="Y", bake_space_transform=True, object_types={"MESH", "EMPTY"},
        mesh_smooth_type="FACE", add_leaf_bones=False, bake_anim=False, path_mode="RELATIVE", embed_textures=False)
    print(f"FBX {ad} ucgen={n} {os.path.getsize(yol) // 1024}KB", flush=True)
