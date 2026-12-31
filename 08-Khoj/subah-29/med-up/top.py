import sys,pymupdf,re
sys.stdout.reconfigure(encoding="utf-8")
# top.py out names... : top 40% of page 1 of each, 2 per row; also prints any address found in the text layer
out=sys.argv[1]; names=sys.argv[2:]; W=800;H=520; cols=2; rows=(len(names)+1)//2
o=pymupdf.open(); pg=o.new_page(width=W*cols,height=H*rows)
for i,n in enumerate(names):
    d=pymupdf.open(f"p/{n}.pdf"); t="".join(p.get_text() for p in d)
    print(n,len(d),sorted(set(re.findall(r"(?:www\.|https?://)[^\s,;)]+|asmc[a-z]+\.[a-z.]+",t,re.I)))[:8])
    r=d[0].rect; pg.show_pdf_page(pymupdf.Rect((i%2)*W,(i//2)*H,(i%2+1)*W-6,(i//2+1)*H-6),d,0,clip=pymupdf.Rect(r.x0,r.y0,r.x1,r.y0+r.height*0.46))
pg.get_pixmap(dpi=72).save(f"img/{out}.png")
