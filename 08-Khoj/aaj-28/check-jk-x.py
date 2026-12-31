import sys,pymupdf,glob
sys.stdout.reconfigure(encoding="utf-8")
b=sys.argv[1]
for f in sorted(glob.glob(b+"/check-jk-[EWP]*.pdf")):
    d=pymupdf.open(f); print("#####",f,len(d))
    for i,p in enumerate(d):
        t=p.get_text(); print(t[:2500])
        if len(t)<100: p.get_pixmap(dpi=100).save(f[:-4]+"-p%d.png"%(i+1)); print("(scan, saved png)")
