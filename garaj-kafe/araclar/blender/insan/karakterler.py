"""Alti musterinin tanimi (tasarim boyu 1,75 m; sonra gercek boya olceklenir)."""
import numpy as np, math
from kutuphane import *

V3 = lambda *a: np.array(a, fl)
def hx(s): s = s.lstrip('#'); return np.array([int(s[i:i + 2], 16) / 255 for i in (0, 2, 4)], fl)
def kar(a, b, t): return a + (b - a) * np.clip(t, 0, 1)[:, None]
def duz(n, c): return np.tile(np.asarray(c, fl), (n, 1))
def poli(x, z, pts):
    ins = np.zeros(len(x), bool); j = len(pts) - 1
    for i in range(len(pts)):
        (xi, zi), (xj, zj) = pts[i], pts[j]
        ins ^= ((zi > z) != (zj > z)) & (x < (xj - xi) * (z - zi) / (zj - zi + 1e-12) + xi); j = i
    return ins


HO = V3(0, .012, 1.625)
SX = [1, -1]
ORT = dict(hs=1.05, cene=1., burun=1., goz=1., yanak=1., yas=0., kas=1., kasic=.0272, kasr='#2b1d14', ten='#e0a883', dudak='#b9685c', iris='#5a3a22', sakal=0., disi=0,
           omuz=.186, kol=1., bel=1., kalca=1., gobek=0., gogus=0., bacak=1., boyun=1., boy=1.75, gulus=1.)


# ============================================================ BAS
def yerel(P, c): return (P - HO) / fl(c['hs'])


def ten_bas(c):
    e, hs, y = c['cene'], c['hs'], c['yanak']; gz = c['goz']; bn = c['burun']; g = c['gulus']
    def fn(P):
        p = yerel(P, c); A = Alan(p)
        A.elip((0, -.012, .030), (.076, .095, .085), 0)
        A.elip((0, .020, -.034), (.0605 * (.5 + .5 * e), .069, .080), .04)
        A.elip((0, .068, -.094), (.020 * e, .017, .015), .035)
        for s in SX:
            A.elip((s * .046 * e, .012, -.066), (.018, .028, .024), .035)
            A.elip((s * .037, .058, -.034), (.022 * y, .021 * y, .021 * y), .03)
            A.elip((s * .078, -.010, -.004), (.0085, .019, .031), .008, rot(-8, 0, s * -22))
            A.elip((s * .0865, -.004, .000), (.006, .011, .019), .006, rot(-8, 0, s * -22), sub=True)
            A.elip((s * .034, .094, .000), (.021, .014, .0135), .016, sub=True)
        A.zincir([(-.044, .068, .021), (-.018, .0815, .0235), (.018, .0815, .0235), (.044, .068, .021)], [.006, .0085, .0085, .006], .018)
        # burun
        A.zincir([(0, .080, .014), (0, .0915, -.010), (0, .1035, -.0285)], [.0062, .0072 * bn, .0105 * bn], .013)
        for s in SX:
            A.elip((s * .0118 * bn, .0915, -.0335), (.0072 * bn, .0095, .0068 * bn), .007)
            A.elip((s * .0062 * bn, .0975, -.0415), (.0032, .0052, .0032), .003, sub=True)
        # agiz
        A.elip((0, .072, -.062), (.030, .021, .024), .02)
        A.zincir([(-.0215, .0800, -.0605), (-.0075, .0905, -.0570), (0, .0905, -.0585), (.0075, .0905, -.0570), (.0215, .0800, -.0605)], [.0018, .0044, .0042, .0044, .0018], .005)
        A.zincir([(-.018, .0815, -.0665), (0, .0895, -.0700), (.018, .0815, -.0665)], [.0026, .0058, .0026], .006)
        zz = lambda x: -.0638 + (g + .35) * 10 * x * x
        A.zincir([(x, .0960 - 24 * x * x, zz(x)) for x in (-.024, -.016, -.008, 0, .008, .016, .024)], [.0008, .0011, .0014, .0014, .0014, .0011, .0008], .0035, sub=True)
        if c['yas']:
            for s in SX:
                A.zincir([(s * .0175, .092, -.034), (s * .029, .081, -.050), (s * .031, .073, -.066)], [.002, .0026, .001], .008, sub=True)
                A.zincir([(s * .020, .083, -.0175), (s * .034, .081, -.0205), (s * .046, .070, -.016)], [.0015, .002, .001], .006, sub=True)
        # goz kapaklari: goz yuvarini saran kabuk + badem aciklik
        for s in SX:
            A.elip((s * .034, .0625, .001), (.0193 * gz, .0193 * gz, .0193 * gz), .007)
        x, f, z = p.T
        for s in SX:
            m = np.flatnonzero((np.abs(x - s * .034) < .024) & (np.abs(z - .001) < .02) & (f > .062))
            if len(m):
                A.d[m] = smax(A.d[m], -acik(x[m], z[m], s, c), .0012)
        # boyun
        b = c['boyun']
        A.zincir([(0, -.030, -.21), (0, -.022, -.13), (0, -.012, -.05)], [.052 * b, .0475 * b, .050 * b], .03)
        return A.d * hs
    return fn


def acik(x, z, s, c):
    gz = c['goz']; t = np.clip((x - s * .034) * s / (.0165 * gz), -1.6, 1.6)
    kal = 1.0 if not c['disi'] else 1.12
    e = z - .001 - .0012 * t
    ust = .0088 * gz * kal * (1 - t * t) * (1 + .12 * t); alt = .0062 * gz * (1 - t * t)
    return np.maximum(e - ust, -alt - e)


def goz_sdf(c):
    def fn(P):
        p = yerel(P, c); A = Alan(p)
        for s in SX: A.elip((s * .034, .0625, .001), (.0170 * c['goz'],) * 3, 0)
        return A.d * c['hs']
    return fn


def goz_boya(c):
    I = hx(c['iris'])
    def fn(P, N):
        p = yerel(P, c); s = np.where(p[:, 0] > 0, 1, -1); q = p - np.stack([s * .034, s * 0 + .0625, s * 0 + .001], 1).astype(fl)
        x = q[:, 0] + s * .0006; z = q[:, 2] - .0006; r = np.hypot(x, z) / c['goz']
        C = duz(len(p), hx('#efe9e4')); C = kar(C, hx('#d8a99c'), sstep(.010, .0165, np.abs(x)) * .5)
        R = .0083
        ir = kar(duz(len(p), I * .55), I * 1.35, sstep(.003, .0068, r) * (.75 + .25 * np.sin(np.arctan2(z, x) * 23)))
        ir = kar(ir, I * .25, sstep(.0068, R, r)); C = kar(C, 0, 0 * r) * 1; C = C + (ir - C) * sstep(R + .0004, R - .0004, r)[:, None]
        C = kar(C, hx('#0a0808'), sstep(.0040, .0033, r))
        C = kar(C, hx('#ffffff'), sstep(.0020, .0013, np.hypot(x + .0028, z - .0032))); C = kar(C, hx('#ffffff'), .5 * sstep(.0013, .0007, np.hypot(x - .003, z + .003)))
        ust = .0088 * (1 - np.clip(q[:, 0] / .0165, -1, 1) ** 2); C = C * (.55 + .45 * sstep(.0, .0045, ust - q[:, 2]))[:, None]
        return C, np.full(len(p), .12, fl), 0
    return fn


def ten_boya(c):
    T, D = hx(c['ten']), hx(c['dudak'])
    def fn(P, N):
        p = yerel(P, c); x, f, z = p.T; ax = np.abs(x); C = duz(len(p), T)
        C = C * (1 + .035 * noise(p, 90, 3))[:, None]
        kir = T * np.array([1.02, .78, .74], fl)
        on = sstep(.03, .06, f)
        C = kar(C, kir, .55 * on * np.exp(-((ax - .042) / .019) ** 2 - ((z + .030) / .017) ** 2))
        C = kar(C, kir, .5 * np.exp(-(x / .013) ** 2 - ((z + .030) / .012) ** 2) * sstep(.085, .1, f))
        C = kar(C, kir, .5 * sstep(.072, .084, ax) * sstep(.03, .01, f) * sstep(-.06, -.03, z))
        C = kar(C, T * np.array([.84, .72, .70], fl), .6 * on * np.exp(-((ax - .034) / .020) ** 2 - ((z - .001) / .012) ** 2))
        if c['sakal']:
            s = sstep(-.030, -.050, z + .35 * np.maximum(ax - .05, 0) * -1) * sstep(-.135, -.11, z) * sstep(-.02, .02, f)
            s = np.maximum(s, .9 * on * np.exp(-(x / .03) ** 4 - ((z + .049) / .008) ** 2))
            C = kar(C, T * np.array([.52, .52, .56], fl), c['sakal'] * s * (.85 + .15 * noise(p, 200, 5, 16)))
        # dudak
        zz = -.0638 + (c['gulus'] + .35) * 10 * x * x; w = np.clip(1 - (ax / .0235) ** 2, 0, 1)
        u = (.0072 - .0022 * gauss(x, .004)) * w ** .7; a = .0100 * w ** .7
        m = sstep(.0012, -.0004, np.maximum(z - zz - u, zz - a - z)) * sstep(.06, .07, f) * sstep(.0245, .0225, ax)
        C = kar(C, D, m * .85); C = kar(C, D * .30, .9 * sstep(.0016, .0004, np.abs(z - zz)) * sstep(.0245, .0215, ax) * sstep(.06, .07, f))
        # burun deligi, kirpik cizgisi
        C = kar(C, T * .25, sstep(.0045, .0025, np.hypot(ax - .0062 * c['burun'], (z + .0405))) * sstep(.088, .092, f) * sstep(-.3, -.6, N[:, 2]))
        for s in SX:
            g = acik(x, z, s, c); t = (x - s * .034) * s / .0165; y = (f > .06) & (np.abs(x - s * .034) < .024)
            ust = z > .001 + .0012 * t
            C = kar(C, hx('#1c120e'), y * np.where(ust, sstep(.0026 if c['disi'] else .0019, .0008, g), .45 * sstep(.0012, .0003, g)))
            C = kar(C, T * np.array([.70, .56, .54], fl), y * ust * .55 * gauss(g - .0052, .0011) * sstep(1.3, .8, np.abs(t)))
        R = np.full(len(p), .55, fl) - .08 * m + .3 * gauss(z - zz, .0025) * (ax < .026) * on - .06 * np.exp(-(x / .02) ** 2) * on
        return C, R, 0
    return fn


