import sys,pymupdf
d=pymupdf.open(sys.argv[1])
for n in sys.argv[3:]:
    d[int(n)-1].get_pixmap(dpi=100).save(f"check-{sys.argv[2]}-{n}.png")
print(len(d))
