# contact sheet: first page (or given page) of several PDFs, side by side
import sys,pymupdf
from io import BytesIO
d='D:/Research Website/08-Khoj/aaj-28/rajya-baaki/t/'
out=sys.argv[1]; items=[a.split(':') for a in sys.argv[2:]]
W=760; pics=[]
for it in items:
    D=pymupdf.open(d+it[0]+'.pdf'); p=D[int(it[1])-1 if len(it)>1 else 0]
    z=W/p.rect.width; pics.append(p.get_pixmap(matrix=pymupdf.Matrix(z,z)))
    print(it,len(D))
H=max(p.height for p in pics); doc=pymupdf.open(); pg=doc.new_page(width=W*len(pics),height=H)
for i,p in enumerate(pics): pg.insert_image(pymupdf.Rect(i*W,0,i*W+p.width,p.height),pixmap=p)
pg.get_pixmap().save(d+out+'.png')
