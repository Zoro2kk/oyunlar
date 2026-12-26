from ortak import *
def masa():
    p = Parca("masa"); p.kutu((0, 0, .736), (1.2, .65, .024), "plastik_siyah", .003); p.kutu((0, 0, .7475), (1.194, .644, .005), "laminat", .0015)
    for s in (-1, 1):
        x = s * .54
        for y in (-.27, .27): p.kutu((x, y, .372), (.04, .04, .704), "sac_siyah", .004); p.kutu((x, y, .010), (.046, .046, .02), "plastik_siyah", .004)
        p.kutu((x, 0, .706), (.04, .50, .036), "sac_siyah", .003); p.kutu((x, 0, .13), (.03, .50, .03), "sac_siyah", .003)
    p.kutu((0, .275, .706), (1.04, .03, .036), "sac_siyah", .003); p.kutu((0, .285, .52), (1.04, .012, .30), "sac_siyah", .003)
    p.kutu((0, -.25, .710), (1.04, .025, .028), "sac_siyah", .003)
    for x in (-.35, .35):                                                 # kablo gecis halkasi
        p.donel([(.036, 0), (.036, .002), (.033, .004), (.027, .004), (.025, .001), (0, .001)], (x, .25, .75), "plastik_siyah", 18)
    p.kutu((0, .21, .64), (.70, .12, .006), "sac_siyah", .002); p.kutu((0, .152, .66), (.70, .005, .045), "sac_siyah", .001)   # kablo tavasi
    for x in (-.33, .33): p.kutu((x, .21, .68), (.02, .12, .08), "sac_siyah", .002)
    p.boru(egri([(.42, -.225, .724), (.42, -.225, .68), (.42, -.245, .655), (.42, -.285, .652), (.42, -.305, .675)], 4), .006, "sac_siyah", 8)   # kulaklik askisi
    p.bitir()

