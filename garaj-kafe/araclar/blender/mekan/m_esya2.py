from ortak import *
def elektrik_panosu():
    p = Parca("elektrik_panosu"); w, h, d = .35, .5, .12
    p.kutu((0, .052, .25), (w, .016, h), "sac_gri", .004)
    for s in (-1, 1): p.kutu((s * (w / 2 - .005), 0, .25), (.010, d, h), "sac_gri", .003); p.kutu((0, 0, .25 + s * (h / 2 - .005)), (w, d, .010), "sac_gri", .003)
    for s in (-1, 1): p.kutu((s * .156, -.052, .25), (.030, .012, .488), "sac_gri", .003); p.kutu((0, -.052, .25 + s * .230), (.30, .012, .032), "sac_gri", .003)
    p.kutu((0, -.022, .25), (.322, .010, .47), "sac_siyah", .002)                # ic plaka
    p.kutu((0, -.034, .365), (.22, .018, .10), "plastik_siyah", .005, 2)           # sigorta sirasi
    for i in range(6): x = -.0875 + i * .035; p.kutu((x, -.048, .365), (.030, .014, .082), "plastik_sari", .003); p.kutu((x, -.060, .374 if i != 4 else .358), (.012, .016, .020), "siyah_mat" if i != 0 else "kirmizi", .003)
    for i in range(6): p.kutu((-.0875 + i * .035, -.0275, .430), (.026, .002, .010), "beyaz", 0)
    p.kutu((0, -.036, .20), (.12, .022, .15), "plastik_siyah", .006, 2)           # salter govdesi
    for s in (-1, 1): p.kutu((s * .034, -.052, .20), (.012, .024, .05), "sac_siyah", .003); p.kutu((s * .047, -.0475, .20 + .055), (.012, .002, .012), "beyaz", 0)
    p.kutu((-.1, -.0275, .20), (.044, .002, .044), "kirmizi", 0); p.kutu((-.1, -.0290, .20), (.030, .002, .008), "beyaz", 0, 1, D(0, 45))
    ok = [(.085, .172), (.125, .172), (.105, .210)]; p.yuz([(a, -.0275, b) for a, b in ok], [[0, 1, 2]], [[(0, 0)] * 3], "sari", True)
    sm = [(.108, .203), (.0975, .188), (.105, .188), (.102, .176), (.1125, .192), (.105, .192)]; p.yuz([(a, -.0280, b) for a, b in sm], [[0, 1, 2, 5], [5, 2, 3, 4]], [[(0, 0)] * 4] * 2, "siyah_mat", True)
    for sx in (-1, 1):
        for sz in (-1, 1): p.silindir((sx * .156, -.057, .25 + sz * .228), (sx * .156, -.061, .25 + sz * .228), .007, "celik", 8)
    for x, m in ((-.10, "kablo_siyah"), (-.06, "kablo_gri"), (.02, "kablo_siyah")): p.boru(egri([(x, .0, .455), (x, -.030, .452), (x, -.032, .418)], 3), .005, m, 6)
    for x in (-.08, .06): p.silindir((x, 0, .498), (x, 0, .515), .014, "plastik_siyah", 12)
    k = p.bitir(); s = Parca("Salter", (0, -.055, .20), k)
    s.silindir((-.030, -.055, .20), (.030, -.055, .20), .009, "celik", 12)
    for x in (-.018, .018): s.kutu((x, -.066, .232), (.007, .010, .075), "celik", .002, 1, D(16))
    s.silindir((-.032, -.077, .268), (.032, -.077, .268), .012, "kirmizi", 14, pah=.004); s.bitir()

