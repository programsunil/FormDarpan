import sys,pymupdf
f=sys.argv[1]; pages=[int(x) for x in sys.argv[2].split(",")]; dpi=int(sys.argv[3]) if len(sys.argv)>3 else 90
d=pymupdf.open(f)
for p in pages:
    if p<=len(d): d[p-1].get_pixmap(dpi=dpi).save(f"{f[:-4]}-p{p}.png")
print(len(d))
