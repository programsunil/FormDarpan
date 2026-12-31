import sys,re
sys.stdout.reconfigure(encoding="utf-8")
import pymupdf
d=pymupdf.open(sys.argv[1]); print("PAGES",len(d))
for i,p in enumerate(d):
    t=re.sub(r'[ \t]*\n[ \t]*','\n',p.get_text()); t=re.sub(r'\n+','\n',t); print("--- p",i+1,len(t)); print(t)
