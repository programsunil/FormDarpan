import sys,pymupdf
sys.stdout.reconfigure(encoding="utf-8")
# pg.py name [dpi] [pages like 1,2]  -> prints text, renders pages without text to img/name-N.png
n=sys.argv[1]; dpi=int(sys.argv[2]) if len(sys.argv)>2 else 80
want=[int(x) for x in sys.argv[3].split(",")] if len(sys.argv)>3 else None
d=pymupdf.open(f"p/{n}.pdf"); print("##",n,len(d),"pages")
for i,p in enumerate(d,1):
    if want and i not in want: continue
    t=p.get_text().strip()
    if len(t)>150 and not want: print(f"[p{i}]",t[:6000])
    else:
        p.get_pixmap(dpi=dpi).save(f"img/{n}-{i}.png"); print(f"[p{i}] image, {len(t)} letters")
