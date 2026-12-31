import sys
from PIL import Image
out=sys.argv[1]; ims=[Image.open(x).convert("RGB") for x in sys.argv[2:]]
h=1150; ims=[i.resize((int(i.width*h/i.height),h)) for i in ims]
W=sum(i.width for i in ims); c=Image.new("RGB",(W,h),"white"); x=0
for i in ims: c.paste(i,(x,0)); x+=i.width
c.save(out)
