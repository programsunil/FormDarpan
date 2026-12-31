import sys,fitz
f,p,o=sys.argv[1],sys.argv[2],sys.argv[3]; dpi=int(sys.argv[4]) if len(sys.argv)>4 else 100
d=fitz.open(f)
for i in ([int(x)-1 for x in p.split(',')]):
    d[i].get_pixmap(dpi=dpi).save(f'{o}-{i+1}.png'); print(o,i+1,len(d))
