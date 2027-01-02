import sys,pymupdf
from PIL import Image
out,page,w,*fs=sys.argv[1:]
ims=[]
for f in fs:
    d=pymupdf.open(f);p=d[int(page)-1];z=int(w)/p.rect.width
    x=p.get_pixmap(matrix=pymupdf.Matrix(z,z));ims.append(Image.frombytes('RGB',(x.width,x.height),x.samples))
W=sum(i.width for i in ims);H=max(i.height for i in ims);s=Image.new('RGB',(W,H),'white');a=0
for i in ims:s.paste(i,(a,0));a+=i.width
s.save(out)