def sandalye():
    p = Parca("sandalye")
    for i in range(5):
        a = math.radians(90 + 72 * i); d = V((math.cos(a), math.sin(a), 0)); s = p.X; p.X = D(0, 0, math.degrees(a))
        p.kutu((.155, 0, .098), (.27, .05, .034), "plastik_siyah", .010, 1, D(0, 5)); p.silindir((.283, 0, .055), (.283, 0, .10), .012, "celik", 8)
        for t in (-1, 1): p.donel([(0, 0), (.022, 0), (.028, .004), (.028, .016), (.022, .020), (0, .020)], (.292, t * .016 - .010, .028), "plastik_siyah", 9, (0, 1, 0))
        p.kutu((.288, 0, .048), (.054, .016, .034), "plastik_siyah", .008); p.X = s
    p.donel([(.0, .078), (.045, .078), (.05, .085), (.045, .13), (.034, .14), (.034, .24), (.028, .245), (.028, .30), (0, .30)], (0, 0, 0), "plastik_siyah", 16); p.silindir((0, 0, .29), (0, 0, .37), .018, "krom", 12)
    p.kutu((0, .0, .372), (.20, .26, .035), "sac_siyah", .008); p.kutu((0, .02, .392), (.46, .44, .016), "plastik_siyah", .006)
    p.boru(egri([(.08, -.05, .37), (.18, -.06, .365), (.25, -.07, .36)], 3), .006, "sac_siyah", 6); p.yastik((.27, -.072, .359), (.06, .026, .014), "plastik_siyah", .5, 3)
    # oturma: ortasi cokmus minder ve yan destekler
    cok = lambda q: (0, 0, -.014 * max(0, 1 - q.x ** 2) * max(0, 1 - q.y ** 2) if q.z > 0 else 0)
    p.yastik((0, -.015, .437), (.385, .50, .105), "deri_siyah", .36, 6, None, cok)
    for s in (-1, 1): p.yastik((s * .225, -.02, .447), (.115, .49, .125), "deri_kirmizi", .42, 5, D(0, s * -8))
    # sirt: 12 derece yatik
    s0 = p.X; p.X = M.Translation(V((0, .225, .46))) @ D(-12)
    p.yastik((0, 0, .36), (.35, .095, .74), "deri_siyah", .30, 6, None, lambda q: (0, .012 * (1 - q.z ** 2) * (1 - q.x ** 2) if q.y < 0 else 0, 0))
    for s in (-1, 1):
        p.yastik((s * .200, -.016, .365), (.105, .12, .72), "deri_kirmizi", .40, 6, D(0, 0, s * 14), lambda q, s=s: (s * (.030 * math.cos((q.z - .25) * 3.4) - .030 * max(0, q.z - .35) * 1.6 - .008), .020 * q.z * q.z, 0))
    p.yastik((0, .038, .37), (.37, .05, .68), "plastik_siyah", .35, 5, None, lambda q: (-.030 * q.x * max(0, q.z) ** 2, .012 * (1 - q.x ** 2) if q.y > 0 else 0, 0))
    p.yastik((0, -.060, .655), (.25, .075, .13), "deri_siyah", .5, 4); p.yastik((0, -.062, .185), (.29, .085, .17), "deri_siyah", .5, 4)
    for x in (-.06, .06): p.boru(egri([(x, -.06, .715), (x, -.03, .745), (x, .03, .745), (x, .072, .70), (x, .080, .60)], 3), .005, "kablo_siyah", 5)
    p.kutu((-.07, -.0415, .47), (.085, .008, .036), "kablo_gri", .001, 1, D(0, 18)); p.kutu((-.066, -.043, .452), (.085, .008, .036), "kablo_gri", .001, 1, D(0, 9)); p.X = s0
    for s in (-1, 1):                                                     # kolluk
        p.kutu((s * .285, .03, .385), (.11, .05, .02), "sac_siyah", .005); p.kutu((s * .33, .03, .50), (.028, .06, .25), "plastik_siyah", .008, 2); p.yastik((s * .325, .01, .638), (.085, .27, .036), "plastik_siyah", .3, 4)
        p.kutu((s * .25, .215, .48), (.02, .05, .20), "sac_siyah", .006, 1, D(-12)); p.silindir((s * .245, .235, .45), (s * .275, .235, .45), .032, "plastik_siyah", 14)
    p.bitir(50)

