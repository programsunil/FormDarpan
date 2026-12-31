import sys,fitz
sys.stdout.reconfigure(encoding="utf-8")
d=fitz.open(sys.argv[1])
for i,p in enumerate(d):
    print("=====p",i+1); print(p.get_text())