def kabuk(c, bolge, kalin, k=.004):
    """ten ustune kabuk: bolge(p yerel)<0 olan yerde 'kalin' kalinlik"""
    t = ten_bas(c)
    def fn(P):
        p = yerel(P, c); kk = kalin(p) if callable(kalin) else kalin
        return smax(t(P) - kk * c['hs'], bolge(p) * c['hs'], k)
    return fn


def egri2(p, pts, rs):
    """x-z duzleminde egri uzakligi (|x| simetrik)"""
    x = np.abs(p[:, 0]); z = p[:, 2]; d = np.full(len(p), 1., fl)
    for i in range(len(pts) - 1):
        a, b = np.array(pts[i]), np.array(pts[i + 1]); ab = b - a; t = np.clip(((x - a[0]) * ab[0] + (z - a[1]) * ab[1]) / (ab @ ab), 0, 1)
        d = np.minimum(d, np.hypot(x - a[0] - t * ab[0], z - a[1] - t * ab[1]) - (rs[i] + (rs[i + 1] - rs[i]) * t))
    return d


def kas(c):
    kk = c['kas']; h = .0015 * c['disi']
    # ic uc disa gore yuksek: notr-sicak ifade (alcak ic uc, bas egilince catik kas gibi okunuyordu)
    pts = [(.0150, c['kasic']), (.026, .0290 + h), (.038, .0262 + h), (.050, .0170)]; rs = [.0026 * kk, .0034 * kk, .0028 * kk, .0010]
    return kabuk(c, lambda p: np.maximum(egri2(p, pts, rs), .05 - p[:, 1]), .0026 * min(kk, 1.3), .002)


def kil_boya(renk, renk2=None, purz=.62, f=1.):
    A = hx(renk); B = hx(renk2) if renk2 else A * 1.5 + .03
    def fn(P, N):
        q = P * np.array([1, 1, .18], fl); t = .5 + .5 * noise(q, 420 * f, 11) + .25 * noise(P, 45, 12)
        return kar(duz(len(P), A), B, t * .75), np.full(len(P), purz, fl), 0
    return fn


def kil_kabart(g=.0005, f=1.):
    return lambda P: g * noise(P * np.array([1, 1, .15], fl), 700 * f, 21)


def biyik(c, kalin=.0075, sark=0.):
    pts = [(.001, -.0465), (.012, -.0475), (.023, -.0535 - sark * .3), (.029, -.060 - sark)]
    rs = [.0052, .0062, .0050, .0018]
    return kabuk(c, lambda p: np.maximum(egri2(p, pts, rs), .06 - p[:, 1]), lambda p: kalin * (1 - .25 * gauss(p[:, 0], .003)), .006)


KM = V3(0, -.012, .030); KR = V3(.076, .095, .085)
def sac_cizgi(phi, on, yan, arka):
    """polar aci siniri (radyan): on 0, yan 90, arka 180"""
    a = np.abs(phi); return np.radians(np.interp(np.degrees(a), [0, 30, 50, 66, 100, 125, 180], [on, on + 1, on + 9, yan, yan + 6, arka - 4, arka]))


def sac_taban(c, on=56, yan=98, arka=128, kalin=.010, ust=.0):
    def b(p):
        q = p - KM; th = np.arctan2(np.hypot(q[:, 0], q[:, 1]), q[:, 2]); ph = np.arctan2(q[:, 0], q[:, 1])
        return (th - sac_cizgi(ph, on, yan, arka)) * .085
    return kabuk(c, b, lambda p: kalin + ust * sstep(.05, .11, p[:, 2]), .012)


def tutamlar(liste):
    """(phi,th0,th1,r0,r1,kalk,burgu) -> koni zincirleri (yerel)"""
    out = []
    for ph, t0, t1, r0, r1, kalk, bur, off in liste:
        pts, rs = [], []
        for t in np.linspace(0, 1, 5):
            th = math.radians(t0 + (t1 - t0) * t); a = math.radians(ph + bur * t * t)
            d = np.array([math.sin(th) * math.sin(a), math.sin(th) * math.cos(a), math.cos(th)])
            pts.append(KM + d * (KR + off + kalk * t * t)); rs.append(r0 + (r1 - r0) * t ** 1.5)
        out.append((pts, rs))
    return out


def sac(c, taban, tut, k=.005, ek=None):
    def fn(P):
        A = Alan(yerel(P, c), taban(P) / fl(c['hs']))
        for pts, rs in tut: A.zincir(pts, rs, k)
        if ek: ek(A)
        return A.d * c['hs']
    return fn


# ============================================================ GOVDE
TZ = [.90, .96, 1.02, 1.10, 1.20, 1.30, 1.37, 1.42, 1.47, 1.52]
def govde(c, off=0.):
    o = (c['omuz'] - .186); d = c['disi']
    a = np.array([.160, .155, .148, .150, .160, .167, .158, .125, .075, .055])
    b = np.array([.112, .106, .100, .102, .110, .114, .104, .085, .062, .052])
    m = np.array([-.008, -.004, 0, .002, .002, -.002, -.008, -.014, -.018, -.018])
    if d:
        a = np.array([.160, .146, .126, .124, .137, .146, .140, .110, .066, .047]); b = np.array([.108, .098, .088, .086, .094, .098, .092, .076, .055, .046])
    a = a * (np.array([c['kalca'], 1, c['bel'], c['bel'], 1, 1, 1, 1, 1, 1])) + np.array([0, 0, 0, 0, .5, 1, 1, .6, 0, 0]) * o
    gb = c['gobek']; b = b + gb * np.array([.3, .7, .95, 1, .7, .3, .1, 0, 0, 0]); m = m + gb * np.array([.2, .6, .9, .9, .55, .2, 0, 0, 0, 0]); a = a + gb * .5 * np.array([.3, .8, 1, 1, .6, .2, 0, 0, 0, 0])
    ox = c['omuz']; kl = c['kol']; pl = pelvis(c)
    def fn(P):
        D = loft(P, TZ, a, b, m, 2.35, .86, 1.535, .01); A = Alan(P, D)
        alt = np.flatnonzero(P[:, 2] < 1.06)
        if len(alt): A.d[alt] = smin(A.d[alt], pl(P[alt]) + .001, .015)
        for s in SX:
            A.zincir([(s * .045, -.022, 1.462), (s * (ox - .03), -.013, 1.408)], [.038, .043 * kl], .045)
            A.elip((s * ox, -.01, 1.40), (.044 * kl,) * 3, .03)
            if c['gogus']: A.elip((s * .058, .072, 1.265), (.052, c['gogus'], .050), .05)
        return A.d - fl(off)
    return fn


def kes(z0=None, z1=None, k=.006):
    def fn(P, d):
        if z0 is not None: d = smax(d, z0 - P[:, 2], k)
        if z1 is not None: d = smax(d, P[:, 2] - z1, k)
        return d
    return fn


def boyun_ac(P, d, r=.066, z=1.515, f=.012, k=.01, gen=.092):
    """yaka oyugu"""
    q = P - V3(0, f, z); q = q * V3(1, 1, .75); d = smax(d, r - np.linalg.norm(q, axis=1), k)
    return smax(d, P[:, 2] - 1.468 + .30 * P[:, 1] - 1.6 * np.maximum(np.hypot(P[:, 0], P[:, 1] + .01) - gen, 0), k)


def kirisik(P, A, z0, w, frek=26, faz=0, yon=0.):
    x, f, z = P.T; az = np.arctan2(x, f + 1e-4)
    n1 = noise(P, 16, int(faz * 10) + 40); n2 = noise(P, 30, int(faz * 10) + 60)
    return A * np.sin(6.283 * (z * frek * .85 + yon * f * frek) + 2.6 * np.sin(az + faz) + 2.0 * n1) * (.55 + .8 * n2) * np.exp(-((z - z0) / w) ** 2)


def govde_kiris(P, A=.003):
    x, f, z = P.T
    return kirisik(P, A, 1.04, .07, 17, .5) + A * .9 * noise(P * V3(1, 1, .6), 24, 77) + A * .8 * np.sin(95 * (z * .8 + np.abs(x) * .7)) * np.exp(-((np.abs(x) - .14) / .05) ** 2 - ((z - 1.29) / .06) ** 2)


# ============================================================ KOL / BACAK (sol; sag aynalanir)
def eklem(c):
    ox = c['omuz']; S = V3(ox, -.01, 1.40); E = S + V3(.27 * .115, .0, -.268); W = E + V3(.012, .030, -.243)
    return S, E, W


