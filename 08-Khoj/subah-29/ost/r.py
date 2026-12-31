import sys,fitz
d=fitz.open(sys.argv[1]); dpi=int(sys.argv[4]) if len(sys.argv)>4 else 100
for i in range(int(sys.argv[2])-1,min(int(sys.argv[3]),len(d))):
    d[i].get_pixmap(dpi=dpi).save(sys.argv[1].rsplit('.',1)[0]+f'-p{i+1}.png')
