import sys,pymupdf as f
d=f.open("check-jg.pdf"); p=d[0]; r=p.rect; print(r, [ (i[2],i[3]) for i in p.get_images()])
W,H=r.width,r.height
def c(n,x0,y0,x1,y1,dpi=300): p.get_pixmap(dpi=dpi,clip=f.Rect(x0*W,y0*H,x1*W,y1*H)).save(n)
c("check-jz1.png",.05,.16,.45,.20,400)
c("check-jz2.png",.05,.225,.97,.36,170)
c("check-jz3.png",.05,.50,.97,.60,170)
c("check-jz4.png",.05,.71,.45,.76,400)