def ust_kol(c, off, kes_z=None, kir=.0025, kapali=True):
    S, E, W = eklem(c); k = c['kol']; M = (S + E) / 2
    def fn(P):
        A = Alan(P); A.zincir([S, M, E], [.0535 * k + off, .0465 * k + off, .0420 * k + off], .02)
        d = A.d + kirisik(P, kir, 1.19, .045, 30, 1.) * sstep(.045, .075, np.linalg.norm(P - E, axis=1)) + kirisik(P, kir * .8, 1.30, .05, 22, 2.) * sstep(.05, .09, np.linalg.norm(P - S, axis=1))
        if kes_z: d = smax(d, kes_z - P[:, 2], .006)
        return d
    return fn


def alt_kol(c, off, son=.86, kir=.0025, manset=.0, bol=.0):
    """son: kolun bilege gore bitis orani"""
    S, E, W = eklem(c); k = c['kol']; B = E + (W - E) * son; O = E + (W - E) * .3
    def fn(P):
        A = Alan(P); A.zincir([E, O, B], [.0410 * k + off, .0410 * k + off, .0325 * k + off + bol], .02)
        t = (P - E) @ (W - E) / float((W - E) @ (W - E))
        d = A.d + kirisik(P, kir, 1.06, .04, 30, 3.) * sstep(.045, .07, np.linalg.norm(P - E, axis=1)) + kirisik(P, kir, .955, .03, 34, 4.)
        if manset: d = np.where(t > son - manset, d + .0035 + .0012 * np.cos(np.arctan2(P[:, 0] - W[0], P[:, 1] - W[1]) * 26), d)
        return smax(d, (t - son - .02) * .245, .006)
    return fn


def el(c, kol_ten=False):
    S, E, W = eklem(c); d = (W - E) / np.linalg.norm(W - E); F = V3(0, 1, 0) - d * d[1]; F /= np.linalg.norm(F); X = np.cross(d, F)
    X = X if X[0] > 0 else -X; hs = .93 if c['disi'] else 1.02; k = c['kol']
    R = np.stack([X, F, d], 1).astype(fl); w = lambda x, f, l: W + (R @ V3(x, f, l)) * hs
    pr = []
    for i, (f, L, r) in enumerate([(.030, .068, .0090), (.0105, .076, .0094), (-.0095, .071, .0090), (-.028, .056, .0080)]):
        x, l = 0.0, .086 - .004 * abs(i - 1); pts = [w(x + .001, f * .9, l - .02), w(x, f, l)]; a = math.radians(10 + 4 * i)
        for j, o in enumerate((.42, .32, .26)):
            x -= math.sin(a) * L * o; l += math.cos(a) * L * o; f *= 1.015; pts.append(w(x, f, l)); a += math.radians(20)
        pr.append((pts, [r * hs * .95, r * hs, r * hs * .95, r * hs * .9, r * hs * .78]))
    bp = [w(0, .018, .018), w(-.006, .044, .048), w(-.012, .054, .076), w(-.018, .056, .100)]
    def fn(P):
        A = Alan(P)
        A.elip(w(0, .001, .050), (.0145 * hs, .040 * hs, .046 * hs), .0, R)
        A.elip(w(-.004, .024, .040), (.0145 * hs, .019 * hs, .030 * hs), .015, R)
        A.koni(W - d * .05, w(0, 0, .02), .0265 * k, .0225 * k, .02)
        if kol_ten: A.zincir([E, E + (W - E) * .28, W], [.0390 * k, .0400 * k, .0262 * k], .02)
        A.zincir(bp, [.0125 * hs, .0115 * hs, .0105 * hs, .0085 * hs], .008)
        for pts, rs in pr: A.zincir(pts, rs, .0035)
        return A.d
    tip = [q[0][-1] for q in pr] + [bp[-1]]; bog = [q[0][1] for q in pr]
    T = hx(c['ten'])
    def boya(P, N):
        C = duz(len(P), T) * (1 + .03 * noise(P, 60, 8))[:, None]; kir = T * V3(1.0, .76, .72)
        for q in bog: C = kar(C, kir, .35 * np.exp(-(np.linalg.norm(P - q, axis=1) / .012) ** 2))
        for i, q in enumerate(tip):
            C = kar(C, kir, .35 * np.exp(-(np.linalg.norm(P - q, axis=1) / .012) ** 2))
            m = sstep(.0085, .0070, np.linalg.norm(P - q, axis=1)) * sstep(.45, .7, N @ (X * .95 + d * .3 if i < 4 else F * .7 + X * .6 + d * .2))
            C = kar(C, hx(c.get('oje', '#edbfae')), m)
        return C, np.full(len(P), .55, fl), 0
    lo = np.minimum(W, E) - V3(.07, .07, .22) if not kol_ten else W - V3(.09, .09, .22)
    hi = W + V3(.05, .09, .04) if not kol_ten else E + V3(.07, .1, .06)
    return fn, boya, W - V3(.075, .06, .215), hi


HX, HZ, KZ, AZ = .092, .90, .49, .085
def pelvis(c, off=.0):
    b = c['bacak']; k = c['kalca']; gb = c['gobek']
    def fn(P):
        D = loft(P, [.80, .86, .90, .96, 1.02, 1.08], np.array([.150, .160, .164, .156, .148, .148]) * k, np.array([.095, .104, .108, .105, .100, .100]) + gb * .5, np.array([-.01, -.01, -.01, -.006, 0, 0]) + gb * .35, 2.4, .845, 1.045, .03); A = Alan(P, D + .004)
        for s in SX:
            A.elip((s * HX, 0, HZ), (.0855 * b,) * 3, .03); A.elip((s * .072 * k, -.042, .895), (.080 * k, .078 * k, .085), .03)
        return A.d - fl(off)
    return fn


def ust_bacak(c, off=0., kir=.003, dizr=.060):
    b = c['bacak']
    def fn(P):
        A = Alan(P); A.zincir([(HX, 0, HZ), (HX + .002, .004, .70), (HX, 0, KZ)], [.0875 * b + off, .074 * b + off, dizr * b + off], .03)
        d = A.d; e = np.linalg.norm(P - V3(HX, 0, KZ), axis=1); h = np.linalg.norm(P - V3(HX, 0, HZ), axis=1)
        return d + kirisik(P, kir, .585, .05, 22, 5.) * sstep(.06, .09, e) + kirisik(P, kir, .79, .05, 16, 6., .4) * sstep(.09, .13, h)
    return fn


def alt_bacak(c, off=0., bilek=.050, dizr=.060, son=.075, kir=.0032, manset=0):
    b = c['bacak']
    def fn(P):
        A = Alan(P); A.zincir([(HX, 0, KZ), (HX, -.012, .36), (HX, -.012, son)], [(dizr - .002) * b + off, .0565 * b + off, bilek + off], .03)
        e = np.linalg.norm(P - V3(HX, 0, KZ), axis=1)
        d = A.d + kirisik(P, kir, .41, .04, 24, 7.) * sstep(.06, .09, e) + kirisik(P, kir * 1.3, son + .065, .045, 24, 8.)
        if manset: d = np.where(P[:, 2] < son + manset, d + .006 + .0014 * np.cos(np.arctan2(P[:, 0] - HX, P[:, 1] + .012) * 30), d)
        return smax(d, son - P[:, 2], .006)
    return fn


def ayakkabi(c, tur='spor'):
    k = .92 if c['disi'] else 1.0; x0 = HX + .004; t = math.radians(6); ca, sa = math.cos(t), math.sin(t)
    def yer(P):
        x = P[:, 0] - x0; f = P[:, 1]; return np.stack([(x * ca - f * sa) / k, (x * sa + f * ca) / k, P[:, 2]], 1).astype(fl)
    topuk = .012 if tur == 'klasik' else 0; kal = .022 if tur == 'klasik' else .030
    def taban2(q, g=0.):
        x, f = q[:, 0], q[:, 1]; A = Alan(np.stack([x, f, 0 * x], 1)); u = .152 if tur == 'klasik' else .140
        A.zincir([(0, -.030, 0), (-.001, .03, 0), (.004, .105, 0), (.001, u, 0)], [.037 + g, .034 + g, .045 + g, (.032 if tur == 'klasik' else .038) + g], .02); return A.d
    def ust(P):
        q = yer(P); A = Alan(q)
        A.elip((0, -.022, .060), (.037, .044, .052), 0); A.koni((0, -.012, .095), (0, .02, .06), .041, .040, .03)
        A.koni((0, .02, .070), (.002, .105, .044), .036, .031, .03)
        A.elip((.003, .125, .036), (.042, .054, .030 if tur == 'klasik' else .034), .03)
        d = smax(A.d, taban2(q, -.001), .006); d = smax(d, .016 - q[:, 2], .003)
        d = smax(d, q[:, 2] - .102 - .05 * np.maximum(-q[:, 1], 0), .008)
        return d * k
    def alt(P):
        q = yer(P); d2 = taban2(q, .003 + .002 * (tur == 'spor')); z = q[:, 2]; bur = .010 * sstep(.10, .19, q[:, 1])
        d = smax(d2, np.abs(z - bur * .5 - kal / 2) - kal / 2, .007)
        if topuk: d = smax(d, -(np.maximum(np.abs(q[:, 1] - .045) - .030, z - .008)), .004)
        return d * k
    def bag(P):
        q = yer(P); A = Alan(q)
        for i in range(4):
            f = .034 + i * .020; z = .106 - .0135 * i - .0
            A.zincir([(-.024, f, z - .012), (-.010, f + .004, z - .001), (.010, f - .004, z - .001), (.024, f, z - .012)], [.0032] * 4, .001)
        return A.d * k
    return ust, alt, bag, yer


