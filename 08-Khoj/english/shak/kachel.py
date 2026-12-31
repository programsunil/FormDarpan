# several pages of one PDF side by side
import sys, pymupdf, os
f,dpi,out=sys.argv[1],int(sys.argv[2]),sys.argv[3]
d=pymupdf.open(f); ps=[d[int(a)-1].get_pixmap(dpi=dpi) for a in sys.argv[4:]]
w=sum(p.width for p in ps); h=max(p.height for p in ps)
o=pymupdf.open(); pg=o.new_page(width=w,height=h); x=0
for p in ps: pg.insert_image(pymupdf.Rect(x,0,x+p.width,p.height),pixmap=p); x+=p.width
pg.get_pixmap().save(out); print(out,w,h)
