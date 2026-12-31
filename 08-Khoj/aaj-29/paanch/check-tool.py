import sys,fitz
sys.stdout.reconfigure(encoding="utf-8")
d=fitz.open(sys.argv[1]);print("pages",len(d))
if len(sys.argv)>2:
    for i in map(int,sys.argv[3].split(",")):
        d[i-1].get_pixmap(dpi=int(sys.argv[4])).save(f"{sys.argv[2]}-p{i}.png")
else:
    for i,p in enumerate(d,1): print(f"--- p{i}");print(p.get_text())
