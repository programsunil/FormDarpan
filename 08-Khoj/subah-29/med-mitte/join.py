import sys,os
from PIL import Image
out=sys.argv[1]; fs=sys.argv[2:]
ims=[Image.open(f) for f in fs if os.path.exists(f)]; w=sum(i.width for i in ims); h=max(i.height for i in ims)
c=Image.new("RGB",(w,h),"white"); x=0
for i in ims: c.paste(i,(x,0)); x+=i.width
c.save(out); print(c.size)
