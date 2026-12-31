import pymupdf,sys,os
base=sys.argv[1]
# id:page:x0:y0:x1:y1 (fractions)  dpi 220
for s in sys.argv[2:]:
    a=s.split(':'); d=pymupdf.open(os.path.join(base,'files',a[0]+'.bin'),filetype='pdf'); p=d[int(a[1])-1]; r=p.rect
    x0,y0,x1,y1=map(float,a[2:6]); c=pymupdf.Rect(r.width*x0,r.height*y0,r.width*x1,r.height*y1)
    dpi=int(a[6]) if len(a)>6 else 250
    o=os.path.join(base,'img','%s-p%s-crop%s.png'%(a[0],a[1],'' if len(a)<8 else a[7])); p.get_pixmap(dpi=dpi,clip=c).save(o); print(o)
