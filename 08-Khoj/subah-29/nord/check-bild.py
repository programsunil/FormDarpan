import sys, pymupdf
d=pymupdf.open(sys.argv[1]); dpi=int(sys.argv[4]) if len(sys.argv)>4 else 100
for n in sys.argv[3].split(','):
    d[int(n)-1].get_pixmap(dpi=dpi).save(f"{sys.argv[2]}-{n}.png")
