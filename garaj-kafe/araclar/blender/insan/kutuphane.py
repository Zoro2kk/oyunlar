"""SDF tabanli karakter kurucu: numpy alan -> surface nets -> sadelestirme -> atlas -> doku pisirme.
Tasarim koordinati (x: karakterin solu, f: on, z: yukari). Blender'a y=-f olarak yazilir."""
import math, struct, zlib, os
import numpy as np
import bpy, bmesh

fl = np.float32


# ------------------------------------------------------------ temel islemler
def smin(a, b, k):
    if k <= 0: return np.minimum(a, b)
    h = np.maximum(k - np.abs(a - b), 0) / k
    return np.minimum(a, b) - h * h * k * .25


def smax(a, b, k): return -smin(-a, -b, k)
def sstep(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)


def gauss(x, s): return np.exp(-(x / s) ** 2)


def noise(P, freq, seed=0, n=11):
    r = np.random.RandomState(seed); o = np.zeros(len(P), fl)
    for _ in range(n):
        d = r.normal(size=3); d /= np.linalg.norm(d)
        o += np.sin(P @ (d * freq * r.uniform(.6, 1.5)).astype(fl) + fl(r.uniform(0, 6.28)))
    return o / n ** .5 * .8


def curve(x, xs, ys):
    """yumusak ara deger"""
    g = np.linspace(xs[0], xs[-1], 256); v = np.interp(g, xs, ys)
    w = np.exp(-np.linspace(-2, 2, 31) ** 2); w /= w.sum()
    v = np.convolve(np.pad(v, 15, mode='reflect', reflect_type='odd'), w, mode='valid')
    return np.interp(x, g, v).astype(fl)


def rot(rx=0, ry=0, rz=0):
    rx, ry, rz = map(math.radians, (rx, ry, rz))
    X = np.array([[1, 0, 0], [0, math.cos(rx), -math.sin(rx)], [0, math.sin(rx), math.cos(rx)]])
    Y = np.array([[math.cos(ry), 0, math.sin(ry)], [0, 1, 0], [-math.sin(ry), 0, math.cos(ry)]])
    Z = np.array([[math.cos(rz), -math.sin(rz), 0], [math.sin(rz), math.cos(rz), 0], [0, 0, 1]])
    return (Z @ Y @ X).astype(fl)


class Alan:
    """Yerel guncellemeli SDF birikimi."""
    def __init__(s, P, d=None):
        s.P = P; s.d = np.full(len(P), 1.0, fl) if d is None else d

    def _uy(s, lo, hi, k, fn, sub):
        pay = k + .004 if k > 0 else .07  # ilk (keskin) parca genis alana yazilir, yoksa kutu sinirinda iz kalir
        m = np.flatnonzero(np.all((s.P > np.asarray(lo, fl) - pay) & (s.P < np.asarray(hi, fl) + pay), axis=1))
        if len(m) == 0: return s
        e = fn(s.P[m]).astype(fl)
        s.d[m] = smax(s.d[m], -e, k) if sub else smin(s.d[m], e, k)
        return s

    def elip(s, c, r, k=.01, R=None, sub=False):
        c = np.asarray(c, fl); r = np.asarray(r, fl); b = r if R is None else np.full(3, r.max())
        def fn(p):
            q = p - c
            if R is not None: q = q @ R
            k0 = np.linalg.norm(q / r, axis=1) + 1e-6; k1 = np.linalg.norm(q / r ** 2, axis=1) + 1e-6
            return k0 * (k0 - 1) / k1
        return s._uy(c - b * 1.3, c + b * 1.3, k, fn, sub)

    def koni(s, a, b, ra, rb, k=.01, sub=False):
        a = np.asarray(a, fl); b = np.asarray(b, fl); ab = b - a; L = float(ab @ ab) + 1e-12
        def fn(p):
            t = np.clip((p - a) @ ab / L, 0, 1)
            return np.linalg.norm(p - a - t[:, None] * ab, axis=1) - (ra + (rb - ra) * t)
        m = max(ra, rb) * 1.4 + .004
        return s._uy(np.minimum(a, b) - m, np.maximum(a, b) + m, k, fn, sub)

    def zincir(s, pts, rs, k=.01, sub=False):
        for i in range(len(pts) - 1): s.koni(pts[i], pts[i + 1], rs[i], rs[i + 1], k, sub)
        return s

    def kutu(s, c, h, r=.01, k=.01, R=None, sub=False):
        c = np.asarray(c, fl); h = np.asarray(h, fl); b = h if R is None else np.full(3, np.linalg.norm(h))
        def fn(p):
            q = p - c
            if R is not None: q = q @ R
            q = np.abs(q) - (h - r)
            return np.linalg.norm(np.maximum(q, 0), axis=1) + np.minimum(q.max(1), 0) - r
        return s._uy(c - b, c + b, k, fn, sub)

    def simit(s, c, R1, r, k=.004, R=None, sub=False, oran=1.0):
        """ekseni yerel z olan simit"""
        c = np.asarray(c, fl); b = np.full(3, (R1 * max(1, oran) + r) * 1.05)
        def fn(p):
            q = p - c
            if R is not None: q = q @ R
            return np.hypot(np.hypot(q[:, 0], q[:, 1] / oran) - R1, q[:, 2]) - r
        return s._uy(c - b, c + b, k, fn, sub)


