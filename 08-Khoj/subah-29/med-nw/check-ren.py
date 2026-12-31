import pymupdf,sys,glob
sys.stdout.reconfigure(encoding="utf-8")
for f in sorted(glob.glob("check-*.pdf")):
    d=pymupdf.open(f); 
    t=[len(p.get_text()) for p in d]
    print(f,len(d),t)
    for i,p in enumerate(d):
        if i<8:
            w=p.rect.width; dpi=min(130,int(1150/w*72)) 
            p.get_pixmap(dpi=dpi).save(f[:-4]+f"-p{i+1}.png")
