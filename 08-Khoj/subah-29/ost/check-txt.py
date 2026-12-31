import sys, pymupdf
sys.stdout.reconfigure(encoding="utf-8")
o=sys.argv[1]
for n in sys.argv[2:]:
    d=pymupdf.open(f"{o}/check-{n}.pdf")
    print("=====",n,len(d),"pages",d.metadata.get("creationDate"))
    for i,p in enumerate(d,1):
        t=p.get_text()
        print("--- p",i,len(t)); print(t[:6000])
        p.get_pixmap(dpi=110).save(f"{o}/check-{n}-p{i}.png")
