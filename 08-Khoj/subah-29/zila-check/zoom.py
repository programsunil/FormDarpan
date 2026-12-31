import sys,fitz
n,p,x0,y0,x1,y1,dpi,out=sys.argv[1:]
d=fitz.open(n);pg=d[int(p)];r=pg.rect
c=fitz.Rect(r.width*float(x0),r.height*float(y0),r.width*float(x1),r.height*float(y1))
pg.get_pixmap(dpi=int(dpi),clip=c).save(out)
