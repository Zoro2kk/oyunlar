# Yordamsal doku yardimcilari (yalniz numpy). Dizi satir 0 = ustteki satir; V yukari dogru artar.
import numpy as np, zlib, struct, os
DOKU = r"C:\GarajKafe\Assets\Resources\Modeller\Doku"
F = np.float32

def uv(n=1024, m=None):
    m = m or n
    u = (np.arange(n, dtype=F) + .5) / n
    v = 1 - (np.arange(m, dtype=F) + .5) / m
    return np.meshgrid(u, v)

def yumusak(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)

def karis(a, b, t):
    a = np.asarray(a, F); b = np.asarray(b, F)
    if a.ndim == 1 or b.ndim == 1 or a.ndim == 3 or b.ndim == 3:
        t = t[..., None]
    return a * (1 - t) + b * t

def perlin(u, v, fx, fy, seed):
    r = np.random.default_rng(seed)
    a = r.random((fy, fx)) * 2 * np.pi
    gx, gy = np.cos(a).astype(F), np.sin(a).astype(F)
    x, y = u * fx, v * fy
    x0, y0 = np.floor(x), np.floor(y)
    dx, dy = x - x0, y - y0
    xi, yi = x0.astype(np.int32) % fx, y0.astype(np.int32) % fy
    xj, yj = (xi + 1) % fx, (yi + 1) % fy
    sx = dx * dx * dx * (dx * (dx * 6 - 15) + 10); sy = dy * dy * dy * (dy * (dy * 6 - 15) + 10)
    def k(ix, iy, ax, ay): return gx[iy, ix] * ax + gy[iy, ix] * ay
    a0 = k(xi, yi, dx, dy) * (1 - sx) + k(xj, yi, dx - 1, dy) * sx
    a1 = k(xi, yj, dx, dy - 1) * (1 - sx) + k(xj, yj, dx - 1, dy - 1) * sx
    return (a0 * (1 - sy) + a1 * sy) * 1.5

def fbm(u, v, fx, fy=None, okt=5, seed=0, kazanc=.5):
    fy = fy or fx
    t = 0; g = 1.; s = 0
    for i in range(okt):
        t = t + perlin(u, v, fx, fy, seed * 131 + i) * g
        s += g; g *= kazanc; fx *= 2; fy *= 2
    return t / s * 1.6

def voronoi(u, v, cx, cy, seed):
    r = np.random.default_rng(seed); jx = r.random((cy, cx)).astype(F); jy = r.random((cy, cx)).astype(F); kim = r.random((cy, cx)).astype(F)
    x, y = u * cx, v * cy; xi, yi = np.floor(x).astype(np.int32), np.floor(y).astype(np.int32)
    f1 = np.full(u.shape, 9., F); f2 = f1.copy(); no = np.zeros(u.shape, F)
    for oy in (-1, 0, 1):
        for ox in (-1, 0, 1):
            a, b = xi + ox, yi + oy
            am, bm = a % cx, b % cy
            d = np.hypot(a + jx[bm, am] - x, b + jy[bm, am] - y)
            y1 = d < f1
            f2 = np.where(y1, f1, np.minimum(f2, d)); f1 = np.where(y1, d, f1); no = np.where(y1, kim[bm, am], no)
    return f1, f2, no

def cizgi(img, pts, gen, deg=1., yum=1.0):
    """Sarmal piksel uzayinda cok parcali cizgi; img = max(img, deg*ortu). pts: (sutun,satir) piksel."""
    H, W = img.shape
    gen = np.broadcast_to(gen, (len(pts),))
    for (x0, y0), (x1, y1), g in zip(pts[:-1], pts[1:], gen):
        p = g + yum + 1
        xa, xb = int(np.floor(min(x0, x1) - p)), int(np.ceil(max(x0, x1) + p))
        ya, yb = int(np.floor(min(y0, y1) - p)), int(np.ceil(max(y0, y1) + p))
        X, Y = np.meshgrid(np.arange(xa, xb + 1), np.arange(ya, yb + 1))
        dx, dy = x1 - x0, y1 - y0; L = dx * dx + dy * dy + 1e-9
        t = np.clip(((X - x0) * dx + (Y - y0) * dy) / L, 0, 1)
        d = np.hypot(X - x0 - t * dx, Y - y0 - t * dy)
        o = np.clip((g + yum - d) / (yum), 0, 1) * deg
        ix = np.ix_(np.arange(ya, yb + 1) % H, np.arange(xa, xb + 1) % W)
        img[ix] = np.maximum(img[ix], o)

