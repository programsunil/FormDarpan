import sys,fitz
from PIL import Image
import io
out=sys.argv[1]; dpi=int(sys.argv[2]); ims=[]
for a in sys.argv[3:]:
    f,p=a.split(':'); d=fitz.open(f); x=d[int(p)-1].get_pixmap(dpi=dpi); ims.append(Image.open(io.BytesIO(x.tobytes('png'))).convert('RGB'))
W=sum(i.width for i in ims); H=max(i.height for i in ims); m=Image.new('RGB',(W,H),'white'); x=0
for i in ims: m.paste(i,(x,0)); x+=i.width
m.save(out); print(m.size)
