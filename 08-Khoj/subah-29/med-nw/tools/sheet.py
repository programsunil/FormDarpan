import sys,pymupdf
# sheet.py out width file:page file:page ... : pictures side by side
o=sys.argv[1]; w=int(sys.argv[2]); ps=[]
for a in sys.argv[3:]:
    f,p=a.rsplit(':',1); d=pymupdf.open(f)
    if int(p)>len(d): print('no page',a,len(d)); continue
    pg=d[int(p)-1]; z=w/pg.rect.width; ps.append(pg.get_pixmap(matrix=pymupdf.Matrix(z,z),alpha=False)); print(a,'of',len(d))
W=sum(p.width for p in ps); H=max(p.height for p in ps); n=pymupdf.open(); g=n.new_page(width=W,height=H); x=0
for p in ps: g.insert_image(pymupdf.Rect(x,0,x+p.width,p.height),pixmap=p); x+=p.width
g.get_pixmap().save(o)
