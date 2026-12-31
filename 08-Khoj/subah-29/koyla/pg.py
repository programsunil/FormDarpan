import sys,pymupdf
d=pymupdf.open(sys.argv[1]);dpi=int(sys.argv[3]) if len(sys.argv)>3 else 100
for n in sys.argv[2].split(","):
    p=d[int(n)-1].get_pixmap(dpi=dpi); f=sys.argv[1].rsplit(".",1)[0]+f"-p{n}.png"; p.save(f); print(f,p.width,p.height)
