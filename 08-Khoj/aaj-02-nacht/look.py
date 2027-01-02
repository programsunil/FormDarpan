import sys,pymupdf
from PIL import Image
sys.stdout.reconfigure(encoding='utf-8')
for f in sys.argv[1:]:
    d=pymupdf.open(f);t='\n'.join(p.get_text() for p in d)
    print('#####',f,len(d),'pages',len(t),'letters')
    if len(t)>400 and sum(c.isascii() for c in t)/len(t)>.6: print(t[:6000])
    L=[]
    for p in d:
        z=1000/p.rect.width;x=p.get_pixmap(matrix=pymupdf.Matrix(z,z));L.append(Image.frombytes('RGB',(x.width,x.height),x.samples))
    for a in range(0,min(len(L),6),2):
        M=L[a:a+2];s=Image.new('RGB',(1000*len(M),max(i.height for i in M)),'white')
        for n,i in enumerate(M):s.paste(i,(1000*n,0))
        s.save(f[:-4]+f'_v{a}.png')