def tezgah():
    p = Parca("tezgah")
    for i in range(5): p.kutu((rnd.uniform(-.006, .006), -.3 + i * .15, .8765 + rnd.uniform(-.0015, .0015)), (1.788, .1465, .044), "ahsap_eski", .005)
    for x in (-.80, .80):
        for y in (-.31, .31): p.kutu((x, y, .428), (.09, .08, .856), "ahsap_eski", .006, 1, None, 2)
        for z in (.80, .20): p.kutu((x, 0, z), (.045, .54, .10), "ahsap_eski", .005)
        for y in (-.352, .352):
            for z in (.80, .21): p.silindir((x, y * .995, z), (x, y * 1.012, z), .009, "celik", 6)
    for y in (-.325, .325): p.kutu((0, y, .79), (1.51, .035, .12), "ahsap_eski", .005)
    for i in range(4): p.kutu((0, -.225 + i * .15, .262), (1.66, .14, .024), "ahsap_eski", .004)
    # alet panosu
    y = .335
    for x in (-.78, .78): p.kutu((x, y + .012, 1.27), (.05, .03, .78), "ahsap_eski", .004, 1, None, 2)
    p.kutu((0, y, 1.31), (1.68, .012, .66), "delikli_pano", .002)
    for z in (.985, 1.635): p.kutu((0, y - .004, z), (1.70, .024, .035), "ahsap_eski", .004)
    for x in (-.845, .845): p.kutu((x, y - .004, 1.31), (.03, .024, .615), "ahsap_eski", .004, 1, None, 2)
    y = .318
    def kanca(x, z): p.boru([(x, .33, z), (x, y - .018, z - .004), (x, y - .026, z + .010)], .0028, "celik", 4)
    # cekic
    kanca(-.70, 1.52); kanca(-.655, 1.52); p.kutu((-.678, y - .012, 1.38), (.030, .020, .30), "ahsap_eski", .008, 2, None, 2); p.kutu((-.678, y - .012, 1.545), (.028, .028, .036), "celik", .004); p.silindir((-.66, y - .012, 1.545), (-.612, y - .012, 1.545), .016, "celik", 12)
    p.kutu((-.715, y - .012, 1.542), (.060, .022, .020), "celik", .006, 1, D(0, -14))
    # tornavidalar
    for i, (m, u) in enumerate((("kirmizi", .13), ("sari", .15), ("mavi", .11), ("yesil", .17), ("kirmizi", .09))):
        x = -.50 + i * .062; kanca(x, 1.47); p.donel([(0, 0), (.008, 0), (.013, .008), (.012, .04), (.014, .07), (.011, .088), (.006, .093), (0, .093)], (x, y - .014, 1.46), m, 8); p.boru([(x, y - .014, 1.462), (x, y - .014, 1.46 - u)], .003, "celik", 5)
    # anahtar takimi
    for i in range(5):
        x = -.10 + i * .058; b = .24 - i * .028; kanca(x, 1.545); p.kutu((x, y - .012, 1.54 - b / 2), (.012, .006, b), "celik", .002)
        p.donel([(.007, 0), (.013, 0), (.013, .007), (.007, .007), (.007, 0)], (x, y - .0085, 1.545), "celik", 12, (0, -1, 0))
        for t in (-1, 1): p.kutu((x + t * .009, y - .012, 1.54 - b - .010), (.009, .007, .030), "celik", .002, 1, D(0, t * 12))
    # pense
    kanca(.30, 1.50)
    for t in (-1, 1):
        p.boru(egri([(.30 + t * .004, y - .013, 1.485), (.30 + t * .020, y - .013, 1.44), (.30 + t * .026, y - .013, 1.40), (.30 + t * .018, y - .013, 1.345)], 3), .0075, "kirmizi", 7); p.kutu((.30 + t * .009, y - .013, 1.525), (.013, .012, .062), "celik", .003, 1, D(0, t * -7))
    p.silindir((.30, y - .005, 1.49), (.30, y - .022, 1.49), .011, "celik", 10)
    # testere
    kanca(.50, 1.50); q = [(.44, 1.47), (.80, 1.40), (.80, 1.375), (.44, 1.345)]
    for t, yy in ((1, y - .013), (-1, y - .0115)):
        r = q[::-1] if t > 0 else q; p.yuz([(a, yy, b) for a, b in r], [[0, 1, 2, 3]], [[(a, b) for a, b in r]], "celik", True)
    p.kutu((.42, y - .013, 1.41), (.045, .022, .15), "ahsap_eski", .010, 2, None, 2); p.kutu((.455, y - .013, 1.475), (.06, .022, .028), "ahsap_eski", .008, 2)
    # bant rulolari, raf gozu
    for x, m in ((-.52, "kablo_gri"), (-.40, "sari")): kanca(x, 1.215); p.donel([(.024, 0), (.040, 0), (.042, .002), (.042, .017), (.040, .019), (.024, .019), (.024, 0)], (x, y - .002, 1.19), m, 18, (0, -1, 0))
    for i, m in enumerate(("kirmizi", "mavi", "sari", "kirmizi", "mavi")):   # vida gozleri
        x = -.12 + i * .125; p.kutu((x, y - .030, 1.10), (.11, .004, .055), m, 0); p.kutu((x, y - .012, 1.0745), (.11, .040, .004), m, 0); [p.kutu((x + t * .053, y - .012, 1.105), (.004, .040, .065), m, 0) for t in (-1, 1)]; p.kutu((x, y - .012, 1.092), (.10, .034, .030), "celik", .008)
    # alt raf: takim cantasi, kutuk, kova
    p.kutu((-.42, 0, .365), (.44, .21, .18), "sac_kirmizi", .008, 2); p.kutu((-.42, 0, .475), (.445, .215, .045), "sac_kirmizi", .012, 2); p.boru(egri([(-.54, 0, .495), (-.54, 0, .53), (-.52, 0, .54), (-.32, 0, .54), (-.30, 0, .53), (-.30, 0, .495)], 3), .008, "celik", 8)
    for x in (-.56, -.28): p.kutu((x, -.110, .45), (.03, .010, .06), "celik", .003)
    for i in range(4): p.kutu((.30 + rnd.uniform(-.03, .03), -.10 + i * .055, .294 + (i % 2) * .012), (.62 - i * .06, .05, .038), "ahsap_eski", .003, 1, D(0, 0, rnd.uniform(-4, 4)))
    p.bitir()

