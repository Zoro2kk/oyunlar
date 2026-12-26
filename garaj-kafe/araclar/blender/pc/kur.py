# -*- coding: utf-8 -*-
"""Ağ kurucu: her şey UNITY eksenlerinde yazılır (Y yukarı, +Z ön), Blender'a çevrilirken b = (-x, -z, y).
FBX (-Z ileri, Y yukarı) Unity'ye alınınca X terslenir; böylece yazılan koordinat oyunda aynen çıkar."""
import os, sys, math, json
sys.path.insert(0, os.environ.get("BHELP_DIR", os.path.expanduser("~/.claude/skills/blender/scripts")))
BURASI = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, BURASI)
import bpy, bhelp as bh
from mathutils import Matrix, Vector
import duzen as D
CIKTI = os.path.abspath(os.path.join(BURASI, r'..\..\..\Assets\Resources\Modeller')); DOKU = os.path.join(CIKTI, 'Doku')

# ad: (renk 0-255 sRGB, metalik, pürüz, ek)
MAL = {
 'pc_bej': ((205, 190, 148), 0, .55, dict(doku=1, boy=.5)), 'pc_bejsac': ((203, 196, 172), .0, .5, dict(doku=1, boy=.5)),
 'pc_siyahsac': ((34, 35, 38), .1, .45, dict(doku=1, boy=.5)), 'pc_galvaniz': ((172, 175, 178), .9, .42, dict(doku=1, boy=.25)),
 'pc_icsac': ((84, 86, 91), .25, .48, {}),
 'pc_delik': ((44, 45, 49), 0, .5, dict(doku=1, boy=.016, normal=1)),
 'pc_anakart1': ((58, 84, 40), 0, .42, dict(doku=1, boy=.27)), 'pc_anakart2': ((34, 37, 45), 0, .4, dict(doku=1, boy=.27)),
 'pc_kart': ((30, 60, 35), 0, .42, dict(doku=1, boy=1)), 'pc_etiket': ((128, 128, 128), 0, .45, dict(doku=1, boy=1)), 'pc_tus': ((40, 40, 42), 0, .55, dict(doku=1, boy=1)),
 'pc_lazer': ((205, 204, 200), .9, .34, dict(doku=1, boy=1)),
 'pc_aluminyum': ((196, 199, 203), .95, .33, {}), 'pc_nikel': ((205, 204, 200), .95, .22, {}), 'pc_bakir': ((214, 128, 84), .95, .28, {}), 'pc_altin': ((226, 184, 92), .95, .3, {}),
 'pc_koyumetal': ((58, 60, 66), .85, .38, {}), 'pc_kirmizimetal': ((158, 26, 30), .75, .35, {}),
 'pc_siyah': ((24, 25, 27), 0, .5, {}), 'pc_gri': ((74, 76, 80), 0, .5, {}), 'pc_parlaksiyah': ((12, 12, 14), 0, .16, {}), 'pc_beyaz': ((232, 230, 222), 0, .45, {}),
 'pc_kahve': ((92, 62, 40), 0, .5, {}), 'pc_mavi': ((36, 84, 168), 0, .45, {}), 'pc_kirmizi': ((190, 36, 32), 0, .45, {}), 'pc_sari': ((236, 190, 40), 0, .45, {}), 'pc_turuncu': ((232, 112, 30), 0, .45, {}),
 'pc_yesil': ((48, 150, 90), 0, .45, {}), 'pc_mor': ((128, 92, 176), 0, .45, {}),
 'pc_lastik': ((18, 18, 19), 0, .85, {}), 'pc_cam': ((26, 30, 36), 0, .06, dict(alfa=.28)), 'pc_ekran': ((8, 9, 12), 0, .2, {}),
 'pc_rgb_isik': ((30, 150, 255), 0, .4, dict(isik=2)), 'pc_led_isik': ((90, 255, 120), 0, .4, dict(isik=2)), 'pc_kirmizi_isik': ((255, 70, 50), 0, .4, dict(isik=2)),
}
lin = lambda c: tuple((v / 255 / 12.92) if v / 255 <= .04045 else ((v / 255 + .055) / 1.055) ** 2.4 for v in c)
def malzeme(ad):
    m = bpy.data.materials.get(ad)
    if m: return m
    renk, met, pur, ek = MAL[ad]; c = lin(renk)
    m = bh.material(ad, (1, 1, 1) if ek.get('doku') else c, met, pur, c if ek.get('isik') else None, ek.get('isik', 0))
    nt = m.node_tree; b = nt.nodes.get('Principled BSDF')
    def resim(son, renksiz):
        t = nt.nodes.new('ShaderNodeTexImage'); t.image = bpy.data.images.load(os.path.join(DOKU, ad + son), check_existing=True)
        if renksiz: t.image.colorspace_settings.name = 'Non-Color'
        return t
    if ek.get('doku'): nt.links.new(resim('_renk.png', 0).outputs[0], b.inputs['Base Color'])
    if ek.get('normal'):
        n = nt.nodes.new('ShaderNodeNormalMap'); nt.links.new(resim('_normal.png', 1).outputs[0], n.inputs['Color']); nt.links.new(n.outputs[0], b.inputs['Normal'])
    if 'alfa' in ek: b.inputs['Alpha'].default_value = ek['alfa']; m.surface_render_method = 'BLENDED'
    return m

