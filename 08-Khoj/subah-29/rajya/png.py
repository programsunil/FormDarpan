import sys,pymupdf as fitz
d=fitz.open(sys.argv[1]); 
for n in sys.argv[2].split(','):
    d[int(n)-1].get_pixmap(dpi=int(sys.argv[3]) if len(sys.argv)>3 else 100).save(sys.argv[1].rsplit('.',1)[0]+f'-p{n}.png')
print(len(d))
