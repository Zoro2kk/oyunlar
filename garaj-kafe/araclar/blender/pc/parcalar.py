# -*- coding: utf-8 -*-
"""PC parçaları. Bütün koordinatlar Unity ekseninde, metre, parçanın pivotuna göre."""
import os, sys, random
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kur import *
X, Y, Z = (1, 0, 0), (0, 1, 0), (0, 0, 1); nX, nY, nZ = (-1, 0, 0), (0, -1, 0), (0, 0, -1)
KA, ET = D.KA, D.ET

# ====================================================================== ANAKART
def anakart(no):
    m = M('anakart_%d' % no); r = random.Random(no); mat = 'pc_anakart%d' % no; T = .0016
    y0, y1, z0, z1 = D.KY0, D.KY1, D.KZ0, D.KZ1; b = 0
    m.prizma('x', yuvar(y1 - y0, z1 - z0, .003, 2, (y0 + y1) / 2, (z0 + z1) / 2), 0, T, mat)
    m.uvyap(0, X, Y, (0, y0, z0), z1 - z0, y1 - y0); m.uvyap(0, nX, Y, (0, y0, z1), z1 - z0, y1 - y0)
    K = lambda x0, x1, y, z, wy, wz, ma, be=0: m.kutu(((x0 + x1) / 2, y, z), (x1 - x0, wy, wz), ma, be)
    for y, z in D.VIDA: vida(m, (T, y, z), X, .0034)
    iy, iz = D.ISL
    # --- işlemci soketi: işlemci x=0,007'de oturur
    K(T, .0062, iy, iz, .046, .046, 'pc_siyah' if no == 2 else 'pc_beyaz', .0008)
    m.levha('x', .0062, .0092, iy - .024, iy + .024, iz - .024, iz + .024, 'pc_nikel', [(iy - .0194, iy + .0194, iz - .0194, iz + .0194)])
    m.boru([(.008, iy - .02, iz + .0265), (.0085, iy + .024, iz + .0265), (.0085, iy + .0285, iz + .024), (.0085, iy + .0285, iz + .004)], .0009, 'pc_nikel', 6)
    m.etiket((.0062, iy, iz), X, Y, .0375, .0375, KA['islalt'], 'pc_kart', ofs=.0002)
    for sy in (-1, 1):
        for sz in (-1, 1): m.sil('x', (T, iy + sy * .0375, iz + sz * .0375), .0036, .0022, 'pc_koyumetal', 12)
    # --- bellek yuvaları (oluk 2 mm, taban x=0,006)
    bel = D.BEL1 if no == 1 else D.BEL2
    for q, z in enumerate(bel):
        c = ('pc_mavi' if q == 0 else 'pc_siyah') if no == 1 else ('pc_gri' if q % 2 == 0 else 'pc_siyah')
        K(T, .006, iy, z, .142, .0068, c)
        for s in (-1, 1): K(.006, .0114, iy, z + s * .0022, .1352, .0024, c, .0005)
        for s in (-1, 1): K(.006, .0135, iy + s * .0692, z, .0036, .0068, c, .0006); K(.0135, .0185, iy + s * .0695, z, .0026, .0056, 'pc_beyaz' if no == 1 else 'pc_gri', .0007)
        K(.006, .0092, iy + .00715, z, .0014, .002, c)
    # --- genişleme yuvaları: kart ucu x=0,010 y=-0,060 z -0,115..-0,020
    for q in range(3):
        y = D.PCIE_Y - .0203 * q; uz = q != 1
        a, e = (-.117, -.014) if uz else (-.117, -.088)
        c = ('pc_siyah' if q == 0 else 'pc_beyaz') if no == 1 else 'pc_siyah'; g = 'pc_nikel' if (no == 2 and q == 0) else c
        K(T, .0094, y, (a + e) / 2, .0078, e - a, c)
        for s in (-1, 1): K(.0094, .0142, y + s * .0025, (a + e) / 2, .0028, e - a, g, .0005)
        K(.0094, .0142, y, a + .0005, .0024, .001, c); K(.0094, .0142, y, e - .0015, .0024, .003, c)
        if uz: K(T, .0165, y, e + .003, .0045, .005, 'pc_mavi' if no == 1 and q == 0 else 'pc_gri', .0008)
    # --- arka panel: kasa duvarı içi z=-0,1935
    p0 = -.1932; kal = 'pc_nikel' if no == 1 else 'pc_siyahsac'
    prt = [(.123, .013, .013, 'pc_mor'), (.1085, .013, .013, 'pc_yesil')] if no == 1 else [(.121, .017, .0135, 'usb'), (.103, .015, .0135, 'usb')]
    prt += [(.088, .015, .0135, 'usb'), (.0715, .015, .0135, 'usb')]
    prt += [(.048, .031, .0115, 'vga')] if no == 1 else [(.054, .0155, .0062, 'hdmi'), (.038, .0155, .0062, 'hdmi')]
    prt += [(.020, .0162, .0135, 'rj'), (-.004, .036, .012, 'ses')]
    hol = [(.0022, .0022 + (h if t != 'usb' else .0155), y - w / 2 - .0006, y + w / 2 + .0006) for y, w, h, t in prt]
    m.levha('z', p0, p0 + .0008, -.0045, .0430, -.0265, .1355, kal, hol)
    for y, w, h, t in prt:
        zi, zo = -.166, p0 - .0008; zm, dz = (zi + zo) / 2, zi - zo
        if t in ('pc_mor', 'pc_yesil'):
            K(T, .0145, y, zm, .0135, dz, 'pc_siyah', .0005); m.sil('z', (.0085, y, zo - .0008), .0052, .001, t, 16); m.halka('z', (.0085, y, zo - .0012), .0036, .0052, .0008, 'pc_nikel', 16); m.sil('z', (.0085, y, zo - .0010), .0034, .0003, 'pc_siyah', 12)
        elif t == 'usb':
            K(T, .0170, y, zm, w - .0006, dz, 'pc_nikel', .0004)
            for k in (0, 1): K(.0040 + k * .0072, .0092 + k * .0072, y, zo - .0002, .0125, .0008, 'pc_siyah'); K(.0055 + k * .0072, .0072 + k * .0072, y, zo - .0005, .0108, .0010, 'pc_mavi' if no == 2 or y > .08 else 'pc_beyaz')
        elif t == 'vga':
            K(T, .0125, y, zm, .0305, dz, 'pc_nikel', .0005); m.prizma('z', [(.0035, y - .0065), (.0115, y - .0085), (.0115, y + .0085), (.0035, y + .0065)], zo - .004, zo, 'pc_nikel'); m.prizma('z', [(.0042, y - .0058), (.0108, y - .0077), (.0108, y + .0077), (.0042, y + .0058)], zo - .0043, zo - .003, 'pc_mavi')
            for s in (-1, 1): m.sil('z', (.0075, y + s * .0125, zo - .003), .0022, .003, 'pc_nikel', 6)
        elif t == 'hdmi': K(T, .0076, y, zm, w - .0004, dz, 'pc_nikel', .0008); K(.0032, .0066, y, zo - .0002, .0125, .0008, 'pc_siyah')
        elif t == 'rj':
            K(T, .0150, y, zm, w - .0006, dz, 'pc_nikel', .0005); K(.0035, .0125, y, zo - .0002, .0118, .0008, 'pc_siyah'); K(.0125, .0138, y - .005, zo - .0004, .002, .0008, 'pc_led_isik'); K(.0125, .0138, y + .005, zo - .0004, .002, .0008, 'pc_turuncu')
        else:
            K(T, .0135, y, zm, w - .001, dz, 'pc_siyah', .0005)
            for k, c in enumerate(('pc_kirmizi', 'pc_yesil', 'pc_mavi')): m.halka('z', (.0078, y + (k - 1) * .0118, zo - .001), .0021, .0044, .0012, c, 14); m.sil('z', (.0078, y + (k - 1) * .0118, zo - .0003), .0021, .0003, 'pc_siyah', 10)
    # --- besleme: bobinler, kondansatörler
    def kond(y, z, rr=.004, h=.0115, c=None):
        c = c or ('pc_kahve' if no == 1 else 'pc_siyah'); m.torna('x', (T, y, z), [(rr, 0), (rr, h * .10), (rr * .92, h * .15), (rr, h * .2), (rr, h * .94), (rr * .86, h)], c, 10, kap0=False, kapmat='pc_aluminyum')
        K(T + h, T + h + .0002, y, z, rr * 1.2, rr * .22, 'pc_koyumetal')
    def bobin(y, z): K(T, .0085, y, z, .0095, .0095, 'pc_gri' if no == 2 else 'pc_siyah', .0012); m.etiket((.0085, y, z), X, Y, .006, .006, ET['mon2'][:2] + (20, 20))
    for k in range(5): bobin(iy + .038 - k * .0165, iz - .056)
    for k in range(6): kond(iy + .042 - k * .0158, iz - .0445)
    if no == 1:
        for k in range(5): K(T, .004, iy + .038 - k * .0165, iz - .0685, .0095, .0065, 'pc_siyah', .0004); K(T, .004, iy + .038 - k * .0165, iz - .0775, .0095, .0065, 'pc_siyah', .0004)
        for k in range(4): kond(iy + .0665, iz - .03 + k * .0165)
        for y, z in ((-.047, -.09), (-.047, -.08), (-.033, .01), (-.033, .02), (.0, .052), (-.095, .012), (-.068, -.135), (-.09, -.135), (-.022, .052)): kond(y, z, .0032, .0085)
        for k in range(9): K(T, .0142, -.085, .012 + k * .0052, .032, .0022, 'pc_aluminyum', .0005)     # yonga seti soğutucusu
        K(T, .005, -.085, .033, .036, .046, 'pc_aluminyum', .0006)
    else:
        for c0, wy, wz, n, eks in (((iy, iz - .083), .092, .030, 9, 'y'), ((iy + .0655, iz + .005), .018, .074, 9, 'z')):
            K(T, .008, *c0, wy, wz, 'pc_koyumetal', .001)
            for k in range(n):
                q = (k + .5) / n - .5
                if eks == 'y': K(.008, .024, c0[0] + q * wy, c0[1], wy / n * .55, wz * .96, 'pc_koyumetal', .0008)
                else: K(.008, .020, c0[0], c0[1] + q * wz, wy * .96, wz / n * .55, 'pc_koyumetal', .0008)
        K(.0238, .0246, iy, iz - .083, .088, .004, 'pc_rgb_isik')
        m.prizma('x', [(-.068, .015), (-.068, .062), (-.108, .062), (-.108, .030), (-.095, .015)], T, .013, 'pc_koyumetal', 0, .0012); m.etiket((.013, -.088, .042), X, Y, .0254, .0120, ET['yonga']); K(.0129, .0134, -.0735, .040, .0015, .042, 'pc_rgb_isik')
        K(T, .0085, -.031, -.050, .022, .082, 'pc_koyumetal', .0012); vida(m, (.0085, -.031, -.013), X, .0022); m.etiket((.0085, -.031, -.054), X, Y, .066, .00519, ET['yild'])
        for y, z in ((-.033, .01), (-.033, .02), (.0, .03), (-.068, -.135), (-.09, -.135), (-.068, -.147), (-.022, .032)): kond(y, z, .0032, .0085)
    # --- konektörler
    c24 = 'pc_beyaz' if no == 1 else 'pc_siyah'
    kablo_ucu(m, (T + .0055, -.0425, .0775), X, Z, .052, .0105, .011, c24, (2, 12)); kablo_ucu(m, (T + .0055, .128, -.135), X, Y, .021, .0105, .011, c24, (2, 4))
    for k in range(4):
        y = -.0755 - k * .0085
        if y > -.112: K(T, .0095, y, .0775, .0062, .0145, 'pc_kirmizi' if no == 1 else 'pc_siyah', .0005); K(.0093, .0098, y, .0775, .0025, .0105, 'pc_siyah')
    def pim(y, z, ny, nz, yonu=1):
        K(T, .0042, y, z, ny * .00254, nz * .00254, 'pc_siyah')
        for i in range(ny):
            for j in range(nz): K(.0042, .0092, y + (i - (ny - 1) / 2) * .00254, z + (j - (nz - 1) / 2) * .00254, .0007, .0007, 'pc_altin')
    pim(-.109, .058, 2, 5); pim(-.109, .030, 2, 5); pim(-.109, .010, 2, 5); pim(-.109, -.120, 2, 5); pim(.1335, -.055, 1, 4); pim(-.02, .078, 4, 1)
    # --- yongalar, pil
    for y, z, a, c in ((-.045, -.150, .009, .009), (.018, -.150, .012, .012), (-.088, -.156, .009, .009), (-.103, -.010, .006, .008), (-.040, .040, .010, .010), (.110, -.100, .007, .007)):
        K(T, .0030, y, z, a, c, 'pc_siyah', .0003); n = 6
        for k in range(n):
            for s in (-1, 1): K(T, T + .0006, y + (k - 2.5) * a / n * .95, z + s * (c / 2 + .0006), a / n * .5, .0014, 'pc_nikel')
    m.halka('x', (T, -.0335, -.128 if no == 1 else -.112), .0101, .0118, .0032, 'pc_siyah', 20); m.sil('x', (T, -.0335, -.128 if no == 1 else -.112), .0099, .0034, 'pc_nikel', 20, .0005)
    K(T, .005, -.005, -.140, .0045, .011, 'pc_nikel', .0015)
    say = 0
    while say < 36:        # minik dirençler
        y, z = r.uniform(y0 + .008, y1 - .008), r.uniform(z0 + .03, z1 - .012)
        if abs(y - iy) < .034 and abs(z - iz) < .034: continue
        say += 1; a, c = (.0017, .0009) if r.random() < .5 else (.0009, .0017); K(T, T + .0006, y, z, a, c, r.choice(['pc_siyah', 'pc_kahve', 'pc_nikel']))
    m.etiket((T, -.017, -.165), X, Y, .030, .0065, ET['barkod'])
    return m.nesne()