def lamba():
    p = Parca("lamba")
    p.donel([(.190, 0), (.194, .003), (.190, .007), (.170, .042), (.130, .078), (.080, .102), (.046, .114), (.040, .150), (.030, .168), (.012, .176), (0, .176)], (0, 0, 0), "sac_yesil", 28)
    p.donel([(0, .104), (.044, .104), (.078, .094), (.128, .070), (.166, .036), (.186, .004), (.190, 0)], (0, 0, 0), "beyaz", 28)
    p.donel([(0, .058), (.017, .058), (.018, .105), (0, .105)], (0, 0, 0), "pirinc", 12)
    p.donel([(0, .0), (.012, .002), (.024, .010), (.030, .024), (.028, .040), (.018, .056), (.015, .066)], (0, 0, 0), "ampul_isik", 16)
    p.boru([(0, 0, .17), (0, 0, .87)], .0035, "kablo_siyah", 6, uc=False); p.donel([(.010, .845), (.045, .868), (.050, .880), (.050, .90), (0, .90)], (0, 0, 0), "sac_yesil", 18); p.donel([(0, .846), (.010, .845)], (0, 0, 0), "sac_yesil", 18)
    p.bitir(45)

def buzdolabi():
    p = Parca("buzdolabi"); w, d, h = .58, .60, 1.48
    p.kutu((0, .03, .04 + (h - .04) / 2), (w, d - .06, h - .04), "sac_krem", .035, 3); p.kutu((0, .0, .05), (w - .06, d - .10, .06), "siyah_mat", .004)
    for x in (-.23, .23):
        for y in (-.2, .25): p.silindir((x, y, 0), (x, y, .03), .018, "plastik_siyah", 10)
    p.kutu((0, -.245, .765), (w - .03, .012, 1.34), "siyah_mat", .004)
    for z0, z1 in ((.10, 1.045), (1.057, h - .012)): p.kutu((0, -.272, (z0 + z1) / 2), (w, .052, z1 - z0), "sac_krem", .020, 3)
    for z0, z1 in ((.72, .98), (1.12, 1.34)):
        p.boru(egri([(-.235, -.296, z0), (-.235, -.322, z0 + .012), (-.235, -.330, z0 + .04), (-.235, -.330, z1 - .04), (-.235, -.322, z1 - .012), (-.235, -.296, z1)], 3), .009, "krom", 8); [p.silindir((-.235, -.296, z), (-.235, -.301, z), .015, "krom", 10) for z in (z0, z1)]
    p.kutu((.16, -.299, 1.395), (.13, .006, .026), "krom", .003, 2); p.kutu((.16, -.3025, 1.395), (.11, .002, .012), "kirmizi", .0005)
    for z in (.10, 1.051, 1.47): p.kutu((.27, -.272, z), (.03, .03, .012), "krom", .003)
    # miknatislar, not, cikartmalar
    p.levha((.03, -.2992, .80), .105, .148, "kupur", D(0, 4)); [p.kutu((.03, -.2998, .845 - i * .018), (.075 - (i % 3) * .012, .0006, .003), "mavi", 0, 1, D(0, 4)) for i in range(6)]
    for x, z, m in ((.035, .866, "kirmizi"), (.17, .90, "sari"), (-.10, .62, "yesil")): p.silindir((x, -.298, z), (x, -.306, z), .013, m, 12)
    p.levha((.17, -.2992, .853), .09, .064, "poster_1", D(0, -6), (0, .35, 1, .85)); p.levha((.05, -.2992, 1.22), .10, .141, "poster_2", D(0, 7))
    for i in range(14): p.boru([(-.24, .306, .30 + i * .07), (.24, .306, .30 + i * .07)], .003, "siyah_mat", 4, uc=False)
    for x in (-.2, 0, .2): p.kutu((x, .303, .755), (.012, .006, .96), "siyah_mat", 0)
    p.kutu((0, .27, .17), (.36, .08, .18), "plastik_siyah", .02, 2); p.boru(egri([(.15, .30, .12), (.20, .32, .03), (.26, .30, .008), (.30, .18, .006), (.33, .24, .006), (.31, .31, .006)], 5), .004, "kablo_siyah", 6)
    p.bitir()

