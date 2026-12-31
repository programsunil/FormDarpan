# bild.py file pages(1,2 or 1-3) [dpi] -> b/<name>-<page>.png
import pymupdf,sys,os
f=sys.argv[1]; dpi=int(sys.argv[3]) if len(sys.argv)>3 else 100
os.makedirs("b",exist_ok=True); d=pymupdf.open(f); P=[]
for x in sys.argv[2].split(","):
    a=x.split("-"); P+=range(int(a[0]),int(a[-1])+1)
for p in P:
    if p<=len(d):
        o="b/%s-%d.png"%(os.path.basename(f)[:-4],p); d[p-1].get_pixmap(dpi=dpi).save(o); print(o)
