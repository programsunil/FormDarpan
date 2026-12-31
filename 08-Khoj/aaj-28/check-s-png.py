import sys,pymupdf
sys.stdout.reconfigure(encoding="utf-8")
f,dpi=sys.argv[1],int(sys.argv[2])
d=pymupdf.open(f)
for i,p in enumerate(d):
    print("=== p",i+1,len(d)); print(p.get_text())
    p.get_pixmap(dpi=dpi).save(f[:-4]+f"-p{i+1}.png")