# ====================================================================== İŞLEMCİ (x 0..0,0059)
def islemci():
    m = M('islemci_1'); m.prizma('x', yuvar(.0375, .0375, .001, 1), 0, .0014, 'pc_kart')
    m.uvyap(0, X, Y, (0, -.01875, -.01875), .0375, .0375, KA['islust']); m.uvyap(0, nX, Y, (0, -.01875, .01875), .0375, .0375, KA['islalt'])
    h = .0152; k = .0045; dis = [(h, -h + k), (h, h - k), (h - k, h), (-h + k, h), (-h, h - k), (-h, -h + k), (-h + k, -h), (h - k, -h)]
    m.prizma('x', yuvar(.0335, .0335, .0025, 3), .0014, .0026, 'pc_nikel', 0, .0004); m.prizma('x', yuvar(.0290, .0290, .003, 3), .0024, .0057, 'pc_nikel', 0, .0007)
    m.etiket((.0057, 0, 0), X, Y, .0262, .0262, (0, 0, 1024, 1024), 'pc_lazer')
    for i in range(3):
        for j in range(2): m.kutu((-.0002, (i - 1) * .0025, (j - .5) * .003), (.0006, .0008, .0016), 'pc_kahve')
    for s in (-1, 1): m.kutu((.0007, s * .0125, .0188), (.0015, .0018, .0008), 'pc_siyah')
    for k in range(5): m.kutu((.0016, -.0177, -.012 + k * .004), (.0006, .0007, .0014), 'pc_kahve')
    return m.nesne()

# ====================================================================== SOĞUTUCULAR
def sogutucu1():
    m = M('sogutucu_1'); m.sil('x', (0, 0, 0), .0150, .0025, 'pc_bakir', 28, .0004); m.sil('x', (.002, 0, 0), .0165, .026, 'pc_aluminyum', 24)
    n = 44
    for k in range(n):                        # ışınsal kanatlar, uçları hafif kıvrık
        a = 6.28318 * k / n; d = .16; p = [(.0155, a), (.030, a + d * .35), (.0435, a + d)]; w = .0005
        L = [(q * math.cos(t), q * math.sin(t)) for q, t in p]; o = []
        for i, (u, v) in enumerate(L):
            t = p[i][1] + .25; o.append((-math.sin(t) * w, math.cos(t) * w))
        m.prizma('x', [(L[i][0] + o[i][0], L[i][1] + o[i][1]) for i in range(3)] + [(L[i][0] - o[i][0], L[i][1] - o[i][1]) for i in (2, 1, 0)], .0065, .027, 'pc_aluminyum')
    m.halka('x', (.027, 0, 0), .0415, .0450, .0045, 'pc_siyah', 32)
    p = fan(m, 'Fan', (.0405, 0, 0), X, Y, .088, .020, 'pc_siyah', 'pc_siyah', 7, 'gobek1', cerceve=False, kr=.0415)
    m.halka('x', (.0315, 0, 0), .0432, .0448, .019, 'pc_siyah', 32); m.tel_halka('x', (.0500, 0, 0), .0440, .0014, 'pc_siyah', 32, 6)
    for k in range(4):                        # itmeli ayaklar
        a = math.radians(45 + 90 * k); c, s = math.cos(a), math.sin(a); q = .0375 * 1.41421
        with m.yer((0, 0, 0), Matrix.Rotation(a, 4, 'X')): m.kutu((.0290, .0485, 0), (.0035, .013, .011), 'pc_siyah', .0008)
        y, z = q * c, q * s; m.sil('x', (-.0125, y, z), .0022, .0430, 'pc_beyaz', 8); m.sil('x', (.0305, y, z), .0052, .010, 'pc_siyah', 14, .0008); m.sil('x', (.0403, y, z), .0040, .0012, 'pc_gri', 12); m.kutu((.0418, y, z), (.0006, .0060, .0010), 'pc_siyah')
    for k, c in enumerate(('pc_siyah', 'pc_kirmizi', 'pc_sari', 'pc_mavi')): m.boru([(.034, .0445, -.006 + k * .0013), (.030, .056, -.008 + k * .0013), (.012, .066, -.020 + k * .0013), (-.0015, .0735, -.0370 + k * .0013)], .00065, c, 5, 5)
    m.kutu((-.0055, .0735, -.0350), (.0085, .0045, .0104), 'pc_beyaz', .0005)
    o = m.nesne(); p.nesne(o); return o
