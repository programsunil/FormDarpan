import sys,pymupdf
sys.stdout.reconfigure(encoding="utf-8")
for p in sys.argv[1:]:
    d=pymupdf.open(p)
    print("=====",p,len(d),d.metadata.get('creationDate'),d.metadata.get('modDate'))
    for i,pg in enumerate(d):
        t=pg.get_text()
        print("--- p",i+1,len(t),len(pg.get_images()))
        if i<3: print(t[:3500])
