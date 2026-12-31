import sys,pymupdf
from PIL import Image
out=sys.argv[1]; ims=[Image.open(x).convert("RGB") for x in sys.argv[2:]]
h=max(i.height for i in ims); w=sum(i.width for i in ims); m=Image.new("RGB",(w,h),"white"); x=0
for i in ims: m.paste(i,(x,0)); x+=i.width
m.save(out); print(out,m.size)