def kot_boya(r1, r2, diki='#c98f3c', yipranma=.6):
    A, B = hx(r1), hx(r2)
    def fn(P, N):
        x, f, z = P.T; ax = np.abs(x)
        y = yipranma * np.exp(-((f - .07) / .05) ** 2) * (np.exp(-((z - .68) / .13) ** 2) + .8 * np.exp(-((z - .44) / .07) ** 2)) + .12 * noise(P, 60, 31) + .10 * noise(P, 260, 32)
        C = kar(duz(len(P), A), B, y)
        d = np.abs(f + .004); yan = (N[:, 0] * np.sign(x) > .5) & (z < .93)
        C = kar(C, A * .55, yan * sstep(.0035, .0015, d)); C = kar(C, hx(diki), .8 * yan * sstep(.0018, .0006, np.abs(d - .006)) * (np.sin(z * 900) > -.4))
        return C, np.full(len(P), .82, fl), 0
    return fn


def pelvis_boya(ic, kemer=None, toka=True):
    """fermuar, cep, kemer cizgileri"""
    def fn(P, N):
        C, R, M = ic(P, N); x, f, z = P.T; ax = np.abs(x); on = f > .03; ko = C.mean(0) * .5
        C = kar(C, ko, on * .8 * sstep(.002, .0008, np.abs(x - .004)) * (z > .90) * (z < 1.0))
        C = kar(C, ko, on * .9 * sstep(.0028, .001, np.abs((z - .985) + (ax - .075) * -1.1 * (ax - .075 > 0) * 1 + (.0) )) * (ax > .075) * (ax < .13))
        cep = np.maximum(np.abs(ax - .075) - .045, np.maximum(z - .955, .865 + .25 * np.abs(ax - .075) - z)); C = kar(C, ko, (f < -.03) * .9 * sstep(.002, .0008, np.abs(cep)))
        M = np.zeros(len(P), fl); R = R * 1
        if kemer is not None:
            b = (z > .998) & (z < 1.032); C[b] = hx(kemer); R[b] = .4
            if toka:
                t = b & (f > .05) & (ax < .024) ; C[t] = hx('#c9c4b8'); R[t] = .28; M[t] = 1
                t = b & (f > .05) & (ax < .017) & (np.abs(z - 1.015) < .010); C[t] = hx(kemer); M[t] = 0; R[t] = .4
        return C, R, M
    return fn


def duz_boya(renk, purz=.85, dal=.05, olc=40, ek=None, met=0.):
    A = hx(renk)
    def fn(P, N):
        C = duz(len(P), A) * (1 + dal * noise(P, olc, 51) + dal * .3 * noise(P, 300, 52, 20))[:, None]; R = np.full(len(P), purz, fl); M = np.full(len(P), met, fl)
        if ek: C, R, M = ek(P, N, C, R, M)
        return C, R, M
    return fn


def ayak_katman(c, L, renk, taban, bagr, tur='spor', serit=None, burunr=None):
    u, a, b, yer = ayakkabi(c, tur)
    def ek(P, N, C, R, M):
        q = yer(P); x, f, z = q.T; koyu = hx(renk) * .55
        if tur == 'spor':
            dil = (np.abs(x) < .021) & (f > .018) & (f < .108) & (z > .05); C[dil] = C[dil] * .75
            C = kar(C, koyu, .9 * sstep(.003, .001, np.abs(np.abs(x) - .0225)) * (f > .015) * (f < .108) * (z > .05))
            if burunr: C = kar(C, hx(burunr), sstep(.128, .131, f + .2 * np.abs(x)))
            C = kar(C, koyu, .7 * sstep(.0025, .001, np.abs(f + .2 * np.abs(x) - .1295)))
            if serit: C = kar(C, hx(serit), sstep(.0075, .006, np.abs((f - .025) - (z - .062) * .9)) * (np.abs(x) > .024) * (z > .034) * (z < .085))
            C = kar(C, koyu, .8 * sstep(.003, .001, np.abs(z - .088)) * (f < .02))
        else:
            C = kar(C, koyu, .9 * sstep(.0022, .0008, np.abs(f + .35 * np.abs(x) - .118)))
        return C, R, M
    lo, hi = V3(HX - .07, -.09, -.01), V3(HX + .09, .21, .135)
    L += [Katman('AltBacakSol', u, lo, hi, .0035, 620, duz_boya(renk, .6 if tur == 'spor' else .3, .03, 60, ek), ad='ayakkabi'),
          Katman('AltBacakSol', a, lo, hi, .0035, 380, duz_boya(taban, .7, .02, ek=(lambda P, N, C, R, M: (kar(C, hx(taban) * .6, .8 * sstep(.0016, .0006, np.abs(P[:, 2] - .019))), R, M)) if tur == 'spor' else None), ad='taban'),
          Katman('AltBacakSol', b, V3(HX - .05, .0, .04), V3(HX + .06, .14, .125), .002, 260, duz_boya(bagr, .8), gizle=[u], pay=.002, ad='bagcik')]
    return u


def bacak_katman(c, L, boya, pboya=None, off=0., bilek=.050, manset=0, son=.075, dizr=.060, gizle=()):
    p, u, a = pelvis(c, off), ust_bacak(c, off, dizr=dizr), alt_bacak(c, off, bilek, dizr, son, manset=manset)
    L += [Katman('Kalca', p, V3(-.21, -.20, .78), V3(.21, .22, 1.07), .006, 700, pboya or boya, gizle=gizle, pay=.012, ad='pelvis'),
          Katman('UstBacakSol', u, V3(-.02, -.12, .40), V3(.21, .13, 1.02), .005, 620, boya, ad='but'),
          Katman('AltBacakSol', a, V3(-.0, -.11, .05), V3(.19, .12, .58), .005, 560, boya, ad='paca')]


def kol_katman(c, L, boya, off, kir=.0025, manset=.0, bol=.0, son=.88):
    S, E, W = eklem(c); u, a = ust_kol(c, off, kir=kir), alt_kol(c, off, son, kir, manset, bol)
    L += [Katman('UstKolSol', u, E - V3(.13, .1, .08), S + V3(.12, .1, .09), .005, 520, boya, ad='yen ust'),
          Katman('AltKolSol', a, V3(E[0], 0, W[2]) - V3(.08, .09, .03), E + V3(.10, .12, .08), .004, 480, boya, ad='yen alt')]
    h, hb, lo, hi = el(c); L += [Katman('AltKolSol', h, lo, hi, .0022, 900, hb, gizle=[a], pay=.006, uv=1.5, ad='el')]


def govde_k(fn, boya, ucgen=1500, gizle=(), res=.005, lo=(-.27, -.24, .90), hi=(.27, .26, 1.56), kabart=None, ad='', pay=.006, uv=1.):
    return Katman('Govde', fn, V3(*lo), V3(*hi), res, ucgen, boya, gizle, kabart, uv, pay, ad)


def dekolte(c, gizle):
    g = govde(c, 0.); b = c['boyun']
    def fn(P):
        A = Alan(P, smax(smax(g(P), P[:, 2] - 1.448, .02), 1.33 - P[:, 2], .005)); A.zincir([(0, -.022, 1.42), (0, -.016, 1.49)], [.050 * b, .0445 * b], .03); return smax(A.d, P[:, 2] - 1.485, .004)
    return govde_k(fn, duz_boya(c['ten'], .55, .02), 260, gizle, .005, (-.13, -.13, 1.32), (.13, .13, 1.52), ad='dekolte', pay=.004)


def yaka(c, off, ac, r0=.104, uc=.050, yuk=1.482, oy=.064):
    """giysinin ustune yatan devrik yaka; ucu onde asagi iner"""
    G = govde(c, off)
    def fn(P):
        x, f, z = P.T; ff = f + .010; rr = np.hypot(x, ff); on = np.clip(ff / (rr + 1e-5), 0, 1)
        q = rr + .55 * (1.46 - z); d = smax(G(P), q - r0 - uc * on ** 2, .004)
        A = Alan(P, d); A.simit((0, -.012, 1.462), oy + .010, .010, .012, rot(14), oran=1.06); d = A.d
        t = (P - V3(0, .010, 1.52)) * V3(1, 1, .75); d = smax(d, oy - np.linalg.norm(t, axis=1), .004); d = smax(d, z - yuk + .30 * f, .004)
        return smax(d, np.where(f > 0, (ac(z) if callable(ac) else ac) - np.abs(x), -1), .004)
    return fn


def bas_katman(c, L, ek_gizle=(), ucgen=2900):
    t = ten_bas(c); s = c['hs']
    L += [Katman('Kafa', t, HO + V3(-.105, -.125, -.20) * s, HO + V3(.105, .125, .13) * s, .0022, ucgen, ten_boya(c), list(ek_gizle), uv=1.5, pay=.003, ad='ten'),
          Katman('Kafa', goz_sdf(c), HO + V3(-.06, .04, -.025) * s, HO + V3(.06, .09, .027) * s, .0014, 420, goz_boya(c), [t], uv=1.9, pay=.0022, ad='goz'),
          Katman('Kafa', kas(c), HO + V3(-.06, .045, .005) * s, HO + V3(.06, .1, .04) * s, .0012, 260, kil_boya(c['kasr'], f=1.4), [t], kil_kabart(.0003), 1.3, .001, ad='kas')]