def sogutucu2():
    m = M('sogutucu_2'); m.kutu((.0012, 0, 0), (.0024, .036, .036), 'pc_bakir', .0004); m.kutu((.0085, 0, 0), (.0125, .044, .040), 'pc_aluminyum', .0012)
    for k in range(4):
        z = -.0145 + k * .0097; m.boru([(.146, -.034 - (k % 2) * .008, z - .004), (.036, -.034 - (k % 2) * .008, z - .004), (.018, -.030, z), (.0075, -.020, z), (.0068, 0, z), (.0075, .020, z), (.018, .030, z), (.036, .034 + (k % 2) * .008, z - .004), (.146, .034 + (k % 2) * .008, z - .004)], .0031, 'pc_bakir', 8, 3)
        for s in (-1, 1): m.sil('x', (.1445, s * (.034 + (k % 2) * .008), z - .004), .0036, .004, 'pc_nikel', 10, .001)
    pt = [(-.060, -.040), (-.060, .016), (-.046, .020), (.046, .020), (.060, .016), (.060, -.040), (.030, -.045), (.012, -.040), (-.012, -.040), (-.030, -.045)]
    for k in range(38): m.prizma('x', pt, .038 + k * .00272, .0385 + k * .00272, 'pc_aluminyum')
    m.prizma('x', pt, .1415, .1435, 'pc_siyahsac', 0, .0006); m.etiket((.1435, 0, -.010), X, Y, .040, .0200, ET['kasa2'])
    p = fan(m, 'Fan', (.0875, 0, .0335), Z, X, .118, .025, 'pc_siyah', 'pc_gri', 9, 'gobek2')
    for s in (-1, 1):
        for x in (.045, .130): m.boru([(x, s * .0605, -.030), (x, s * .0615, .010), (x, s * .0612, .044), (x, s * .056, .0475)], .0008, 'pc_nikel', 5)
        m.boru([(.045, s * .0605, -.030), (.0875, s * .0610, -.034), (.130, s * .0605, -.030)], .0008, 'pc_nikel', 5)
    m.kutu((.0165, 0, 0), (.0035, .082, .012), 'pc_nikel', .0008)
    for s in (-1, 1): vida(m, (.0182, s * .0375, 0), X, .0042); m.sil('x', (-.0114, s * .0375, 0), .0024, .0280, 'pc_nikel', 8)
    o = m.nesne(); p.nesne(o); return o

# ====================================================================== BELLEK (x yukarı, y boyunca)
def bellek(no):
    m = M('bellek_%d' % no); w = .0667; h = .0305 if no == 1 else .031
    pt = [(0, -w), (0, .0060), (.0032, .0060), (.0032, .0083), (0, .0083), (0, w), (.013, w), (.0135, w - .0012), (.0155, w - .0012), (.016, w), (h, w), (h, -w), (.016, -w), (.0155, -w + .0012), (.0135, -w + .0012), (.013, -w)]
    m.prizma('z', pt, -.0006, .0006, 'pc_kart')
    if no == 1: m.uvyap(0, Z, X, (0, -w, 0), 2 * w, .031, KA['ram1']); m.uvyap(0, nZ, X, (0, w, 0), 2 * w, .031, KA['ram1'])
    else: m.uvyap(0, Z, X, (0, -w, 0), 2 * w, .031, KA['gpuarka']); m.uvyap(0, nZ, X, (0, w, 0), 2 * w, .031, KA['gpuarka'])
    pr = KA['parmak' if no == 1 else 'ram2']
    for s in (-1, 1):
        n = (0, 0, s)
        for a, e, q in ((-w + .0025, .0055, 2), (.0088, w - .0025, 1.6)):
            k = 3 if q == 2 else 2
            for i in range(k): m.etiket((.0021, a + (e - a) * (i + .5) / k, s * .0006), n, X, (e - a) / k, .0040, pr, 'pc_kart', ofs=.00012)
        if no == 1:
            for i in range(8): m.kutu((.0165, -w + .0105 + i * .0157 + (.0025 if i > 3 else 0), s * .0012), (.0115, .0100, .0012), 'pc_siyah', .0002)
            for i in range(18): m.kutu((.0068 if i % 2 else .0258, -w + .008 + i * .0069, s * .0008), (.0009, .0016, .0005), 'pc_kahve')
    if no == 1: m.etiket((.0165, -.0045, .0018), Z, X, .058, .0148, ET['ram1'], ofs=.0002); m.kutu((.0165, .0, -.0011), (.004, .006, .0010), 'pc_siyah')
    else:
        T_ = [(.0062, -w + .0005), (.0062, w - .0005), (.031, w - .0005)]
        for k in range(8): a = w - .008 - k * .0168; T_ += [(.0365 if k % 2 == 0 else .0335, a), (.0365 if k % 2 == 0 else .0335, a - .009)]
        T_ += [(.031, -w + .0005)]
        for s in (-1, 1): m.prizma('z', T_, *((.0007, .0034) if s > 0 else (-.0034, -.0007)), 'pc_kirmizimetal', 0 if s > 0 else .0007, .0007 if s > 0 else 0)
        for s in (-1, 1):
            m.etiket((.0195, 0, s * .0034), (0, 0, s), X, .060, .0157, ET['ram2'], ofs=.0002)
            for q in (-1, 1):
                for k in range(3): m.kutu((.019, q * (.041 + k * .0065), s * .0036), (.017, .0026, .0008), 'pc_siyah', .0003)
        m.kutu((.0322, 0, 0), (.0034, .118, .0014), 'pc_rgb_isik')
    return m.nesne()

