import sys,pymupdf
sys.stdout.reconfigure(encoding="utf-8")
for f in sys.argv[1:]:
    d=pymupdf.open(f); print("#####",f,len(d),"pages",d.metadata.get("creationDate"))
    for i,p in enumerate(d,1):
        t=p.get_text(); print(f"--- p{i} ({len(t)} letters)"); print(t)
