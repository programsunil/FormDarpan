import sys,pymupdf
sys.stdout.reconfigure(encoding="utf-8")
# pdf.py file [maxchars] ; pdf.py file png page[,page] [dpi]
d=pymupdf.open(sys.argv[1])
if len(sys.argv)>2 and sys.argv[2]=='png':
    dpi=int(sys.argv[4]) if len(sys.argv)>4 else 100
    for p in sys.argv[3].split(','):
        o=sys.argv[1].rsplit('.',1)[0]+f'-p{p}.png'; d[int(p)-1].get_pixmap(dpi=dpi).save(o); print(o)
else:
    n=int(sys.argv[2]) if len(sys.argv)>2 else 3000
    s='\n'.join(f'--- p{i+1}\n'+p.get_text() for i,p in enumerate(d)); print(len(d),'pages',len(s),'chars'); print(s[:n])