def bisiklet():
    p = Parca("bisiklet"); p.X = D(0, 5); R = .33; yo, ya = -.53, .50; b = "sac_mavi"; mx = 0
    def hal(y, z, r, x=0, n=28): return [(x, y + r * math.cos(2 * math.pi * i / n), z + r * math.sin(2 * math.pi * i / n)) for i in range(n)]
    for y in (yo, ya):
        p.boru(hal(y, R, R - .020), .020, "lastik", 8, True); p.boru(hal(y, R, R - .043), .010, "celik", 6, True); p.silindir((-.045, y, R), (.045, y, R), .014, "celik", 10); p.silindir((-.065, y, R), (.065, y, R), .006, "celik", 6)
        for i in range(20):
            a = 2 * math.pi * i / 20; t = 1 if i % 2 else -1; a2 = a + (.45 if i % 4 < 2 else -.45); p.boru([(t * .03, y + .013 * math.cos(a2), R + .013 * math.sin(a2)), (0, y + (R - .05) * math.cos(a), R + (R - .05) * math.sin(a))], .0011, "krom", 3, uc=False)
    # camurluklar
    for y, a0, a1 in ((yo, 25, 170), (ya, 5, 165)):
        n = 12; r = R + .016; vs = []; q = []; uu = []
        for i in range(n + 1):
            a = math.radians(a0 + (a1 - a0) * i / n)
            for x, dr in ((-.030, -.012), (-.016, 0), (.016, 0), (.030, -.012)): vs.append((x, y - (r + dr) * math.cos(a), R + (r + dr) * math.sin(a)))
        for i in range(n):
            for k in range(3): f = [i * 4 + k, i * 4 + k + 1, i * 4 + k + 5, i * 4 + k + 4]; u = [(k * .03, i * .06), (k * .03 + .03, i * .06), (k * .03 + .03, i * .06 + .06), (k * .03, i * .06 + .06)]; q += [f[::-1], f]; uu += [u[::-1], u]
        ust = [(a_, b_, c_) for a_, b_, c_ in vs]; m = len(vs); alt = [(a_, y + (b_ - y) * .992, R + (c_ - R) * .992) for a_, b_, c_ in vs]
        p.yuz(ust, q[1::2], uu[1::2], b); p.yuz(alt, q[0::2], uu[0::2], b)
    gb, st, bb = (0, -.36, .80), (0, .17, .80), (0, .09, .30); ga = (0, -.385, .70); aks = lambda t: (t * .058, ya, R)
    p.boru([gb, ga], .021, b, 10); p.boru([(0, -.365, .775), (0, .165, .765)], .015, b, 10); p.boru([(0, -.38, .715), bb], .018, b, 10); p.boru([bb, st], .016, b, 10); p.silindir((-.04, *bb[1:]), (.04, *bb[1:]), .023, b, 12)
    for t in (-1, 1): p.boru([(t * .012, .165, .75), (t * .045, .33, .55), aks(t)], .009, b, 7); p.boru([(t * .02, .10, .30), (t * .045, .24, .305), aks(t)], .010, b, 7); p.boru(egri([(t * .010, -.395, .69), (t * .045, -.41, .64), (t * .055, -.44, .56), (t * .055, yo, R)], 3), .011, b, 7)
    p.kutu((0, -.395, .692), (.09, .04, .03), b, .008); p.boru([gb, (0, -.345, .90)], .012, "krom", 8)
    p.boru(egri([(-.29, -.19, .955), (-.24, -.24, .97), (-.14, -.33, .95), (0, -.365, .905), (.14, -.33, .95), (.24, -.24, .97), (.29, -.19, .955)], 4), .0105, "krom", 8)
    for t in (-1, 1):
        p.boru([(t * .235, -.245, .970), (t * .30, -.180, .952)], .016, "plastik_siyah", 10); p.boru(egri([(t * .20, -.285, .955), (t * .24, -.29, .945), (t * .30, -.235, .925)], 3), .005, "krom", 6)
        p.boru(egri([(t * .20, -.285, .955), (t * .12, -.44, .93), (t * .03, -.45, .80), (t * .015, -.40, .70)], 4), .0025, "kablo_siyah", 5)
    p.donel([(0, 0), (.024, 0), (.024, .006), (.018, .016), (0, .020)], (.13, -.335, .955), "krom", 12)
    p.donel([(0, -.03), (.02, -.028), (.036, -.008), (.040, .012), (.040, .016), (.036, .016), (0, .010)], (0, -.435, .83), "krom", 14, (0, -1, 0)); p.donel([(.036, .0155), (0, .022)], (0, -.435, .83), "beyaz", 14, (0, -1, 0))
    p.boru([st, (0, .195, .90)], .012, "krom", 8); p.yastik((0, .20, .925), (.20, .27, .06), "deri_siyah", .55, 7, D(3), lambda q: (-.060 * q.x * max(0, -q.y + .15), 0, 0))
    for t in (-1, 1): p.donel([(.016, 0), (.018, .012), (.014, .024), (.017, .036)], (t * .055, .265, .868), "krom", 8)
    # aynakol, zincir, pedal
    p.donel([(.070, 0), (.092, 0), (.092, .004), (.070, .004), (.070, 0)], (-.048, *bb[1:]), "celik", 24, (-1, 0, 0)); [p.kutu((-.050, bb[1] + .04 * math.cos(a), bb[2] + .04 * math.sin(a)), (.004, .075, .014), "celik", .001, 1, D(math.degrees(a))) for a in (0, 1.2566, 2.513, 3.77, 5.027)]; p.donel([(0, 0), (.036, 0), (.036, .005), (0, .005)], (-.047, ya, R), "celik", 14, (-1, 0, 0))
    zn = [(-.050, bb[1] - .092 * math.sin(a), bb[2] + .092 * math.cos(a)) for a in [math.pi * i / 8 for i in range(9)]] + [(-.050, ya + .036 * math.sin(a), R - .036 * math.cos(a)) for a in [math.pi * i / 5 for i in range(6)]]; p.boru(zn, .0045, "sac_siyah", 4, True)
    for t in (-1, 1): y1, z1 = bb[1] - t * .13, bb[2] - t * .105; p.boru([(t * .062, bb[1], bb[2]), (t * .070, y1, z1)], .008, "krom", 7); p.silindir((t * .065, y1, z1), (t * .165, y1, z1), .005, "celik", 6); p.kutu((t * .12, y1, z1), (.085, .065, .022), "plastik_siyah", .005)
    for t in (-1, 1): p.boru([(t * .055, .28, .705), (t * .055, .66, .705)], .005, "krom", 6); p.boru([(t * .055, .58, .705), aks(t)], .004, "krom", 6)
    for i in range(6): p.boru([(-.055, .30 + i * .07, .705), (.055, .30 + i * .07, .705)], .004, "krom", 5, uc=False)
    p.kutu((0, ya + R * .72 + .05, .60), (.045, .012, .03), "kirmizi", .004); p.boru([(.03, .20, .30), (.085, .22, .165), (.135, .235, .022)], .007, "sac_siyah", 7); p.bitir(45)