def sac_katman(sdf, renk, ucgen=2200, renk2=None, purz=.62, lo=(-.12, -.15, -.10), hi=(.12, .14, .165), c=None, boya=None, res=.0028, kab=.0005):
    s = c['hs']; return Katman('Kafa', sdf, HO + V3(*lo) * s, HO + V3(*hi) * s, res, ucgen, boya or kil_boya(renk, renk2, purz), [ten_bas(c)], kil_kabart(kab), 1., .003, ad='sac')


def fermuar_boya(ic, acik_fn, renk='#c8c8cc'):
    def fn(P, N):
        C, R, M = ic(P, N); M = np.zeros(len(P), fl) + M; e = np.abs(np.abs(P[:, 0]) - acik_fn(P[:, 2]) - .004); m = (e < .0035) & (P[:, 1] > .02) & (P[:, 2] < 1.42)
        C[m] = hx(renk) * (.7 + .3 * (np.sin(P[m, 2] * 1400) > 0))[:, None]; R[m] = .35; M[m] = 1; return C, R, M
    return fn


# ============================================================ KARAKTERLER
def insan_1():
    """Ogrenci: kirmizi kapusonlu, lacivert canta, daginik kahverengi sac"""
    c = dict(ORT, boy=1.70, hs=1.07, ten='#e8b48f', iris='#4d6b3a', kasr='#3c2414', cene=.92, yanak=1.04, goz=1.06, kol=.94, bacak=.95, bel=.96, omuz=.178, dudak='#c4766a')
    r = np.random.RandomState(4); K = []
    ls = [(p + r.uniform(-7, 7), 12 + r.uniform(-6, 6), 70 + r.uniform(-4, 8), .017, .0065, r.uniform(.008, .017), r.uniform(-25, 30), .008) for p in range(-64, 70, 16)]
    ls += [(p + r.uniform(-8, 8), 20, 88 + r.uniform(-6, 12), .016, .006, r.uniform(.006, .018), r.uniform(-20, 20), .006) for p in list(range(75, 290, 21))]
    ls += [(p + r.uniform(-8, 8), 60, 122 + r.uniform(-6, 8), .014, .005, r.uniform(.002, .010), r.uniform(-15, 15), .003) for p in range(105, 262, 18)]
    ls += [(p, 2, 38 + r.uniform(0, 14), .015, .005, r.uniform(.016, .030), 30, .010) for p in range(0, 360, 45)]
    S = sac(c, sac_taban(c, 58, 98, 126, .011, .004), tutamlar(ls), .010); bas_katman(c, K, [S]); K.append(sac_katman(S, '#3d2413', 2700, '#6b4326', c=c))
    B = []; G = govde(c, .017); kr = '#b8322f'
    bnt = lambda z: np.sin
    def hood(P):
        d = G(P) + govde_kiris(P, .0035); x, f, z = P.T; az = np.arctan2(x, f)
        rb = sstep(1.005, .998, z); d = d + rb * (.007 + .0013 * np.cos(az * 60)); d = smax(d, .935 - z, .008)
        cep = np.maximum(np.maximum(np.abs(x) - .115 + np.maximum(z - 1.055, 0) * .75, z - 1.150), 1.015 - z)
        d = np.where(f > 0, smin(d, smax(d - .007, cep, .004), .002), d)
        d = boyun_ac(P, d, .070, 1.525, .022)
        A = Alan(P, d)
        A.simit((0, -.030, 1.466), .082, .023, .012, rot(-15), oran=1.06)
        A.elip((0, -.112, 1.445), (.104, .046, .072), .03, rot(-14)); A.elip((0, -.088, 1.515), (.058, .036, .030), .015, rot(-20), sub=True)
        return A.d
    def bip(P):
        A = Alan(P)
        for s in SX: A.zincir([(s * .034, .070, 1.440), (s * .038, .108, 1.395), (s * .040, .122, 1.33), (s * .041, .1275, 1.285)], [.0032, .0032, .0032, .0045], .001)
        return A.d
    def askı(P):
        x, f, z = P.T; d = G(P) + govde_kiris(P, .0035); y = np.abs(np.abs(x) - .112 - .10 * (z - 1.3) - 3.2 * np.maximum(1.235 - z, 0) ** 1.6) - .021
        d = smax(np.maximum(d - .010, -d - .004), y, .004); return smax(d, 1.10 - z, .005)
    def canta(P):
        A = Alan(P); A.kutu((0, -.190, 1.215), (.142, .072, .195), .055, 0, rot(4)); A.kutu((0, -.257, 1.140), (.108, .034, .095), .026, .006, rot(4))
        A.simit((0, -.155, 1.415), .026, .006, .004, rot(0, 90)); return A.d + .0025 * noise(P, 22, 9)
    def canta_b(P, N, C, R, M):
        x, f, z = P.T; C[:] = C * 1
        e = np.abs(z - 1.27 - .06 * np.cos(np.clip(x / .14, -1, 1) * 1.5)); m = (e < .004) & (f < -.2); C[m] = hx('#c9b27a'); M[m] = 1; R[m] = .4
        m = (np.abs(z - 1.202) < .0035) & (f < -.255) & (np.abs(x) < .09); C[m] = hx('#c9b27a'); M[m] = 1; R[m] = .4
        m = np.hypot(x - .05, z - 1.11) < .018; C[m & (f < -.24)] = hx('#f2c230'); m = np.hypot(x - .05, z - 1.11) < .011; C[m & (f < -.24)] = hx('#e2574c')
        return C, R, M
    def kr_ek(P, N, C, R, M):
        x, f, z = P.T; e = np.abs(np.abs(x) - .115 + np.maximum(z - 1.055, 0) * .75); C = kar(C, hx(kr) * .55, .7 * (f > .05) * (z > 1.015) * (z < 1.15) * sstep(.0035, .001, np.abs(e - .006)))
        return C, R, M
    kb = duz_boya(kr, .9, .04, 35, kr_ek)
    B += [govde_k(hood, kb, 2100, [canta], ad='kapuson', pay=.010), govde_k(bip, duz_boya('#efe6da', .8), 200, [hood], .002, (-.06, .04, 1.26), (.06, .15, 1.46), ad='bagcik', pay=.002),
          govde_k(askı, duz_boya('#1c2740', .75, .05), 700, [hood], .004, ad='aski', pay=.002), govde_k(canta, duz_boya('#26365c', .8, .06, 30, canta_b), 900, [hood], .006, (-.17, -.31, 1.0), (.17, -.06, 1.48), ad='canta', pay=.012), dekolte(c, [hood])]
    kol_katman(c, B, duz_boya(kr, .9, .04, 35), .013, .0032, .20, .004)
    j = kot_boya('#2f4a73', '#7f9dc0'); bacak_katman(c, B, j, pelvis_boya(j), gizle=[hood]); ayak_katman(c, B, '#f0eee9', '#fbfaf6', '#f7f4ee', serit='#b8322f', burunr='#f7f5f0')
    return c, K, B


def deri(renk, purz=.36):
    return duz_boya(renk, purz, .10, 25)


def insan_2():
    """Mahalle abisi: geriye taranmis siyah sac, biyik, deri ceket"""
    c = dict(ORT, boy=1.80, ten='#cf9870', iris='#3a2415', kasr='#17110e', kas=1.35, kasic=.0250, cene=1.14, burun=1.15, sakal=.55, goz=.97, kol=1.10, bacak=1.03, omuz=.196, gobek=.022, bel=1.06, boyun=1.12, dudak='#a35f50', gulus=.8)
    r = np.random.RandomState(2); K = []
    ls = [(p, 57 - abs(p) * .10, -58 + r.uniform(-5, 5), .0125, .009, .002, 0, .0015 + .004 * (abs(p) > 40)) for p in range(-60, 61, 11)]
    ls += [(s * (78 + 13 * i), 62 + 4 * i, 104 + 5 * i, .012, .007, .002, s * 22, .004) for i in range(8) for s in SX]
    S = sac(c, sac_taban(c, 57, 100, 128, .009, .004), tutamlar(ls), .009); by = biyik(c, .0085, .006)
    bas_katman(c, K, [S]); K += [sac_katman(S, '#15110f', 2300, '#3a322c', .48, c=c), sac_katman(by, '#17110e', 420, '#3a2c24', .5, (-.045, .05, -.085), (.045, .125, -.03), c, res=.0014)]
    B = []; Gi = govde(c, .006); G = govde(c, .024)
    ac = lambda z: .030 + .075 * sstep(1.02, 1.40, z)
    def gomlek(P):
        x, f, z = P.T; d = Gi(P) + govde_kiris(P, .002); v = np.where(f > 0, -.005 + .55 * np.maximum(z - 1.375, 0) - np.abs(x), -1)
        d = boyun_ac(P, d, .060, 1.525, .012); d = smax(d, v, .004); return smax(d, .955 - z, .004)
    def ceket(P):
        x, f, z = P.T; d = G(P) + govde_kiris(P, .0035); d = d + .005 * sstep(.985, .978, z)
        d = boyun_ac(P, d, .078, 1.52, .015); d = smax(d, np.where(f > 0, ac(z) - np.abs(x), -1), .005); return smax(d, .930 - z, .006)
    def cek_ek(P, N, C, R, M):
        x, f, z = P.T; ax = np.abs(x); k = hx('#0b0a0a')
        for e in (np.abs(z - .982), np.abs(z - 1.325 + .12 * (ax - .1))): C = kar(C, k, .9 * sstep(.003, .001, e))
        m = (np.abs((z - 1.075) - (ax - .125) * 1.5) < .0035) & (np.abs(ax - .125) < .032) & (f > 0); C[m] = hx('#c4c4c8'); M[m] = 1; R[m] = .3
        return C, R, M
    der = deri('#2a221f'); cb = duz_boya('#2a221f', .36, .10, 25, cek_ek)
    def gb(P, N, C, R, M):
        x, f, z = P.T; C = kar(C, C * .8, .8 * sstep(.0025, .001, np.abs(np.abs(x) - .013)) * (f > .05) * (z < 1.38))
        m = (np.hypot(x, (z * 100 % 8.5 - 4) / 100) < .0052) & (f > .05) & (z < 1.37); C[m] = hx('#7d7468'); return C, R, M
    B += [govde_k(ceket, fermuar_boya(cb, ac), 1800, [gomlek], .005, ad='ceket', pay=.004), govde_k(gomlek, duz_boya('#e9e4d8', .8, .02, 30, gb), 600, [ceket], ad='gomlek', pay=.003),
          govde_k(yaka(c, .031, lambda z: ac(z) - .010, .128, .062, 1.492, .072), der, 650, [ceket], .004, (-.18, -.17, 1.25), (.18, .2, 1.54), ad='ceket yaka', pay=.003),
          govde_k(yaka(c, .012, lambda z: .010 + .55 * np.maximum(z - 1.375, 0), .098, .055, 1.490, .058), duz_boya('#f1ede3', .8, .02), 320, [gomlek], .004, (-.16, -.15, 1.28), (.16, .19, 1.54), ad='gomlek yaka', pay=.002), dekolte(c, [gomlek])]
    def zin(P):
        A = Alan(P); pts = [(.062 * math.sin(a), .058 * math.cos(a) + .018 + .012 * max(math.cos(a), 0), 1.452 - .040 * max(math.cos(a), 0) ** 2) for a in np.linspace(-1.5, 1.5, 15)]; A.zincir(pts, [.0024] * 15, .001); return A.d
    B.append(govde_k(zin, duz_boya('#d9b24a', .28, .02, met=1.), 180, [gomlek], .0018, (-.08, .0, 1.38), (.08, .11, 1.48), ad='zincir', pay=.002))
    kol_katman(c, B, der, .016, .0038, .10, .003, .93)
    j = kot_boya('#232c3d', '#4a5a76', '#8a6a35', .5); bacak_katman(c, B, j, pelvis_boya(j, '#3a2415'), gizle=[ceket]); ayak_katman(c, B, '#3b2417', '#1d1613', '#2a1a11', 'klasik')
    return c, K, B


