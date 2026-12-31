import pymupdf,sys,re
sys.stdout.reconfigure(encoding="utf-8")
# txt.py file pages maxchars  (one paragraph per page)
f=sys.argv[1]; d=pymupdf.open(f); ps=sys.argv[2] if len(sys.argv)>2 else "all"; n=int(sys.argv[3]) if len(sys.argv)>3 else 1500
pp=range(1,len(d)+1) if ps=="all" else [int(x) for x in ps.split(",")]
for p in pp:
    if p<=len(d): print(f"== {f} p{p}/{len(d)}:"," ".join(d[p-1].get_text().split())[:n])
