import pymupdf,sys,re
sys.stdout.reconfigure(encoding="utf-8")
n=int(sys.argv[1])
for f in sys.argv[2:]:
    try: d=pymupdf.open(f)
    except Exception as e: print("==",f,"ERR",e); continue
    t="".join("\n[p%d] "%(i+1)+p.get_text() for i,p in enumerate(d))
    t=re.sub(r"[ \t]+"," ",t); t=re.sub(r"\s*\n\s*","\n",t)
    print("=====",f,"pages",len(d),"chars",len(t)); print(t[:n])
