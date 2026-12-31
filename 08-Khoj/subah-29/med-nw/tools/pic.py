import sys,pymupdf
sys.stdout.reconfigure(encoding="utf-8")
# pic.py file pages [width] : page pictures of a fixed width
d=pymupdf.open(sys.argv[1]); w=int(sys.argv[3]) if len(sys.argv)>3 else 850
for p in sys.argv[2].split(','):
    if int(p)>len(d): continue
    pg=d[int(p)-1]; z=w/pg.rect.width; o=sys.argv[1].rsplit('.',1)[0]+f'-p{p}.png'; pg.get_pixmap(matrix=pymupdf.Matrix(z,z)).save(o); print(o,len(d),'pages')