def lastikler():
    p = Parca("lastikler"); pr = [(.205, .040), (.202, .018), (.230, .004), (.262, 0), (.287, .009), (.302, .030), (.309, .050), (.303, .053), (.303, .057), (.311, .059), (.311, .094)]
    pr += [(r, .19 - h) for r, h in pr[::-1]]; pr = pr[:0] + pr; ic = [(.205, .150), (.220, .150), (.268, .145), (.288, .115), (.288, .075), (.268, .045), (.220, .040), (.205, .040)]
    def las(X):
        s = p.X; p.X = X; p.donel(pr, (0, 0, 0), "lastik", 26, us=4); p.donel(ic, (0, 0, 0), "lastik", 26, us=3)
        for i in range(26):                                               # sirt disleri
            for t in (-1, 1): a = 360 / 26 * (i + (.5 if t > 0 else 0)); q = D(0, 0, a); p.kutu(q @ V((.3015, 0, .095 + t * .060)), (.018, .040, .034), "lastik", 0, 1, q @ D(t * 14) @ D(0, t * 12), None, None)
        p.X = s
    las(M.Translation(V((.0, 0, 0)))); las(M.Translation(V((.022, -.015, .186))) @ D(0, 0, 40)); las(M.Translation(V((-.018, .012, .372))) @ D(0, 0, 75)); p.bitir(35)

