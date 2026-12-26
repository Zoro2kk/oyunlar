# Duz grafikler (PIL, sistem Python'u): afisler, tabela, etiketler -> ara/*.png ; yipratma dokular_afis.py'de
from PIL import Image, ImageDraw, ImageFont, ImageFilter, ImageChops
import random, math, os
B = os.path.join(os.path.dirname(os.path.abspath(__file__)), "ara"); W0, H0 = 1448, 2048
def F(a, n): return ImageFont.truetype(r"C:\Windows\Fonts" + "\\" + a, n)
def gecis(w, h, dur):
    im = Image.new("RGB", (1, h))
    for y in range(h):
        t = y / h
        for (a, c), (b, d) in zip(dur[:-1], dur[1:]):
            if a <= t <= b: k = (t - a) / (b - a); im.putpixel((0, y), tuple(int(p + (q - p) * k) for p, q in zip(c, d))); break
    return im.resize((w, h))
def orta(d, y, s, f, c, w=W0, kon=0, kc=(0, 0, 0), x=None):
    d.text((x or w / 2, y), s, font=f, fill=c, anchor="mm", stroke_width=kon, stroke_fill=kc)
def isilti(im, ciz, r, guc=1):
    k = Image.new("RGB", im.size); ciz(ImageDraw.Draw(k)); return ImageChops.add(im, k.filter(ImageFilter.GaussianBlur(r)).point(lambda v: int(v * guc)))
def afis1():
    r = random.Random(4); im = gecis(W0, H0, [(0, (14, 14, 44)), (.45, (58, 24, 92)), (.72, (214, 74, 96)), (1, (250, 168, 84))])
    im = isilti(im, lambda d: [d.ellipse((x - s, y - s, x + s, y + s), fill=(150, 150, 190)) for x, y, s in [(r.random() * W0, r.random() * H0 * .6, r.choice([2, 3, 3, 6])) for _ in range(260)]], 2, 1.6)
    d = ImageDraw.Draw(im); cx, cy, R = 980, 760, 400                 # halkali gezegen
    im = isilti(im, lambda q: q.ellipse((cx - R, cy - R, cx + R, cy + R), fill=(240, 120, 90)), 70, .7)
    g = gecis(2 * R, 2 * R, [(0, (255, 196, 120)), (.35, (240, 120, 92)), (.6, (172, 62, 104)), (1, (70, 28, 84))]); gd = ImageDraw.Draw(g)
    for i in range(9): y = 60 + i * 84; gd.line([(x, y + math.sin(x / 110 + i) * 14) for x in range(0, 2 * R, 10)], fill=(255, 170, 120) if i % 2 else (120, 40, 92), width=9 + i % 3 * 7)
    m = Image.new("L", g.size); ImageDraw.Draw(m).ellipse((0, 0, 2 * R - 1, 2 * R - 1), fill=255)
    halka = Image.new("RGBA", (W0, H0)); hd = ImageDraw.Draw(halka)
    for k, c in ((620, (255, 220, 160, 230)), (590, (190, 90, 110, 230)), (560, (255, 200, 130, 235)), (520, (0, 0, 0, 0))): hd.ellipse((cx - k, cy - k * .24, cx + k, cy + k * .24), fill=c)
    halka = halka.rotate(18, center=(cx, cy), resample=Image.BICUBIC); im.paste(halka, (0, 0), halka); im.paste(g, (cx - R, cy - R), m)
    on = halka.copy(); kes = Image.new("L", im.size); ImageDraw.Draw(kes).polygon([(0, cy + 330), (W0, cy - 150), (W0, H0), (0, H0)], fill=255); im.paste(on, (0, 0), ImageChops.multiply(on.split()[3], kes))
    im = isilti(im, lambda q: q.polygon([(80, 1650), (560, 1190), (610, 1260)], fill=(90, 200, 255)), 26, 1.3); d = ImageDraw.Draw(im)
    def G(p): a = math.radians(-43); return [(720 + x * math.cos(a) - y * math.sin(a), 1090 + x * math.sin(a) + y * math.cos(a)) for x, y in p]   # gemi
    d.polygon(G([(-190, -40), (-300, -250), (-150, -230), (90, -50)]), fill=(150, 162, 196)); d.polygon(G([(-190, 40), (-300, 250), (-150, 230), (90, 50)]), fill=(74, 80, 128))
    d.polygon(G([(-240, -66), (120, -62), (380, 0), (-240, 0)]), fill=(228, 232, 244)); d.polygon(G([(-240, 66), (120, 62), (380, 0), (-240, 0)]), fill=(134, 142, 182))
    d.polygon(G([(40, -36), (170, -30), (250, 0), (170, 24), (40, 30)]), fill=(40, 60, 120)); d.polygon(G([(60, -26), (160, -22), (200, -4), (60, 0)]), fill=(120, 214, 255))
    d.polygon(G([(-150, -230), (-300, -250), (-280, -210), (-135, -200)]), fill=(236, 84, 70)); d.polygon(G([(-150, 230), (-300, 250), (-280, 210), (-135, 200)]), fill=(176, 50, 62))
    for q in (-44, 0, 44): d.polygon(G([(-240, q - 18), (-240, q + 18), (-420, q)]), fill=(255, 246, 200))
    for x, y, s, k in ((210, 560, 74, 1), (330, 800, 46, 4), (1240, 1330, 60, 7), (180, 1180, 34, 3)):   # goktaslari
        q = random.Random(k); p = [(x + math.cos(a / 9 * 6.28) * s * q.uniform(.75, 1.2), y + math.sin(a / 9 * 6.28) * s * q.uniform(.75, 1.2)) for a in range(9)]; d.polygon(p, fill=(66, 42, 86)); d.polygon([(x + (a - x) * .7 - s * .12, y + (b - y) * .7 - s * .14) for a, b in p], fill=(120, 78, 126))
    d.polygon([(0, 1700), (260, 1590), (520, 1690), (820, 1560), (1120, 1680), (W0, 1590), (W0, H0), (0, H0)], fill=(52, 22, 66)); d.polygon([(0, 1790), (400, 1700), (760, 1800), (1100, 1720), (W0, 1800), (W0, H0), (0, H0)], fill=(28, 12, 44))
    orta(d, 190, "YILDIZ", F("ariblk.ttf", 300), (255, 226, 120), kon=16, kc=(120, 24, 70)); orta(d, 1840, "AKINI", F("ariblk.ttf", 250), (255, 255, 255), kon=14, kc=(214, 60, 80))
    orta(d, 1990, "KAFEDE 8 KİŞİLİK SAVAŞ", F("bahnschrift.ttf", 56), (255, 200, 140)); im.save(B + r"\poster_1.png")