def loft(P, zs, a, b, c, n=2.3, z0=None, z1=None, k=.015):
    x, f, z = P.T
    A = curve(z, zs, a); B = curve(z, zs, b); C = curve(z, zs, c)
    f = f - C; r = np.hypot(x, f) + 1e-6
    q = ((np.abs(x) / A) ** n + (np.abs(f) / B) ** n) ** (1 / n) + 1e-6
    d = r * (1 - 1 / q); d = np.where(q < .3, -np.minimum(A, B) * .7, d)
    if z0 is not None: d = smax(d, z0 - z, k)
    if z1 is not None: d = smax(d, z - z1, k)
    return d.astype(fl)


def grad(fn, P, e):
    """dort yuzlu turev: 4 degerlendirme"""
    G = np.zeros_like(P)
    for h in ((1, -1, -1), (-1, -1, 1), (-1, 1, -1), (1, 1, 1)):
        h = np.array(h, fl); G += h * fn(P + h * fl(e * .577))[:, None]
    return G / (4 * e * .577)


# ------------------------------------------------------------ surface nets
def ag(fn, lo, hi, res, gizle=(), pay=.004):
    lo = np.asarray(lo, float); hi = np.asarray(hi, float)
    n = np.ceil((hi - lo) / res).astype(int) + 1
    ax = [(lo[i] + np.arange(n[i]) * res).astype(fl) for i in range(3)]
    G = np.stack(np.meshgrid(*ax, indexing='ij'), -1).reshape(-1, 3)
    D = np.empty(len(G), fl)
    for i in range(0, len(G), 1500000): D[i:i + 1500000] = fn(G[i:i + 1500000])
    D = D.reshape(n)
    ins = D < 0
    for s in (0, -1):
        ins[s] = 0; ins[:, s] = 0; ins[:, :, s] = 0
    D = np.where(ins, D, np.maximum(D, 1e-6))
    cnt = np.zeros(n - 1, np.int8); S = np.zeros(tuple(n - 1) + (3,), fl); W = np.zeros(n - 1, fl)
    sl = lambda o: tuple(slice(o[i], n[i] - 1 + o[i]) for i in range(3))
    for a in range(3):
        for u in (0, 1):
            for v in (0, 1):
                o0 = [0, 0, 0]; oth = [i for i in range(3) if i != a]; o0[oth[0]] = u; o0[oth[1]] = v
                o1 = list(o0); o1[a] = 1
                A, B = D[sl(o0)], D[sl(o1)]; X = ins[sl(o0)] != ins[sl(o1)]
                t = np.where(X, A / np.where(X, A - B, 1), 0)
                for i in range(3): S[..., i] += np.where(X, (t if i == a else o0[i]), 0)
                W += X
    act = W > 0; idx = np.full(act.shape, -1, np.int64); idx[act] = np.arange(act.sum())
    cell = np.argwhere(act); V = (cell + S[act] / W[act][:, None]) * res + lo
    F = []
    for a in range(3):
        b, c = (a + 1) % 3, (a + 2) % 3
        s0 = [slice(1, n[i] - 1) for i in range(3)]; s0[a] = slice(0, n[a] - 1); s1 = list(s0); s1[a] = slice(1, n[a])
        A, B = ins[tuple(s0)], ins[tuple(s1)]
        for m, flip in ((A & ~B, False), (~A & B, True)):
            e = np.argwhere(m) + [s0[i].start for i in range(3)]
            if len(e) == 0: continue
            q = []
            for db, dc in ((1, 1), (0, 1), (0, 0), (1, 0)):
                g = e.copy(); g[:, b] -= db; g[:, c] -= dc; q.append(idx[g[:, 0], g[:, 1], g[:, 2]])
            q = np.stack(q, 1); F.append(q[:, ::-1] if flip else q)
    F = np.concatenate(F); V = V.astype(fl)
    for _ in range(1):
        d = fn(V); g = grad(fn, V, res * .5); g2 = np.maximum((g * g).sum(1), .2)
        V -= np.clip(d / g2, -res, res)[:, None] * g
    if gizle:
        h = np.zeros(len(V), bool)
        for c in gizle: h |= c(V) < -pay
        F = F[~h[F].all(1)]
        u = np.unique(F); mp = np.full(len(V), -1); mp[u] = np.arange(len(u)); V = V[u]; F = mp[F]
    return V, F


