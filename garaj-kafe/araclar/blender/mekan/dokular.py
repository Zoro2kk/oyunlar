# Dokulari uretir: blender --background --python dokular.py -- [ad ad ...]
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np
from dokulib import *
A = lambda *c: np.array(c, F)

def beton(no):
    s = 100 + no * 17; u, v = uv(); GM, YM = 2.667, 3.0
    w1 = fbm(u, v, 3, 3, 4, s); w2 = fbm(u, v, 5, 5, 6, s + 1); ince = fbm(u, v, 90, 90, 3, s + 2); orta = fbm(u, v, 22, 22, 4, s + 3)
    mala = fbm(u + w1 * .08, v + w2 * .05, 4, 46, 3, s + 4)
    c = karis(A(.62, .605, .575), A(.73, .715, .68), np.clip(.5 + w1 * .45 + w2 * .45, 0, 1))
    c = c * (1 + mala * .06 + orta * .07 + ince * .13 + fbm(u, v, 250, 280, 2, s + 40) * .11)[..., None]
    f1, f2, kim = voronoi(u, v, 150, 170, s + 5)                       # ince agrega
    ag = yumusak(.34, .22, f1) * (kim > .62) * yumusak(-.1, .35, w2 + orta * .5)
    c = karis(c, c * (.72 + .6 * ((kim * 7.3) % 1))[..., None], ag * .55)
    f1, _, kim = voronoi(u + orta * .02, v + w2 * .02, 47, 53, s + 6); gozenek = yumusak(.13, .08, f1) * (kim > .86) * yumusak(-.1, .3, w2)   # hava bosluklari
    ct = catlak(u.shape, s + 7, [1, 1, 1, 2][no - 1], [70, 45, 40, 80][no - 1], 13, [1.0, .8, .9, 1.3][no - 1], .06)
    kil = catlak(u.shape, s + 8, 3, 24, 9, .3, .08)
    asinma = yumusak(.28, .5, w2 + orta * .25)                         # yuzeyi soyulmus yerler
    c = karis(c, c * A(.90, .885, .855), asinma)
    yag = np.zeros_like(u); islak = np.zeros_like(u)
    if no in (2, 4):
        x, y, R = (.45, .55, .13) if no == 2 else (.72, .3, .07)
        d = np.hypot((u - x) * GM / YM, v - y) / R + fbm(u, v, 6, 6, 5, s + 9) * .55
        yag = yumusak(1.35, .55, d) * .8; islak = yumusak(.8, .45, d)
        yag = np.maximum(yag, lekeler(u, v, s + 10, 14, .004, .02) * .6 * yumusak(3.4, 1.2, d))
        c = karis(c, A(.15, .135, .12), yag * (.74 + orta * .3))
        hale = yumusak(1.8, 1.4, d) * yumusak(1.1, 1.35, d); c = c * (1 - hale * .12)[..., None]
    if no in (1, 3):                                                   # solmus lastik izi
        xx = .3 + w1 * .012; iz = yumusak(.036, .026, np.abs(u - xx)) * (.55 + .45 * yumusak(-.6, .6, np.sin(v * 2 * np.pi * 60 + np.sign(u - xx) * 1.2 + np.abs(u - xx) * 90)))
        c = karis(c, A(.2, .19, .185), iz * yumusak(-.1, .5, w2 + orta * .3) * .22)
    if no in (3, 4):                                                   # eski boya damlalari
        b = lekeler(u, v, s + 11, 26, .0015, .011); c = karis(c, A(.80, .78, .70) if no == 3 else A(.42, .56, .54), b * .75)
    kir = yumusak(.25, -.55, fbm(u, v, 7, 7, 6, s + 12)); c = karis(c, c * A(.88, .855, .81), 1 - kir)
    c = karis(c, c * A(1.02, 1.0, .965), yumusak(0, .5, w1))
    cz = cizikler(u.shape, s + 13, 150, (12, 120), .3); c = karis(c, A(.72, .70, .67), cz * .32)
    kenar = np.minimum(np.minimum(u, 1 - u) * GM, np.minimum(v, 1 - v) * YM)
    c = c * (1 - .30 * yumusak(.09 + orta * .05, 0, kenar))[..., None]
    c = karis(c, A(.12, .11, .10), np.clip(ct * .88 + kil * .4, 0, 1)); c = karis(c, A(.25, .235, .215), gozenek * .7)
    c = c * (1 - .15 * yumusak(0, 1, kucult_bulanik(ct)))[..., None]
    h = orta * .0009 + ince * .00035 + mala * .0004 - ct * .0035 - kil * .0008 - gozenek * .0016 - asinma * .0009
    yaz(f"beton_{no}", c * .93, h, GM, YM, np.clip(.80 - islak * .45 - yag * .12 + ince * .08 + asinma * .08, .25, 1), 0, 1 - ct * .5 - gozenek * .3)

