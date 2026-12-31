import sys,pymupdf as fitz
sys.stdout.reconfigure(encoding="utf-8")
f=sys.argv[1]; pages=sys.argv[2] if len(sys.argv)>2 else ''
d=fitz.open(f)
print('PAGES',len(d))
sel=range(len(d)) if not pages else [int(x)-1 for x in pages.split(',')]
for i in sel:
    t=d[i].get_text(sort=False)
    print(f'--- p{i+1} chars {len(t)}'); print(t)