def boya_kutulari():
    p = Parca("boya_kutulari")
    def kutu(x, y, z, r, h, renk, kapak=True, a=0):
        s = p.X; p.X = M.Translation(V((x, y, z))) @ D(0, 0, a); p.donel([(0, .003), (r - .006, .003), (r - .003, 0), (r, .002), (r, .008), (r - .002, .010), (r - .002, .20 * h)], (0, 0, 0), "celik", 24)
        p.donel([(r - .0015, .20 * h), (r - .0015, .82 * h)], (0, 0, 0), "boya_etiket", 24, us=1, kay=False); u = [(r - .002, .82 * h), (r - .002, h - .008), (r + .001, h - .006), (r + .001, h), (r - .006, h)]; p.donel(u, (0, 0, 0), "celik", 24)
        if kapak: p.donel([(r - .006, h), (r - .010, h - .005), (r - .020, h - .005), (r - .022, h - .002), (0, h - .002)], (0, 0, 0), "celik", 24)
        else: p.donel([(r - .006, h), (r - .008, h - .004), (r - .007, h - .035)], (0, 0, 0), renk, 24); p.donel([(r - .007, h - .035), (0, h - .035)], (0, 0, 0), renk, 24)
        q = random.Random(int(x * 1000 + z * 77 + 5000))                   # akmis boya
        for i in range(3):
            aa = q.uniform(0, 6.28); L = q.uniform(.02, .42 * h); e = (math.cos(aa) * (r + .0008), math.sin(aa) * (r + .0008)); p.boru([(e[0], e[1], h - .002), (e[0], e[1], h - L * .5), (e[0], e[1], h - L), (e[0], e[1], h - L - .006)], [.006, .0028, .0042, .001], renk, 5)
        for t in (-1, 1): p.silindir((t * (r - .003), 0, h * .86), (t * (r + .006), 0, h * .86), .008, "celik", 8)
        p.boru([(t * (r + .003) * math.cos(b), -(r + .004) * math.sin(b), h * .86 - .06 * math.sin(b)) for t in (1,) for b in [math.pi * i / 12 for i in range(13)]], .0018, "celik", 5); p.X = s
    kutu(-.13, .06, 0, .085, .19, "turuncu", True, 20); kutu(.06, .10, 0, .085, .19, "yesil", True, 200); kutu(-.05, .08, .192, .085, .19, "beyaz", True, 110); kutu(.13, -.10, 0, .085, .19, "mavi", False, -30); kutu(-.08, -.13, 0, .055, .12, "kirmizi", True, 60)
    s = p.X; p.X = M.Translation(V((.13, -.10, .1895))) @ D(0, 0, 35)       # kutunun ustunde firca
    p.kutu((.085, 0, .008), (.13, .024, .012), "ahsap_eski", .005, 2); p.kutu((-.005, 0, .008), (.05, .058, .014), "celik", .003); p.kutu((-.055, 0, .008), (.055, .056, .011), "mavi", .004); p.X = s
    p.kutu((.27, .06, .002), (.10, .06, .004), "ahsap_eski", .001, 1, D(0, 0, 25)); p.bitir()

