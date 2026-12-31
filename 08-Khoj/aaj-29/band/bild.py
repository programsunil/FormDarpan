import sys,pymupdf
f,p,o=sys.argv[1:4]; d=pymupdf.open(f); print(len(d)); d[int(p)-1].get_pixmap(dpi=int(sys.argv[4]) if len(sys.argv)>4 else 100).save(o)
