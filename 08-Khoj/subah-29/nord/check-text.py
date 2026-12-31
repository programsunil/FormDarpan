import sys, pymupdf
sys.stdout.reconfigure(encoding="utf-8")
d=pymupdf.open(sys.argv[1]); print(d.metadata, d.page_count)
for i,p in enumerate(d):
    print(f"--- p{i+1}"); print(p.get_text())