def kisisel_masa():
    p = Parca("kisisel_masa"); w = "ahsap_boyali"
    p.kutu((0, 0, .735), (1.4, .70, .03), w, .006, 2)
    p.kutu((-.655, 0, .36), (.03, .62, .72), w, .003, 1, None, 2); p.kutu((.28, 0, .40), (.025, .62, .64), w, .003, 1, None, 2); p.kutu((.665, 0, .36), (.025, .62, .72), w, .003, 1, None, 2)
    p.kutu((-.19, .27, .52), (.92, .018, .38), w, .003); p.kutu((.4725, .30, .40), (.37, .015, .62), w, .002); p.kutu((.4725, 0, .10), (.36, .60, .02), w, .002); p.kutu((-.19, -.27, .695), (.92, .02, .05), w, .003)
    for i, (z, h) in enumerate(((.625, .16), (.445, .18), (.225, .24))):
        a = .012 if i == 1 else 0; p.kutu((.4725, -.305 - a, z), (.352, .02, h - .008), w, .004); p.boru(egri([(.42, -.315 - a, z), (.42, -.338 - a, z), (.435, -.343 - a, z), (.51, -.343 - a, z), (.525, -.338 - a, z), (.525, -.315 - a, z)], 2), .005, "pirinc", 7)
    # eski kasa
    kx = .535; p.kutu((kx, .06, .75 + .205), (.185, .42, .39), "plastik_sari", .006, 2); p.kutu((kx, -.158, .955), (.178, .022, .385), "plastik_sari", .008, 2)
    for x in (-.07, .07):
        for y in (-.1, .2): p.kutu((kx + x, y, .755), (.025, .025, .012), "plastik_siyah", .002)
    p.kutu((kx, -.171, 1.105), (.150, .006, .042), "plastik_sari", .002); p.kutu((kx - .055, -.175, 1.093), (.018, .004, .006), "tus", .001); p.kutu((kx, -.171, 1.055), (.150, .005, .042), "plastik_sari", .002)
    p.kutu((kx + .02, -.171, 1.005), (.102, .005, .026), "plastik_sari", .002); p.kutu((kx + .02, -.1745, 1.005), (.090, .002, .004), "siyah_mat", 0)
    p.silindir((kx - .055, -.169, .955), (kx - .055, -.176, .955), .011, "tus", 14); p.kutu((kx - .028, -.1695, .962), (.008, .003, .004), "led_isik", 0); p.kutu((kx - .028, -.1695, .948), (.008, .003, .004), "turuncu", 0)
    for i in range(7): p.kutu((kx, -.1695, .80 + i * .013), (.12, .002, .005), "siyah_mat", 0)
    for z in (.905, .888): p.kutu((kx + .04, -.1695, z), (.014, .002, .006), "siyah_mat", 0)
    p.kutu((kx + .045, -.1695, .925), (.045, .003, .018), "mavi", .001); p.kutu((kx + .094, -.02, 1.02), (.002, .09, .09), "sari", 0, 1, D(12)); 
    # 19 inc ekran (16:10, 0.408 x 0.255)
    mx = -.08; my = .12; mz = 1.045
    p.donel([(0, 0), (.125, 0), (.13, .005), (.12, .014), (.05, .022), (0, .024)], (mx, my + .045, .75), "plastik_sari", 28); p.kutu((mx, my + .055, .85), (.07, .035, .19), "plastik_sari", .010, 2)
    s0 = p.X; p.X = M.Translation(V((mx, my, mz))) @ D(-6)
    p.kutu((0, .012, 0), (.476, .035, .345), "plastik_sari", .008, 2); p.yastik((0, .040, .0), (.36, .055, .27), "plastik_sari", .22, 5)
    a, b, y1, y2 = .204, .1275, -.0062, -.003; dz = .012                    # ic cerceve egimi
    dis = [(-a - .007, y1, -b - .007 + dz), (a + .007, y1, -b - .007 + dz), (a + .007, y1, b + .007 + dz), (-a - .007, y1, b + .007 + dz)]
    p.kutu((0, -.0062, dz), (.424, .003, .271), "siyah_mat", .001)
    for i in range(4): p.kutu((.10 + i * .022, -.0065, -.150), (.012, .003, .005), "tus", .001)
    p.kutu((.20, -.0065, -.150), (.006, .003, .003), "led_isik", 0); p.X = s0
    # klavye
    kz = .75; s0 = p.X; p.X = M.Translation(V((mx, -.17, kz))) @ D(4, 0, 1.5) @ M.Translation(V((0, 0, .004)))
    p.kutu((0, 0, .009), (.445, .155, .016), "plastik_sari", .005, 2)
    def tus(x, y, g=.0165, d=.0165): p.kutu((x, y, .0205), (g, d, .009), "tus", 0, 1, None, None, (.80, .78))
    for r, (n, bas, gen) in enumerate(((13, 0, None), (15, 0, None), (14, .005, None), (13, .008, None), (12, .013, None))):
        for i in range(n): tus(-.208 + bas + i * .019, .062 - r * .0205 - (.004 if r else 0))
    y = .062 - 5 * .0205 - .004
    for x, g in ((-.202, .026), (-.170, .026), (-.090, .115), (-.010, .026), (.022, .026), (.055, .026)): tus(x, y, g)
    for r in range(5):
        for i in range(4): tus(.146 + i * .019, .062 - r * .0205 - (.0245))
    for i in range(3): tus(.096 + i * .019, y); tus(.096 + i * .019, .0375); tus(.096 + i * .019, .017)
    tus(.115, y + .0205); p.X = s0
    p.boru(egri([(mx, -.09, .765), (mx + .03, -.02, .753), (mx + .16, .06, .753), (mx + .25, .16, .753), (mx + .33, .30, .753), (mx + .36, .345, .74)], 4), .0022, "kablo_gri", 5)
    # fare, altlik
    p.kutu((.26, -.17, .752), (.21, .18, .003), "kablo_mavi", .001); p.yastik((.25, -.17, .7695), (.060, .105, .036), "plastik_sari", .55, 6, D(0, 0, 8)); p.silindir((.2415, -.205, .785), (.2475, -.204, .785), .008, "siyah_mat", 10)
    p.boru(egri([(.243, -.118, .763), (.24, -.04, .753), (.30, .06, .753), (.33, .2, .753), (.31, .345, .74)], 5), .0018, "kablo_gri", 5)
    # kupa, kahve, defter, kalem, yapiskan notlar
    kc = (-.47, -.10, .75); p.donel([(0, .0), (.034, 0), (.038, .004), (.040, .09), (.0395, .094), (.037, .094), (.036, .078), (0, .078)], kc, "kupa", 24); p.donel([(.0365, .0785), (0, .0787)], kc, "kahve", 24)
    p.boru(egri([(-.508, -.10, .83), (-.530, -.10, .832), (-.542, -.10, .80), (-.530, -.10, .772), (-.507, -.10, .770)], 5), .0055, "kupa", 8)
    p.kutu((-.50, -.24, .756), (.15, .21, .010), "kirmizi", .002, 1, D(0, 0, 14)); p.kutu((-.499, -.24, .757), (.143, .202, .007), "beyaz", .001, 1, D(0, 0, 14)); p.boru([(-.55, -.27, .766), (-.47, -.19, .766)], .004, "mavi", 7)
    for i, m in enumerate(("sari", "yesil", "sari")): p.kutu((-.52 + i * .055, .245 + i * .02, .7515 + i * .001), (.075, .075, .0015), m, 0, 1, D(0, 0, -14 + i * 17))
    k = p.bitir(); e = Parca("EkranYuzu", (mx, my, mz), k); e.X = M.Translation(V((mx, my, mz))) @ D(-6); e.levha((0, -.0082, dz), .408, .255, "ekran_kapali"); o = e.bitir()

