import sys,pymupdf,os,re
sys.stdout.reconfigure(encoding="utf-8")
for n in sys.argv[1:]:
    p=f"D:/Research Website/08-Khoj/aaj-29/check-extensions-{n}.pdf"
    d=pymupdf.open(p)
    print("=====",n,len(d),"pages")
    for i,pg in enumerate(d):
        t=pg.get_text()
        print("--- p",i+1,len(t)); print(t[:6000])
        if len(t)<300 and i<8:
            o=p.replace(".pdf",f"-p{i+1}.png"); pg.get_pixmap(dpi=100).save(o); print("img",o)