def afis2():
    im = gecis(W0, H0, [(0, (28, 66, 84)), (.35, (76, 140, 138)), (.62, (240, 206, 140)), (1, (236, 140, 80))]); d = ImageDraw.Draw(im); r = random.Random(8)
    im = isilti(im, lambda q: q.ellipse((500, 720, 960, 1180), fill=(255, 236, 170)), 50, .9); d = ImageDraw.Draw(im); d.ellipse((540, 760, 920, 1140), fill=(255, 246, 210))
    for k, (y, c, a) in enumerate(((1180, (140, 160, 140), 170), (1330, (86, 124, 118), 200), (1480, (46, 84, 86), 150))):
        p = [(0, H0)]; x = -60
        while x < W0 + 200: p += [(x, y + r.uniform(0, 60)), (x + r.uniform(90, 170), y - r.uniform(.4, 1) * a)]; x += r.uniform(200, 330)
        d.polygon(p + [(W0 + 200, H0)], fill=c)
    t = (30, 44, 56); u = (52, 72, 82)                                   # kule
    d.polygon([(590, 1700), (640, 760), (820, 760), (870, 1700)], fill=t); d.polygon([(590, 1700), (640, 760), (706, 760), (680, 1700)], fill=u); d.rectangle((600, 690, 860, 790), fill=t); d.rectangle((600, 690, 690, 790), fill=u)
    for x in range(600, 860, 58): d.rectangle((x, 640, x + 32, 700), fill=t if x > 680 else u)
    d.polygon([(660, 650), (730, 400), (800, 650)], fill=(168, 52, 44)); d.polygon([(660, 650), (730, 400), (722, 650)], fill=(206, 78, 58)); d.line((730, 410, 730, 330), fill=t, width=8); d.polygon([(734, 332), (850, 362), (734, 396)], fill=(236, 178, 70))
    for y in (900, 1080, 1270, 1460): d.rounded_rectangle((712, y, 754, y + 84), 20, fill=(255, 214, 110))
    dr = (150, 40, 40); s = egri2([(1290, 330), (1130, 420), (1010, 560), (1080, 700), (1010, 830), (890, 800)]); n = len(s)    # ejder
    d.polygon([(1040, 540), (1180, 170), (1260, 330), (1400, 300), (1360, 460), (1430, 560), (1210, 560), (1090, 620)], fill=(120, 28, 36))
    for a in ((1180, 170), (1400, 300), (1430, 560)): d.line((1050, 560, *a), fill=(176, 62, 50), width=10)
    for i, (x, y) in enumerate(s): q = 14 + 44 * math.sin(math.pi * min(1, i / n * 1.05)) ** .8; d.ellipse((x - q, y - q, x + q, y + q), fill=dr)
    for i, (x, y) in enumerate(s[::4]): d.ellipse((x - 14, y - 8, x + 14, y + 20), fill=(224, 132, 76))
    d.polygon([(930, 740), (800, 800), (770, 850), (900, 870), (960, 840)], fill=dr); d.polygon([(930, 750), (1010, 660), (965, 770)], fill=(236, 200, 130)); d.ellipse((868, 786, 892, 808), fill=(255, 236, 120))
    im = isilti(im, lambda q: q.polygon([(780, 840), (420, 1000), (470, 1130), (800, 862)], fill=(255, 130, 30)), 16, 1.1); d = ImageDraw.Draw(im); d.polygon([(780, 845), (480, 1010), (510, 1070), (800, 860)], fill=(255, 216, 110))
    d.polygon([(0, 1640), (360, 1560), (740, 1680), (1100, 1580), (W0, 1660), (W0, H0), (0, H0)], fill=(24, 38, 42))
    for x, h in ((300, 150), (400, 175), (505, 140)):                    # uc kahraman
        y = 1590; c = (14, 22, 28); d.polygon([(x - 42, y + 60), (x - 26, y - h * .55), (x + 26, y - h * .55), (x + 46, y + 60)], fill=c); d.ellipse((x - 25, y - h * .55 - 50, x + 25, y - h * .55), fill=c)
    d.line((330, 1560, 420, 1360), fill=(214, 224, 224), width=10); d.line((530, 1640, 556, 1370), fill=(110, 70, 40), width=11); d.ellipse((536, 1336, 580, 1380), fill=(120, 230, 230))
    orta(d, 195, "KULE", F("impact.ttf", 330), (250, 236, 200), kon=14, kc=(30, 44, 56)); orta(d, 1790, "BEKÇİLERİ", F("impact.ttf", 270), (244, 184, 74), kon=12, kc=(12, 20, 24)); orta(d, 2002, "MACERA BU GECE BAŞLIYOR", F("bahnschrift.ttf", 58), (236, 220, 190)); im.save(B + r"\poster_2.png")
