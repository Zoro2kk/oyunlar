# -*- coding: utf-8 -*-
"""Doku çizimi (PIL) ile model kurulumu (bpy) arasında ortak ölçüler. Metre, Unity eksenleri."""
# --- anakart: pivot = arka yüz takılma noktası (kasada x=-0,085 y=0,27 z=-0,03)
KZ0, KZ1, KY0, KY1 = -0.185, 0.085, -0.115, 0.140
ISL = (0.060, -0.020)            # işlemci (y, z)
BEL1 = [0.065, 0.0745]           # bellek yuvaları z (ilki sözleşmedeki)
BEL2 = [0.065, 0.0745, 0.0555, 0.046]
PCIE_Y = -0.060
VIDA = [(0.132, -0.168), (0.132, 0.0365), (-0.012, -0.150), (-0.012, 0.035), (-0.106, -0.168), (-0.106, 0.077)]

# --- etiket atlası 1024x1024: ad -> (x, y, w, h) piksel, sol üstten
ET = {
 'psu': (0, 0, 560, 400), 'ssd': (570, 0, 454, 320), 'ihs': (0, 410, 300, 300),
 'ram1': (310, 410, 420, 110), 'ram2': (310, 530, 420, 110), 'cd': (310, 650, 420, 60),
 'gpu1': (0, 720, 512, 80), 'gpu2': (0, 804, 512, 80), 'gpu3': (0, 888, 512, 80),
 'gobek1': (740, 410, 140, 140), 'gobek2': (884, 410, 140, 140), 'gobek3': (740, 554, 140, 140), 'gobek4': (884, 554, 140, 140),
 'kasa1': (520, 720, 200, 100), 'kasa2': (520, 830, 200, 100), 'kafe7': (730, 720, 200, 130),
 'barkod': (730, 860, 280, 60), 'mon1': (730, 930, 200, 50), 'mon2': (520, 940, 200, 50), 'enerji': (940, 720, 84, 130),
 'psu_ust': (570, 326, 454, 78), 'garanti': (0, 972, 200, 50), 'klv': (210, 972, 200, 50), 'yonga': (412, 972, 106, 50), 'yild': (740, 697, 280, 22), 'klv1': (730, 984, 200, 40),
}
# --- kart atlası 1024x1024
KA = {
 'ram1': (0, 0, 1024, 238), 'gpu': (0, 250, 1024, 372), 'islalt': (0, 640, 370, 370), 'islust': (380, 640, 370, 370),
 'parmak': (760, 640, 256, 64), 'ram2': (760, 720, 256, 64), 'gpuarka': (760, 800, 256, 200),
}
# --- klavye: birim tuş 18,5 mm; (x, satır, genişlik, yükseklik, yazı, koyu mu)
def tuslar():
    t = []
    def sira(y, x, ogeler):
        for o in ogeler:
            if isinstance(o, (int, float)):
                x += o; continue
            yazi, w, koyu = (o + (False,))[:3] if isinstance(o, tuple) else (o, 1, False)
            t.append((x, y, w, 1, yazi, koyu)); x += w
    K = lambda s, w=1: (s, w, True)
    sira(0, 0, [K('Esc'), 1] + [K('F%d' % i) for i in (1, 2, 3, 4)] + [.5] + [K('F%d' % i) for i in (5, 6, 7, 8)] + [.5]
         + [K('F%d' % i) for i in (9, 10, 11, 12)] + [.25, K('Yaz'), K('Kyd'), K('Dur')])
    sira(1.35, 0, ['"'] + list('1234567890*-') + [K('Sil', 2), .25, K('Ins'), K('Hom'), K('PgU'), .25, K('Num'), K('/'), K('x'), K('-')])
    sira(2.35, 0, [K('Tab', 1.5)] + list('QWERTYUIOPĞ') + [('Ü', 1.25), 1.25, .25, K('Del'), K('End'), K('PgD'), .25, '7', '8', '9'])
    t.append((13.75, 2.35, 1.25, 2, 'Enter', True))
    t.append((21.5, 2.35, 1, 2, '+', True))
    sira(3.35, 0, [K('Caps', 1.75)] + list('ASDFGHJKLŞİ') + [(',', 1), 1.25, 3.5, '4', '5', '6'])
    sira(4.35, 0, [K('Shift', 1.25), '<'] + list('ZXCVBNMÖÇ.') + [K('Shift', 2.75), 1.25, K('↑'), 1.25, '1', '2', '3'])
    t.append((21.5, 4.35, 1, 2, 'Ent', True))
    sira(5.35, 0, [K('Ctrl', 1.25), K('Sis', 1.25), K('Alt', 1.25), ('', 6.25), K('AltGr', 1.25), K('Fn', 1.25), K('Mnü', 1.25), K('Ctrl', 1.25),
                   .25, K('←'), K('↓'), K('→'), .25, ('0', 2), ','])
    return t
TUS_U = 0.0185
TUS_W, TUS_H = 22.5, 6.35          # birim
TUS_PX = 1024 / TUS_W              # piksel / birim
TUS_Y2 = 320                       # ikinci klavyenin atlastaki başlangıcı (satır pikseli)