def yatak():
    p = Parca("yatak"); w, L = .92, 2.0
    for y, h in ((1.0, .98), (-1.0, .68)):
        for s in (-1, 1): p.boru(egri([(s * .45, y, 0), (s * .45, y, h - .12), (s * .435, y, h - .05), (s * .38, y, h), (0, y, h)], 4), .019, "sac_siyah", 9)
        p.boru([(-.45, y, .30), (.45, y, .30)], .014, "sac_siyah", 8); p.boru([(-.44, y, h - .17), (.44, y, h - .17)], .010, "sac_siyah", 8)
        for i in range(6): p.boru([(-.32 + i * .128, y, .30), (-.32 + i * .128, y, h - .17)], .007, "sac_siyah", 5, uc=False)
        for s in (-1, 1): p.donel([(.019, 0), (.024, .004), (.022, .022), (0, .024)], (s * .45, y, h - .13), "pirinc", 10); p.silindir((s * .45, y, 0), (s * .45, y, .025), .024, "plastik_siyah", 10)
    for s in (-1, 1): p.kutu((s * .445, 0, .27), (.03, 1.96, .06), "sac_siyah", .004)
    for i in range(9): p.kutu((0, -.88 + i * .22, .285), (.88, .07, .015), "ahsap_tavan", 0)
    dal = lambda q: (0, 0, .006 * math.sin(q.x * 7 + q.y * 3) * (1 - q.x ** 2) - .012 * math.exp(-((q.y - .1) ** 2) * 4 - q.x ** 2 * 3)) if q.z > 0 else (0, 0, 0)
    p.yastik((0, 0, .375), (.90, 1.93, .17), "kumas_carsaf", .10, 6, None, dal)
    bur = lambda q: (.012 * q.x * q.y * q.y, .012 * q.y * q.x * q.x, -.052 * q.z * (max(abs(q.x), abs(q.y)) ** 3) + (-.022 * math.exp(-(q.x * 1.6) ** 2 - (q.y * 1.8) ** 2) + .005 * math.sin(q.x * 9 + q.y * 5) * (1 - q.x ** 4)) if q.z > 0 else 0)
    p.yastik((.03, .74, .505), (.64, .42, .17), "kumas_yastik", .42, 8, D(8, 0, 7), bur)
    # yorgan: kumas simulasyonu
    n, m = 24, 28; bm = bmesh.new(); lay = bm.loops.layers.uv.new("UVMap"); gw, gl = 1.40, 1.50; r = random.Random(12); P = {}
    for j in range(m + 1):
        for i in range(n + 1):
            u, v = i / n - .5, j / m - .5; x = u * gw * .84; y = v * gl * (.74 + .12 * u); z = .05 * math.sin(v * 24 + u * 6) + .035 * math.sin(u * 15 - v * 10) + r.uniform(-.004, .004)
            P[i, j] = bm.verts.new((x, y, z))
    for j in range(m):
        for i in range(n):
            f = bm.faces.new([P[i, j], P[i + 1, j], P[i + 1, j + 1], P[i, j + 1]])
            for l, (a, b) in zip(f.loops, ((i, j), (i + 1, j), (i + 1, j + 1), (i, j + 1))): l[lay].uv = (a / n * gw / .8, b / m * gl / .8)
    ust = [P[i, m] for i in range(n + 1)]
    me = bpy.data.meshes.new("yor"); bm.to_mesh(me); bm.free(); o = bpy.data.objects.new("yor", me); sc = bpy.context.scene; sc.collection.objects.link(o); o.location = (.0, -.16, .60); o.rotation_euler.z = math.radians(13)
    def engel(ad, c, b):
        bb = bmesh.new(); bmesh.ops.create_cube(bb, size=1); [setattr(v, "co", V((v.co.x * b[0] + c[0], v.co.y * b[1] + c[1], v.co.z * b[2] + c[2]))) for v in bb.verts]; bmesh.ops.bevel(bb, geom=bb.edges[:], offset=.03, segments=3, affect="EDGES"); q = bpy.data.meshes.new(ad); bb.to_mesh(q); bb.free()
        k = bpy.data.objects.new(ad, q); sc.collection.objects.link(k); k.modifiers.new("c", "COLLISION"); k.collision.thickness_outer = .014; k.collision.cloth_friction = 12; return k
    E = [engel("e1", (0, 0, .36), (.92, 1.94, .19)), engel("e2", (0, 0, -.05), (6, 6, .1)), engel("e3", (0, -1.02, .45), (.98, .09, .9)), engel("e4", (.22, -.45, .46), (.20, .55, .13)), engel("e5", (-.2, -.1, .45), (.5, .12, .09))]
    c = o.modifiers.new("cl", "CLOTH"); s = c.settings; s.quality = 8; s.mass = .45; s.tension_stiffness = 18; s.compression_stiffness = 12; s.shear_stiffness = 8; s.bending_stiffness = 1.6; s.air_damping = 2; c.collision_settings.distance_min = .012; c.collision_settings.use_self_collision = True; c.collision_settings.self_distance_min = .012; c.collision_settings.collision_quality = 4
    s.use_pressure = False; c.point_cache.frame_end = 90
    s.shrink_min = -.12                                                   # kumas serbest halinden buyuk: kirisik olusur
    for f in range(1, 71): sc.frame_set(f)
    dg = bpy.context.evaluated_depsgraph_get(); so = o.modifiers.new("so", "SOLIDIFY"); so.thickness = .026; so.offset = 0; so.use_even_offset = False; dg.update(); ev = o.evaluated_get(dg).to_mesh()
    b2 = bmesh.new(); b2.from_mesh(ev); b2.transform(o.matrix_world); zs = [v.co.z for v in b2.verts]; print("yorgan z", min(zs), max(zs), "x", min(v.co.x for v in b2.verts), max(v.co.x for v in b2.verts), "y", min(v.co.y for v in b2.verts), max(v.co.y for v in b2.verts), flush=True)
    p.bm(b2, "kumas_yorgan", uv=False)
    for k in [o] + E: bpy.data.objects.remove(k)
    p.bitir(60)

