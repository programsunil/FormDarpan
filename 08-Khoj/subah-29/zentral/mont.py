# python -I mont.py out.png a.png b.png ... : pictures side by side
import sys,pymupdf
fs=sys.argv[2:]; ps=[pymupdf.Pixmap(f) for f in fs]; d=pymupdf.open(); pg=d.new_page(width=sum(p.width for p in ps),height=max(p.height for p in ps)); x=0
for p,f in zip(ps,fs): pg.insert_image(pymupdf.Rect(x,0,x+p.width,p.height),filename=f); x+=p.width
pg.get_pixmap(dpi=72).save(sys.argv[1])