def sadelestir(V, F, hedef):
    me = bpy.data.meshes.new("t"); W = V.copy(); W[:, 1] *= -1
    me.from_pydata(W.tolist(), [], F[:, ::-1].tolist())
    ob = bpy.data.objects.new("t", me); bpy.context.scene.collection.objects.link(ob)
    nt = len(F) * 2
    m = ob.modifiers.new("t", 'TRIANGULATE')
    if nt > hedef:
        m = ob.modifiers.new("d", 'DECIMATE'); m.ratio = hedef / nt; m.use_collapse_triangulate = True
    dg = bpy.context.evaluated_depsgraph_get(); e = ob.evaluated_get(dg); m2 = e.to_mesh()
    v = np.empty(len(m2.vertices) * 3, fl); m2.vertices.foreach_get("co", v)
    m2.calc_loop_triangles(); t = np.empty(len(m2.loop_triangles) * 3, np.int32); m2.loop_triangles.foreach_get("vertices", t)
    e.to_mesh_clear(); bpy.data.objects.remove(ob); bpy.data.meshes.remove(me)
    return v.reshape(-1, 3), t.reshape(-1, 3)


# ------------------------------------------------------------ katman + atlas + pisirme
class Katman:
    def __init__(s, parca, sdf, lo, hi, res, ucgen, boya, gizle=(), kabart=None, uv=1.0, pay=.004, ad=""):
        s.__dict__.update(locals()); s.s = None


def png(yol, A):
    A = np.clip(A * 255 + .5, 0, 255).astype(np.uint8)[::-1]; h, w, c = A.shape
    raw = b''.join(b'\0' + A[i].tobytes() for i in range(h))
    ch = lambda t, d: struct.pack('>I', len(d)) + t + d + struct.pack('>I', zlib.crc32(t + d))
    with open(yol, 'wb') as fp:
        fp.write(b'\x89PNG\r\n\x1a\n' + ch(b'IHDR', struct.pack('>IIBBBBB', w, h, 8, {3: 2, 4: 6}[c], 0, 0, 0)) + ch(b'IDAT', zlib.compress(raw, 6)) + ch(b'IEND', b''))