def raf():
    p = Parca("raf"); w, d, h = 1.2, .45, 2.0; t = .003
    for sx in (-1, 1):
        for sy in (-1, 1):
            p.kutu((sx * (w / 2 - .0175), sy * (d / 2 - t / 2), h / 2), (.035, t, h), "sac_gri", .0008, 1); p.kutu((sx * (w / 2 - t / 2), sy * (d / 2 - .0175), h / 2), (t, .035, h), "sac_gri", .0008, 1); p.kutu((sx * (w / 2 - .018), sy * (d / 2 - .018), .008), (.044, .044, .016), "plastik_siyah", .004)
            for k in range(20):
                if k % 5 == 0: continue
                p.kutu((sx * (w / 2 - .0175), sy * (d / 2 + .0002), .1 + k * .095), (.008, .0006, .02), "siyah_mat", 0)
    for z in (.12, .58, 1.04, 1.50, 1.96):
        p.kutu((0, 0, z), (w - .008, d - .008, .004), "sac_gri", .001)
        for s in (-1, 1):
            p.kutu((0, s * (d / 2 - .0055), z - .018), (w - .008, .003, .036), "sac_gri", .001); p.kutu((s * (w / 2 - .0055), 0, z - .018), (.003, d - .010, .036), "sac_gri", .001)
            for q in (-1, 1): p.silindir((q * (w / 2 - .018), s * (d / 2), z - .018), (q * (w / 2 - .018), s * (d / 2 + .004), z - .018), .007, "celik", 6)
        p.kutu((0, 0, z - .014), (w - .02, .05, .022), "sac_gri", .002)
    for a, b in (((-.58, .16), (.58, .98)), ((.58, 1.08), (-.58, 1.9))):    # arka capraz
        v = V((b[0] - a[0], 0, b[1] - a[1])); p.kutu(((a[0] + b[0]) / 2, d / 2 - .0045, (a[1] + b[1]) / 2), (v.length, .002, .022), "sac_gri", .0005, 1, D(0, -math.degrees(math.atan2(v.z, v.x))))
    p.bitir()

