# ara/*.png grafiklerini yipratir, Doku'ya yazar
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy, numpy as np
from dokulib import *
A = lambda *c: np.array(c, F); B = os.path.join(os.path.dirname(os.path.abspath(__file__)), "ara")
def oku(ad):
    im = bpy.data.images.load(os.path.join(B, ad + ".png")); im.colorspace_settings.name = "Non-Color"; im.alpha_mode = "STRAIGHT"; w, h = im.size
    a = np.empty(w * h * 4, F); im.pixels.foreach_get(a); a = a.reshape(h, w, 4)[::-1].copy(); bpy.data.images.remove(im); return a
def yarila(a):
    H, W, C = a.shape; return a.reshape(H // 2, 2, W // 2, 2, C).mean((1, 3))
def kagit(ad, s, gm, ym, kat=True, sol=.18, puruz=.55):
    a = oku(ad)[..., :3]; a = yarila(a) if a.shape[1] > 1100 else a; H, W, _ = a.shape; u, v = uv(W, H)
    w = fbm(u, v, 3, 4, 5, s); i = fbm(u, v, 80, 110, 3, s + 1); c = a * (1 - sol) + A(.80, .74, .60) * sol; c = c * (1 + w * .05 + i * .03)[..., None]; h = w * .0012 + i * .00005
    if kat:
        for e, p in ((u, .5), (v, 1 / 3), (v, 2 / 3)):                     # katlama izleri
            d = np.abs(e - p - fbm(u, v, 3, 3, 3, s + 5) * .0012); y = yumusak(.0045, .0005, d) * (.55 + .45 * yumusak(-.2, .3, fbm(u, v, 26, 34, 3, s + 6)))
            c = karis(c, A(.86, .82, .72), y * .75); h = h - yumusak(.012, 0, d) * .0012
    k = np.minimum(np.minimum(u, 1 - u) * W, np.minimum(v, 1 - v) * H); c = karis(c, A(.82, .77, .66), yumusak(5, 1.5, k + i * 5 + w * 7) * .8)
    c = karis(c, c * A(.84, .77, .62), yumusak(.0, .6, w) * .5); ez = catlak(u.shape, s + 8, 2, 9, 14, .5, .03); c = karis(c, A(.86, .82, .72), ez * .35); h = h - ez * .0005
    if H % 2: c, h = c[:-1], h[:-1]
    yaz(ad, c, h, gm, ym, puruz, nkucuk=c.shape[0] % 4 == 0 and c.shape[1] % 4 == 0)
def tabela():
    a = oku("tabela"); H, W, _ = a.shape; u, v = uv(W, H); s = 640; w = fbm(u, v, 4, 2, 5, s)
    t = v * 4; no = np.floor(t); y = v * 1 + np.sin(no * 7.7) * 3
    lif = fbm(u + no * .13, y, 5, 90, 4, s + 1); hal = .5 + .5 * np.sin(2 * np.pi * (v * 16 + fbm(u + no * .31, v, 2, 4, 4, s + 2) * 1.5))
    od = karis(A(.72, .56, .38), A(.45, .31, .19), np.clip(hal * .5 + lif * .6 + .2, 0, 1)); boya = A(.90, .87, .78) * (1 + w * .05 + lif * .05)[..., None]
    c = karis(boya, od, yumusak(.27, .33, w * .5 + lif * .55 + yumusak(.05, 0, np.minimum(u, 1 - u)) * .15))
    al = a[..., 3] * (1 - yumusak(.33, .40, w * .3 + lif * .7) * .85); c = karis(c, a[..., :3] * (1 + lif * .22)[..., None], al)
    d = np.minimum(t % 1, 1 - t % 1); c = karis(c, A(.14, .10, .07), yumusak(.03, .012, d)); c = c * (1 - .1 * yumusak(.12, .02, d))[..., None]
    yaz("tabela", c, -yumusak(.05, .01, d) * .003 + lif * .0003 + al * .0002, .9, .35, .72)
kagit("poster_1", 600, .5, .707); kagit("poster_2", 620, .5, .707); tabela(); kagit("kargo_etiket", 660, .16, .12, False, .06, .5); kagit("boya_etiket", 680, .5, .125, False, .12, .45)