def atlas(katmanlar, ad, doku, boyut=1024, oran=1.0):
    """Katmanlari tek obje yapar, acar, dokuyu pisirir; parca -> mesh verisi dondurur."""
    Vs, Ts, Lk = [], [], []; o = 0
    for i, k in enumerate(katmanlar):
        V, F = ag(k.sdf, k.lo, k.hi, k.res, k.gizle, k.pay); v, t = sadelestir(V, F, int(k.ucgen * oran))
        print("  katman %-14s %-12s ag=%d ucgen=%d" % (k.ad, k.parca, len(F) * 2, len(t)))
        Vs.append(v); Ts.append(t + o); o += len(v); Lk.append(np.full(len(t), i))
    V = np.concatenate(Vs); T = np.concatenate(Ts); LK = np.concatenate(Lk)
    me = bpy.data.meshes.new(ad); me.from_pydata(V.tolist(), [], T.tolist())
    for p in me.polygons: p.use_smooth = True
    ob = bpy.data.objects.new(ad, me); bpy.context.scene.collection.objects.link(ob)
    bpy.ops.object.select_all(action='DESELECT'); ob.select_set(True); bpy.context.view_layer.objects.active = ob
    me.uv_layers.new(name="UVMap")
    bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT')
    bpy.ops.uv.smart_project(angle_limit=math.radians(72), island_margin=.0, area_weight=.3, scale_to_bounds=False)
    bpy.ops.uv.select_all(action='SELECT'); bpy.ops.uv.average_islands_scale()
    bpy.ops.object.mode_set(mode='OBJECT')
    uvl = me.uv_layers.active.data; uv = np.empty(len(uvl) * 2, fl); uvl.foreach_get("uv", uv); uv = uv.reshape(-1, 2)
    uv *= np.repeat(np.array([k.uv for k in katmanlar], fl)[LK], 3)[:, None]
    uvl.foreach_set("uv", uv.ravel())
    bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.select_all(action='SELECT')
    bpy.ops.uv.pack_islands(rotate=True, scale=True, margin_method='FRACTION', margin=.005, shape_method='CONCAVE')
    bpy.ops.object.mode_set(mode='OBJECT')
    me.calc_tangents(uvmap="UVMap")
    nl = len(me.loops); g = lambda a, c: (lambda b: (me.loops.foreach_get(a, b), b.reshape(-1, c) if c > 1 else b)[1])(np.empty(nl * c, fl))
    Nl, Tl, Bs = g("normal", 3), g("tangent", 3), g("bitangent_sign", 1)
    uvl = me.uv_layers.active.data; uvl.foreach_get("uv", uv.ravel()) ; b = np.empty(nl * 2, fl); uvl.foreach_get("uv", b); uv = b.reshape(-1, 2)
    # raster
    N = boyut; own = np.full((N, N), -1, np.int32); BC = np.zeros((N, N, 3), fl); px = uv.reshape(-1, 3, 2) * N - .5
    for i, t in enumerate(px):
        x0, y0 = np.floor(t.min(0) - 1).astype(int); x1, y1 = np.ceil(t.max(0) + 1).astype(int)
        x0, y0, x1, y1 = max(x0, 0), max(y0, 0), min(x1, N - 1), min(y1, N - 1)
        X, Y = np.meshgrid(np.arange(x0, x1 + 1), np.arange(y0, y1 + 1))
        (ax, ay), (bx, by), (cx, cy) = t; den = (by - cy) * (ax - cx) + (cx - bx) * (ay - cy)
        if abs(den) < 1e-9: continue
        w0 = ((by - cy) * (X - cx) + (cx - bx) * (Y - cy)) / den; w1 = ((cy - ay) * (X - cx) + (ax - cx) * (Y - cy)) / den; w2 = 1 - w0 - w1
        m = (w0 >= -1e-4) & (w1 >= -1e-4) & (w2 >= -1e-4)
        own[Y[m], X[m]] = i; BC[Y[m], X[m]] = np.stack([w0[m], w1[m], w2[m]], 1)
    M = own >= 0; tri = own[M]; w = BC[M]; li = tri[:, None] * 3 + np.arange(3)
    it = lambda A: (A[li] * w[..., None]).sum(1)
    lv = np.empty(nl, np.int32); me.loops.foreach_get("vertex_index", lv)
    P = it(V[lv]); P[:, 1] *= -1; n = it(Nl); n /= np.linalg.norm(n, axis=1)[:, None] + 1e-9
    tg = it(Tl); tg -= (tg * n).sum(1)[:, None] * n; tg /= np.linalg.norm(tg, axis=1)[:, None] + 1e-9
    bt = np.cross(n, tg) * Bs[li[:, 0]][:, None]
    C = np.ones((len(P), 3), fl); RG = np.full(len(P), .8, fl); MT = np.zeros(len(P), fl); AO = np.ones(len(P), fl); NT = np.zeros((len(P), 3), fl); NT[:, 2] = 1
    lk = LK[tri]
    parcalar = {}
    for k in katmanlar: parcalar.setdefault(k.parca, []).append(k)
    for i, k in enumerate(katmanlar):
        m = np.flatnonzero(lk == i)
        if len(m) == 0: continue
        p = P[m]; e = max(k.res * .4, .0005)
        for _ in range(1):
            d = k.sdf(p); gr = grad(k.sdf, p, e); g2 = np.maximum((gr * gr).sum(1), .3); p = p - np.clip(d / g2, -.004, .004)[:, None] * gr
        fn = (lambda q: k.sdf(q) + k.kabart(q)) if k.kabart else k.sdf
        gr = grad(fn, p, e); gr /= np.linalg.norm(gr, axis=1)[:, None] + 1e-9
        c, r, mt = k.boya(p, gr); C[m] = c; RG[m] = r; MT[m] = mt
        ao = np.zeros(len(p), fl)
        for h, a in ((.006, .8), (.014, .5), (.03, .3), (.06, .15)):
            q = p + gr * h; dd = np.full(len(q), 1., fl)
            for kk in parcalar[k.parca]: dd = np.minimum(dd, kk.sdf(q))
            ao += a * np.clip((h - dd) / h, 0, 1.2)
        AO[m] = np.clip(1 - ao * .55, .25, 1)
        gb = gr.copy(); gb[:, 1] *= -1
        nt = np.stack([(gb * tg[m]).sum(1), (gb * bt[m]).sum(1), (gb * n[m]).sum(1)], 1); nt[:, 2] = np.maximum(nt[:, 2], .15)
        NT[m] = nt / np.linalg.norm(nt, axis=1)[:, None]
    C = np.clip(C * (.62 + .38 * AO)[:, None], 0, 1)
    A = np.zeros((N, N, 10), fl); A[M] = np.concatenate([C, NT * .5 + .5, MT[:, None], AO[:, None], np.zeros((len(P), 1)), 1 - RG[:, None]], 1)
    dol = M.copy()
    for _ in range(10):
        if dol.all(): break
        S = np.zeros_like(A); W = np.zeros((N, N), fl)
        for dy, dx in ((0, 1), (0, -1), (1, 0), (-1, 0), (1, 1), (1, -1), (-1, 1), (-1, -1)):
            m2 = np.roll(dol, (dy, dx), (0, 1)); S += np.roll(A, (dy, dx), (0, 1)) * m2[..., None]; W += m2
        y = ~dol & (W > 0); A[y] = S[y] / W[y][:, None]; dol |= y
    A[~dol] = A[M].mean(0)
    png(os.path.join(doku, ad + "_renk.png"), A[..., :3]); png(os.path.join(doku, ad + "_normal.png"), A[..., 3:6]); png(os.path.join(doku, ad + "_maske.png"), A[..., 6:10])
    print("  atlas %s doluluk=%.2f ucgen=%d" % (ad, M.mean(), len(T)))
    bpy.data.objects.remove(ob); bpy.data.meshes.remove(me)
    out = {}
    uv3 = uv.reshape(-1, 3, 2)
    for p in parcalar:
        ids = [i for i, k in enumerate(katmanlar) if k.parca == p]; f = np.isin(LK, ids); t = T[f]
        u, inv = np.unique(t, return_inverse=True)
        out[p] = (V[u], inv.reshape(-1, 3), uv3[f])
    return out
