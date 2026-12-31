import sys,pymupdf
d=pymupdf.open(sys.argv[1]); out=sys.argv[2]; dpi=int(sys.argv[4]) if len(sys.argv)>4 else 100
for p in sys.argv[3].split(','):
    i=int(p)-1
    if i<len(d): d[i].get_pixmap(dpi=dpi).save(f'{out}-{p}.png')
print(len(d))