EKSEN = {'x': 0, 'y': 1, 'z': 2}
def yon(n, up):
    """yerel z -> n, yerel y -> up (sağ el matematiğiyle uygun dönüş)"""
    n, up = Vector(n), Vector(up); x = up.cross(n)
    return Matrix((x, up, n)).transposed().to_4x4()

class M:
    """Tek nesnenin ağı. merkez: nesnenin pivotu (Unity, kök uzayı)."""
    def __init__(s, ad, merkez=(0, 0, 0)): s.ad, s.merkez, s.v, s.f, s.T = ad, Vector(merkez), [], [], Matrix.Identity(4)
    def yer(s, t=(0, 0, 0), R=None):
        ust = s
        class C:
            def __enter__(c): c.e = ust.T; ust.T = ust.T @ Matrix.Translation(t) @ (R or Matrix.Identity(4))
            def __exit__(c, *a): ust.T = c.e
        return C()
    def vek(s, p): s.v.append(s.T @ Vector(p)); return len(s.v) - 1
    def yuz(s, idx, mat, uv=None): s.f.append((tuple(idx), mat, uv))
    # ---- kutu
    def kutu(s, c, o, mat, b=0):
        cx, cy, cz = c; h = [q / 2 for q in o]
        if b <= 0:
            i = [s.vek((cx + x * h[0], cy + y * h[1], cz + z * h[2])) for x in (-1, 1) for y in (-1, 1) for z in (-1, 1)]
            for q in ((0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)): s.yuz([i[k] for k in q], mat)
            return
        b = min(b, min(h) * .98); i = {}
        for x in (-1, 1):
            for y in (-1, 1):
                for z in (-1, 1):
                    for a in range(3):
                        sg = (x, y, z); i[(x, y, z, a)] = s.vek([(cx, cy, cz)[k] + sg[k] * (h[k] if k == a else h[k] - b) for k in range(3)])
        P = lambda k: [(cx, cy, cz)[q] + k[q] * (h[q] if q == k[3] else h[q] - b) for q in range(3)]
        def ekle(ks):
            p = [Vector(P(k)) for k in ks]; n = (p[1] - p[0]).cross(p[2] - p[0]); m = sum(p, Vector()) / len(p) - Vector((cx, cy, cz))
            if n.dot(m) < 0: ks = ks[::-1]
            s.yuz([i[k] for k in ks], mat)
        for a in range(3):
            u, v = (a + 1) % 3, (a + 2) % 3
            for sa in (-1, 1):
                def key(su, sv, ax, sa=sa):
                    k = [0, 0, 0]; k[a], k[u], k[v] = sa, su, sv; return (*k, ax)
                ekle([key(-1, -1, a), key(1, -1, a), key(1, 1, a), key(-1, 1, a)])
                for su in (-1, 1): ekle([key(su, -1, a), key(su, 1, a), key(su, 1, u), key(su, -1, u)])
        for x in (-1, 1):
            for y in (-1, 1):
                for z in (-1, 1): ekle([(x, y, z, 0), (x, y, z, 1), (x, y, z, 2)])
    # ---- 2B ana hat çekme; eksen çevrimsel: x:(y,z) y:(z,x) z:(x,y)
    def _uv(s, ek, u, v, a): p = [0, 0, 0]; p[ek] = a; p[(ek + 1) % 3] = u; p[(ek + 2) % 3] = v; return p
    def prizma(s, eks, pts, a0, a1, mat, p0=0, p1=None, kap0=True, kap1=True, kapmat=None):
        ek = EKSEN[eks]; p1 = p0 if p1 is None else p1; n = len(pts)
        if sum(pts[i][0] * pts[(i + 1) % n][1] - pts[(i + 1) % n][0] * pts[i][1] for i in range(n)) < 0: pts = pts[::-1]
        def ic(d):
            if d <= 0: return pts
            r = []
            for i in range(n):
                p, q, w = Vector(pts[i - 1]), Vector(pts[i]), Vector(pts[(i + 1) % n]); e1, e2 = (q - p).normalized(), (w - q).normalized()
                n1, n2 = Vector((-e1.y, e1.x)), Vector((-e2.y, e2.x)); m = n1 + n2; k = m.dot(n1)
                r.append(tuple(q + m * (d / max(k, .35))))
            return r
        kat = ([(ic(p0), a0), (pts, a0 + p0)] if p0 > 0 else [(pts, a0)]) + ([(pts, a1 - p1), (ic(p1), a1)] if p1 > 0 else [(pts, a1)])
        ids = [[s.vek(s._uv(ek, u, v, a)) for u, v in P] for P, a in kat]
        for lo, hi in zip(ids, ids[1:]):
            for j in range(n): k = (j + 1) % n; s.yuz((lo[j], lo[k], hi[k], hi[j]), mat)
        if kap0: s.yuz(ids[0][::-1], kapmat or mat)
        if kap1: s.yuz(ids[-1], kapmat or mat)
    # ---- dönel yüzey: profil [(r, a)]
    def torna(s, eks, c, prof, mat, n=16, kapali=False, kap0=True, kap1=True, kapmat=None):
        ek = EKSEN[eks]; cu, cv, ca = c[(ek + 1) % 3], c[(ek + 2) % 3], c[ek]
        ids = [[s.vek(s._uv(ek, cu + r * math.cos(6.283185 * j / n), cv + r * math.sin(6.283185 * j / n), ca + a)) for j in range(n)] for r, a in prof]
        cift = list(zip(ids, ids[1:])) + ([(ids[-1], ids[0])] if kapali else [])
        for lo, hi in cift:
            for j in range(n): k = (j + 1) % n; s.yuz((lo[j], lo[k], hi[k], hi[j]), mat)
        if not kapali:
            if kap0: s.yuz(ids[0][::-1], kapmat or mat)
            if kap1: s.yuz(ids[-1], kapmat or mat)
    def sil(s, eks, c, r, h, mat, n=16, p=0, kapmat=None):
        """silindir: c taban merkezi, h eksen boyunca"""
        pr = ([(r - p, 0), (r, p)] if p else [(r, 0)]) + ([(r, h - p), (r - p, h)] if p else [(r, h)])
        s.torna(eks, c, pr, mat, n, kapmat=kapmat)
    def halka(s, eks, c, ri, ro, h, mat, n=24): s.torna(eks, c, [(ro, 0), (ro, h), (ri, h), (ri, 0)], mat, n, kapali=True)
    def tel_halka(s, eks, c, R, r, mat, n=28, m=4): s.torna(eks, c, [(R + r * math.cos(6.2832 * k / m), r * math.sin(6.2832 * k / m)) for k in range(m)], mat, n, kapali=True)
    # ---- boru
    def boru(s, pts, r, mat, n=6, duz=0):
        P = [Vector(p) for p in pts]
        if duz:
            Q = []
            for i in range(len(P) - 1):
                a, b, c, d = P[max(i - 1, 0)], P[i], P[i + 1], P[min(i + 2, len(P) - 1)]
                for k in range(duz): t = k / duz; Q.append(.5 * ((2 * b) + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3))
            P = Q + [P[-1]]
        up = Vector((.31, .87, .39)); ids = []
        for i, p in enumerate(P):
            t = (P[min(i + 1, len(P) - 1)] - P[max(i - 1, 0)]).normalized(); u = (up - t * up.dot(t)).normalized(); up = u; w = t.cross(u)
            ids.append([s.vek(p + (u * math.cos(6.2832 * j / n) + w * math.sin(6.2832 * j / n)) * r) for j in range(n)])
        for lo, hi in zip(ids, ids[1:]):
            for j in range(n): k = (j + 1) % n; s.yuz((lo[j], lo[k], hi[k], hi[j]), mat)
        s.yuz(ids[0][::-1], mat); s.yuz(ids[-1], mat)
    # ---- delikli levha; u,v çevrimsel eksenler
    def levha(s, eks, a0, a1, u0, u1, v0, v1, mat, delik=()):
        ek = EKSEN[eks]; kir = lambda x, l, h: min(max(x, l), h)
        U = sorted({u0, u1} | {round(kir(q, u0, u1), 6) for d in delik for q in d[:2]}); V = sorted({v0, v1} | {round(kir(q, v0, v1), 6) for d in delik for q in d[2:]})
        dolu = lambda i, j: 0 <= i < len(U) - 1 and 0 <= j < len(V) - 1 and not any(d[0] < (U[i] + U[i + 1]) / 2 < d[1] and d[2] < (V[j] + V[j + 1]) / 2 < d[3] for d in delik)
        k = {}
        def g(i, j, a):
            if (i, j, a) not in k: k[(i, j, a)] = s.vek(s._uv(ek, U[i], V[j], a))
            return k[(i, j, a)]
        for i in range(len(U) - 1):
            for j in range(len(V) - 1):
                if not dolu(i, j): continue
                c = [(i, j), (i + 1, j), (i + 1, j + 1), (i, j + 1)]
                s.yuz([g(*q, a1) for q in c], mat); s.yuz([g(*q, a0) for q in c[::-1]], mat)
                for (p, q, di, dj) in ((c[0], c[1], 0, -1), (c[1], c[2], 1, 0), (c[2], c[3], 0, 1), (c[3], c[0], -1, 0)):
                    if not dolu(i + di, j + dj): s.yuz((g(*p, a0), g(*q, a0), g(*q, a1), g(*p, a1)), mat)
    def kare_delik(s, eks, a0, a1, cu, cv, h, r, mat, n=32, dis=True):
        """kare levhada yuvarlak delik"""
        ek = EKSEN[eks]; K, C = [], []
        for j in range(n):
            t = 6.283185307 * j / n; c, q = math.cos(t), math.sin(t); m = max(abs(c), abs(q)); K.append((cu + c / m * h, cv + q / m * h)); C.append((cu + c * r, cv + q * r))
        I = {(a, w): [s.vek(s._uv(ek, u, v, a)) for u, v in L] for a in (a0, a1) for w, L in ((0, K), (1, C))}
        for j in range(n):
            k = (j + 1) % n
            s.yuz((I[a1, 1][j], I[a1, 0][j], I[a1, 0][k], I[a1, 1][k]), mat); s.yuz((I[a0, 0][j], I[a0, 1][j], I[a0, 1][k], I[a0, 0][k]), mat)
            s.yuz((I[a0, 1][k], I[a0, 1][j], I[a1, 1][j], I[a1, 1][k]), mat)
            if dis: s.yuz((I[a0, 0][j], I[a0, 0][k], I[a1, 0][k], I[a1, 0][j]), mat)
    # ---- etiket: n normal, up yukarı; atlas pikseli
    def etiket(s, c, n, up, w, h, rect, mat='pc_etiket', W=1024, H=1024, ofs=.00025):
        n, up, c = Vector(n), Vector(up), Vector(c); sag = up.cross(-n); c = c + n * ofs      # Unity'de bakanın sağı
        p = [c - sag * w / 2 - up * h / 2, c + sag * w / 2 - up * h / 2, c + sag * w / 2 + up * h / 2, c - sag * w / 2 + up * h / 2]
        x, y, rw, rh = rect; U = [(x / W, 1 - (y + rh) / H), ((x + rw) / W, 1 - (y + rh) / H), ((x + rw) / W, 1 - y / H), (x / W, 1 - y / H)]
        i = [s.vek(q) for q in p]; nn = (p[1] - p[0]).cross(p[2] - p[0])
        if nn.dot(n) < 0: i, U = i[::-1], U[::-1]
        s.yuz(i, mat, U)
    def uvyap(s, bas, n, up, kose, w, h, rect=(0, 0, 1024, 1024), W=1024, H=1024, hepsi=False):
        """bas'tan sonraki yüzlerden normali n'ye bakanlara düzlem UV'si; kose: görüntünün sol altı"""
        n, up = Vector(n), Vector(up); sag = up.cross(-n); k = Vector(kose); x, y, rw, rh = rect
        for q in range(bas, len(s.f)):
            idx, mat, uv = s.f[q]; p = [s.v[i] for i in idx]; nn = (p[1] - p[0]).cross(p[2] - p[0]).normalized() if len(p) > 2 else n
            if hepsi or nn.dot(n) > .6: s.f[q] = (idx, mat, [((x + (v - k).dot(sag) / w * rw) / W, 1 - (y + rh - (v - k).dot(up) / h * rh) / H) for v in p])
    # ---- Blender nesnesi
    def nesne(s, ata=None):
        ads = list(dict.fromkeys(m for _, m, _ in s.f)); me = bpy.data.meshes.new(s.ad)
        C = lambda p: (-p.x, -p.z, p.y)
        me.from_pydata([C(v - s.merkez) for v in s.v], [], [f[0][::-1] for f in s.f]); uvl = me.uv_layers.new(name='UVMap')
        for a in ads: me.materials.append(malzeme(a))
        for pl, (idx, mat, uv) in zip(me.polygons, s.f):
            pl.material_index = ads.index(mat); pl.use_smooth = True
            if uv is None:
                b = MAL[mat][3].get('boy', 1); p = [s.v[i] for i in idx]; nn = Vector()
                for a in range(1, len(p) - 1): nn += (p[a] - p[0]).cross(p[a + 1] - p[0])
                e = max(range(3), key=lambda q: abs(nn[q])); uv = [((v.z, v.y) if e == 0 else (v.x, v.z) if e == 1 else (v.x, v.y)) for v in p]; uv = [(a / b, c / b) for a, c in uv]
            for li, t in zip(pl.loop_indices, list(uv)[::-1]): uvl.data[li].uv = t
        o = bpy.data.objects.new(s.ad, me); bpy.context.scene.collection.objects.link(o)
        me.set_sharp_from_angle(angle=math.radians(50)); w = o.modifiers.new('n', 'WEIGHTED_NORMAL'); w.keep_sharp = True; w.weight = 80
        c = s.merkez
        if ata: o.parent = ata; o.location = C(c)
        else: o.location = C(c)
        return o
