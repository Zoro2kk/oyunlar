# -*- coding: utf-8 -*-
"""PC parçalarının dokularını PIL ile yordamsal çizer. Çalıştırma: python dokular.py"""
import os, random, math, sys
from PIL import Image, ImageDraw, ImageFont, ImageFilter, ImageChops
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import duzen as D
DOKU = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), r'..\..\..\Assets\Resources\Modeller\Doku'))
os.makedirs(DOKU, exist_ok=True)
F = lambda ad, b: ImageFont.truetype(r'C:\Windows\Fonts\%s.ttf' % ad, int(b))
def kaydet(im, ad): im.convert('RGB').save(os.path.join(DOKU, ad + '.png'), optimize=True); print(ad, im.size)
def gurultu(w, h, olcek, guc):
    n = Image.effect_noise((max(2, w // olcek), max(2, h // olcek)), guc * 2.5).resize((w, h), Image.BICUBIC)
    return n
def karistir(im, n, guc):
    """n (128 ortalı) gürültüsünü renge uygular"""
    n3 = Image.merge('RGB', [n] * 3)
    return Image.blend(im, ImageChops.overlay(im, n3), guc)

# ------------------------------------------------------------ PCB
def pcb(w, h, renk, iz, tohum, ipek=None, yogun=90):
    r = random.Random(tohum); S = 2
    im = Image.new('RGB', (w * S, h * S), renk); d = ImageDraw.Draw(im)
    for _ in range(yogun):                       # yol demetleri: 45 derece kırıklı
        x, y = r.randrange(0, w * S, 8), r.randrange(0, h * S, 8)
        n = r.choice([2, 3, 4, 6, 8]); ar = r.choice([5, 6, 8]); yon = r.choice([(1, 0), (0, 1), (-1, 0), (0, -1)])
        adim = [(yon, r.randrange(40, 260))]
        kir = r.choice([-1, 1]); dx, dy = yon
        ky = (dx or kir, dy or kir); adim.append((ky, r.randrange(20, 110))); adim.append((yon, r.randrange(40, 300)))
        for k in range(n):
            px, py = x + (k * ar if dy else 0), y + (k * ar if dx else 0); p = [(px, py)]
            for (ax, ay), u in adim: px += ax * u; py += ay * u; p.append((px, py))
            d.line(p, fill=iz, width=2, joint='curve')
            for q in (p[0], p[-1]): d.ellipse([q[0] - 4, q[1] - 4, q[0] + 4, q[1] + 4], fill=iz); d.ellipse([q[0] - 1, q[1] - 1, q[0] + 1, q[1] + 1], fill=(150, 130, 70))
    for _ in range(yogun * 3):
        x, y = r.randrange(w * S), r.randrange(h * S); d.ellipse([x - 3, y - 3, x + 3, y + 3], fill=(150, 132, 75)); d.point((x, y), fill=(20, 20, 20))
    return im.resize((w, h), Image.LANCZOS)

def kucukler(d, r, w, h, n, ipek, yasak=()):
    """ipek baskılı minik dirençler ve lehim yastıkları"""
    for i in range(n):
        x, y = r.randrange(10, w - 24), r.randrange(10, h - 14)
        if any(a < x < c and b < y < e for a, b, c, e in yasak): continue
        d.rectangle([x, y, x + 10, y + 5], outline=ipek); d.rectangle([x + 1, y + 1, x + 3, y + 4], fill=(190, 190, 185)); d.rectangle([x + 7, y + 1, x + 9, y + 4], fill=(190, 190, 185)); d.rectangle([x + 4, y + 1, x + 6, y + 4], fill=(35, 30, 28))
        if i % 4 == 0: d.text((x, y - 9), r.choice('RCRL') + str(r.randrange(10, 499)), font=F('consola', 8), fill=ipek)

def anakart(ad, renk, iz, ipek, isim, alt, bel, tohum):
    W = H = 1024; r = random.Random(tohum)
    im = pcb(W, H, renk, iz, tohum, yogun=150); d = ImageDraw.Draw(im)
    U = lambda z: (z - D.KZ0) / (D.KZ1 - D.KZ0) * W
    V = lambda y: (D.KY1 - y) / (D.KY1 - D.KY0) * H
    def kutu(y0, y1, z0, z1, yazi=None, **k):
        d.rectangle([U(z0), V(y1), U(z1), V(y0)], outline=ipek, width=2)
        if yazi: d.text((U(z0) + 3, V(y0) + 2), yazi, font=F('consolab', 13), fill=ipek)
    kucukler(d, r, W, H, 150, ipek)
    iy, iz_ = D.ISL
    d.rectangle([U(iz_ - .034), V(iy + .034), U(iz_ + .034), V(iy - .034)], fill=tuple(int(c * .8) for c in renk)); kutu(iy - .034, iy + .034, iz_ - .034, iz_ + .034, 'ISLEMCI')
    for z in bel: kutu(iy - .071, iy + .071, z - .0042, z + .0042)
    d.text((U(bel[0]) - 14, V(iy - .073)), 'BELLEK', font=F('consolab', 12), fill=ipek)
    for k in range(3): kutu(D.PCIE_Y - .0203 * k - .005, D.PCIE_Y - .0203 * k + .005, -.118, -.012, 'YUVA %d' % (k + 1))
    if ad.endswith('1_renk'): d.text((U(-.105), V(-.022)), isim, font=F('bahnschrift', 40), fill=ipek)
    if ad.endswith('1_renk'): d.text((U(-.105), V(-.034)), alt, font=F('consola', 15), fill=ipek)
    d.text((U(.0), V(-.098)), 'SUR 1.2  TÜRKİYE', font=F('consola', 13), fill=ipek)
    for y, z in D.VIDA:
        x, yy = U(z), V(y); d.ellipse([x - 17, yy - 17, x + 17, yy + 17], fill=(196, 180, 120)); d.ellipse([x - 8, yy - 8, x + 8, yy + 8], fill=(25, 25, 25))
    kaydet(karistir(im, gurultu(W, H, 6, 12), .10), ad)

anakart('pc_anakart1_renk', (58, 84, 40), (74, 104, 50), (222, 224, 205), 'TOPRAK TK-61', 'EMEKTAR SERISI', D.BEL1, 3)
anakart('pc_anakart2_renk', (34, 37, 46), (50, 56, 68), (205, 208, 214), 'YILDIRIM Z9', 'OYUNCU SERISI', D.BEL2, 8)

# ------------------------------------------------------------ kart atlası
A = Image.new('RGB', (1024, 1024), (30, 60, 35)); r = random.Random(5)
def koy(at, ad, im): x, y, w, h = at[ad]; at_im = im.resize((w, h), Image.LANCZOS); return at_im, (x, y)
im = pcb(1024, 238, (28, 78, 48), (38, 98, 60), 12, yogun=70); d = ImageDraw.Draw(im); kucukler(d, r, 1024, 200, 60, (220, 225, 215)); d.text((30, 196), 'HZR-08  94V-0', font=F('consola', 14), fill=(220, 225, 215)); A.paste(im, (0, 0))
im = pcb(1024, 372, (22, 46, 74), (32, 62, 94), 14, yogun=110); d = ImageDraw.Draw(im); kucukler(d, r, 1024, 360, 110, (215, 220, 225)); d.text((40, 330), 'PIYADE PG-10  SUR A2', font=F('consolab', 18), fill=(215, 220, 225)); A.paste(im, (0, 250))
im = Image.new('RGB', (370, 370), (46, 96, 58)); d = ImageDraw.Draw(im)
for i in range(37):
    for j in range(37):
        if 13 < i < 23 and 13 < j < 23: continue
        x, y = 5 + i * 9.8, 5 + j * 9.8; d.ellipse([x, y, x + 6.5, y + 6.5], fill=(214, 178, 92))
for i in range(5):
    for j in range(5): d.rectangle([146 + i * 16, 150 + j * 16, 155 + i * 16, 157 + j * 16], fill=(120, 92, 70))
A.paste(im, (0, 640))
im = pcb(370, 370, (44, 92, 56), (52, 106, 66), 15, yogun=60); d = ImageDraw.Draw(im); d.polygon([(8, 362), (8, 330), (40, 362)], fill=(220, 186, 96)); A.paste(im, (380, 640))
im = Image.new('RGB', (256, 64), (26, 60, 40)); d = ImageDraw.Draw(im)
for i in range(32): d.rectangle([i * 8 + 1, 6, i * 8 + 5, 63], fill=(218, 180, 88)); d.line([i * 8 + 2, 8, i * 8 + 2, 60], fill=(240, 212, 130))
A.paste(im, (760, 640))
im = Image.new('RGB', (256, 64), (18, 19, 22)); d = ImageDraw.Draw(im)
for i in range(32): d.rectangle([i * 8 + 1, 6, i * 8 + 5, 63], fill=(218, 180, 88))
A.paste(im, (760, 720))
A.paste(pcb(256, 200, (24, 26, 31), (36, 40, 48), 16, yogun=25), (760, 800))
kaydet(A, 'pc_kart_renk')

# ------------------------------------------------------------ etiketler
E = Image.new('RGB', (1024, 1024), (128, 128, 128)); d = ImageDraw.Draw(E)
def alan(ad, zemin):
    x, y, w, h = D.ET[ad]; im = Image.new('RGB', (w, h), zemin); return im, ImageDraw.Draw(im), w, h
def bas(ad, im): E.paste(im, D.ET[ad][:2])
def barkod(d, x, y, w, h, t=1, renk=(15, 15, 15)):
    r = random.Random(t); i = x
    while i < x + w: k = r.choice([1, 1, 2, 3]); d.rectangle([i, y, i + k - 1, y + h], fill=renk); i += k + r.choice([1, 2, 2, 3])
def orta(d, cx, cy, s, f, renk): d.text((cx, cy), s, font=f, fill=renk, anchor='mm')
im, d, w, h = alan('psu', (236, 233, 222)); d.rectangle([0, 0, w, 74], fill=(178, 38, 32)); d.text((16, 10), 'GÜRBÜZ GÜÇ', font=F('ariblk', 38), fill=(255, 250, 240)); d.text((402, 24), 'GB SERİSİ', font=F('bahnschrift', 26), fill=(255, 220, 200))
d.text((16, 84), 'GİRİŞ: 200-240 V~  50 Hz  4 A', font=F('arialbd', 20), fill=(30, 30, 30))
for i, (a, b, c) in enumerate([('ÇIKIŞ', 'RENK', 'EN FAZLA'), ('+3,3 V', 'Turuncu', '20 A'), ('+5 V', 'Kırmızı', '20 A'), ('+12 V', 'Sarı', '34 A'), ('-12 V', 'Mavi', '0,3 A'), ('+5 VSB', 'Mor', '2,5 A')]):
    y = 116 + i * 34; d.rectangle([14, y, 380, y + 34], outline=(40, 40, 40), width=2, fill=(214, 208, 192) if i == 0 else None); f = F('arialbd', 19)
    for k, s in enumerate((a, b, c)): d.text((24 + k * 122, y + 6), s, font=f, fill=(25, 25, 25))
d.rectangle([396, 116, 546, 230], fill=(247, 204, 40), outline=(20, 20, 20), width=3); d.polygon([(471, 124), (430, 194), (512, 194)], outline=(20, 20, 20), width=5); d.text((465, 146), '!', font=F('arialbd', 40), fill=(20, 20, 20)); orta(d, 471, 212, 'AÇMAYINIZ', F('arialbd', 19), (20, 20, 20))
barkod(d, 396, 246, 150, 50, 3); d.text((400, 300), 'SN 0451 7730 12', font=F('consola', 16), fill=(30, 30, 30)); d.text((16, 332), 'Fanın önünü kapatmayın. Vuruncayla düzelmez.', font=F('arialbd', 19), fill=(120, 30, 25)); d.text((16, 362), 'Gürbüz Elektrik San. - İmalat: Organize Sanayi', font=F('arialbd', 16), fill=(60, 60, 60)); bas('psu', im)
im, d, w, h = alan('psu_ust', (30, 31, 34)); d.text((14, 8), 'GÜRBÜZ', font=F('ariblk', 42), fill=(230, 230, 230)); d.rectangle([270, 20, 440, 56], fill=(178, 38, 32)); orta(d, 355, 38, 'SESSİZ FAN', F('arialbd', 22), (255, 255, 255)); bas('psu_ust', im)
im, d, w, h = alan('ssd', (24, 28, 38)); d.polygon([(0, 0), (190, 0), (90, 320), (0, 320)], fill=(20, 134, 150)); d.polygon([(200, 0), (215, 0), (115, 320), (100, 320)], fill=(240, 190, 60)); d.text((226, 40), 'TOMBİK', font=F('ariblk', 48), fill=(245, 245, 245)); d.text((228, 100), 'DEPO  SSD', font=F('bahnschrift', 38), fill=(150, 215, 222)); d.text((190, 180), 'SATA 6 Gb/sn', font=F('arialbd', 22), fill=(210, 210, 215)); d.rectangle([176, 214, 440, 302], fill=(238, 238, 234)); barkod(d, 188, 224, 240, 46, 5); d.text((190, 276), 'TBK-25-0098112', font=F('consola', 18), fill=(20, 20, 20)); bas('ssd', im)
im, d, w, h = alan('ihs', (176, 177, 178)); im = karistir(im, gurultu(w, h, 1, 10), .3); d = ImageDraw.Draw(im); g = (92, 93, 96); d.text((36, 50), 'KARTAL', font=F('bahnschrift', 58), fill=g); d.text((38, 116), 'K-SERİSİ  İŞLEMCİ', font=F('bahnschrift', 26), fill=g)
for i, s in enumerate(['SR2K7  L714B', 'TASARIM: ANADOLU', 'X648C902  (e4)']): d.text((38, 160 + i * 28), s, font=F('consola', 22), fill=g)
for i in range(10):
    for j in range(10):
        if random.Random(i * 31 + j).random() > .5: d.rectangle([240 + i * 4, 236 + j * 4, 243 + i * 4, 239 + j * 4], fill=g)
bas('ihs', im)
L = E.crop((0, 410, 300, 710)).resize((512, 512), Image.LANCZOS); kaydet(L.point(lambda v: min(255, int(v * 1.16))), 'pc_lazer_renk')
im, d, w, h = alan('ram1', (240, 240, 235)); d.rectangle([0, 0, 120, h], fill=(26, 70, 150)); d.text((8, 30), 'HIZIR', font=F('ariblk', 32), fill=(255, 255, 255)); d.text((134, 10), 'MASAÜSTÜ BELLEK', font=F('arialbd', 24), fill=(20, 20, 20)); barkod(d, 136, 44, 180, 34, 7); d.text((136, 82), 'HZR-UD-2400-TR', font=F('consola', 18), fill=(20, 20, 20)); d.text((330, 44), 'GARANTİ', font=F('arialbd', 17), fill=(170, 30, 30)); d.text((330, 64), 'BANDI', font=F('arialbd', 17), fill=(170, 30, 30)); bas('ram1', im)
im, d, w, h = alan('ram2', (150, 24, 28)); d.text((16, 22), 'ALEV', font=F('impact', 60), fill=(245, 245, 245)); d.text((150, 26), 'OYUNCU BELLEĞİ', font=F('bahnschrift', 30), fill=(255, 210, 190)); d.text((152, 64), 'YÜKSEK HIZ', font=F('bahnschrift', 22), fill=(250, 160, 140)); bas('ram2', im)
im, d, w, h = alan('cd', (207, 188, 138)); g = (110, 100, 78); d.text((10, 8), 'DVD-YAZAR', font=F('bahnschrift', 36), fill=g); d.text((210, 16), 'YAVAŞÇA İTİNİZ  16x', font=F('bahnschrift', 22), fill=g); bas('cd', im)
for ad, s, alt, z, y in (('gpu1', 'PİYADE', 'GRAFİK KARTI', (34, 35, 38), (225, 225, 225)), ('gpu2', 'AKINCI', 'ÇİFT RÜZGAR', (30, 32, 36), (90, 200, 215)), ('gpu3', 'SERASKER', 'ÜÇ RÜZGAR', (22, 22, 26), (240, 176, 60))):
    im, d, w, h = alan(ad, z); d.text((14, 6), s, font=F('ariblk', 48), fill=y); d.text((330 if ad == 'gpu3' else 260, 26), alt, font=F('bahnschrift', 24), fill=(170, 172, 176)); bas(ad, im)
for ad, z, y, s in (('gobek1', (40, 41, 44), (225, 225, 225), 'PİYADE'), ('gobek2', (28, 30, 34), (90, 200, 215), 'AKINCI'), ('gobek3', (20, 20, 24), (240, 176, 60), 'S'), ('gobek4', (190, 40, 34), (250, 245, 235), 'GÜRBÜZ')):
    im, d, w, h = alan(ad, z); d.ellipse([6, 6, 133, 133], outline=y, width=4); orta(d, 70, 70, s, F('ariblk', 80 if len(s) == 1 else 22), y); bas(ad, im)
im, d, w, h = alan('kasa1', (40, 62, 120)); d.rectangle([3, 3, w - 4, h - 4], outline=(214, 214, 220), width=4); d.text((16, 14), 'Ofis', font=F('seguisbi', 42), fill=(240, 240, 245)); d.text((104, 56), 'PRO 2000', font=F('arialbd', 18), fill=(250, 200, 70)); bas('kasa1', im)
im, d, w, h = alan('kasa2', (20, 21, 24)); orta(d, 100, 50, 'KALE', F('bahnschrift', 58), (225, 225, 230)); bas('kasa2', im)
im, d, w, h = alan('kafe7', (244, 236, 200)); d.rectangle([4, 4, w - 5, h - 5], outline=(180, 40, 36), width=5); d.text((20, 12), 'GARAJ KAFE', font=F('arialbd', 24), fill=(180, 40, 36)); d.text((20, 48), 'Kafe OS lisanslıdır', font=F('arialbd', 17), fill=(40, 40, 40)); barkod(d, 20, 74, 158, 26, 11); d.text((20, 104), 'KFOS-7781-TR', font=F('consola', 15), fill=(40, 40, 40)); bas('kafe7', im)
im, d, w, h = alan('barkod', (245, 245, 242)); barkod(d, 10, 6, 258, 32, 13); d.text((12, 41), '8 690451 200712  KALITE OK', font=F('consola', 15), fill=(20, 20, 20)); bas('barkod', im)
im, d, w, h = alan('mon1', (207, 188, 138)); orta(d, 100, 25, 'BakışTek 19"', F('arialbd', 27), (70, 64, 50)); bas('mon1', im)
im, d, w, h = alan('mon2', (22, 23, 26)); orta(d, 100, 25, 'UFUK 24', F('bahnschrift', 32), (180, 184, 190)); bas('mon2', im)
im, d, w, h = alan('yonga', (30, 32, 37)); orta(d, 53, 25, 'Z9', F('ariblk', 38), (225, 228, 234)); bas('yonga', im)
im, d, w, h = alan('yild', (58, 60, 66)); orta(d, 140, 11, 'Y I L D I R I M   Z 9', F('bahnschrift', 21), (225, 228, 234)); bas('yild', im)
im, d, w, h = alan('klv1', (207, 188, 138)); orta(d, 100, 20, 'BakışTek', F('arialbd', 27), (70, 64, 50)); bas('klv1', im)
im, d, w, h = alan('klv', (22, 23, 26)); orta(d, 100, 25, 'TIKTIK K2', F('bahnschrift', 30), (200, 204, 210)); bas('klv', im)
im, d, w, h = alan('garanti', (250, 250, 250)); d.rectangle([0, 0, 50, h], fill=(180, 40, 36)); d.text((60, 6), 'SÖKÜLÜRSE GARANTİ', font=F('arialbd', 12), fill=(180, 40, 36)); d.text((60, 24), 'BİTER', font=F('arialbd', 15), fill=(180, 40, 36)); bas('garanti', im)
im, d, w, h = alan('enerji', (250, 250, 246))
for i, c in enumerate([(30, 140, 60), (120, 180, 50), (240, 210, 40), (240, 140, 40), (210, 50, 40)]): d.rectangle([6, 10 + i * 22, 30 + i * 10, 26 + i * 22], fill=c)
bas('enerji', im); kaydet(E, 'pc_etiket_renk')

# ------------------------------------------------------------ tuşlar
T = Image.new('RGB', (1024, 640), (30, 30, 32)); d = ImageDraw.Draw(T)
for k in range(2):
    y0 = k * D.TUS_Y2; d.rectangle([0, y0, 1024, y0 + D.TUS_Y2], fill=((216, 204, 172), (34, 35, 39))[k])
    for x, y, w, h, s, koyu in D.tuslar():
        p = D.TUS_PX; a = [x * p, y0 + y * p, (x + w) * p, y0 + (y + h) * p]
        d.rectangle(a, fill=(((176, 164, 136) if koyu else (222, 211, 180)), ((26, 27, 30) if koyu else (38, 39, 43)))[k])
        tek = len(s) == 1; f = F('arialbd' if k == 0 or s in '←↑→↓' else 'bahnschrift', 21 if tek else 13)
        d.text((a[0] + (13 if tek else 9), a[1] + (9 if tek else 14)), s, font=f, fill=((52, 48, 42), (225, 232, 240))[k])
kaydet(karistir(T, gurultu(1024, 640, 8, 14), .25), 'pc_tus_renk')

# ------------------------------------------------------------ yüzeyler
def lekeli(ad, renk, leke, guc, tohum, cizik=20):
    r = random.Random(tohum); S = 512; im = Image.new('RGB', (S, S), renk)
    m = Image.new('L', (S, S), 0); dm = ImageDraw.Draw(m)
    for _ in range(26):
        x, y, q = r.randrange(S), r.randrange(S), r.randrange(20, 90)
        for ox in (-S, 0, S):
            for oy in (-S, 0, S): dm.ellipse([x + ox - q, y + oy - q, x + ox + q, y + oy + q], fill=r.randrange(30, 120))
    m3 = Image.new('L', (S * 3, S * 3))
    for i in range(9): m3.paste(m, (i % 3 * S, i // 3 * S))
    m = m3.filter(ImageFilter.GaussianBlur(26)).crop((S, S, 2 * S, 2 * S))
    im = Image.composite(Image.new('RGB', (S, S), leke), im, m.point(lambda v: int(v * guc))); d = ImageDraw.Draw(im)
    for _ in range(cizik):
        x, y, a, u = r.randrange(S), r.randrange(S), r.random() * 6.28, r.randrange(4, 46); kt = r.choice([.8, 1.1]); c = tuple(int(q * kt) for q in renk)
        d.line([x, y, x + math.cos(a) * u, y + math.sin(a) * u], fill=tuple(min(255, q) for q in c))
    kaydet(karistir(im, Image.effect_noise((S, S), 22), .25), ad)
lekeli('pc_bej_renk', (207, 188, 138), (168, 142, 88), .8, 2)
lekeli('pc_bejsac_renk', (203, 196, 172), (170, 152, 112), .7, 4, 30)
lekeli('pc_siyahsac_renk', (34, 35, 38), (46, 47, 50), .8, 6, 14)
im = Image.new('RGB', (512, 512), (172, 175, 178)); r = random.Random(9); d = ImageDraw.Draw(im)   # galvaniz pul deseni
for _ in range(2200):
    x, y, q = r.randrange(512), r.randrange(512), r.randrange(5, 16); g = r.randrange(166, 183)
    pts = [(x + q * math.cos(a + r.random() * .5) * r.uniform(.5, 1), y + q * math.sin(a + r.random() * .5) * r.uniform(.5, 1)) for a in (0, 1, 2.1, 3.2, 4.2, 5.2)]
    for ox in (-512, 0, 512):
        for oy in (-512, 0, 512): d.polygon([(a + ox, b + oy) for a, b in pts], fill=(g, g + 2, g + 4))
kaydet(im.filter(ImageFilter.GaussianBlur(1.2)), 'pc_galvaniz_renk')
# delikli sac: 256 px = 16 mm, altıgen dizilim
S = 256; im = Image.new('L', (S * 4, S * 4), 0); d = ImageDraw.Draw(im); a = S * 4 / 4
for i in range(-1, 6):
    for j in range(-1, 10):
        cx, cy = i * a + (a / 2 if j % 2 else 0), j * a / 2; q = a * .235; d.ellipse([cx - q, cy - q * 1.0, cx + q, cy + q * 1.0], fill=255)
delik = im.resize((S, S), Image.LANCZOS)
kaydet(Image.composite(Image.new('RGB', (S, S), (5, 5, 6)), Image.new('RGB', (S, S), (44, 45, 49)), delik), 'pc_delik_renk')
yum = ImageChops.offset(ImageChops.offset(delik, 128, 128).filter(ImageFilter.GaussianBlur(2.2)), 128, 128); px = yum.load(); nm = Image.new('RGB', (S, S)); np_ = nm.load()
for y in range(S):
    for x in range(S):
        dx = (px[(x + 1) % S, y] - px[x - 1, y]) / 255 * 3; dy = (px[x, (y + 1) % S] - px[x, y - 1]) / 255 * 3; l = math.sqrt(dx * dx + dy * dy + 1)
        np_[x, y] = (int((dx / l * .5 + .5) * 255), int((-dy / l * .5 + .5) * 255), int((1 / l * .5 + .5) * 255))
kaydet(nm, 'pc_delik_normal')
t = ImageChops.invert(delik); Image.merge('RGBA', (t.point(lambda v: int(v * .5)), Image.new('L', (S, S), 0), t, t.point(lambda v: int(v * .55)))).save(os.path.join(DOKU, 'pc_delik_maske.png'))
