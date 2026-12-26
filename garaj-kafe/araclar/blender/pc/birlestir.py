# önizleme görüntülerini tek karede toplar: birlestir.py cikti.png sutun a.png b.png ...
import sys, os
from PIL import Image
o = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'onizleme'); f = [Image.open(os.path.join(o, a + '.png')).convert('RGB') for a in sys.argv[3:]]; n = int(sys.argv[2]); w, h = f[0].size
s = Image.new('RGB', (w * n, h * -(-len(f) // n)))
for i, m in enumerate(f): s.paste(m, (i % n * w, i // n * h))
s.save(os.path.join(o, sys.argv[1]))