def hali():
    p = Parca("hali"); W, L = 2.0, 1.4; n, m = 28, 20; T = .008
    def yer(u, v, alt=0):
        x, y = (u - .5) * W, (v - .5) * L; z = .004 * (1 + math.sin(x * 5 + y * 3)) * 1 + .010 * math.exp(-((x + .35 - y * .3) / .07) ** 2) * (1 - (2 * v - 1) ** 2 * .4); z *= min(1, min(u, 1 - u, v, 1 - v) * 14)
        x += .012 * math.sin(v * 6) * (2 * abs(u - .5)); y += .012 * math.sin(u * 7 + 1) * (2 * abs(v - .5)); P = V((x, y, z + (0 if alt else T)))
        k = (x * .707 - y * .707) - (.98)                                 # kivrilmis kose
        if k > 0: r = .055; a = min(k / r, 1.9); q = V((.707, -.707, 0)); rr = r - (T if not alt else 0); P = P - q * k + q * (math.sin(a) * rr) + V((0, 0, r - T * 0 - math.cos(a) * rr - (T if not alt else 0))) + (q * math.cos(a) + V((0, 0, math.sin(a)))) * max(0, k - r * 1.9)
        return P
    for alt in (0, 1):
        vs = [yer(i / n, j / m, alt) for j in range(m + 1) for i in range(n + 1)]; fs = []; us = []
        for j in range(m):
            for i in range(n):
                f = [(i, j), (i + 1, j), (i + 1, j + 1), (i, j + 1)]; f = f[::-1] if alt else f; fs.append([b * (n + 1) + a for a, b in f]); us.append([(a / n, b / m) if not alt else (a / n, b / m) for a, b in f])
        p.yuz(vs, fs, us, "hali")
    kn = [(i / n, 0) for i in range(n + 1)] + [(1, j / m) for j in range(1, m + 1)] + [(i / n, 1) for i in range(n - 1, -1, -1)] + [(0, j / m) for j in range(m - 1, -1, -1)]
    for (a, b), (c, d) in zip(kn[:-1], kn[1:]): e = lambda u, v: (min(max(u, .004), .996), min(max(v, .006), .994)); p.yuz([yer(a, b, 1), yer(c, d, 1), yer(c, d), yer(a, b)], [[0, 1, 2, 3]], [[e(a, b), e(c, d), e(c, d), e(a, b)]], "hali")
    for s in (0, 1):                                                       # sacak
        for i in range(76):
            v = (i + .5) / 76; A = yer(s, v); B = yer(s, v, 1); q = V((1 if s else -1, 0, 0))
            if s and v < .06: continue
            w = .0055; L_ = rnd.uniform(.045, .065); dy = rnd.uniform(-.012, .012); a1 = V((A.x, A.y - w, .0065)); a2 = V((A.x, A.y + w, .0065)); b1 = a1 + q * L_ + V((0, dy + w * .5, -.005)); b2 = a2 + q * L_ + V((0, dy - w * .5, -.005)); o = [a1, b1, b2, a2]
            p.yuz(o if s else o[::-1], [[0, 1, 2, 3]], [[(0, 0)] * 4], "kupur")
    p.bitir(50)

def tabela():
    p = Parca("tabela"); W, H = .9, .35; h = H / 4
    for i in range(4):
        dx = (0, .006, -.005, .003)[i]; a = (0, .25, -.3, .2)[i]; s = p.X; p.X = M.Translation(V((dx, 0, h * (i + .5)))) @ D(0, a); e = .0015; hh = h - .003
        p.kutu((0, .001, 0), (W - .012, .018, hh), "ahsap_eski", .002); y = -.0084
        p.yuz([(-W / 2 + .007, y, -hh / 2 + e), (W / 2 - .007, y, -hh / 2 + e), (W / 2 - .007, y, hh / 2 - e), (-W / 2 + .007, y, hh / 2 - e)], [[0, 1, 2, 3]], [[(.007, i / 4 + .004), (.993, i / 4 + .004), (.993, i / 4 + .246), (.007, i / 4 + .246)]], "tabela", True); p.X = s
        for x in (-.33, .33):
            for z in (-.02, .02): p.silindir((x, -.0075, h * (i + .5) + z), (x, -.0098, h * (i + .5) + z), .0045, "celik", 8)
    for x in (-.33, .33): p.kutu((x, .0175, .175), (.045, .016, .33), "ahsap_eski", .003, 1, None, 2)
    p.boru(egri([(-.33, .02, .335), (-.20, .016, .40), (0, .012, .47), (.20, .016, .40), (.33, .02, .335)], 5), .0035, "kupur", 6)
    for x in (-.33, .33): p.donel([(0, -.012), (.009, -.008), (.011, 0), (.009, .008), (0, .012)], (x, .018, .338), "kupur", 8)
    p.bitir()

