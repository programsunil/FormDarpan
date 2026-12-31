import fitz,sys,os
sys.stdout.reconfigure(encoding="utf-8")
f=sys.argv[1]; d=fitz.open(f); b=os.path.splitext(f)[0]
dpi=int(sys.argv[2]) if len(sys.argv)>2 else 100
print(f,len(d),"pages",d.metadata.get("creationDate"),d.metadata.get("modDate"))
for i,p in enumerate(d):
    t=p.get_text().strip()
    print("--- p",i+1,len(t)); print(t[:5000])
    if len(t)<200 or dpi!=100:
        p.get_pixmap(dpi=dpi).save(f"{b}-p{i+1}.png")
