import sys, pymupdf, os
f,dpi=sys.argv[1],int(sys.argv[2])
d=pymupdf.open(f); b=os.path.basename(f)[:-4]
for a in sys.argv[3:]:
    i=int(a); pg=d[i-1]; pg.get_pixmap(dpi=dpi).save(f"bild/{b}-{i:02d}.png")
print(b,len(d),d[0].rect)