# ====================================================================== EKRAN KARTI
def ekrankarti(no):
    """yuva çizgisi x=0; bağlantı ucu z -0,105..-0,020; braket kasanın arka duvarında (z=-0,1825). Fanlar -Y."""
    L, H, T, nf, fb = {1: (.170, .100, .036, 1, .081), 2: (.240, .112, .038, 2, .092), 3: (.320, .124, .052, 3, .097)}[no]
    m = M('ekrankarti_%d' % no); z0 = -.1825; z1 = z0 + L; s0, s1 = z0 + .006, z1; kart = 'pc_kart'
    pz1 = z1 - (.004 if no < 3 else .020); xk = H - .006
    b = len(m.f); m.kutu(((.0092 + xk) / 2, 0, (z0 + .002 + pz1) / 2), (xk - .0092, .0016, pz1 - z0 - .002), kart)
    r_ = KA['gpu'] if no == 1 else KA['gpuarka']
    m.uvyap(b, Y, X, (.0092, 0, pz1), .33, .12, r_); m.uvyap(b, nY, X, (.0092, 0, z0), .33, .12, r_)
    for a, e in ((-.105, -.0945), (-.0925, -.0205)):
        m.kutu((.0050, 0, (a + e) / 2), (.0100, .0016, e - a), kart); k = max(1, round((e - a) / .034))
        for i in range(k):
            for s in (-1, 1): m.etiket((.0043, s * .0008, a + (e - a) * (i + .5) / k), (0, s, 0), X, (e - a) / k, .0072, KA['ram2' if no > 1 else 'parmak'], kart, ofs=.0001)
    # braket + çıkışlar
    pn = [(.030, .0150, .0060), (.052, .0150, .0060), (.074, .0165, .0062)] if no > 1 else [(.034, .0150, .0060), (.066, .031, .0100)]
    yb = -.0050; del_ = [(.014 + i * .0085, .0195 + i * .0085, -.0305, -.0195) for i in range(9 if no == 1 else 10)]
    m.levha('z', z0, z0 + .0009, -.0030, .1085, -.0340, .0035, 'pc_nikel' if no < 3 else 'pc_koyumetal', del_); m.kutu((.1062, -.015, z0 + .0014), (.0045, .030, .0012), 'pc_nikel', .0003); vida(m, (.1062, -.007, z0 + .002), Z, .0032)
    for x, w, h in pn: m.kutu((x, yb, z0 + .007), (w, h, .0155), 'pc_nikel', .0006); m.kutu((x, yb, z0 - .0008), (w - .0030, h - .0022, .0006), 'pc_mavi' if w > .02 else 'pc_siyah'); m.kutu((x, yb, z0 - .0011), (w - .007, .0009, .0004), 'pc_altin')
    # kanatçık bloğu
    yt, ya = -.0058, -(T - .0135); n = int((s1 - s0 - .014) / .0036); g = .0185
    for i in range(n): m.kutu(((g + H - .004) / 2, (yt + ya) / 2, s0 + .008 + i * .0036), (H - .004 - g, yt - ya, .0006), 'pc_aluminyum')
    m.kutu(((g + H) / 2, -.0040, (s0 + s1) / 2), (H - g - .014, .0036, s1 - s0 - .03), 'pc_bakir' if no > 1 else 'pc_aluminyum', .0004)
    for k in range({1: 1, 2: 3, 3: 4}[no]):
        y = -.0095 - (k % 2) * .006; q = -.108 + k * .030; m.boru([(H - .014, y, q), (H - .004, y, q), (H - .0015, y, q + .007), (H - .0015, y, q + .034), (H - .004, y, q + .041), (H - .014, y, q + .041)], .0028, 'pc_bakir', 8, 2)
    for k in range(6): m.torna('y', (.0135, -.0012, z0 + .030 + k * .0075), [(.0028, 0), (.0028, -.0080)][::-1], 'pc_koyumetal', 10)
    # kapak (davlumbaz): fan yüzü y=-T
    c = 'pc_siyah' if no != 2 else 'pc_gri'; xm = (g - .004 + H) / 2; h = fb / 2 + .002; x0, x1 = xm - H / 2 + .0075, H
    x0 = min(x0, xm - h - .001); ara = (s1 - s0) / nf; fz = [s0 + ara * (i + .5) for i in range(nf)]
    m.levha('y', -T, -T + .0025, s0, s1, x0, x1, c, [(q - h, q + h, xm - h, xm + h) for q in fz])
    fans = []
    for i, q in enumerate(fz):
        m.kare_delik('y', -T, -T + .0025, q, xm, h, fb / 2 * .985, c, 32, dis=False); m.halka('y', (xm, -T + .0025, q), fb / 2 * .985, fb / 2 + .0012, .010, c, 32); m.tel_halka('y', (xm, -T, q), fb / 2 + .0002, .0012, {1: 'pc_gri', 2: 'pc_mavi', 3: 'pc_sari'}[no], 32, 6)
        fans.append(fan(m, 'Fan' if i == 0 else 'Fan%d' % i, (xm, -T + .0068, q), nY, X, fb, .0118, c, 'pc_siyah', 11 if no > 1 else 9, 'gobek%d' % no, cerceve=False, kr=fb / 2 * .975))
    if no == 1:                                                                      # fanın iki yanında kabartma çizgiler
        for sg in (-1, 1):
            for k in range(4): m.kutu((xm, -T - .0003, fz[0] + sg * (.052 + k * .0065)), (.050 - k * .007, .0018, .0028), 'pc_gri', .0006)
    dw = T - (.018 if no == 1 else .020)                                             # yan duvarlar (altından kanatlar görünür)
    m.prizma('z', [(x1 - .003, -T), (x1 - .0006, -T + .0004), (x1 + .0006, -T + .003), (x1 + .0006, -T + dw), (x1 - .0016, -T + dw + .001), (x1 - .003, -T + dw)], s0, s1, c)
    m.kutu((x0 + .0013, -T + dw / 2, (s0 + s1) / 2), (.0026, dw, s1 - s0), c, .0006)
    m.kutu(((x0 + x1) / 2, -T + (T - .006) / 2, s1 - .0014), (x1 - x0, T - .006, .0028), c, .0010)
    for i in range(nf + 1):                                                          # fan aralarına eğik kabartma
        q = s0 + ara * i; a, e = max(s0 + .002, q - .012), min(s1 - .002, q + .012)
        for s in (-1, 1): xx = xm + s * (h - .008); m.prizma('y', [(a, xx - s * .012), (e, xx - s * .004), (e, xx + s * .005), (a, xx + s * .005)], -T - .0014, -T + .0005, 'pc_koyumetal' if no > 1 else 'pc_siyah', .0006, 0)
    ly = -T + dw / 2 + .001; m.etiket((x1 + .0006, ly, s0 + (.060 if no == 1 else .085)), X, Y, .088, .01375, ET['gpu%d' % no])
    if no == 3:
        m.kutu((x1 + .0008, -T + dw - .0035, (s0 + s1) / 2 + .02), (.0012, .0022, s1 - s0 - .08), 'pc_rgb_isik'); m.boru([(x0 + .004, -T - .0006, s0 + .02), (x0 + .004, -T - .0006, s1 - .02)], .0009, 'pc_rgb_isik', 5)
    if no > 1:                                                                       # sırt plakası, güç girişi
        m.prizma('y', [(z0 + .012, .013), (z0 + .012, H - .008), (z0 + .020, H - .001), (z1 - .008, H - .001), (z1 - .001, H - .008), (z1 - .001, .020), (z1 - .010, .013)], .0012, .0036, 'pc_koyumetal', 0, .0006)
        for k in range(7): m.kutu((H * .52, .0037, z1 - .030 - k * .0062), (H * .5, .0004, .0024), 'pc_siyah')
        m.etiket((H * .5, .0036, z0 + .075), Y, nX, .080, .0125, ET['gpu%d' % no])
        for x, q in ((.022, z0 + .025), (H - .012, z0 + .035), (.022, z1 - .02), (H - .012, z1 - .02), (.040, -.072), (.080, -.072), (.040, -.112), (.080, -.112)): vida(m, (x, .0036, q), Y, .0024)
        for i in range(no - 1): kablo_ucu(m, (H - .0035, -.0062, z1 - .055 - i * .022), X, Y, .0195, .0100, .012, 'pc_siyah', (2, 4))
    else:
        for x in (.040, .080):
            for q in (-.112, -.072): vida(m, (x, .0008, q), Y, .0026)
        rr = random.Random(4)
        for k in range(46): m.kutu((rr.uniform(.016, .088), .0011, rr.uniform(z0 + .01, z1 - .01)), (.0010, .0007, .0019) if k % 2 else (.0019, .0007, .0010), rr.choice(['pc_kahve', 'pc_siyah', 'pc_nikel']))
        m.etiket((.060, .0008, z0 + .040), Y, nX, .046, .0100, ET['barkod'])
    o = m.nesne(); [f.nesne(o) for f in fans]; return o

# ====================================================================== DİSK
def disk():
    m = M('disk_1'); m.prizma('y', yuvar(.1002, .0699, .0030, 3), 0, .0069, 'pc_koyumetal', .0006, .0006)
    m.etiket((0, .0069, .006), Y, nX, .0800, .0564, ET['ssd']); m.etiket((0, 0, .005), nY, nX, .060, .0129, ET['barkod'])
    for x in (-1, 1):
        for z in (-.036, .041):
            vida(m, (x * .0300, .0069, z), Y, .0016)
            m.sil('x', (x * .03485 - (.0002 if x > 0 else .0001), .0030, z), .0016, .0003, 'pc_siyah', 10)
    m.kutu((-.004, .0030, -.0494), (.046, .0050, .0030), 'pc_siyah', .0004)                      # SATA güç + veri dili
    for x, w in ((-.0115, .0225), (.0100, .0118)):
        m.kutu((x, .0030, -.0515), (w, .0013, .0052), 'pc_siyah', .0003); k = int(w / .00127) - 1
        for i in range(k): m.kutu((x + (i - (k - 1) / 2) * .00127, .0037, -.0518), (.0008, .0002, .0042), 'pc_altin')
    m.etiket((.03495, .0035, .012), X, Y, .022, .0055, ET['garanti'])
    return m.nesne()