SIM = [(.012, .055), (-.030, -.006), (-.004, -.006), (-.014, -.055), (.032, .012), (.005, .012)]
def insan_3():
    """Rekabetci oyuncu: takim formasi, boynunda kulaklik, kisa yanli siyah sac, gozluk"""
    c = dict(ORT, boy=1.76, ten='#d9a27a', iris='#2e2018', kasr='#15100e', kas=1.1, cene=1.0, kol=.95, bacak=.98, bel=.96, omuz=.182, yanak=.95, dudak='#b06a5c', gulus=.6)
    r = np.random.RandomState(8); K = []
    ls = [(p + r.uniform(-6, 6), 8, 56 + r.uniform(-4, 6), .017, .007, r.uniform(.014, .024), r.uniform(-10, 34), .010) for p in range(-72, 80, 15)]
    ls += [(p + r.uniform(-6, 6), 6, 54 + r.uniform(-6, 6), .017, .009, r.uniform(.006, .012), 18, .010) for p in range(85, 280, 20)]
    T = ten_bas(c); tb = sac_taban(c, 57, 100, 126, .0035); us = sac_taban(c, 57, 58, 66, .014, .006)
    S = sac(c, us, tutamlar(ls), .010); bas_katman(c, K, [S])
    K += [sac_katman(S, '#16120f', 2300, '#3b302a', .62, c=c), sac_katman(tb, '#3a2d25', 500, '#4d3d33', .8, c=c, res=.003, kab=.0002)]
    K[-1].gizle = [T, S]; K[-1].pay = .0012
    B = []; G = govde(c, .010); Y, N1, N2 = hx('#25d07a'), hx('#14181f'), hx('#2b323d')
    def forma(P):
        x, f, z = P.T; d = G(P) + govde_kiris(P, .003); v = np.where(f > 0, .75 * (z - 1.405) - np.abs(x), -1)
        d = boyun_ac(P, d, .063, 1.52, .012, .006); d = smax(d, .925 - z, .006); return smax(d, v, .005)
    def desen(P, N, C, R, M):
        x, f, z = P.T; ax = np.abs(x); C = duz(len(P), N1) * (1 + .04 * noise(P, 60, 3))[:, None]
        t = z - .55 * ax - .02 * (np.sin(P[:, 1] * 9)); C = kar(C, Y, sstep(1.075, 1.071, t)); C = kar(C, N2, (np.abs(t - 1.098) < .010) * 1.); C = kar(C, Y, (np.abs(t - 1.122) < .003) * 1.)
        C = kar(C, hx('#e9f3ee'), poli(x * 1.05, z - 1.265, SIM) & (f > .03)); bk = (f < -.03) & (np.maximum(np.abs(x) - .06, np.abs(z - 1.25) - .055) < 0)
        h = lambda x0, w, z0, hh: bk & (np.abs(x - x0) < w) & (np.abs(z - z0) < hh)
        for x0 in (.032, -.032):
            C[h(x0, .022, 1.25, .05) & ~h(x0, .011, 1.25, .038) & ((x0 > 0) | (z > 1.288) | (x < -.043))] = hx('#e9f3ee')
        C = kar(C, Y, (f > 0) * sstep(.012, .009, np.abs(.75 * (z - 1.405) - ax)) * (z > 1.39)); C = kar(C, Y, (z < .937) * 1.)
        return C, R, M
    fb = duz_boya('#14181f', .55, .03, 40, desen)
    def kulak(P):
        A = Alan(P); C0 = V3(0, -.016, 1.492); Rm = rot(-7); pts = [C0 + Rm @ V3(.090 * math.sin(a), .090 * math.cos(a), 0) for a in np.linspace(math.radians(52), math.radians(308), 17)]
        A.zincir(pts, [.0085] * 17, .003)
        for s in SX:
            p = C0 + Rm @ V3(s * .078, .068, -.006); R = rot(0, 90) ; R = (rot(12, 0, s * -48) @ R).astype(fl)
            def disk(q, p=p, R=R):
                l = (q - p) @ R; e = np.stack([np.hypot(l[:, 0], l[:, 1]) - .034, np.abs(l[:, 2]) - .015], 1) + .007; return np.linalg.norm(np.maximum(e, 0), axis=1) + np.minimum(e.max(1), 0) - .007
            A._uy(p - .045, p + .045, .004, disk, False)
        return A.d
    def kub(P, N, C, R, M):
        C0 = V3(0, -.016, 1.492); Rm = rot(-7)
        for s in SX:
            p = C0 + Rm @ V3(s * .078, .068, -.006); R2 = (rot(12, 0, s * -48) @ rot(0, 90)).astype(fl); l = (P - p) @ R2; rr = np.hypot(l[:, 0], l[:, 1]); ic = rr < .04
            C[ic & (np.abs(l[:, 2]) > .0135) & (np.abs(rr - .021) < .0028)] = Y; C[ic & (np.abs(l[:, 2]) < .0035) & (rr > .03)] = hx('#3b424d')
        return C, R, M
    B += [govde_k(forma, fb, 1700, ad='forma'), govde_k(kulak, duz_boya('#1b1e24', .4, .02, ek=kub), 1000, [forma], .003, (-.14, -.14, 1.40), (.14, .12, 1.53), ad='kulaklik', uv=1.3), dekolte(c, [forma])]
    Sx, E, W = eklem(c); uk = ust_kol(c, .010, 1.225, .003); ic = ust_kol(c, -.003, kir=0)
    def kolb(P, N, C, R, M):
        z = P[:, 2]; C = kar(C, Y, (z < 1.243) * 1.); C = kar(C, Y, (np.abs(z - 1.262) < .003) * 1.); return C, R, M
    h, hb, lo, hi = el(c, True)
    B += [Katman('UstKolSol', uk, E - V3(.13, .1, -.06), Sx + V3(.12, .1, .09), .005, 520, duz_boya('#14181f', .55, .03, 40, kolb), ad='yen'),
          Katman('UstKolSol', ic, E - V3(.1, .08, .07), Sx + V3(.1, .08, .07), .005, 260, duz_boya(c['ten'], .55, .02), [uk], ad='kol ten'),
          Katman('AltKolSol', h, lo, hi, .0026, 1300, hb, uv=1.4, ad='el')]
    def bnd(P): t = (P - E) @ (W - E) / float((W - E) @ (W - E)); return smax(h(P) - .0035, np.abs(t - .90) * .245 - .016, .004)
    B.append(Katman('AltKolSol', bnd, W - V3(.05, .06, .03), W + V3(.05, .05, .08), .003, 160, duz_boya('#25d07a', .85), [h], ad='bileklik', pay=.002))
    j = duz_boya('#6d747e', .92, .05, 30, lambda P, N, C, R, M: (kar(kar(C, hx('#e9f3ee'), (np.abs(P[:, 1] + .004) < .008) * (np.abs(P[:, 0]) > .1) * (P[:, 2] < .93)), hx('#4c525b'), .8 * sstep(.003, .001, np.abs(np.abs(P[:, 1] + .004) - .010)) * (np.abs(P[:, 0]) > .1) * (P[:, 2] < .93)), R, M))
    bacak_katman(c, B, j, duz_boya('#6d747e', .92, .05, 30), .003, .046, .055, .085, gizle=[forma]); ayak_katman(c, B, '#1c2129', '#e8ece9', '#25d07a', serit='#25d07a')
    return c, K, B


