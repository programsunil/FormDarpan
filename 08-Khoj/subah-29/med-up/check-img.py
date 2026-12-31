import sys,pymupdf
sys.stdout.reconfigure(encoding="utf-8")
for f in sys.argv[2:]:
    d=pymupdf.open(f); n=f.replace('check-','').replace('.pdf','')
    for i,p in enumerate(d):
        t=p.get_text().strip()
        p.get_pixmap(dpi=int(sys.argv[1])).save(f"check-img/check-{n}-{i+1}.png")
        print(f,i+1,len(t),p.rect)