def kargo_kutu():
    p = Parca("kargo_kutu"); w, d, h, t = .45, .35, .35, .004; m = "karton"
    p.kutu((0, 0, t / 2), (w, d, t), m, .001)
    for s in (-1, 1): p.kutu((0, s * (d / 2 - t / 2), h / 2 - .003), (w, t, h - .006), m, .0012); p.kutu((s * (w / 2 - t / 2), 0, h / 2 - .003), (t, d - .004, h - .006), m, .0012)
    for s in (-1, 1): p.kutu((s * (w / 2 + .0003), 0, .30), (.0008, .05, .096), "bant", 0); p.kutu((s * (w / 2 + .0003), 0, .035), (.0008, .05, .07), "bant", 0)
    p.kutu((0, 0, -.0000), (w, .05, .0008), "bant", 0)
    p.levha((-.09, -d / 2 - .0008, .20), .19, .1425, "kargo_etiket", D(0, 1.5)); 
    for i in range(2):                                                    # yukari oklari
        x = .13 + i * .05; p.yuz([(x - .006, -d / 2 - .0006, .05), (x + .006, -d / 2 - .0006, .05), (x + .006, -d / 2 - .0006, .085), (x - .006, -d / 2 - .0006, .085), (x - .016, -d / 2 - .0006, .085), (x + .016, -d / 2 - .0006, .085), (x, -d / 2 - .0006, .108)], [[0, 1, 2, 3], [4, 5, 6]], [[(0, 0)] * 4, [(0, 0)] * 3], "siyah_mat", True)
    p.kutu((.155, -d / 2 - .0002, .040), (.09, .0006, .004), "siyah_mat", 0); k = p.bitir()
    for ad, c, b, pv in (("Kanat1", (0, -.0877, .348), (.444, .1725, .0032), (0, -d / 2 + .002, .3464)), ("Kanat2", (0, .0877, .348), (.444, .1725, .0032), (0, d / 2 - .002, .3464)), ("Kanat3", (-w / 2 + .089, 0, .3445), (.172, .338, .0032), (-w / 2 + .003, 0, .3429)), ("Kanat4", (w / 2 - .089, 0, .3445), (.172, .338, .0032), (w / 2 - .003, 0, .3429))):
        q = Parca(ad, pv, k); q.kutu(c, b, m, .001)
        if ad in ("Kanat1", "Kanat2"): s = -1 if ad == "Kanat1" else 1; q.kutu((0, s * .0128, .3498), (.444, .0244, .0008), "bant", 0)
        q.bitir()