# ====================================================================== GÜÇ KAYNAĞI (gövde z -0,0925..0,0475)
def guckaynagi():
    m = M('guckaynagi_1'); a, e = -.0925, .0475; zc = (a + e) / 2; g = 'pc_galvaniz'
    m.kutu((0, -.0075, zc), (.150, .071, .140), g, .0012); m.levha('y', .027, .0416, a + .0004, e - .0004, -.0746, .0746, g, [(zc - .062, zc + .062, -.062, .062)])
    m.levha('y', .0416, .0430, a, e, -.075, .075, g, [(zc - .061, zc + .061, -.061, .061)]); m.kare_delik('y', .0416, .0430, zc, 0, .061, .0575, g, 40, dis=False); m.kutu((0, .0275, zc), (.123, .0005, .123), 'pc_siyah')
    p = fan(m, 'Fan', (0, .0345, zc), Y, nX, .117, .013, 'pc_siyah', 'pc_siyah', 9, 'gobek4', cerceve=False, kr=.0570)
    for R in (.0115, .021, .0305, .040, .0495, .057): m.tel_halka('y', (0, .0436, zc), R, .0008, 'pc_nikel', 32, 5)
    for k in range(4):
        t = math.radians(45 + 90 * k); c, s = math.cos(t), math.sin(t); m.boru([(c * .0115, .0428, zc + s * .0115), (c * .073, .0428, zc + s * .073)], .0009, 'pc_nikel', 5); vida(m, (c * .0742, .0434, zc + s * .0742), Y, .0036)
    m.etiket((.075, -.0055, zc), X, Y, .0980, .0700, ET['psu']); m.etiket((-.075, -.0055, zc), nX, Y, .0980, .0168, ET['psu_ust'])
    m.kutu((0, -.0415, zc), (.1495, .0004, .1395), g)
    for x in (-1, 1):                                                                # kıvrım ek yeri ve vidalar
        for z in (a + .008, e - .008): vida(m, (x * .075, .0345, z), (x, 0, 0), .0028)
    # arka yüz (z=a): priz, anahtar, delikli bölge
    m.kutu((-.036, .002, a - .0002), (.060, .066, .0012), 'pc_delik'); m.prizma('z', yuvar(.052, .030, .003, 2, .040, .012), a - .0022, a + .001, 'pc_siyah', .0008, 0)
    px = [(.028, .002), (.052, .002), (.052, .017), (.047, .022), (.033, .022), (.028, .017)]; m.prizma('z', px, a - .0026, a - .002, 'pc_gri'); m.prizma('z', [(.040 + (x - .040) * .86, .012 + (y - .012) * .86) for x, y in px], a - .0029, a - .002, 'pc_parlaksiyah')
    for x, y in ((.034, .010), (.046, .010), (.040, .016)): m.kutu((x, y, a - .0045), (.0020, .0045, .0050), 'pc_nikel', .0004)
    m.kutu((.040, -.0205, a - .0010), (.024, .0170, .0030), 'pc_siyah', .0006)
    with m.yer((.040, -.0205, a - .0025), Matrix.Rotation(math.radians(7), 4, 'Y')): m.kutu((0, 0, 0), (.0190, .0120, .0040), 'pc_kirmizi', .0008); m.kutu((-.005, 0, -.0021), (.0010, .0060, .0003), 'pc_beyaz')
    for x, y in ((-.067, .035), (.067, .035), (-.067, -.034), (.067, -.030)): vida(m, (x, y, a), nZ, .0032)
    # kablolar: ön yüzden çıkar, kasa tabanına (y=-0,058) kıvrılır
    m.prizma('z', yuvar(.034, .022, .006, 3, .030, -.012), e - .001, e + .0030, 'pc_siyah', 0, .0010)
    renk = ['pc_siyah', 'pc_sari', 'pc_kirmizi', 'pc_turuncu', 'pc_siyah', 'pc_yesil', 'pc_mor', 'pc_sari', 'pc_kirmizi', 'pc_siyah']
    for i, c in enumerate(renk):
        x, y = .0205 + (i % 5) * .0046, -.0085 - (i // 5) * .0052
        m.boru([(x, y, e), (x + .001, y - .004, e + .022), (x + .002, y - .024 + (i % 3) * .001, e + .042), (x - .004, -.0510 + (i // 5) * .0046, e + .062), (x - .016 + (i % 5) * .0004, -.0525 + (i // 5) * .0046, e + .084)], .0019, c, 6, 4)
    kablo_ucu(m, (.0135, -.0508, e + .0895), Z, Y, .034, .0110, .015, 'pc_beyaz', (2, 8))
    for i, c in enumerate(('pc_sari', 'pc_siyah', 'pc_sari', 'pc_siyah')):
        x, y = .0195 + i * .0050, -.0195
        m.boru([(x, y, e), (x, y - .006, e + .014), (x - .016, y - .026, e + .024), (x - .052 + i * .002, -.0535, e + .034), (x - .066 + i * .0002, -.0530, e + .062)], .0019, c, 6, 4)
    kablo_ucu(m, (-.0385, -.0515, e + .0680), Z, Y, .020, .0105, .013, 'pc_siyah', (2, 4))
    o = m.nesne(); p.nesne(o); return o

# ====================================================================== KASA
YUVA = {'Anakart': (-.085, .27, -.03), 'Islemci': (-.078, .33, -.05), 'Sogutucu': (-.072, .33, -.05), 'Bellek': (-.078, .33, .035), 'EkranKarti': (-.075, .21, -.04), 'Disk': (0, .08, .14), 'GucKaynagi': (0, .075, -.13)}
def kasa(no):
    m = M('kasa_%d' % no); ic = 'pc_galvaniz' if no == 1 else 'pc_icsac'; dis = {1: 'pc_bejsac', 2: 'pc_siyahsac', 3: 'pc_siyahsac'}[no]; on = {1: 'pc_bej', 2: 'pc_siyah', 3: 'pc_parlaksiyah'}[no]
    B, F_ = -.2235, .2030; fc, fh = ((.030, .345), .049) if no == 1 else ((.030, .335), .062); fanlar = []
    m.levha('y', .0160, .0172, B, F_, -.1035, .1035, ic, [(-.19, -.10, -.045, .045)] if no > 1 else [])
    if no > 1: m.kutu((0, .0166, -.145), (.094, .0008, .094), 'pc_delik')
    m.levha('y', .4540, .4552, B, F_, -.1035, .1035, ic, [])
    # arka duvar: port boşluğu, fan, kart yuvaları, güç kaynağı
    sl = [(-.0770, .0330, .2055 - k * .02032 - .0068, .2055 - k * .02032 + .0068) for k in range(4)]
    m.levha('z', -.2250, B, -.1035, .1035, .0160, .4552, dis if no > 1 else ic, [(-.0885, -.0435, .2450, .4040), (-.0720, .0720, .0350, .1150), (fc[0] - fh, fc[0] + fh, fc[1] - fh, fc[1] + fh)] + sl)
    m.kare_delik('z', -.2250, B, fc[0], fc[1], fh, fh * .93, dis if no > 1 else ic, 32, dis=False)
    for q in (.25, .5, .75, .97): m.tel_halka('z', (fc[0], fc[1], -.2256), fh * .93 * q, .0008, 'pc_nikel' if no == 1 else 'pc_koyumetal', 28, 3)
    for t in (45, 135): c, s = math.cos(math.radians(t)) * fh * 1.22, math.sin(math.radians(t)) * fh * 1.22; m.boru([(fc[0] - c, fc[1] - s, -.2252), (fc[0] + c, fc[1] + s, -.2252)], .0008, 'pc_nikel' if no == 1 else 'pc_koyumetal', 5)
    fanlar.append(fan(m, 'Fan', (fc[0], fc[1], B + .0127), Z, Y, fh * 1.94, .025, 'pc_siyah', 'pc_siyah' if no < 3 else 'pc_gri', 7 if no == 1 else 9, 'gobek2' if no > 1 else 'gobek1', isik='pc_rgb_isik' if no == 3 else None))
    for k in (2, 3):
        y = .2055 - k * .02032; m.kutu((-.022, y, B + .0006), (.118, .0170, .0010), 'pc_nikel' if no == 1 else ic); m.kutu((-.022, y, -.2240), (.095, .0050, .0014), 'pc_nikel' if no == 1 else ic, .0004)
    for k in range(4): vida(m, (.0405, .2055 - k * .02032 + .002, B + (.0012 if k > 1 else 0)), Z, .0030)
    # anakart tepsisi, ayaklar
    dl = [(.292, .368, -.100, .0), (.185, .250, .068, .092), (.295, .375, .068, .092), (.122, .140, -.12, -.02)]
    m.levha('x', -.0925, -.0915, .0172, .4540, B, F_, ic, dl)
    if no > 1:
        for y0, y1, z0, z1 in dl[1:]: m.levha('x', -.0927, -.0902, y0 - .004, y1 + .004, z0 - .004, z1 + .004, 'pc_lastik', [(y0, y1, z0, z1)])
    for y, z in D.VIDA: m.sil('x', (-.0915, .27 + y, -.03 + z), .0031, .0064, 'pc_altin', 6)
    m.kutu((-.1044, .2385, -.0100), (.0012, .4420, .4270), dis, .0004)                      # sol dış sac
    # açık yan çerçevesi
    m.kutu((.0975, .2355, B + .0010), (.0120, .4380, .0012), ic); m.kutu((.0975, .2355, F_ - .0010), (.0120, .4380, .0012), ic); m.kutu((.0975, .4485, -.0100), (.0120, .0110, .4260), ic); m.kutu((.1018, .0215, -.0100), (.0030, .0090, .4260), ic)
    if no == 1: m.levha('z', F_ - .0012, F_, -.1035, .1035, .0172, .4540, ic, [(-.074, .074, .345, .433), (-.045, .045, .175, .265)])
    else: m.levha('z', F_ - .0012, F_, -.1035, .1035, .0172, .4540, ic, [(-.055, .055, .13, .24), (-.055, .055, .26, .37)])
    # güç kaynağı rayları (gövde altı y=0,032)
    for x in (-1, 1): m.kutu((x * .0600, .0238, -.1530), (.0140, .0132, .1200), ic, .0010); m.kutu((x * .0600, .0310, -.1530), (.0100, .0020, .1000), 'pc_lastik', .0004)
    # disk sehpası (üst yüz y=0,080)
    m.levha('y', .0785, .0796, .0880, .1920, -.0390, .0390, ic, [(.112, .168, -.022, .022)]); m.levha('y', .0440, .0452, .0880, .1920, -.0390, .0390, ic, [(.112, .168, -.022, .022)])
    for x in (-1, 1):
        for z in (.092, .188): m.kutu((x * .0384, .0486, z), (.0012, .0628, .0080), ic)
        m.kutu((x * .0384, .0838, .1400), (.0012, .0076, .1040), ic); m.kutu((x * .0440, .0177, .14), (.0120, .0012, .1040), ic)
        for z in (.104, .181): vida(m, (x * .0391, .0830, z), (x, 0, 0), .0024)
    # ön
    O = lambda w, y0, y1, r: yuvar(w, y1 - y0, r, 4, 0, (y0 + y1) / 2)
    if no == 1:
        m.prizma('z', O(.210, .0120, .4600, .010), F_, .2195, on, 0, .0035); m.prizma('z', yuvar(.186, .1420, .006, 3, 0, .3640), .2190, .2206, on, 0, .0012)
        # DVD sürücü ve kör kapak
        m.kutu((0, .4120, .2215), (.1480, .0400, .0060), on, .0012); m.kutu((0, .4165, .2242), (.1360, .0170, .0012), 'pc_bejsac', .0005); m.etiket((.018, .4000, .2245), Z, Y, .0700, .0100, ET['cd']); m.kutu((-.0560, .4000, .2250), (.0140, .0055, .0016), 'pc_bejsac', .0006); m.kutu((-.0400, .4000, .2246), (.0045, .0022, .0008), 'pc_led_isik')
        m.kutu((0, .3680, .2212), (.1480, .0400, .0050), on, .0012)
        for k in range(3): m.kutu((0, .3780 - k * .010, .2240), (.1360, .0022, .0014), on, .0006)
        # disket sürücü
        m.kutu((0, .3260, .2212), (.1040, .0270, .0050), on, .0010); m.kutu((0, .3305, .2238), (.0920, .0040, .0006), 'pc_siyah'); m.kutu((-.0400, .3195, .2244), (.0120, .0060, .0022), 'pc_bejsac', .0006); m.kutu((.0400, .3195, .2239), (.0040, .0020, .0008), 'pc_turuncu')
        m.halka('z', (-.058, .2560, .2185), .0135, .0170, .0030, 'pc_bejsac', 28); m.sil('z', (-.058, .2560, .2185), .0125, .0045, on, 24, .0012); m.sil('z', (-.030, .2560, .2185), .0050, .0030, 'pc_bejsac', 16, .0006)
        m.kutu((-.012, .2610, .2197), (.0070, .0026, .0010), 'pc_led_isik'); m.kutu((-.012, .2520, .2197), (.0070, .0026, .0010), 'pc_turuncu'); m.etiket((.0550, .2560, .2195), Z, Y, .0460, .0230, ET['kasa1'], ofs=.0008); m.kutu((.0550, .2560, .2197), (.0480, .0250, .0009), 'pc_nikel', .0003)
        for k in range(9): y = .2080 - k * .0165; m.kutu((0, y, .2196), (.1500, .0062, .0006), 'pc_siyah'); m.kutu((0, y + .0050, .2206), (.1540, .0042, .0030), on, .0010)
        for k in (0, 1): m.kutu((-.060 + k * .018, .0440, .2197), (.0125, .0050, .0008), 'pc_siyah'); m.kutu((-.060 + k * .018, .0446, .2200), (.0105, .0016, .0008), 'pc_beyaz')
        for x in (0, 1): m.sil('z', (.030 + x * .014, .0440, .2195), .0032, .0008, ('pc_yesil', 'pc_kirmizi')[x], 14); m.sil('z', (.030 + x * .014, .0440, .2200), .0017, .0006, 'pc_siyah', 10)
        # sürücü gövdeleri ve kafesi
        m.kutu((0, .4120, .1400), (.1440, .0390, .1250), 'pc_galvaniz', .0010); m.kutu((0, .3260, .1500), (.1000, .0240, .1050), 'pc_galvaniz', .0010); m.etiket((0, .4315, .13), Y, nX, .08, .0171, ET['barkod'])
        for x in (-1, 1): m.levha('x', x * .0745 - .0005, x * .0745 + .0005, .1500, .4400, .0800, F_ - .001, ic, [(.170 + a * .034, .192 + a * .034, .10 + c * .032, .122 + c * .032) for a in range(8) for c in range(3)])
        m.kutu((0, .3075, .1410), (.1480, .0010, .1210), ic); m.kutu((0, .1505, .1410), (.1480, .0010, .1210), ic); m.kutu((0, .2050, .1430), (.1016, .0250, .1160), 'pc_koyumetal', .0010); m.etiket((0, .2175, .1500), Y, nX, .070, .0171, ET['barkod'])
        for z in (.10, .15, .185): vida(m, (.0750, .4120, z), X, .0028); vida(m, (.0750, .3260, z), X, .0028)
        for x in (-.062, .062):
            for z in (-.17, .17): m.kutu((x, .0080, z), (.030, .0160, .045), 'pc_gri', .003)
    else:
        for x in (-.072, .072):
            for z in (-.17, .16): m.sil('y', (x, 0, z), .0150, .0162, 'pc_lastik', 18, .0015); m.halka('y', (x, .004, z), .0145, .0160, .003, 'pc_nikel', 18)
        for i, y in enumerate((.185, .315)):
            fanlar.append(fan(m, 'Fan%d' % (i + 1), (0, y, F_ - .0145), nZ, Y, .120, .025, 'pc_siyah', 'pc_siyah' if no == 2 else 'pc_gri', 9, 'gobek2', isik='pc_rgb_isik' if no == 3 else None))
        if no == 2:
            loft(m, 'z', [(O(.210, .0120, .4600, .008), F_), (O(.210, .0120, .4600, .008), .2210), (O(.204, .0150, .4570, .008), .2250), (O(.184, .0350, .4400, .008), .2250), (O(.180, .0370, .4380, .008), .2205)], on, True, False)
            m.kutu((0, .2375, .2198), (.1850, .4050, .0016), 'pc_delik'); m.etiket((0, .0250, .2250), Z, Y, .0260, .0130, ET['kasa2'])
            for x in (-.0905, .0905): m.kutu((x, .2375, .2238), (.0016, .4000, .0022), 'pc_kirmizimetal', .0004)
        else:
            m.prizma('z', O(.210, .0120, .4600, .008), F_, .2250, on, 0, .0030)
            for x, w in ((.066, .0050), (.052, .0016)): m.kutu((x, .2360, .2249), (w, .4100, .0014), 'pc_rgb_isik', .0004)
            m.prizma('z', [(-.105 + .006, .10), (.04, .10), (.04, .1008), (-.105 + .006, .1008)], .2248, .2254, 'pc_koyumetal'); m.etiket((-.050, .0550, .2250), Z, Y, .0500, .0250, ET['kasa2'], ofs=.0004)
            m.kutu((-.0860, .4500, .0), (.0060, .0050, .3800), 'pc_rgb_isik', .0010)              # iç aydınlatma şeridi
    # üst panel
    m.kutu((0, .4576, -.0100), (.2100, .0048, .4280), dis, .0014)
    if no > 1:
        m.sil('y', (-.060, .4590, .180), .0085, .0020, 'pc_koyumetal', 22, .0006); m.halka('y', (-.060, .4590, .180), .0088, .0100, .0012, 'pc_rgb_isik' if no == 3 else 'pc_led_isik', 24)
        for k in (0, 1): m.kutu((-.030 + k * .020, .4601, .180), (.0135, .0006, .0060), 'pc_siyah'); m.kutu((-.030 + k * .020, .4603, .1812), (.0110, .0006, .0018), 'pc_mavi')
        for k in (0, 1): m.halka('y', (.012 + k * .013, .4598, .180), .0017, .0035, .0008, 'pc_nikel', 14); m.sil('y', (.012 + k * .013, .4598, .180), .0017, .0003, 'pc_siyah', 10)
        m.kutu((0, .4602, -.060), (.1300, .0010, .2500), 'pc_delik', .0004); m.levha('y', .4598, .4612, -.189, .069, -.069, .069, 'pc_siyah', [(-.185, .065, -.065, .065)])
    m.etiket((-.030, .1270, -.2250), nZ, Y, .056, .012, ET['barkod']); m.etiket((.070, .2280, -.2250), nZ, Y, .040, .010, ET['garanti'])
    o = m.nesne(); [f.nesne(o) for f in fanlar]
    # ---- yan kapak
    k = M('YanKapak', (.1043, .2380, -.0100)); y0, y1, z0, z1 = .0165, .4550, -.2245, .2028; yc, zc = (y0 + y1) / 2, (z0 + z1) / 2
    if no < 3:
        k.kutu((.1040, yc, zc), (.0009, y1 - y0, z1 - z0), dis)
        k.prizma('x', yuvar(.385, .370, .014, 4, yc, zc), .1044, .1050, dis, 0, .0006)
        for s in (-1, 1): k.kutu((.1012, yc + s * (y1 - y0 - .004) / 2, zc), (.0050, .0010, z1 - z0 - .03), dis)
        if no == 1:
            for i in range(10):
                for j in (0, 1): k.kutu((.1050, .355 - i * .0085, -.085 + j * .05), (.0004, .0036, .040), 'pc_siyah', 0)
            k.etiket((.1050, .150, .100), X, Y, .070, .0455, ET['kafe7'], ofs=.0003)
        else: k.prizma('x', yuvar(.130, .130, .010, 4, .300, -.030), .1046, .1052, 'pc_delik')
    else:
        k.levha('x', .1036, .1046, y0, y1, z0, z1, 'pc_parlaksiyah', [(y0 + .016, y1 - .014, z0 + .014, z1 - .014)]); k.kutu((.1044, yc, zc), (.0012, y1 - y0 - .001, z1 - z0 - .001), 'pc_cam')
        for y in (y0 + .010, y1 - .009):
            for z in (z0 + .009, z1 - .009): k.sil('x', (.1048, y, z), .0055, .0040, 'pc_koyumetal', 18, .0008); k.sil('x', (.1040, y, z), .0066, .0012, 'pc_lastik', 18)
    if no < 3:
        for y in (.080, .400): k.sil('z', (.0985, y, -.2310), .0055, .0062, 'pc_nikel' if no == 1 else 'pc_koyumetal', 16, .0008)
    k.nesne(o)
    for a, q in YUVA.items(): bos('yuva_' + a, q, o)
    return o

# ====================================================================== EKRANLAR
def ekran(no):
    m = M('ekran_%d' % no); g, on = ('pc_bej', 'pc_bej') if no == 1 else ('pc_siyah', 'pc_siyah')
    sw, sh, cy = (.3763, .3010, .2400) if no == 1 else (.5313, .2989, .2850)
    Q = lambda w, h, r, dy=0: yuvar(w, h, r, 4, 0, cy + dy)
    if no == 1:
        loft(m, 'z', [(Q(.250, .210, .02), -.078), (Q(.262, .222, .025), -.074), (Q(.300, .250, .030), -.046), (Q(.392, .330, .020), -.030), (Q(.424, .362, .014, -.004), -.018), (Q(.424, .362, .014, -.004), .014), (Q(.418, .356, .012, -.004), .0200), (Q(.392, .317, .004), .0200), (Q(sw + .002, sh + .002, .002), .0125), (Q(sw + .002, sh + .002, .002), .0100)], g, True, True, 'pc_siyah')
        yz = .0118; alt = cy - .185
        for k in range(5): m.kutu((-.060 - k * .017, alt + .0135, .0205), (.0110, .0055, .0030), 'pc_bejsac', .0008)
        m.sil('z', (-.160, alt + .0135, .0190), .0068, .0028, 'pc_bejsac', 18, .0008); m.kutu((-.178, alt + .0135, .0200), (.0050, .0022, .0010), 'pc_led_isik'); m.etiket((.140, alt + .0135, .0200), Z, Y, .0480, .0120, ET['mon1']); m.etiket((.2025, cy - .115, .0200), Z, Y, .0110, .0170, ET['enerji'])
        for k in range(12): m.kutu((0, cy + .085 - k * .0075, -.0782), (.170, .0030, .0008), 'pc_siyah')
        m.etiket((.0, cy - .045, -.078), nZ, Y, .080, .0171, ET['barkod'])
        # boyun ve taban
        m.prizma('x', [(.018, .030), (.018, -.055), (.105, -.085), (.190, -.074), (.190, -.045), (.085, -.050)], -.045, .045, g, .004, .004); m.kutu((0, .175, -.070), (.105, .070, .030), 'pc_bejsac', .004)
        E_ = lambda a, b: [(b * math.sin(6.28318 * k / 32) - .005, a * math.cos(6.28318 * k / 32)) for k in range(32)]
        kat = [(E_(.118, .098), 0), (E_(.124, .104), .004), (E_(.124, .104), .010), (E_(.118, .098), .016), (E_(.070, .062), .024)]
        alan = sum(a[0] * b[1] - b[0] * a[1] for a, b in zip(kat[0][0], kat[0][0][1:])); kat = kat if alan > 0 else [(p[::-1], a) for p, a in kat]; loft(m, 'y', kat, g)
        m.boru([(.03, .165, -.078), (.032, .12, -.100), (.03, .02, -.125), (.02, .004, -.150)], .0035, 'pc_siyah', 7, 4); m.kutu((.03, .172, -.080), (.032, .012, .016), 'pc_mavi', .001)
    else:
        w, h = sw + .012, sh + .025
        loft(m, 'z', [(Q(.300, .200, .02, -.02), -.040), (Q(.330, .225, .02, -.02), -.036), (Q(.380, .260, .02, -.01), -.018), (Q(w - .006, h - .006, .006, -.0065), -.006), (Q(w, h, .006, -.0065), -.004), (Q(w, h, .006, -.0065), .0045), (Q(w - .002, h - .002, .005, -.0065), .0055), (Q(sw + .002, sh + .002, .001), .0055), (Q(sw + .0016, sh + .0016, .001), .0030)], g, True, True, 'pc_siyah')
        yz = .0045; alt = cy - .0065 - h / 2; m.etiket((0, alt + .0095, .0055), Z, Y, .0360, .0090, ET['mon2']); m.kutu((-.235, alt + .0060, .0056), (.0080, .0012, .0006), 'pc_led_isik')
        for k in range(4): m.kutu((-.200 - k * .014, alt - .0004, -.0005), (.0090, .0018, .0040), 'pc_gri', .0005)
        for k in range(16): m.kutu((-.075 + k * .010, cy + .050, -.0402), (.0040, .0220, .0006), 'pc_parlaksiyah')
        for x, c in ((.060, 'pc_nikel'), (.085, 'pc_nikel'), (-.075, 'pc_siyah')): m.kutu((x, cy - .095, -.0405), (.0160, .0065, .0030), c, .0005)
        m.kutu((0, .135 + .06, -.052), (.0560, .3600, .0140), 'pc_koyumetal', .0030); m.kutu((0, cy - .02, -.042), (.0900, .0900, .0100), 'pc_koyumetal', .0020); m.halka('z', (0, .100, -.0600), .0120, .0160, .0170, 'pc_mavi', 24)
        m.prizma('y', yuvar(.190, .250, .020, 5, -.018, 0), .0020, .0085, 'pc_koyumetal', .0008, .0014)
        for x in (-.105, .105):
            for z in (-.095, .060): m.sil('y', (x, 0, z), .0080, .0022, 'pc_lastik', 12)
        m.kutu((0, .0125, -.052), (.0800, .0090, .0300), 'pc_koyumetal', .0020)
    e = M('EkranYuzu', (0, cy, yz)); e.etiket((0, cy, yz), Z, Y, sw, sh, (0, 0, 1024, 1024), 'pc_ekran', ofs=0); o = m.nesne(); e.nesne(o); return o

# ====================================================================== KLAVYE + FARE (kullanıcı +Z tarafında oturur; sağı -X)
def klavyefare(no):
    m = M('klavyefare_%d' % no); kg = 'pc_bej' if no == 1 else 'pc_siyah'; cx = .0575; W = .435; dz = .152 if no == 1 else .132; zf = dz / 2; th = math.radians(5.5 if no == 1 else 4.5); y0 = .0105 if no == 1 else .0120
    yb = y0 + dz * math.tan(th); m.prizma('x', [(0, zf - .004), (0, -zf + .004), (.004, -zf), (yb - .003, -zf), (yb, -zf + .003), (y0, zf - .003), (y0 - .003, zf), (.003, zf)], cx - W / 2, cx + W / 2, kg, .0025, .0025)
    R = Matrix.Rotation(th, 4, 'X'); u = D.TUS_U; X0 = cx + D.TUS_W * u / 2; Zt = -zf + (.026 if no == 1 else .0075)
    yz = lambda z: y0 + (zf - z) * math.tan(th)
    y2 = D.TUS_Y2 * (no - 1); p = D.TUS_PX; at = 1024, 640
    if no == 2: 
        with m.yer((cx, yz(Zt + D.TUS_H * u / 2), Zt + D.TUS_H * u / 2), R): m.kutu((0, .0002, 0), (.4180, .0010, .1185), 'pc_koyumetal')
    for x, y, w, h, s, koyu in D.tuslar():
        zc = Zt + (y + h / 2) * u; b = len(m.f); hw, hh = w * u / 2, h * u / 2
        with m.yer((X0 - (x + w / 2) * u, yz(zc), zc), R):
            r = lambda d, e=0: [(-hh + d + e, -hw + d), (hh - d + e, -hw + d), (hh - d + e, hw - d), (-hh + d + e, hw - d)]
            loft(m, 'y', [(r(.0006), .0006), (r(.0010), .0030), (r(.0027, -.0006), .0076), (r(.0034, -.0006), .0082)], 'pc_tus', False, True)
            if no == 2: m.etiket((0, .0008, 0), Y, nZ, w * u, h * u, (0, 0, 9, 9), 'pc_rgb_isik'); m.f.insert(b, m.f.pop()); b += 1
            C = (X0 - x * u, yz(zc), Zt + (y + h) * u)                                 # hücrenin sol altı (bakana göre)
        rect = (x * p, y2 + y * p, w * p, h * p); m.uvyap(b, Y, nZ, C, w * u, h * u, rect, *at)
        bosluk = ((rect[0] + rect[2] * .9) / at[0], 1 - (rect[1] + rect[3] * .92) / at[1])
        for q in range(b, len(m.f) - 1): m.f[q] = (m.f[q][0], m.f[q][1], [bosluk] * len(m.f[q][0]))
    if no == 1:
        with m.yer((cx, yz(-zf + .014), -zf + .014), R):
            m.etiket((.150, 0, 0), Y, nZ, .050, .0100, ET['klv1'], ofs=.0003)
            for k in range(3): m.kutu((-.140 - k * .018, .0003, .0), (.0060, .0008, .0026), 'pc_led_isik' if k == 0 else 'pc_gri')
    else:
        m.kutu((cx, .0062, zf + .0003), (W - .03, .0016, .0010), 'pc_rgb_isik')
    for sx in (-1, 1): m.kutu((cx + sx * .190, .0008, zf - .015), (.030, .0022, .010), 'pc_lastik'); m.kutu((cx + sx * .190, .0008, -zf + .015), (.030, .0022, .010), 'pc_lastik')
    m.boru([(cx, .010, -zf + .002), (cx, .009, -zf - .012), (cx + .004, .0035, -zf - .030), (cx + .012, .0030, -zf - .055)], .0022, 'pc_siyah' if no == 2 else 'pc_gri', 7, 4); m.boru([(cx, .010, -zf + .001), (cx, .0095, -zf - .012)], .0036, 'pc_lastik', 8)
    # fare: burnu -Z
    fx, fz = -.2430, .004; fm = 'pc_bej' if no == 1 else 'pc_siyah'; N = 28
    def eg(w, l, s=0, us=2.5):
        r = []
        for k in range(N):
            t = 6.283185 * k / N; c, q = math.cos(t), math.sin(t); zz = math.copysign(abs(c) ** (2 / us), c) * l / 2; xx = math.copysign(abs(q) ** (2 / us), q) * w / 2
            if no == 2: xx *= 1 - .10 * math.exp(-((zz + .005) / .022) ** 2)
            r.append((fz + s + zz, fx + xx))
        return r
    kt = [(eg(.056, .102), .0006), (eg(.0615, .109), .0035), (eg(.0635, .113), .0120), (eg(.0620, .1105, .001), .0200), (eg(.0560, .098, .004), .0275), (eg(.0450, .079, .007), .0330), (eg(.0290, .052, .009), .0366), (eg(.0120, .022, .010), .0380)]
    loft(m, 'y', kt, fm)
    # yüzey yüksekliği: fare sırtında x=fx çizgisi
    sirt = [(fz - .0550, .0165), (fz - .0510, .0215), (fz - .0440, .0280), (fz - .0315, .0333), (fz - .0165, .0369)]
    m.boru([(fx, y, z) for z, y in sirt], .0008, 'pc_siyah' if no == 1 else 'pc_rgb_isik', 5, 3)
    m.boru([(fx - .0290, .0225, fz - .012), (fx - .0245, .0297, fz - .0125), (fx - .0145, .0353, fz - .0135), (fx, .0372, fz - .0145), (fx + .0145, .0353, fz - .0135), (fx + .0245, .0297, fz - .0125), (fx + .0290, .0225, fz - .012)], .0006, 'pc_siyah', 5, 3)
    m.sil('x', (fx - .0040, .0290, fz - .0330), .0085, .0080, 'pc_lastik', 20, .0012); m.kutu((fx, .0310, fz - .0330), (.0120, .0060, .0240), 'pc_gri', .0020)
    if no == 2:
        for k in (0, 1): m.kutu((fx + .0302, .0205, fz + .004 + k * .018 - .008), (.0030, .0050, .0150), 'pc_gri', .0010)
        m.kutu((fx, .0381, fz + .012), (.0100, .0008, .0060), 'pc_rgb_isik', .0003)
    m.boru([(fx, .010, fz - .0545), (fx, .0095, fz - .066), (fx + .003, .0030, fz - .082), (fx + .012, .0024, fz - .125)], .0017, 'pc_gri' if no == 1 else 'pc_siyah', 7, 4)
    return m.nesne()

PARCA = {'kasa_1': lambda: kasa(1), 'anakart_1': lambda: anakart(1), 'islemci_1': islemci, 'sogutucu_1': sogutucu1, 'bellek_1': lambda: bellek(1), 'ekrankarti_1': lambda: ekrankarti(1), 'disk_1': disk,
 'guckaynagi_1': guckaynagi, 'ekran_1': lambda: ekran(1), 'klavyefare_1': lambda: klavyefare(1), 'kasa_2': lambda: kasa(2), 'kasa_3': lambda: kasa(3), 'anakart_2': lambda: anakart(2), 'sogutucu_2': sogutucu2,
 'bellek_2': lambda: bellek(2), 'ekrankarti_2': lambda: ekrankarti(2), 'ekrankarti_3': lambda: ekrankarti(3), 'ekran_2': lambda: ekran(2), 'klavyefare_2': lambda: klavyefare(2)}
def temizle():
    for o in list(bpy.data.objects): bpy.data.objects.remove(o, do_unlink=True)
    for me in list(bpy.data.meshes): bpy.data.meshes.remove(me)
if __name__ == '__main__':
    secim = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
    bh.reset_scene()
    for ad in (secim or PARCA):
        temizle(); PARCA[ad](); u = ucgen(); aktar(ad); print('PARCA', ad, sum(u.values()), u)
    if not secim: json.dump({k: dict(renk_srgb=v[0], metalik=v[1], puruz=v[2], puruzsuz=round(1 - v[2], 2), **v[3]) for k, v in MAL.items()}, open(os.path.join(BURASI, 'malzemeler.json'), 'w'), indent=1)
