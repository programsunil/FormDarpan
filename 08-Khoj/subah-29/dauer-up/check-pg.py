import sys,fitz,glob,os
sys.stdout.reconfigure(encoding="utf-8")
for f in sorted(glob.glob("check-*.pdf")):
    d=fitz.open(f); print("=====",f,len(d),"pages")
    for i,p in enumerate(d):
        t=p.get_text().strip(); print("--p",i+1,len(t),p.rect.width,p.rect.height); 
        if len(t)>50 and "mcc" in f: print(t)
        if not "mcc" in f:
            p.get_pixmap(dpi=110).save(f"{f[:-4]}-p{i+1}.png")
