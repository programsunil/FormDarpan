import sys,fitz
sys.stdout.reconfigure(encoding="utf-8")
for n in sys.argv[1:]:
    d=fitz.open(n); print("=====",n,len(d))
    for i,p in enumerate(d):
        t=p.get_text(); print("--- p",i+1,len(t)); print(t)
        p.get_pixmap(dpi=100).save(n.replace(".pdf",f"-{i+1}.png"))
