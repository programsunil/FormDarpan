import pymupdf,sys
from PIL import Image
f,out,pp,dpi=sys.argv[1],sys.argv[2],[int(x) for x in sys.argv[3].split(",")],int(sys.argv[4])
d=pymupdf.open(f); ims=[]
for p in pp:
    x=d[p-1].get_pixmap(dpi=dpi); ims.append(Image.frombytes("RGB",(x.width,x.height),x.samples))
W=sum(i.width for i in ims);H=max(i.height for i in ims); m=Image.new("RGB",(W,H),"white"); a=0
for i in ims: m.paste(i,(a,0)); a+=i.width
m.save(out); print(out,m.size)