def kucult_bulanik(a, k=6):
    for _ in range(3):
        a = sum(np.roll(a, i, 0) for i in range(-k, k + 1)) / (2 * k + 1); a = sum(np.roll(a, i, 1) for i in range(-k, k + 1)) / (2 * k + 1)
    return a * 3

def duvar(no):
    u, v = uv(); GM, YM = 3.0, 2.9; z = v * YM
    m = yumusak(0, .10, np.minimum(u, 1 - u))                          # kenarlarda ortak alan: panolar yan yana dikissiz
    def g(f, fy, o, sd): return fbm(u, v, f, fy, o, sd) * (1 - m) / 1. + fbm(u, v, f, fy, o, sd + no * 1000) * m
    w1 = g(3, 3, 5, 31); w2 = g(7, 7, 6, 32); orta = g(24, 24, 4, 33); ince = g(110, 110, 3, 34); firca = g(60, 5, 3, 35)
    siva = karis(A(.60, .565, .50), A(.70, .665, .60), np.clip(.5 + w2 * .6 + orta * .10, 0, 1)) * (1 + ince * .20 + g(230, 230, 2, 38) * .13)[..., None]; k1, _, k2 = voronoi(u, v, 140, 136, 39); siva = karis(siva, siva * (.70 + .55 * ((k2 * 9.1) % 1))[..., None], yumusak(.36, .2, k1) * (k2 > .55) * .6)
    ust = A(.875, .835, .735) * (1 + w1 * .045 + firca * .025)[..., None]
    alt = A(.43, .575, .53) * (1 + w1 * .07 + firca * .05)[..., None]
    cizgi_z = 1.22 + (g(4, 4, 2, 36)) * .006
    altm = yumusak(cizgi_z + .003, cizgi_z - .003, z)
    boya = karis(ust, alt, altm); serit = yumusak(.021, .017, np.abs(z - cizgi_z)); boya = karis(boya, A(.29, .37, .345), serit)
    # dokulme: tabanda ve nem yerlerinde yogun
    nem = yumusak(.75, 0, z) * .33 + yumusak(2.55, 2.9, z) * .13
    alan = w2 * .62 + w1 * .5 + orta * .20 + nem - {1: .07, 2: 0., 3: -.05}[no] * m - .16 * (1 - m)
    kat1 = yumusak(.375, .392, alan); kat2 = yumusak(.46, .475, alan + ince * .03)
    eski = karis(A(.80, .80, .745), A(.585, .665, .655), altm) * (1 + orta * .06)[..., None]
    c = karis(boya, eski, kat1); c = karis(c, siva, kat2)
    kabar = yumusak(.30, .372, alan) * (1 - kat1)                       # kalkmis boya dudagi
    c = karis(c, np.minimum(c * 1.10, 1), kabar * .5)
    h = orta * .0005 + ince * .00034 * (1 + kat2 * 1.5) + firca * .00012 + kabar * .0012 - kat1 * .0007 - kat2 * .0013
    tugla_m = 0
    if no == 3:                                                         # siva dokulmus, tugla gorunen yama
        d = np.hypot((u - .52) * GM, (z - .95) * 1.25) / .42 + w2 * .5 + orta * .18; tugla_m = yumusak(1.0, .965, d)
        bw, bh = .20, .0725; sat = np.floor(z / bh); x = u * GM + (sat % 2) * bw / 2
        kx = np.abs((x / bw) % 1 - .5) * bw; ky = np.abs((z / bh) % 1 - .5) * bh
        harc = np.maximum(yumusak(bw / 2 - .009, bw / 2 - .004, kx + orta * .002), yumusak(bh / 2 - .009, bh / 2 - .004, ky + orta * .002))
        kim = np.sin(np.floor(x / bw) * 12.98 + sat * 78.2) * 43758.5 % 1
        tug = karis(A(.60, .33, .24), A(.70, .43, .32), kim) * (1 + orta * .16 + ince * .14)[..., None]
        tug = karis(tug, A(.64, .60, .54) * (1 + ince * .12)[..., None], harc)
        kiyi = yumusak(1.16, 1.0, d) * (1 - tugla_m); c = karis(c, siva * .96, yumusak(.0, .5, kiyi))
        c = karis(c, tug, tugla_m); h = h * (1 - tugla_m) + tugla_m * (-.011 - harc * .005 + orta * .001)
    # nem halkasi, sizinti, kir
    su = np.zeros_like(u); r = np.random.default_rng(500 + no)
    for _ in range(5):
        x0 = r.uniform(.15, .85); uz = r.uniform(.15, .5); y1 = r.uniform(.62, 1.0); g_ = r.uniform(.004, .014)
        su = np.maximum(su, yumusak(g_, g_ * .3, np.abs(u - x0 + fbm(u, v, 2, 9, 3, 71) * .008)) * yumusak(y1 - uz, y1, v) * (v < y1) * r.uniform(.3, .8))
    c = karis(c, c * A(.74, .63, .48), su * .6)
    halka = yumusak(.05, 0, np.abs(z - .34 - w2 * .30)) * yumusak(-.3, .3, w1); c = karis(c, c * A(.86, .79, .67), halka * .6)
    c = karis(c, c * A(.74, .70, .62), yumusak(.55 + w2 * .3, 0, z) * .62); c = karis(c, c * A(.80, .77, .72), yumusak(2.65 + w2 * .1, 2.9, z) * .5)
    c = karis(c, c * A(.90, .87, .81), yumusak(-.2, .7, g(5, 5, 6, 37)) * .7)
    H = u.shape[0]
    ct = catlak(u.shape, 700 + no, 2, 34, 10, .55, .045, bas=[(H * .45, 0, 1.6), (H * (.3 + .1 * no), H * .7, -.9)]) * yumusak(0, .06, np.minimum(u, 1 - u))
    c = karis(c, A(.30, .27, .23), ct * .75)
    cz = cizikler(u.shape, 800 + no, 90, (8, 70), .3, 0, .6) * yumusak(1.5, .8, z) * m; c = karis(c, A(.76, .74, .67), cz * .45)
    delik = lekeler(u, v, 900 + no, 9, .0015, .003) * (z > 1.0) * m; c = karis(c, A(.2, .17, .15), delik)
    h = h - ct * .0028 - delik * .004
    # tam sarmal degil (dikey): ust-alt satir normali duzgun kalsin diye kenar yuksekligi esitlenir
    h = h * yumusak(0, .006, np.minimum(v, 1 - v))
    yaz(f"duvar_{no}", c * .96, h, GM, YM, np.clip(.80 - (1 - kat1) * altm * .28 + ince * .06, .3, 1), 0, 1 - ct * .5)