def soba():
    p = Parca("soba"); w, h = .42, .46
    p.kutu((0, .0575, .05 + h / 2), (w, .065, h), "sac_krem", .022, 3)
    for s in (-1, 1): p.kutu((s * (w / 2 - .016), -.012, .05 + h / 2), (.032, .075, h), "sac_krem", .012, 2)
    p.kutu((0, -.012, .05 + h - .035), (w - .05, .075, .07), "sac_krem", .010, 2); p.kutu((0, -.012, .068), (w - .05, .075, .036), "sac_krem", .010, 2)
    n = 10; z0, z1 = .086, .44; q = [(-.034 + .038 * math.sin(math.pi * i / n) ** .7 + .03, z0 + (z1 - z0) * i / n) for i in range(n + 1)]
    for (ya, za), (yb, zb) in zip(q[:-1], q[1:]): p.yuz([(-.178, ya - .02, za), (.178, ya - .02, za), (.178, yb - .02, zb), (-.178, yb - .02, zb)], [[0, 1, 2, 3]], [[(0, 0)] * 4], "reflektor")
    for z in (.19, .335):
        p.silindir((-.165, -.012, z), (.165, -.012, z), .0075, "rezistans_isik", 10); [p.silindir((s * .178, -.012, z), (s * .155, -.012, z), .012, "beyaz", 10) for s in (-1, 1)]
    for i in range(13): x = -.168 + i * .028; p.boru([(x, -.030, z0 - .006), (x, -.050, z0 + .012), (x, -.050, z1 - .012), (x, -.030, z1 + .006)], .0016, "krom", 5, uc=False)
    for z in (.17, .262, .355): p.boru([(-.18, -.0475, z), (.18, -.0475, z)], .002, "krom", 5, uc=False)
    p.donel([(.021, 0), (.021, .004), (.017, .006), (.015, .020), (0, .021)], (.12, -.048, .475), "plastik_siyah", 16, (0, -1, 0)); p.kutu((.12, -.0695, .484), (.003, .002, .014), "beyaz", 0); p.kutu((-.13, -.050, .475), (.012, .004, .008), "led_isik", .001); p.kutu((-.03, -.050, .475), (.10, .003, .014), "kirmizi", .001)
    for s in (-1, 1): p.kutu((s * .15, .015, .028), (.035, .22, .022), "plastik_siyah", .008, 2); p.kutu((s * .15, .02, .045), (.03, .06, .03), "plastik_siyah", .004); [p.kutu((s * .15, y, .009), (.032, .03, .018), "lastik", .004) for y in (-.07, .10)]
    p.boru(egri([(-.07, .06, .50), (-.07, .06, .535), (-.05, .06, .545), (.05, .06, .545), (.07, .06, .535), (.07, .06, .50)], 3), .008, "plastik_siyah", 8)
    for i in range(8): p.kutu((-.105 + i * .03, .0905, .42), (.006, .002, .06), "siyah_mat", 0)
    p.boru(egri([(-.12, .088, .10), (-.13, .12, .05), (-.16, .15, .008), (-.26, .14, .006), (-.30, .05, .006), (-.25, -.02, .006), (-.27, -.10, .006)], 5), .0045, "kablo_siyah", 6); p.kutu((-.274, -.125, .012), (.026, .05, .022), "plastik_siyah", .005, 2, D(0, 0, -8)); [p.silindir((-.2805 + t * .009, -.150, .012), (-.283 + t * .009, -.168, .012), .0025, "krom", 6) for t in (-1, 1)]
    p.bitir()