def egri2(P, n=14):
    o = []
    for i in range(len(P) - 1):
        a, b, c, d = P[max(0, i - 1)], P[i], P[i + 1], P[min(len(P) - 1, i + 2)]
        for j in range(n):
            t = j / n; o.append(tuple(.5 * (2 * q + (r - p) * t + (2 * p - 5 * q + 4 * r - s) * t * t + (3 * q - p - 3 * r + s) * t ** 3) for p, q, r, s in zip(a, b, c, d)))
    return o
def tabela():
    w, h = 2048, 796; r = random.Random(5); im = Image.new("RGBA", (w, h)); 
    def firca(s, y, n, c, aralik, eg):
        f = F("segoeprb.ttf", n); x = (w - sum(f.getlength(k) + aralik for k in s)) / 2
        for k in s:
            t = Image.new("RGBA", (n * 2, n * 2)); ImageDraw.Draw(t).text((n, n), k, font=f, fill=c, anchor="mm", stroke_width=9, stroke_fill=c); t = t.rotate(r.uniform(-eg, eg), resample=Image.BICUBIC); g = f.getlength(k)
            im.alpha_composite(t, (int(x + g / 2 - n), int(y - n + r.uniform(-9, 9)))); x += g + aralik
    firca("İNTERNET", 235, 300, (196, 40, 34, 255), 22, 3); firca("KAFE", 545, 330, (28, 70, 130, 255), 60, 4); d = ImageDraw.Draw(im)
    d.line([(x, 742 + math.sin(x / 60) * 5) for x in range(240, 1800, 20)], fill=(226, 160, 40, 255), width=20)
    for sx in (190, 1590):                                               # el cizimi monitor
        k = (40, 44, 50, 255); d.rounded_rectangle((sx, 440, sx + 270, 620), 18, outline=k, width=16); d.line((sx + 135, 622, sx + 135, 664), fill=k, width=18); d.line((sx + 66, 668, sx + 204, 668), fill=k, width=16)
        d.ellipse((sx + 82, 492, sx + 104, 520), fill=k); d.ellipse((sx + 166, 492, sx + 188, 520), fill=k); d.arc((sx + 80, 490, sx + 190, 582), 25, 155, fill=k, width=12)
    im.resize((1024, 398), Image.LANCZOS).save(B + r"\tabela.png")