def bos(ad, p, ata): o = bpy.data.objects.new(ad, None); o.empty_display_size = .01; bpy.context.scene.collection.objects.link(o); o.parent = ata; o.location = (-p[0], -p[2], p[1]); return o

def aktar(ad):
    """bh.export(..., 'fbx_unity') ile aynı ayarlar; tek fark: dokular FBX'e gömülmez, Doku/ klasöründen göreli okunur."""
    bpy.context.view_layer.update()
    bpy.ops.export_scene.fbx(filepath=os.path.join(CIKTI, ad + '.fbx'), apply_scale_options='FBX_SCALE_ALL', axis_forward='-Z', axis_up='Y', bake_space_transform=True,
        object_types={'MESH', 'EMPTY'}, mesh_smooth_type='FACE', add_leaf_bones=False, path_mode='RELATIVE', embed_textures=False, bake_anim=False)
def ucgen():
    dg = bpy.context.evaluated_depsgraph_get(); return {o.name: sum(len(p.vertices) - 2 for p in o.data.polygons) for o in bpy.context.scene.objects if o.type == 'MESH'}

# ================================================= ortak alt parçalar
def yuvar(w, h, r, k=4, cu=0, cv=0):
    """köşeleri yuvarlak dikdörtgen ana hattı"""
    p = []
    for sx, sy, t0 in ((1, 1, 0), (-1, 1, 90), (-1, -1, 180), (1, -1, 270)):
        for i in range(k + 1): t = math.radians(t0 + 90 * i / k); p.append((cu + sx * (w / 2 - r) + r * math.cos(t), cv + sy * (h / 2 - r) + r * math.sin(t)))
    return p
