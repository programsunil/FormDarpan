import sys,pymupdf
sys.stdout.reconfigure(encoding="utf-8")
d=pymupdf.open(sys.argv[1])
print("PAGES",len(d))
for i,p in enumerate(d):
    t=p.get_text()
    print(f"=== p{i+1} chars {len(t)}")
    print(t)
