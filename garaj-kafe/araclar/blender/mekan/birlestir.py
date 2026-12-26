import sys
from PIL import Image
B=r"C:\GarajKafe\araclar\blender\mekan\onizleme"+"\\"; o,c=sys.argv[1],int(sys.argv[2]); I=[Image.open(B+f+".png").convert("RGB") for f in sys.argv[3:]]; w,h=I[0].size
im=Image.new("RGB",(w*c,h*((len(I)+c-1)//c)))
for i,a in enumerate(I): im.paste(a,(i%c*w,i//c*h))
im.save(o)
