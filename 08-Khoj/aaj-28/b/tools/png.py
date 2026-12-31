# python -I tools/png.py file page(1-based or a-b) out.png [dpi]
import sys,pymupdf
d=pymupdf.open(sys.argv[1]);dpi=int(sys.argv[4]) if len(sys.argv)>4 else 100
a=sys.argv[2].split('-');a,b=int(a[0]),int(a[-1])
for p in range(a,b+1): 
    o=sys.argv[3].replace('.png',f'-{p}.png'); d[p-1].get_pixmap(dpi=dpi).save(o); print(o)
print(len(d),'pages')
