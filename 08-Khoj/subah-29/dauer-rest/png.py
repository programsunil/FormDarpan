import pymupdf,sys,os
sys.stdout.reconfigure(encoding="utf-8")
f=sys.argv[1]; dpi=int(sys.argv[2]); pp=[int(x) for x in sys.argv[3].split(",")] if len(sys.argv)>3 else None
d=pymupdf.open(f); b=os.path.splitext(f)[0]
for i,p in enumerate(d):
    if pp and i+1 not in pp: continue
    p.get_pixmap(dpi=dpi).save(f"{b}-p{i+1}.png"); 
print(f,len(d),[len(p.get_text()) for p in d],d.metadata.get("creationDate"))
