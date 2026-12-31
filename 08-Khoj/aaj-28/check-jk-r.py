import sys,pymupdf
b=sys.argv[1]
for n,pp in (("15",(1,14,15,16)),("16",(1,14,15,16)),("17",(1,14,15,16,17))):
    d=pymupdf.open(b+"/check-jk-"+n+".pdf")
    for p in pp: d[p-1].get_pixmap(dpi=100).save(b+"/check-jk-%s-p%d.png"%(n,p))