def vida(m, c, n, r=.003, mat='pc_nikel'):
    n = Vector(n); up = (0, 1, 0) if abs(n.y) < .5 else (0, 0, 1)
    with m.yer(c, yon(n, up)):
        m.torna('z', (0, 0, 0), [(r, 0), (r, r * .45), (r * .7, r * .7)], mat, 8, kap0=False, kap1=False)
        i = len(m.v); m.torna('z', (0, 0, 0), [(r * .7, r * .7), (r * .42, r * .7), (r * .36, r * .3)], mat, 8, kap0=False, kapmat='pc_koyumetal')
def fan(ana, ad, c, n, up, boy, kal, mat='pc_siyah', pmat='pc_siyah', kanat=9, gobek=None, cerceve=True, isik=None, kol=True, seg=32, kr=None):
    """Çerçeve ana ağa, pervane ayrı M olarak döner. n: hava/etiket yönü. c: fanın merkezi."""
    R = yon(n, up); r = kr or boy / 2 * .94; h = kal / 2; hub = boy * .165
    with ana.yer(c, R):
        if cerceve:
            f = min(.004, kal * .2)
            for a in (-h, h - f): ana.kare_delik('z', a, a + f, 0, 0, boy / 2, r, mat, seg)
            ana.halka('z', (0, 0, -h + f), r, r + .0012, kal - 2 * f, mat, seg)
            for x in (-1, 1):
                for y in (-1, 1): q = boy / 2 * .87; ana.sil('z', (x * q, y * q, -h + f), boy * .035, kal - 2 * f, mat, 8); vida(ana, (x * q, y * q, h), (0, 0, 1), boy * .024)
        if kol:
            ana.sil('z', (0, 0, -h), hub * .95, kal * .16, mat, 16)
            for k in range(4):
                a = math.radians(45 + 90 * k + 8)
                with ana.yer((0, 0, 0), Matrix.Rotation(a, 4, 'Z')): ana.kutu(((r + hub * .8) / 2, 0, -h + kal * .08), (r - hub * .8 + .001, boy * .035, kal * .13), mat)
        if isik: ana.halka('z', (0, 0, h - .001), r * .955, r * .999, .0014, isik, seg)
    p = M(ad, c)
    with p.yer(c, R):
        z0, z1 = -h + kal * .22, h - kal * .08
        p.torna('z', (0, 0, 0), [(hub, z0), (hub, z1 - hub * .14), (hub * .86, z1)], pmat, 20)
        if gobek: p.torna('z', (0, 0, z1), [(hub * .74, 0), (hub * .74, .0002)], 'pc_siyah', 16, kap0=False); cx = len(p.f); p.torna('z', (0, 0, z1 + .0002), [(hub * .74, 0), (hub * .74, .0003)], 'pc_etiket', 16, kap0=False)
        if gobek:
            nn = p.T.to_3x3() @ Vector((0, 0, 1)); uu = p.T.to_3x3() @ Vector((0, 1, 0)); sag = uu.cross(-nn); q = hub * .76; o = p.T @ Vector((0, 0, 0)); p.uvyap(cx, nn, uu, o - sag * q - uu * q, 2 * q, 2 * q, D.ET[gobek], hepsi=True)
        NR, NC = 4, 4; ro = r * .965
        for k in range(kanat):
            t0 = 6.2832 * k / kanat; I = [[], []]
            for i in range(NR + 1):
                q = i / NR; rr = hub * .97 + (ro - hub * .97) * q; span = (6.2832 / kanat) * (1.02 - .22 * q); kay = .30 * q * q
                for j in range(NC + 1):
                    w = j / NC; t = t0 + kay + span * (w - .5); zz = z0 + (z1 - z0) * (.06 + .86 * (1 - w) ** 1.25) * (1 - .10 * q)
                    for yz in (0, 1): I[yz].append(p.vek((rr * math.cos(t), rr * math.sin(t), zz + (yz - .5) * .0011 * (boy / .08))))
            g = lambda yz, i, j: I[yz][i * (NC + 1) + j]
            for i in range(NR):
                for j in range(NC): p.yuz((g(1, i, j), g(1, i + 1, j), g(1, i + 1, j + 1), g(1, i, j + 1)), pmat); p.yuz((g(0, i, j), g(0, i, j + 1), g(0, i + 1, j + 1), g(0, i + 1, j)), pmat)
                p.yuz((g(0, i, 0), g(0, i + 1, 0), g(1, i + 1, 0), g(1, i, 0)), pmat); p.yuz((g(0, i + 1, NC), g(0, i, NC), g(1, i, NC), g(1, i + 1, NC)), pmat)
            for j in range(NC): p.yuz((g(0, NR, j), g(0, NR, j + 1), g(1, NR, j + 1), g(1, NR, j)), pmat)
    return p