def etiketler():
    im = Image.new("RGB", (1024, 768), (240, 238, 230)); d = ImageDraw.Draw(im); r = random.Random(3); k = (30, 30, 32); d.rectangle((14, 14, 1009, 753), outline=k, width=6)
    d.rectangle((14, 14, 1009, 150), fill=k); d.text((44, 82), "MAHALLE KARGO", font=F("ariblk.ttf", 78), fill=(245, 243, 236), anchor="lm")
    f = F("bahnschrift.ttf", 44)
    for i, s in enumerate(("ALICI: GARAJ KAFE", "ÇINAR SOKAK NO: 7", "İÇERİK: BİLGİSAYAR PARÇASI")): d.text((44, 210 + i * 62), s, font=f, fill=k, anchor="lm")
    x = 44
    while x < 780: g = r.choice([4, 4, 8, 12]); d.rectangle((x, 420, x + g, 610), fill=k); x += g + r.choice([5, 5, 9, 13])
    d.text((420, 650), "7 340 2026 118", font=F("bahnschrift.ttf", 46), fill=k, anchor="mm"); d.rectangle((820, 420, 980, 700), outline=(190, 40, 34), width=10); d.text((900, 500), "KIRI", font=F("ariblk.ttf", 50), fill=(190, 40, 34), anchor="mm"); d.text((900, 560), "LIR", font=F("ariblk.ttf", 50), fill=(190, 40, 34), anchor="mm"); d.text((900, 640), "!", font=F("ariblk.ttf", 90), fill=(190, 40, 34), anchor="mm")
    im.save(B + r"\kargo_etiket.png")
    # boya etiketi 1024x256, sarmal
    im = Image.new("RGB", (1024, 256), (238, 232, 214)); d = ImageDraw.Draw(im); d.rectangle((0, 0, 1024, 30), fill=(36, 92, 150)); d.rectangle((0, 214, 1024, 256), fill=(36, 92, 150))
    for x in (0, 512):
        d.ellipse((x + 30, 60, x + 160, 190), fill=(222, 96, 42)); d.pieslice((x + 30, 60, x + 160, 190), 200, 340, fill=(246, 190, 70)); d.text((x + 180, 100), "ÇINAR", font=F("ariblk.ttf", 68), fill=(36, 60, 100), anchor="lm"); d.text((x + 184, 165), "DUVAR BOYASI  2,5 L", font=F("bahnschrift.ttf", 32), fill=(60, 60, 60), anchor="lm")
    im.save(B + r"\boya_etiket.png")
afis1(); afis2(); tabela(); etiketler()
