import sys,pymupdf
sys.stdout.reconfigure(encoding="utf-8")
p=sys.argv[1]; dpi=int(sys.argv[2]); pages=[int(x) for x in sys.argv[3].split(',')]
d=pymupdf.open(p)
for n in pages:
    pg=d[n-1]
    clip=None
    if len(sys.argv)>4:
        a=[float(x) for x in sys.argv[4].split(',')]; r=pg.rect
        clip=pymupdf.Rect(r.width*a[0],r.height*a[1],r.width*a[2],r.height*a[3])
    pm=pg.get_pixmap(dpi=dpi,clip=clip)
    o=f"{p[:-4]}-{n}{'-c'+sys.argv[4].replace(',','_') if clip else ''}.png"
    pm.save(o); print(o,pm.width,pm.height)
