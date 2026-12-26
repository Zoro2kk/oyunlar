"""hizli hata taramasi: her katmanin alan ve boya fonksiyonunu az noktada calistirir"""
import os, sys, traceback; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np, karakterler as kr
from kutuphane import grad
for f in kr.HEPSI:
    c, K, B = f()
    for k in K + B:
        try:
            r = np.random.RandomState(0); P = (k.lo + (k.hi - k.lo) * r.rand(4000, 3)).astype(np.float32); d = k.sdf(P); k.boya(P, grad(k.sdf, P, .001))
            assert np.isfinite(d).all() and (d < 0).any() or k.res < .003, "bos"
        except Exception: print("HATA", f.__name__, k.ad); traceback.print_exc(limit=-2)
print("DUMAN bitti")
