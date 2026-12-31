import sys,pymupdf as fitz
d=fitz.open(sys.argv[1])
for p in sys.argv[3].split(','):
    d[int(p)-1].get_pixmap(dpi=int(sys.argv[4]) if len(sys.argv)>4 else 110).save(f"{sys.argv[2]}-{p}.png")