def ahsap(ad, koyu, acik, seed, yipranma=.5, cizik=160, gm=1.2, ym=.6, puruz=.72, leke=8, kir=.35, budak=2):
    u, v = uv(1024, 512); 
    bk = fbm(u, v, 2, 3, 4, seed); bk2 = fbm(u, v, 3, 9, 4, seed + 1)
    d = np.zeros_like(u); r = np.random.default_rng(seed); bud = np.zeros_like(u); eg = np.zeros_like(u)
    for _ in range(budak):                                             # budaklar
        x, y, R = r.random(), r.random(), r.uniform(.012, .024)
        dx = (u - x + .5) % 1 - .5; dy = ((v - y + .5) % 1 - .5) * .5
        q = np.hypot(dx * .55, dy); bud = np.maximum(bud, yumusak(R, R * .55, q + bk2 * .003)); eg += np.sign(dy) * .030 * np.exp(-(q / (R * 1.7)) ** 2)
    y = v + bk * .05 + eg * 1.4
    halka = .5 + .5 * np.sin(2 * np.pi * (y * 13 + bk * 1.6 + fbm(u, v, 1, 6, 3, seed + 2) * 1.6)); halka = halka ** 1.7
    lif = fbm(u, y, 5, 130, 4, seed + 3); damar = fbm(u, y, 9, 240, 2, seed + 4)
    t = np.clip(.46 * halka + .24 + lif * .34 + bk2 * .20, 0, 1)
    c = karis(A(*acik), A(*koyu), t); c = karis(c, A(*koyu) * .62, yumusak(.2, .55, damar) * .45); c = karis(c, A(*koyu) * .55, bud * .75)
    c = c * (1 + bk * .12)[..., None]
    asin = yumusak(.05, .55, fbm(u, v, 4, 5, 5, seed + 5)) * yipranma      # grilesme / asinma
    gri = (c.mean(-1, keepdims=True) * .55 + A(.62, .56, .47) * .45); c = karis(c, gri, asin * .7)
    lk = lekeler(u, v, seed + 6, leke, .01, .05, .5); c = karis(c, c * A(.62, .55, .47), lk * .55)
    k = fbm(u, v, 5, 4, 6, seed + 7); c = karis(c, c * A(.70, .64, .56), yumusak(-.1, .6, k) * kir)
    cz = cizikler(u.shape, seed + 8, cizik, (10, 130), .3, 0, .9); c = karis(c, A(*acik) * 1.12, cz * .42)
    cu = cizikler(u.shape, seed + 9, cizik // 8, (10, 60), .7); c = karis(c, A(*koyu) * .45, cu * .7)
    ct = np.zeros(u.shape, F)
    for i in range(int(3 + yipranma * 6)):
        x, yy, L = r.random() * 1024, r.random() * 512, r.uniform(60, 260); n = 9
        cizgi(ct, [(x + L * j / n, yy + r.normal(0, .9)) for j in range(n + 1)], np.sin(np.linspace(0.1, 3.0, n + 1)) * 1.0, 1, .8)
    c = karis(c, A(*koyu) * .25, ct * .9)
    h = -halka * .00022 + lif * .0004 - yumusak(.18, .5, damar) * .0004 - ct * .002 - cu * .0008 - cz * .00015 - bud * .0003
    yaz(ad, c, h, gm, ym, np.clip(puruz + asin * .15 + lif * .08 - lk * .08, .2, 1), 0, 1 - ct * .4)

def laminat():
    u, v = uv(); s = 41
    lif = fbm(u + fbm(u, v, 2, 3, 3, s) * .03, v + fbm(u, v, 1, 2, 2, s + 1) * .018, 3, 70, 4, s + 2); b = fbm(u, v, 3, 6, 4, s + 3)
    c = karis(A(.66, .50, .33), A(.50, .355, .215), np.clip(.5 + lif * .75 + b * .3, 0, 1))
    cz = cizikler(u.shape, s + 4, 420, (6, 110), .25); c = karis(c, A(.80, .69, .54), cz * .45)
    # bardak halkalari, sigara yanigi, cay lekesi
    r = np.random.default_rng(9)
    for _ in range(6):
        x, y, R = r.random(), r.random(), r.uniform(.028, .036); dx = (u - x + .5) % 1 - .5; dy = (v - y + .5) % 1 - .5; q = np.hypot(dx, dy)
        c = karis(c, c * A(.66, .55, .44), yumusak(.0035, .0008, np.abs(q - R + b * .003)) * yumusak(-.35, .25, np.sin(np.arctan2(dy, dx) + r.random() * 6)) * .75)
    lk = lekeler(u, v, 44, 9, .003, .012); c = karis(c, A(.24, .16, .10), lk * .7)
    kir = yumusak(.0, .6, fbm(u, v, 5, 5, 6, 45)); c = karis(c, c * A(.80, .75, .68), kir * .6)
    yaz("laminat", c, lif * .00006 - cz * .00012 + fbm(u, v, 160, 160, 2, 46) * .00006, 1.2, 1.2, np.clip(.42 + kir * .25 + cz * .2, 0, 1), nkucuk=True)

def sac(ad, renk, seed, pas=.4, puruz=.45, gm=1., n=512, cizik=160, metal=0., zemin=(.62, .60, .56)):
    u, v = uv(n); w = fbm(u, v, 4, 4, 6, seed); o = fbm(u, v, 18, 18, 5, seed + 1); i = fbm(u, v, 64, 64, 3, seed + 2)
    c = A(*renk) * (1 + w * .07 + i * .03)[..., None]
    a = w * .55 + o * .6; dok = yumusak(.62 - pas * .42, .635 - pas * .42, a); pk = yumusak(.68 - pas * .42, .74 - pas * .42, a + i * .06)
    f = karis(A(.33, .165, .085), A(.60, .32, .15), np.clip(.5 + o * .6 + i * .7, 0, 1))
    c = karis(c, A(*zemin) * (1 + i * .1)[..., None], dok); c = karis(c, f, pk)
    ak = np.zeros_like(u)
    for k in range(1, 40): ak = np.maximum(ak, np.roll(pk, k * n // 512, 0) * (1 - k / 40))
    c = karis(c, c * A(.80, .62, .42), ak * (1 - pk) * .55)
    cz = cizikler(u.shape, seed + 3, cizik, (4, 60), .25); c = karis(c, A(*zemin) * 1.1, cz * .5)
    kir = yumusak(-.4, .7, fbm(u, v, 7, 7, 6, seed + 4)); c = karis(c, c * A(.84, .81, .75), kir * .5)
    h = i * .00006 - dok * .00022 + pk * (o * .0006 + i * .0004) - cz * .00006
    yaz(ad, c, h, gm, gm, np.clip(puruz + pk * .42 + kir * .15, 0, 1), np.clip(metal * (1 - pk) + dok * (1 - pk) * .5, 0, 1), nkucuk=False)

def sac_kapi():
    u, v = uv(); GM, YM = 3., 2.3; z = v * YM; s = 61
    w = fbm(u, v, 4, 4, 6, s); o = fbm(u, v, 24, 18, 5, s + 1); i = fbm(u, v, 100, 80, 3, s + 2); lam = .1; q = (z / lam) % 1
    kn = np.sin(np.floor(z / lam) * 31.7) * 9999 % 1
    c = A(.47, .545, .575) * (1 + w * .06 + (kn - .5) * .05 + i * .03)[..., None]
    a = w * .5 + o * .55 + yumusak(.6, 0, z) * .34 + yumusak(.16, .0, q) * .13 + yumusak(.06, 0, np.minimum(u, 1 - u)) * .12
    dok = yumusak(.50, .515, a); pk = yumusak(.54, .62, a + i * .05)
    f = karis(A(.35, .175, .09), A(.63, .345, .165), np.clip(.5 + o * .6 + i * .7, 0, 1))
    c = karis(c, A(.60, .60, .575) * (1 + i * .08)[..., None], dok); c = karis(c, f, pk)
    ak = np.zeros_like(u)
    for k in range(1, 90, 2): ak = np.maximum(ak, np.roll(pk, k, 0) * (1 - k / 90))
    c = karis(c, c * A(.80, .61, .42), ak * (1 - pk) * .6)
    c = karis(c, c * .60, yumusak(.10, 0, q) * .8); c = karis(c, c * A(.72, .68, .60), yumusak(.5 + w * .3, 0, z) * .6)
    c = karis(c, c * A(.88, .85, .80), yumusak(-.4, .7, fbm(u, v, 6, 7, 6, s + 3)) * .7)
    cz = cizikler(u.shape, s + 4, 200, (6, 90), .3); c = karis(c, A(.72, .72, .69), cz * .5)
    yaz("sac_kapi", c, i * .0001 - dok * .0003 + pk * (o * .0008 + i * .0006) - cz * .0001, GM, YM, np.clip(.5 + pk * .4, 0, 1), dok * (1 - pk) * .5)

def deri(ad, renk, seed, asinma=.5):
    u, v = uv(512); w = fbm(u, v, 3, 3, 5, seed); f1, f2, k = voronoi(u + fbm(u, v, 20, 20, 2, seed + 1) * .006, v, 72, 72, seed + 2)
    k1 = yumusak(.0, .16, f2 - f1); i = fbm(u, v, 90, 90, 2, seed + 3)
    c = A(*renk) * (1 + w * .12 + (k - .5) * .07)[..., None]; c = karis(c * .72, c, k1)
    g1, g2, _ = voronoi(u + w * .03, v + w * .02, 11, 15, seed + 4); cat = yumusak(.05, .015, g2 - g1) * yumusak(.15, .45, w + fbm(u, v, 6, 6, 4, seed + 5) * .5) * asinma
    kumas = A(.46, .43, .38) * (1 + .16 * np.sign(np.sin(u * 512 * 1.6) * np.sin(v * 512 * 1.6)))[..., None]
    soy = yumusak(.60 - .16 * asinma, .62 - .16 * asinma, w * .6 + fbm(u, v, 13, 13, 5, seed + 6) * .5)
    c = karis(c, A(*renk) * .5 + A(.16, .15, .13), cat * .7); c = karis(c, kumas, soy)
    par = yumusak(-.1, .5, fbm(u, v, 4, 4, 4, seed + 7)); c = karis(c, c + .05, par * .6)
    yaz(ad, c, k1 * .00022 + i * .00004 - cat * .0005 - soy * .0004, .5, .5, np.clip(.56 - par * .1 + soy * .4, 0, 1))

def dokuma(ad, renkler, seed, gm=.6, n=512, desen=None, leke=.35, iplik=1.0, puruz=.95):
    u, v = uv(n); c = desen(u, v) if desen else np.broadcast_to(A(*renkler), (n, n, 3)).copy()
    k = n // 4; a = np.sin(u * 2 * np.pi * k) ; b = np.sin(v * 2 * np.pi * k); ip = np.where((np.floor(u * k) + np.floor(v * k)) % 2 == 0, np.abs(np.sin(u * np.pi * k)), np.abs(np.sin(v * np.pi * k)))
    y = fbm(u, v, 40, 40, 4, seed); c = c * (.90 + ip[..., None] * .13 * iplik) * (1 + y * .07)[..., None]
    c = karis(c, c * A(.90, .86, .79), yumusak(-.4, .7, fbm(u, v, 3, 3, 6, seed + 1)) * leke); lk = lekeler(u, v, seed + 2, 3, .02, .05); c = karis(c, c * A(.82, .74, .62), lk * leke)
    yaz(ad, c, ip * .00022 * iplik + y * .0003, gm, gm, puruz)

def yorgan_desen(u, v):
    zem = A(.33, .40, .56); c = np.broadcast_to(zem, u.shape + (3,)).copy()
    def ser(x, a, b): return ((x % .25) > a) & ((x % .25) < b)
    for x in (u, v):
        c = karis(c, A(.80, .76, .66), ser(x, .02, .085) * .42); c = karis(c, A(.66, .25, .22), ser(x, .145, .165) * .7); c = karis(c, A(.18, .22, .36), ser(x, .19, .235) * .5)
    return c

def carsaf_desen(u, v):
    c = np.broadcast_to(A(.84, .80, .72), u.shape + (3,)).copy()
    return karis(c, A(.55, .62, .66), (((u * 10) % 1) < .22) * .55)

def karton():
    u, v = uv(); s = 81; w = fbm(u, v, 3, 3, 5, s); lif = fbm(u, v, 30, 120, 3, s + 1); i = fbm(u, v, 150, 150, 2, s + 2)
    ol = np.sin(u * 2 * np.pi * 90)
    c = A(.70, .53, .355) * (1 + w * .05 + lif * .045 + i * .05 + ol * .013)[..., None]
    f1, _, k = voronoi(u, v, 120, 120, s + 3); c = karis(c, A(.45, .32, .20), yumusak(.2, .1, f1) * (k > .86) * .5)
    ez = catlak(u.shape, s + 4, 3, 22, 14, .6, .1); c = karis(c, c * 1.16, ez * .5)
    cz = cizikler(u.shape, s + 5, 110, (8, 70), .4); c = karis(c, A(.80, .66, .48), cz * .5)
    c = karis(c, c * A(.86, .82, .76), yumusak(-.4, .7, fbm(u, v, 5, 5, 6, s + 6)) * .55); c = karis(c, c * .78, lekeler(u, v, s + 7, 5, .008, .03) * .5)
    yaz("karton", c, ol * .00007 + i * .00005 - ez * .0004 + w * .0008, .6, .6, .88, nkucuk=True)

def plastik(ad, renk, seed, puruz=.5, sari=0., kir=.4):
    u, v = uv(512); w = fbm(u, v, 3, 3, 6, seed); g = fbm(u, v, 100, 100, 2, seed + 1)
    c = A(*renk) * (1 + w * .04 + g * .03)[..., None]; c = karis(c, c * A(1., .93, .78), yumusak(-.7, .8, w) * sari)
    k = yumusak(-.4, .7, fbm(u, v, 9, 9, 6, seed + 2)); c = karis(c, c * A(.78, .74, .67), k * kir)
    cz = cizikler(u.shape, seed + 3, 130, (4, 50), .25); c = karis(c, np.clip(c * 1.25 + .04, 0, 1), cz * .5)
    yaz(ad, c, g * .00006 - cz * .00006, .5, .5, np.clip(puruz + k * .2, 0, 1))

def lastik():
    u, v = uv(512); g = fbm(u, v, 80, 80, 3, 91); w = fbm(u, v, 4, 4, 6, 92)
    c = A(.105, .102, .10) * (1 + g * .22)[..., None]; c = karis(c, A(.40, .365, .315), yumusak(-.4, .9, w + g * .2) * .3)
    ct = np.maximum(cizikler(u.shape, 93, 260, (3, 22), .25), 0); c = karis(c, A(.05, .05, .05), ct * .6)
    yaz("lastik", c, g * .0003 - ct * .0004, .5, .5, .9)

def pano():
    u, v = uv(512); dx = np.abs((u * 12) % 1 - .5); dy = np.abs((v * 12) % 1 - .5); d = np.hypot(dx, dy) / 12 * .36; delik = yumusak(.0036, .0029, d)
    w = fbm(u, v, 3, 3, 6, 95); g = fbm(u, v, 90, 90, 3, 96); c = A(.60, .44, .285) * (1 + w * .10 + g * .10)[..., None]
    c = karis(c, c * A(.7, .64, .56), yumusak(0, .6, fbm(u, v, 5, 5, 5, 97)) * .5); c = c * (1 - .25 * yumusak(.0065, .003, d))[..., None]; c = karis(c, A(.07, .055, .045), delik)
    yaz("delikli_pano", c, g * .0001 - delik * .003, .36, .36, .85, 0, 1 - delik * .7)

def hali():
    W, H = 1024, 717; W2, H2 = 1024, 716; u, v = uv(W2, H2); s = 111; x = (u - .5) * 2.0; y = (v - .5) * 1.4; r = np.random.default_rng(3)
    dg = lambda t, a: np.floor(t / a) * a + a / 2                         # basamakli kilim kenari
    X, Y = np.abs(dg(x, .0125)), np.abs(dg(y, .0125))
    kr, lac, krem, hard, yes = A(.60, .17, .14), A(.17, .20, .32), A(.84, .77, .62), A(.80, .55, .23), A(.30, .42, .34)
    c = np.broadcast_to(kr, u.shape + (3,)).copy()
    def koy(m, q): c[m] = q
    dx = 1.0 - X; dy = .7 - Y; k = np.minimum(dx, dy)
    ic = k > .20
    # uc madalyon
    for cx in (-.5, 0, .5):
        q = np.abs(dg(x, .0125) - cx) + Y * .72; m = ic
        koy(m & (q < .33), krem); koy(m & (q < .305), lac); koy(m & (q < .235), hard); koy(m & (q < .21), kr); koy(m & (q < .13), krem); koy(m & (q < .10), yes); koy(m & (q < .05), krem)
        ay = np.abs(np.abs(dg(x, .0125) - cx) - .0) ; koy(m & (np.abs(Y - .40) + ay < .055), hard); koy(m & (np.abs(Y - .40) + ay < .025), lac)
    for cx in (-.25, .25):
        q = np.abs(dg(x, .0125) - cx) + np.abs(Y - .36); koy(ic & (q < .10), yes); koy(ic & (q < .075), krem); koy(ic & (q < .04), kr)
    # bordur
    koy((k <= .20) & (k > .185), krem); b = (k <= .185) & (k > .055); koy(b, lac)
    t = np.where(dx < dy, dg(y, .0125), dg(x, .0125)); z = np.abs(((t + 5) % .12) - .06); kk = np.minimum(dg(1. - np.abs(x), .0125), dg(.7 - np.abs(y), .0125)) - .12
    koy(b & (z + np.abs(kk) < .055), krem); koy(b & (z + np.abs(kk) < .040), kr); koy(b & (z + np.abs(kk) < .018), hard)
    koy((k <= .055) & (k > .04), hard); koy(k <= .04, kr * .8)
    ab = fbm(u, v, 1, 34, 2, s) * .10 + fbm(u, v, 3, 90, 2, s + 1) * .07      # atki yonunde renk dalgasi
    ip = np.abs(np.sin(v * np.pi * 230)); yn = np.abs(np.sin(u * np.pi * 330 + np.floor(v * 230) * np.pi / 2)); g = fbm(u, v, 120, 84, 2, s + 2)
    c = c * (.80 + ip * .16 + yn * .09 + g * .07 + ab)[..., None]
    sol = yumusak(-.2, .6, fbm(u, v, 3, 2, 5, s + 3)); c = karis(c, c * .72 + A(.62, .55, .46) * .28, sol * .8)
    c = karis(c, c * A(.74, .68, .58), yumusak(.1, .6, fbm(u, v, 5, 4, 6, s + 4)) * .55); c = karis(c, c * A(.62, .52, .42), lekeler(u, v, s + 5, 4, .015, .05, .7) * .4)
    yaz("hali", c, ip * .0005 + yn * .0003 + g * .0002, 2., 1.4, .97, nkucuk=True)

ISLER = dict(
    beton_1=lambda: beton(1), beton_2=lambda: beton(2), beton_3=lambda: beton(3), beton_4=lambda: beton(4),
    duvar_1=lambda: duvar(1), duvar_2=lambda: duvar(2), duvar_3=lambda: duvar(3),
    ahsap_eski=lambda: ahsap("ahsap_eski", (.47, .315, .19), (.74, .555, .37), 201, .7, 260, leke=9),
    ahsap_tavan=lambda: ahsap("ahsap_tavan", (.29, .19, .12), (.53, .385, .255), 221, .45, 30, leke=3, kir=.5, puruz=.93, budak=3),
    ahsap_boyali=lambda: ahsap("ahsap_boyali", (.35, .20, .115), (.53, .335, .20), 241, .2, 120, leke=3, kir=.25, puruz=.55, budak=1),
    laminat=laminat, sac_kapi=sac_kapi,
    sac_gri=lambda: sac("sac_gri", (.50, .53, .54), 301, .38), sac_krem=lambda: sac("sac_krem", (.86, .83, .74), 311, .10, .32, cizik=60),
    sac_yesil=lambda: sac("sac_yesil", (.20, .36, .30), 321, .34, .4), sac_mavi=lambda: sac("sac_mavi", (.17, .36, .52), 331, .25, .33),
    sac_kirmizi=lambda: sac("sac_kirmizi", (.62, .15, .12), 341, .22, .35), sac_siyah=lambda: sac("sac_siyah", (.115, .115, .12), 351, .18, .5, zemin=(.42, .41, .40)),
    celik=lambda: sac("celik", (.62, .62, .61), 361, .22, .34, metal=1., cizik=260, zemin=(.55, .54, .52)),
    deri_siyah=lambda: deri("deri_siyah", (.115, .112, .115), 401, .9), deri_kirmizi=lambda: deri("deri_kirmizi", (.56, .115, .10), 411, .6),
    kumas_yorgan=lambda: dokuma("kumas_yorgan", None, 421, .8, 1024, yorgan_desen, .5), kumas_carsaf=lambda: dokuma("kumas_carsaf", None, 431, .5, 512, carsaf_desen, .5),
    kumas_yastik=lambda: dokuma("kumas_yastik", (.86, .81, .70), 441, .5, 512, None, .7),
    karton=karton, plastik_sari=lambda: plastik("plastik_sari", (.80, .755, .64), 501, .5, .6), plastik_siyah=lambda: plastik("plastik_siyah", (.10, .10, .105), 511, .5, 0, .2),
    lastik=lastik, delikli_pano=pano, hali=hali)
sec = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
for k, f in ISLER.items():
    if not sec or k in sec: f()
