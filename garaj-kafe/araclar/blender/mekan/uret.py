# blender --background --python uret.py -- ad ad ...  : modelleri kurar ve disa aktarir
import sys, os, traceback; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import ortak, importlib
fn = {}
for m in ("m_garaj", "m_esya1", "m_esya2"):
    if os.path.exists(os.path.join(ortak.BURASI, m + ".py")): M_ = importlib.import_module(m); fn.update({k: getattr(M_, k) for k in ("garaj masa sandalye tezgah kisisel_masa yatak raf kargo_kutu elektrik_panosu lamba buzdolabi bisiklet lastikler boya_kutulari hali tabela soba kablo_yigini poster_1 poster_2").split() if hasattr(M_, k)})
sec = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
for ad in (sec or fn): ortak.sifirla(); fn[ad](); ortak.aktar(ad)
