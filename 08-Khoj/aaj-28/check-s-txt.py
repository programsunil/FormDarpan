import sys,pymupdf
sys.stdout.reconfigure(encoding="utf-8")
for f in sys.argv[1:]:
    d=pymupdf.open(f); print("#####",f,len(d))
    out=open(f+".txt","w",encoding="utf-8")
    for i,p in enumerate(d):
        t=p.get_text(); out.write(f"\n=== p{i+1}\n{t}"); print(i+1,len(t),end="; ")
    print()