def catlak(shape, seed, adet=2, uz=60, adim=14, gen=1.1, dal=.12, bas=None):
    r = np.random.default_rng(seed); im = np.zeros(shape, F); H, W = shape
    def yuru(p, a, n, g, der):
        pts = [p]; gs = [g]
        yon = a; yon0 = a
        for i in range(n):
            a = yon + r.normal(0, .6); yon += r.normal(0, .10) + (yon0 - yon) * .1
            p = (p[0] + np.cos(a) * adim * r.uniform(.4, 1.3), p[1] + np.sin(a) * adim * r.uniform(.4, 1.3))
            pts.append(p); gs.append(max(.15, g * (1 - i / n) * r.uniform(.5, 1.5)))
            if der < 2 and r.random() < dal: yuru(p, yon + r.choice([-1, 1]) * r.uniform(.5, 1.2), n // 4, g * .45, der + 1)
        cizgi(im, pts, np.array(gs), 1., .9)
    for k in range(adet):
        p = bas[k][:2] if bas else (r.random() * W, r.random() * H)
        yuru(p, bas[k][2] if bas else r.random() * 6.28, uz, gen, 0)
    return im

def cizikler(shape, seed, adet, uz=(10, 90), gen=.3, aci=None, yay=.5):
    r = np.random.default_rng(seed); im = np.zeros(shape, F); H, W = shape
    for _ in range(adet):
        p = np.array([r.random() * W, r.random() * H]); a = (r.normal(aci, yay) if aci is not None else r.random() * 6.28)
        L = r.uniform(*uz); e = r.normal(0, .035); n = 3; pts = [tuple(p)]
        for i in range(n):
            p = p + np.array([np.cos(a), np.sin(a)]) * L / n; a += e; pts.append(tuple(p))
        cizgi(im, pts, gen * r.uniform(.4, 1.6), r.uniform(.25, 1), .8)
    return im

def lekeler(u, v, seed, adet, r0, r1, oran=1.):
    """Sarmal, kenari duzensiz damlalar. 0..1"""
    r = np.random.default_rng(seed); im = np.zeros(u.shape, F)
    w = fbm(u, v, 12, 12, 3, seed + 7) * .35
    for _ in range(adet):
        x, y, R = r.random(), r.random(), r0 + (r1 - r0) * r.random() ** 3
        dx = np.abs(u - x); dx = np.minimum(dx, 1 - dx); dy = np.abs(v - y); dy = np.minimum(dy, 1 - dy) * oran
        im = np.maximum(im, yumusak(1.05, .85, np.hypot(dx, dy) / R + w))
    return im

def normal(h, gm, ym=None, guc=1.):
    """h metre cinsinden yukseklik; gm, ym dokunun kapladigi metre. OpenGL (Y+)."""
    H, W = h.shape; ym = ym or gm * H / W
    dx = (np.roll(h, -1, 1) - np.roll(h, 1, 1)) / (2 * gm / W) * guc
    dy = (np.roll(h, 1, 0) - np.roll(h, -1, 0)) / (2 * ym / H) * guc
    n = np.stack([-dx, -dy, np.ones_like(h)], -1)
    return n / np.linalg.norm(n, axis=-1, keepdims=True) * .5 + .5

def kucult(a):
    H, W = a.shape[:2]
    return a.reshape(H // 2, 2, W // 2, 2, *a.shape[2:]).mean((1, 3))

def png(ad, a):
    a = (np.clip(a, 0, 1) * 255 + .5).astype(np.uint8)
    if a.ndim == 2: a = np.repeat(a[..., None], 3, -1)
    H, W, C = a.shape
    s = a.copy(); s[:, 1:] = a[:, 1:] - a[:, :-1]
    ham = np.concatenate([np.ones((H, 1), np.uint8), s.reshape(H, -1)], 1).tobytes()
    def p(t, d): return struct.pack(">I", len(d)) + t + d + struct.pack(">I", zlib.crc32(t + d))
    with open(os.path.join(DOKU, ad + ".png"), "wb") as f:
        f.write(b"\x89PNG\r\n\x1a\n" + p(b"IHDR", struct.pack(">IIBBBBB", W, H, 8, {3: 2, 4: 6}[C], 0, 0, 0)) + p(b"IDAT", zlib.compress(ham, 7)) + p(b"IEND", b""))

def yaz(ad, renk, h=None, gm=1., ym=None, puruz=.8, metal=0., ao=1., guc=1., nkucuk=False):
    ad = "mekan_" + ad
    png(ad + "_renk", renk)
    if h is not None:
        n = normal(h, gm, ym, guc)
        png(ad + "_normal", kucult(n) if nkucuk else n)
    H, W = renk.shape[:2]
    b = lambda x: np.broadcast_to(np.asarray(x, F), (H, W))
    png(ad + "_maske", kucult(np.stack([b(metal), b(ao), np.zeros((H, W), F), 1 - b(puruz)], -1)))
    print("DOKU", ad, renk.shape, flush=True)