def kablo_ucu(m, c, n, up, w, h, l, mat='pc_beyaz', goz=(2, 4)):
    """çok gözlü soket: n yönüne bakar"""
    with m.yer(c, yon(n, up)):
        m.kutu((0, 0, 0), (w, h, l), mat, .0008); m.kutu((0, h / 2 + .0008, 0), (w * .35, .0016, l * .7), mat)
        for i in range(goz[1]):
            for j in range(goz[0]): m.kutu(((i + .5) / goz[1] * w * .92 - w * .46, (j + .5) / goz[0] * h * .88 - h * .44, l / 2), (w * .92 / goz[1] * .62, h * .88 / goz[0] * .62, .0004), 'pc_siyah')
def loft(m, eks, katlar, mat, kap0=True, kap1=True, kapmat=None):
    """aynı nokta sayılı ana hatlar arasında yüzey: katlar [(pts, a)] eksende artan sırada (içe dönüşte azalabilir)"""
    ek = EKSEN[eks]; n = len(katlar[0][0]); ids = [[m.vek(m._uv(ek, u, v, a)) for u, v in P] for P, a in katlar]
    for lo, hi in zip(ids, ids[1:]):
        for j in range(n): k = (j + 1) % n; m.yuz((lo[j], lo[k], hi[k], hi[j]), mat)
    if kap0: m.yuz(ids[0][::-1], kapmat or mat)
    if kap1: m.yuz(ids[-1], kapmat or mat)
