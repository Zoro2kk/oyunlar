from ortak import *
Y0, X0, H = 3., 4., 2.9; K = .15
def duvar(p, bas, d, L, aciklik, panolar, ayna=False):
    d = V(d); ic = d.cross(V((0, 0, 1))); O = V(bas)
    S = {0., L} | {3. * i for i in range(1, 3) if 3 * i < L} | {a for q in aciklik for a in q[:2]}; Z = {0., H, 1.22} | {a for q in aciklik for a in q[2:]}; S, Z = sorted(S), sorted(Z)
    def dolu(s, z): return not any(a < s < b and c < z < e for a, b, c, e in aciklik)
    uu = lambda s: (-s if ayna else s) / 3
    for a, b in zip(S[:-1], S[1:]):
        for c, e in zip(Z[:-1], Z[1:]):
            if not dolu((a + b) / 2, (c + e) / 2): continue
            i = int((a + b) / 2 // 3); mt = f"duvar_{panolar[i]}"; q = [(a, c), (b, c), (b, e), (a, e)]
            p.yuz([O + d * s + V((0, 0, z)) for s, z in q], [[0, 1, 2, 3]], [[(uu(s), z / H) for s, z in q]], mt, True)
            a2 = a - K if a == 0 else a; b2 = b + K if b == L else b; c2 = c - .1 if c == 0 else c; e2 = e + .15 if e == H else e; q = [(b2, c2), (a2, c2), (a2, e2), (b2, e2)]
            p.yuz([O + d * s + V((0, 0, z)) - ic * K for s, z in q], [[0, 1, 2, 3]], [[(s / 3, z / H) for s, z in q]], "dis_duvar", True)
    for a, b, c, e in aciklik:                                          # acikligin ic yanaklari
        for (s1, z1), (s2, z2) in (((a, e), (a, c)), ((b, c), (b, e)), ((b, e), (a, e)), ((a, c), (b, c))):
            if z1 == z2 == 0: continue
            r = [O + d * s1 + V((0, 0, z1)), O + d * s2 + V((0, 0, z2)), O + d * s2 + V((0, 0, z2)) - ic * K, O + d * s1 + V((0, 0, z1)) - ic * K]
            dl = K / 3; u = [(uu(s1), z1 / H), (uu(s2), z2 / H), (uu(s2) + (dl if s1 == s2 else 0), z2 / H + (0 if s1 == s2 else .05)), (uu(s1) + (dl if s1 == s2 else 0), z1 / H + (0 if s1 == s2 else .05))]
            p.yuz(r[::-1], [[0, 1, 2, 3]], [u[::-1]], "duvar_1", True)

def garaj():
    p = Parca("garaj")
    # duvarlar (Blender ekseni; Unity +X = -x). Garaj kapisi +y duvarinda.
    duvar(p, (-4, 3, 0), (1, 0, 0), 8, [(2.5, 5.5, 0., 2.3), (.9, 1.9, 0., 2.1)], (1, 2, 1))
    duvar(p, (4, -3, 0), (-1, 0, 0), 8, [], (2, 3, 1))
    duvar(p, (-4, -3, 0), (0, 1, 0), 6, [(2.3, 3.7, 1.1, 2.0)], (1, 2))
    duvar(p, (4, 3, 0), (0, -1, 0), 6, [], (2, 3), True)
    # zemin: alti ayri dokumle beton, aralarinda derz
    xs, ys = [-4, -4 / 3, 4 / 3, 4], [-3, 0, 3]; yer = {(0, 0): (1, 0), (1, 0): (2, 0), (2, 0): (3, 1), (0, 1): (4, 0), (1, 1): (3, 0), (2, 1): (1, 1)}
    for (i, j), (no, don) in yer.items():
        a, b, c, e = xs[i], xs[i + 1], ys[j], ys[j + 1]; g = .006; h = .005
        ust = [(a + g, c + g), (b - g, c + g), (b - g, e - g), (a + g, e - g)]; alt = [(a + g - h, c + g - h), (b - g + h, c + g - h), (b - g + h, e - g + h), (a + g - h, e - g + h)]
        vs = [(x, y, 0) for x, y in ust] + [(x, y, -.010) for x, y in alt]
        def U(q): u, v = (q[0] - a) / (b - a), (q[1] - c) / (e - c); return (1 - u, 1 - v) if don else (u, v)
        fs = [[0, 1, 2, 3]] + [[k + 4, (k + 1) % 4 + 4, (k + 1) % 4, k] for k in range(4)]; p.yuz(vs, fs, [[U(vs[k]) for k in f] for f in fs], f"beton_{no}")
    p.yuz([(-4, -3, -.009), (4, -3, -.009), (4, 3, -.009), (-4, 3, -.009)], [[0, 1, 2, 3]], [[(0, 0), (1, 0), (1, 1), (0, 1)]], "derz", True)
    p.yuz([(-4.15, -3.15, -.1), (-4.15, 3.15, -.1), (4.15, 3.15, -.1), (4.15, -3.15, -.1)], [[0, 1, 2, 3]], [[(0, 0), (1, 0), (1, 1), (0, 1)]], "dis_duvar", True)
    for a, b, u0 in ((-1.5, 1.5, .1), (-3.1, -2.1, .3)):                  # esikler
        p.yuz([(a, 3, -.001), (b, 3, -.001), (b, 3.15, -.001), (a, 3.15, -.001)], [[0, 1, 2, 3]], [[(u0, .4), (u0 + (b - a) / 3.4, .4), (u0 + (b - a) / 3.4, .45), (u0, .45)]], "beton_3", True)
    # tavan: kirisler ve tahtalar
    kx = [-3.2, -1.6, 0, 1.6, 3.2]
    for n in range(30):
        y = -2.9 + n * .2; k = rnd.choice(kx[1:4]) + .0; dz = rnd.uniform(0, .004)
        for a, b in ((-4, k), (k, 4)): p.kutu(((a + b) / 2, y, 2.9125 + dz), (b - a - .003, .194, .025), "ahsap_tavan", 0)
    for x in kx: p.kutu((x, 0, 2.815), (.12, 6, .17), "ahsap_tavan", .012, 2)
    p.kutu((0, 0, 2.99), (8.3, 6.3, .12), "dis_duvar", 0)
    # sarmal kapi rayi, kutusu
    for s in (-1, 1):
        p.kutu((s * 1.515, 2.985, 1.15), (.07, .07, 2.3), "sac_gri", .004); p.kutu((s * 1.62, 2.86, 2.44), (.02, .30, .34), "sac_gri", .004)
        for z in (.4, 1.2, 2.0): p.silindir((s * 1.535, 2.952, z), (s * 1.535, 2.944, z), .009, "celik", 6)
    p.kutu((0, 2.86, 2.45), (3.22, .28, .30), "sac_gri", .035, 2)
    for x in (-1.05, 0, 1.05): p.kutu((x, 2.858, 2.45), (.03, .288, .305), "sac_gri", .03, 2)
    # insan kapisi kasasi
    for x in (-3.075, -2.125): p.kutu((x, 3.065, 1.05), (.05, .17, 2.1), "ahsap_boyali", .004)
    p.kutu((-2.6, 3.065, 2.075), (.90, .17, .05), "ahsap_boyali", .004)
    for x in (-3.13, -2.07): p.kutu((x, 2.992, 1.075), (.075, .018, 2.15), "ahsap_boyali", .005)
    p.kutu((-2.6, 2.992, 2.1475), (1.135, .02, .075), "ahsap_boyali", .005)
    # pencere (x=-4): cerceve, cam, demir parmaklik, denizlik
    x = -4.06
    for y in (-.675, 0, .675): p.kutu((x, y, 1.55), (.06, .05, .9), "sac_krem", .006)
    for z in (1.125, 1.975): p.kutu((x, 0, z), (.06, 1.4, .05), "sac_krem", .006)
    p.kutu((x, 0, 1.72), (.045, 1.3, .03), "sac_krem", .005); p.kutu((-3.99, 0, 1.085), (.20, 1.52, .03), "sac_krem", .006)
    p.kutu((x, 0, 1.55), (.005, 1.31, .81), "cam", 0); p.kutu((-4.02, .03, 1.45), (.018, .02, .10), "pirinc", .004)
    for i in range(9): p.boru([(-4.13, -.62 + i * .155, 1.1), (-4.13, -.62 + i * .155, 2.0)], .007, "sac_siyah", 6, uc=False)
    for z in (1.3, 1.8): p.boru([(-4.13, -.7, z), (-4.13, .7, z)], .007, "sac_siyah", 6, uc=False)
    # siva ustu tesisat: boru, buat, anahtar, prizler
    p.boru(egri([(-1.86, 2.985, 1.28), (-1.86, 2.985, 2.6), (-1.86, 2.96, 2.72), (-1.86, 2.4, 2.735), (-1.86, .6, 2.735), (-1.86, 0, 2.735)], 3), .009, "kablo_gri", 8)
    p.kutu((-1.86, 2.99, 1.22), (.082, .022, .082), "plastik_sari", .006, 2); p.kutu((-1.86, 2.977, 1.225), (.052, .010, .052), "beyaz", .003, 1, D(8))
    for z in (1.7, 2.3): p.kutu((-1.86, 2.99, z), (.05, .02, .016), "celik", .003)
    def priz(c, rz):
        s = p.X; p.X = M.Translation(V(c)) @ D(0, 0, rz); p.kutu((0, -.008, 0), (.082, .016, .082), "plastik_sari", .005, 2)
        p.donel([(.026, 0), (.024, .003), (.021, .003), (.020, -.004), (0, -.004)], (0, -.016, 0), "beyaz", 14, (0, -1, 0))
        for a in (-.0095, .0095): p.silindir((a, -.0122, 0), (a, -.0128, 0), .0028, "siyah_mat", 6, pah=.0001)
        p.X = s
    for c, rz in (((-2.2, -3, .35), 180), ((1.0, -3, .35), 180), ((2.9, -3, .35), 180), ((4, -1.4, .35), -90), ((4, 1.2, .35), -90), ((-4, -1.8, .35), 90)): priz(c, rz)
    kok = p.bitir()
    # sarmal kapi: pivot ust orta
    k = Parca("GarajKapisi", (0, 3.05, 2.3), kok); pr = [(0., 0.), (.006, .004), (.014, .012), (.032, .019), (.055, .021), (.078, .018), (.092, .010), (.0985, .002)]; vs = []; zs = []
    for n in range(23):
        for z, y in pr:
            if n * .1 + z >= .05: zs.append((n * .1 + z, y))
    zs.append((2.3, 0))
    for (za, ya), (zb, yb) in zip(zs[:-1], zs[1:]):
        for t in (1, -1):
            q = [(-1.49, 3.05 - ya * t, za), (1.49, 3.05 - ya * t, za), (1.49, 3.05 - yb * t, zb), (-1.49, 3.05 - yb * t, zb)]
            if t < 0: q = [(a, b + .003, c) for a, b, c in q][::-1]
            k.yuz(q, [[0, 1, 2, 3]], [[((a + 1.5) / 3, c / 2.3) for a, b, c in q]], "sac_kapi")
    k.kutu((0, 3.045, .035), (2.98, .05, .07), "sac_gri", .006); k.kutu((0, 3.03, .005), (2.98, .02, .012), "lastik", .002)
    for x in (-.55, .55):
        k.boru(egri([(x - .07, 3.03, .30), (x - .07, 2.99, .30), (x - .05, 2.98, .30), (x + .05, 2.98, .30), (x + .07, 2.99, .30), (x + .07, 3.03, .30)], 3), .007, "celik", 8)
        for a in (-.07, .07): k.kutu((x + a, 3.026, .30), (.035, .006, .05), "celik", .002)
    k.kutu((0, 3.022, 1.05), (.14, .012, .09), "celik", .004); k.silindir((0, 3.018, 1.05), (0, 3.0, 1.05), .02, "pirinc", 14); k.kutu((0, 2.985, 1.05), (.085, .012, .018), "celik", .005, 2)
    k.bitir(40)
    # insan kapisi: mentese pivotu, acinca iceri (+z Unity) doner
    d = Parca("Kapi", (-3.05, 3.0, 0), kok); c = -2.6; y = 3.02
    for x in (-2.985, -2.215): d.kutu((x, y, 1.03), (.125, .04, 2.035), "ahsap_boyali", .004)
    for z, h in ((.125, .22), (.95, .16), (1.98, .135)): d.kutu((c, y, z), (.65, .04, h), "ahsap_boyali", .004)
    for z, h in ((.5525, .64), (1.471, .89)):
        d.kutu((c, y, z), (.66, .014, h), "ahsap_boyali", 0, 1, None, 2); d.kutu((c, y, z), (.52, .028, h - .13), "ahsap_boyali", .012, 1, None, 2)
    for t in (-1, 1):
        a = y + t * .022; d.kutu((-2.215, a, 1.02), (.045, .006, .22), "pirinc", .002); d.boru(egri([(-2.215, a, 1.06), (-2.215, a + t * .035, 1.06), (-2.225, a + t * .048, 1.06), (-2.26, a + t * .05, 1.062), (-2.33, a + t * .05, 1.055)], 3), .008, "pirinc", 8)
        d.silindir((-2.215, a, .965), (-2.215, a + t * .006, .965), .009, "siyah_mat", 8)
    for z in (.25, 1.0, 1.8): d.silindir((-3.05, 2.996, z - .045), (-3.05, 2.996, z + .045), .008, "pirinc", 8)
    d.bitir()