def kablo_yigini():
    p = Parca("kablo_yigini"); r = random.Random(21)
    for k, (m, kal, n) in enumerate((("kablo_siyah", .0045, 12), ("kablo_gri", .0035, 10), ("kablo_mavi", .0034, 11), ("kablo_sari", .0032, 9))):
        P = []; a = r.random() * 6
        for i in range(n): a += r.uniform(1.0, 1.4); R = r.uniform(.07, .19); P.append((R * math.cos(a) * 1.15, R * math.sin(a), .006 + k * .009 + r.uniform(0, .035) * math.exp(-(R / .16) ** 2) * 1.6))
        u = r.random() * 6.28; P += [(.27 * math.cos(u), .25 * math.sin(u), .005), (.33 * math.cos(u + .15), .30 * math.sin(u + .15), .005)]; e = egri(P, 8); p.boru([(x, y, max(z, kal)) for x, y, z in e], kal, m, 5)
        d = (e[-1] - e[-2]).normalized(); g = math.degrees(math.atan2(d.y, d.x)); c = e[-1]
        if k % 2: p.kutu(c + d * .012 + V((0, 0, .003)), (.026, .012, .010), "plastik_siyah" if k != 3 else "beyaz", .002, 1, D(0, 0, g)); p.kutu(c + d * .029 + V((0, 0, .003)), (.010, .009, .006), "krom", .001, 1, D(0, 0, g))
        else: p.kutu(c + d * .016 + V((0, 0, .008)), (.040, .028, .022), "plastik_siyah", .006, 2, D(0, 0, g)); [p.silindir(c + d * .034 + V((-d.y, d.x, 0)) * t * .0095 + V((0, 0, .008)), c + d * .052 + V((-d.y, d.x, 0)) * t * .0095 + V((0, 0, .008)), .0024, "krom", 6) for t in (-1, 1)]
    s = p.X; p.X = M.Translation(V((.02, -.21, 0))) @ D(0, 0, 12)            # uzatma priz
    p.kutu((0, 0, .021), (.30, .058, .038), "plastik_sari", .008, 2); p.kutu((.128, 0, .0415), (.018, .028, .008), "kirmizi", .003)
    for i in range(4):
        x = -.115 + i * .057; p.donel([(.0225, -.001), (.0215, .002), (.0195, .002), (.0190, -.0012), (0, -.0012)], (x, 0, .0415), "beyaz", 14); [p.silindir((x + t * .0067, t * .0067, .0395), (x + t * .0067, t * .0067, .0409), .0026, "siyah_mat", 6, pah=.0001) for t in (-1, 1)]
    p.boru(egri([(-.15, 0, .02), (-.20, .01, .008), (-.24, .08, .006), (-.20, .17, .010), (-.08, .22, .03)], 5), .0045, "plastik_sari", 6); p.X = s; p.bitir(50)

def _afis(ad, kose, t0):
    p = Parca(ad); W, H = .5, .707; n, m = 10, 14; r = random.Random(t0)
    def yer(u, v, a=0):
        if a: q0 = yer(u, v); e = .002; du = yer(u + e, v) - yer(u - e, v); dv = yer(u, v + e) - yer(u, v - e); return q0 - du.cross(dv).normalized() * .0010
        y = -.003 - .0022 * (1 + math.sin(u * 5 + v * 7 + t0)); q = max(0, (1.25 - (u if kose[0] == 0 else 1 - u) * 5 - (v if kose[1] == 0 else 1 - v) * 5 * .75)); y -= .045 * q ** 1.7; dz = (.028 * q ** 1.6) * (1 if kose[1] == 0 else -1); dx = .016 * q ** 1.6 * (1 if kose[0] == 0 else -1); return V(((u - .5) * W + dx, y, v * H + dz))
    for a in (0, 1):
        vs = [yer(i / n, j / m, a) for j in range(m + 1) for i in range(n + 1)]; fs = [[j * (n + 1) + i, j * (n + 1) + i + 1, (j + 1) * (n + 1) + i + 1, (j + 1) * (n + 1) + i] for j in range(m) for i in range(n)]
        us = [[(i / n, j / m), ((i + 1) / n, j / m), ((i + 1) / n, (j + 1) / m), (i / n, (j + 1) / m)] for j in range(m) for i in range(n)]; p.yuz(vs, [f[:1] + f[:0:-1] for f in fs] if a else fs, [u[:1] + u[:0:-1] for u in us] if a else us, "kupur" if a else ad)
    for u, v in ((.04, .97), (.96, .97), (.04, .03), (.96, .03)):
        if (u > .5) == bool(kose[0]) and (v > .5) == bool(kose[1]): continue
        c = yer(u, v); p.kutu((c.x, c.y - .0012, c.z), (.075, .0008, .024), "bant", 0, 1, D(0, (45 if (u > .5) == (v > .5) else -45) + r.uniform(-9, 9)))
    p.bitir(60)
def poster_1(): _afis("poster_1", (1, 0), 1)
def poster_2(): _afis("poster_2", (0, 0), 4)