def insan_4():
    """Yayinci heveslisi: turkuazdan pembeye kabarik sac, lila sweatshirt"""
    c = dict(ORT, boy=1.72, hs=1.06, ten='#f0c3a4', iris='#3f7fa6', kasr='#4a3550', kas=.95, cene=.90, kol=.92, bacak=.92, bel=.94, omuz=.176, goz=1.07, burun=.94, dudak='#cf7f7c', gulus=1.2, boyun=.93)
    r = np.random.RandomState(14); K = []
    ls = [(p + r.uniform(-5, 5), 6, 76 + r.uniform(-5, 7), .021, .009, r.uniform(.010, .020), 38 + r.uniform(-8, 8), .013) for p in range(-80, 60, 14)]
    ls += [(p + r.uniform(-6, 6), 25, 108 + r.uniform(-6, 10), .022, .010, r.uniform(.010, .020), r.uniform(-14, 14), .012) for p in range(72, 292, 17)]
    ls += [(p + r.uniform(-6, 6), 60, 136 + r.uniform(-6, 8), .019, .009, r.uniform(.006, .020), r.uniform(-14, 14), .006) for p in range(100, 264, 15)]
    ls += [(p, 0, 40, .018, .008, .026, 30, .016) for p in range(0, 360, 40)]
    S = sac(c, sac_taban(c, 58, 102, 132, .014, .008), tutamlar(ls), .013)
    def sb(P, N):
        z = yerel(P, c)[:, 2] + .012 * noise(P, 60, 7); q = P * V3(1, 1, .18); t = .5 + .5 * noise(q, 420, 11)
        C = kar(duz(len(P), hx('#ff5fae')), hx('#26c6d6'), sstep(.015, .085, z)); C = kar(C * .62, C * 1.12, t); return np.clip(C, 0, 1), np.full(len(P), .6, fl), 0
    bas_katman(c, K, [S]); K.append(sac_katman(S, '#26c6d6', 3000, c=c, boya=sb, lo=(-.135, -.16, -.12), hi=(.135, .15, .175)))
    def kupe(P):
        A = Alan(yerel(P, c)); A.simit((.084, -.006, -.038), .0065, .0014, .0, rot(0, 90, 20)); return A.d * c['hs']
    K.append(Katman('Kafa', kupe, HO + V3(.07, -.025, -.055), HO + V3(.105, .015, -.025), .0011, 120, duz_boya('#e8e8ee', .2, 0, met=1.), ad='kupe'))
    B = []; G = govde(c, .024); L1 = '#8f6bd1'
    def sweat(P):
        x, f, z = P.T; d = G(P) + govde_kiris(P, .0045); az = np.arctan2(x, f); d = d + sstep(.985, .978, z) * (.010 + .0013 * np.cos(az * 60)); d = smax(d, .920 - z, .008)
        d = boyun_ac(P, d, .066, 1.522, .012, gen=.122); A = Alan(P, d); A.simit((0, -.006, 1.470), .068, .0105, .004, rot(-13), oran=1.12); return A.d
    def sek(P, N, C, R, M):
        x, f, z = P.T; on = f > .03; y = hx('#ffd23f'); q = [(a * 1.35, b * 1.35) for a, b in SIM]; q2 = [(a * 1.75 , b * 1.62) for a, b in SIM]
        rr = np.hypot(x, z - 1.235); m = on & (rr < .088); C[m] = hx('#33265c'); C[on & (np.abs(rr - .088) < .004)] = hx('#26c6d6'); C[on & poli(x, z - 1.235, q2)] = hx('#ff5fae'); C[on & poli(x, z - 1.235, q)] = y
        C = kar(C, hx('#33265c'), (np.abs(z - .990) < .0025) * .8); return C, R, M
    B += [govde_k(sweat, duz_boya(L1, .92, .04, 35, sek), 1900, ad='sweat'), dekolte(c, [sweat])]
    kol_katman(c, B, duz_boya(L1, .92, .04, 35, lambda P, N, C, R, M: (kar(kar(C, hx('#26c6d6'), (np.abs(P[:, 2] - 1.27) < .012) * 1.), hx('#ff5fae'), (np.abs(P[:, 2] - 1.243) < .012) * 1.), R, M)), .020, .0042, .17, .008)
    j = duz_boya('#e9e2d6', .88, .03, 30, lambda P, N, C, R, M: (kar(C, hx('#b8ad9b'), .8 * sstep(.003, .001, np.abs(P[:, 1] + .004)) * (np.abs(P[:, 0]) > .1) * (P[:, 2] < .93)), R, M))
    bacak_katman(c, B, j, pelvis_boya(j), .002, .052, gizle=[sweat]); ayak_katman(c, B, '#ffcf3a', '#ffffff', '#ffffff', serit='#8f6bd1', burunr='#ffffff')
    return c, K, B


def insan_5():
    """Emekli amca: kasket, gozluk, kir biyik, orgu yelek"""
    c = dict(ORT, boy=1.66, hs=1.06, ten='#dba383', iris='#5b6f7c', kasr='#a8a39c', kas=1.45, cene=1.08, burun=1.24, yanak=1.10, yas=1., goz=.95, kol=1.0, bacak=1.02, omuz=.180, gobek=.040, bel=1.06, boyun=1.04, dudak='#b27061', gulus=1.1)
    K = []; S = sac_taban(c, 40, 101, 126, .0085); by = biyik(c, .0100, .002)
    Rk = rot(-7)
    def kask(P):
        p = yerel(P, c); A = Alan(p); A.elip((0, -.004, .072), (.0935, .116, .050), 0, Rk); A.elip((0, .022, .098), (.080, .092, .032), .03, rot(-14))
        d = smax(A.d, .046 - .10 * p[:, 1] * 1.0 - p[:, 2], .008); A.d = d
        A.elip((0, .098, .050), (.066, .052, .0065), .006, rot(-17)); A.elip((0, .0, .128), (.010, .010, .006), .003)
        ph = np.arctan2(p[:, 0], p[:, 1]); return (A.d + .0012 * np.abs(np.cos(ph * 4)) * sstep(.06, .09, p[:, 2])) * c['hs']
    def kaskb(P, N, C, R, M):
        p = yerel(P, c); ph = np.arctan2(p[:, 0], p[:, 1]); C = C * (1 + .13 * noise(P, 700, 71, 24) + .09 * noise(P, 260, 72, 16))[:, None]
        C = kar(C, hx('#3d352d'), .6 * (np.abs(np.cos(ph * 4)) < .05) * (p[:, 2] > .075)); return C, R, M
    def gozluk(P):
        A = Alan(yerel(P, c))
        for s in SX:
            pts = [(s * (.034 + .0225 * math.copysign(abs(math.cos(a)) ** .8, math.cos(a))), .0925 - .012 * max(0, math.cos(a)) ** 2, -.001 + .0185 * math.copysign(abs(math.sin(a)) ** .85, math.sin(a))) for a in np.linspace(0, 6.2832, 21)]
            A.zincir(pts, [.0015] * 21, 0); A.zincir([(s * .056, .080, .004), (s * .074, .058, .006), (s * .0835, .0, .010), (s * .083, -.022, .000)], [.0016] * 4, 0)
        A.zincir([(-.0125, .0935, .002), (0, .0985, .0045), (.0125, .0935, .002)], [.0014] * 3, 0); return A.d * c['hs']
    bas_katman(c, K, [kask]); sk = sac_katman(S, '#b9b5ae', 700, '#e6e3dd', .6, c=c); sk.gizle = [ten_bas(c), kask]
    K += [sk, sac_katman(by, '#aaa59d', 420, '#e9e6e0', .6, (-.045, .05, -.085), (.045, .125, -.03), c, res=.0014),
          Katman('Kafa', kask, HO + V3(-.12, -.145, .015), HO + V3(.12, .175, .155), .003, 1100, duz_boya('#6f6152', .92, .05, 40, kaskb), ad='kasket'),
          Katman('Kafa', gozluk, HO + V3(-.10, -.04, -.03), HO + V3(.10, .115, .03), .0011, 900, duz_boya('#8a7340', .3, 0, met=1.), ad='gozluk')]
    B = []; Gi = govde(c, .006); G = govde(c, .015)
    def kareli_(xo, yr): return lambda P, N, C, R, M: kareli(P, N, C, R, M, xo, yr)
    def kareli(P, N, C, R, M, xo=0., yr=.14):
        x, f, z = P.T; u = np.arctan2(x - xo, f) * yr; a = (np.sin(u * 150) > .2) * .5 + (np.sin(z * 150) > .2) * .5; C = kar(duz(len(P), hx('#ece4d2')), hx('#8fa9bd'), a * .75); C = kar(C, hx('#a35a4c'), .7 * ((np.sin(u * 150 + 2.6) > .97) | (np.sin(z * 150 + 2.6) > .97))); return C, R, M
    def gomlek(P):
        z = P[:, 2]; d = Gi(P) + govde_kiris(P, .002); d = boyun_ac(P, d, .050, 1.525, .004); return smax(d, 1.20 - z, .004)
    def yelek(P):
        x, f, z = P.T; ax = np.abs(x); d = G(P) + govde_kiris(P, .0025); az = np.arctan2(x, f); d = d + sstep(.975, .969, z) * (.004 + .0013 * np.cos(az * 60)); d = smax(d, .925 - z, .008)
        v = np.where(f > 0, .50 * (z - 1.235) - ax, -1); d = smax(d, v, .005); d = boyun_ac(P, d, .078, 1.52, 0.)
        for s in SX: d = smax(d, .084 - np.linalg.norm((P - V3(s * (c['omuz'] + .006), -.01, 1.385)) * V3(1.15, .8, .78), axis=1), .006)
        return d
    def yb(P, N, C, R, M):
        x, f, z = P.T; ax = np.abs(x); on = f > .02; e = np.abs(((ax - .068) / .036)) + np.abs(((z - 1.115) % .13 - .065) / .062); m = on & (z < 1.31) & (z > .985)
        C[m & (e < 1)] = hx('#c98a2f'); C[m & (np.abs(e - 1.12) < .05)] = hx('#e8dcc0')
        C = kar(C, hx('#3f4a2c'), (sstep(.016, .013, np.abs(.50 * (z - 1.235) - ax)) * (f > 0) * (z > 1.2)) * 1.); C = kar(C, hx('#3f4a2c'), (z < .972) * 1.); return C, R, M
    kn = lambda P: .0009 * np.sin(P[:, 0] * 900) * np.where(P[:, 2] < .972, 0, 1) + .0006 * np.sin(P[:, 2] * 760)
    B += [govde_k(yelek, duz_boya('#66743f', .95, .05, 40, yb), 1700, kabart=kn, ad='yelek'), govde_k(gomlek, duz_boya('#ece4d2', .85, .02, ek=kareli), 700, [yelek], .0045, ad='gomlek', pay=.004), govde_k(yaka(c, .014, lambda z: .004 + .25 * np.maximum(z - 1.40, 0), .083, .060, 1.490, .054), duz_boya('#ece4d2', .85, .02, ek=kareli), 360, [gomlek], .004, (-.16, -.15, 1.28), (.16, .2, 1.54), ad='gomlek yaka', pay=.002), dekolte(c, [gomlek])]
    kol_katman(c, B, duz_boya('#ece4d2', .85, .02, ek=kareli_(c['omuz'] + .02, .063)), .009, .0032, .11, .003, .94)
    j = duz_boya('#5b5650', .85, .04, 30, lambda P, N, C, R, M: (kar(C, C * 1.35, .8 * sstep(.004, .001, np.abs(np.abs(P[:, 0]) - HX)) * (P[:, 1] > .02) * (P[:, 2] < .82)), R, M))
    bacak_katman(c, B, j, pelvis_boya(j), .002, .052, gizle=[yelek]); ayak_katman(c, B, '#5a3a24', '#2a1c14', '#3a2416', 'klasik')
    return c, K, B


