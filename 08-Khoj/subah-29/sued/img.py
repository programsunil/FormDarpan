import sys,pymupdf
sys.stdout.reconfigure(encoding="utf-8")
# img.py dpi out.png file[:page] ...  side by side
from io import BytesIO
dpi=int(sys.argv[1]);pix=[]
for a in sys.argv[3:]:
    f,_,p=a.partition('@');d=pymupdf.open(f);pix.append(d[int(p or 1)-1].get_pixmap(dpi=dpi,alpha=False))
W=sum(x.width for x in pix);H=max(x.height for x in pix)
o=pymupdf.open();pg=o.new_page(width=W,height=H);x=0
for q in pix: pg.insert_image(pymupdf.Rect(x,0,x+q.width,q.height),pixmap=q);x+=q.width
pg.get_pixmap(dpi=72).save(sys.argv[2]);print(W,H)
