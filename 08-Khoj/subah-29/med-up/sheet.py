import sys,pymupdf
# sheet.py out name:pages ... -> contact sheet side by side (2 per row)
out=sys.argv[1]; pix=[]
for a in sys.argv[2:]:
    n,ps=a.split(":"); d=pymupdf.open(f"p/{n}.pdf")
    for x in ps.split(","): pix.append((d,int(x)-1))
W=900;H=1270; cols=2 if len(pix)>1 else 1; rows=(len(pix)+cols-1)//cols
o=pymupdf.open(); pg=o.new_page(width=W*cols,height=H*rows)
for i,(d,x) in enumerate(pix): pg.show_pdf_page(pymupdf.Rect((i%cols)*W,(i//cols)*H,(i%cols+1)*W,(i//cols+1)*H),d,x)
pg.get_pixmap(dpi=72).save(f"img/{out}.png")