def insan_6():
    """Genc kadin: omuz boyu kizil kahve sac, kot ceket"""
    c = dict(ORT, boy=1.64, hs=1.03, disi=1, ten='#eebd9b', iris='#6a8a4a', kasr='#5a2f1b', kas=.72, cene=.82, burun=.84, yanak=1.03, goz=1.13, kol=.84, bacak=.93, omuz=.164, kalca=1.0, gogus=.042, boyun=.84, dudak='#c4565a', gulus=1.25, oje='#c4364a')
    r = np.random.RandomState(21); K = []; ls = []
    def uzun(ph, th0, zson, r0, r1, off, dal):
        pts, rs = [], []; a = math.radians(ph)
        for t in np.linspace(0, 1, 9):
            th = math.radians(th0 + (178 - th0) * t * .9); s = min(th, 1.62)
            d = np.array([math.sin(s) * math.sin(a), math.sin(s) * math.cos(a), math.cos(s)]); p = KM + d * (KR + off)
            if t > .45:
                u = (t - .45) / .55; p[2] = p[2] + (zson - p[2]) * u; w = 1 + .10 * math.sin(u * 5 + dal) - .10 * u; p[0] *= w; p[1] = p[1] * w + (.006 * math.sin(u * 6 + dal * 2))
            pts.append(V3(*p)); rs.append(r0 + (r1 - r0) * t ** 2 + .003 * math.sin(math.pi * t))
        return pts, rs
    for p in range(66, 296, 11): ls.append(uzun(p + r.uniform(-4, 4), 14, -.150 + r.uniform(-.014, .014), .016, .009, .009, r.uniform(0, 6)))
    for p in range(100, 262, 18): ls.append(uzun(p + r.uniform(-4, 4), 30, -.140 + r.uniform(-.01, .01), .016, .010, -.004, r.uniform(0, 6)))
    for s in SX: ls.append(uzun(s * 57, 14, -.128, .014, .008, .008, 1. + s)); ls.append(uzun(s * 70, 12, -.142, .016, .009, .011, 2. + s))
    # yana ayrilmis perçem
    ls += tutamlar([(14 - 11 * i, 10, 66 + 5 * i, .017, .009, .010, -52 + 4 * i, .008) for i in range(6)] + [(20 + 11 * i, 10, 62 + 7 * i, .016, .009, .009, 34, .008) for i in range(4)])
    S = sac(c, sac_taban(c, 56, 100, 132, .012, .003), ls, .014); bas_katman(c, K, [S], 2800)
    K.append(sac_katman(S, '#5c2d17', 3000, '#a85a2e', .58, (-.125, -.15, -.19), (.125, .135, .15), c))
    def kupe(P):
        A = Alan(yerel(P, c))
        for s in SX: A.elip((s * .085, -.002, -.036), (.004,) * 3, 0)
        return A.d * c['hs']
    K.append(Katman('Kafa', kupe, HO + V3(-.1, -.012, -.05), HO + V3(.1, .012, -.025), .0014, 100, duz_boya('#e6c35c', .25, 0, met=1.), ad='kupe'))
    B = []; Gi = govde(c, .005); G = govde(c, .020); ac = lambda z: .036 + .040 * sstep(1.0, 1.38, z); D1, D2 = '#5f86b0', '#a9c3dc'
    def tis(P):
        z = P[:, 2]; d = Gi(P) + govde_kiris(P, .002); d = boyun_ac(P, d, .070, 1.505, .022, .006); return smax(d, .945 - z, .005)
    def ceket(P):
        x, f, z = P.T; ax = np.abs(x); d = G(P) + govde_kiris(P, .003); d = d - .003 * sstep(1.010, 1.004, z) * 1.
        cep = np.maximum(np.maximum(np.abs(ax - .092) - .032, z - 1.330), 1.255 + .25 * np.abs(ax - .092) - z); d = np.where(f > 0, smin(d, smax(d - .004, cep, .003), .001), d)
        d = boyun_ac(P, d, .074, 1.515, .014); d = smax(d, np.where(f > 0, ac(z) - ax, -1), .005); return smax(d, .972 - z, .006)
    def dik(P, N, C, R, M):
        x, f, z = P.T; ax = np.abs(x); st = hx('#d79a45'); on = f > 0; ko = hx(D1) * .6
        cep = np.maximum(np.maximum(np.abs(ax - .092) - .032, z - 1.330), 1.255 + .25 * np.abs(ax - .092) - z)
        for e, m in ((np.abs(z - 1.006), 1), (np.abs(z - 1.352), 1), (np.abs(cep), on), (np.abs(z - 1.312 + .25 * (.032 - np.abs(ax - .092))), on & (cep < 0)), (np.abs(ax - ac(z) - .022), on & (z < 1.40)), (np.abs(ax - .055 - .10 * (z - 1.0)), (z < 1.25) & (z > 1.0) | (~on) & (z < 1.352) & (z > 1.0))):
            C = kar(C, ko, .8 * m * sstep(.0028, .001, e)); C = kar(C, st, .85 * m * sstep(.0018, .0006, np.abs(e - .0055)) * (np.sin((ax + z) * 900) > -.3))
        b = (np.hypot(ax - ac(z) - .011, (z * 100 % 7.5 - 3.7) / 100) < .0058) & on & (z < 1.40) & (z > .98); b |= (np.hypot(ax - .092, z - 1.302) < .005) & on; C[b] = hx('#c98a4a'); M[b] = 1; R[b] = .35
        return C, R, M
    kb = lambda P, N: (kar(duz(len(P), hx(D1)), hx(D2), .30 + .35 * noise(P, 26, 61) + .18 * noise(P, 240, 62)), np.full(len(P), .85, fl), 0)
    def cb(P, N): C, R, M = kb(P, N); return dik(P, N, C, R, np.zeros(len(P), fl))
    B += [govde_k(ceket, cb, 1900, [tis], .0045, ad='kot ceket', pay=.004), govde_k(tis, duz_boya('#f6f1ea', .85, .02, 30), 600, [ceket], ad='tisort', pay=.003),
          govde_k(yaka(c, .027, lambda z: .040 + .03 * sstep(1.3, 1.42, z), .094, .056, 1.488, .066), kb, 480, [ceket], .004, (-.17, -.16, 1.25), (.17, .2, 1.54), ad='kot yaka', pay=.003), dekolte(c, [tis])]
    kol_katman(c, B, kb, .014, .0036, .10, .003, .90)
    j = duz_boya('#2a2a33', .85, .05, 30); bacak_katman(c, B, j, pelvis_boya(j, '#7a4526'), -.003, .040, dizr=.057, gizle=[ceket]); ayak_katman(c, B, '#f4f1ec', '#ffffff', '#ffffff', serit='#d9828b', burunr='#ffffff')
    return c, K, B


HEPSI = [insan_1, insan_2, insan_3, insan_4, insan_5, insan_6]
