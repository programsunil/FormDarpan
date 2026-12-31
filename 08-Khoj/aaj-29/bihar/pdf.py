import sys,pymupdf as fitz
sys.stdout.reconfigure(encoding="utf-8")
d=fitz.open(sys.argv[1]); n=int(sys.argv[2]) if len(sys.argv)>2 else 3000
print(sys.argv[1],len(d),"pages")
t=''.join(f'\n--p{i+1}--\n'+p.get_text() for i,p in enumerate(d))
print(len(t)); print(t[:n])
if len(sys.argv)>3:
    for i in [int(x) for x in sys.argv[3].split(',')]:
        d[i-1].get_pixmap(dpi=100).save(sys.argv[1].rsplit('.',1)[0]+f'-p{i}.png')
