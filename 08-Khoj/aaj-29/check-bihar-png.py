import sys,pymupdf
f,out,dpi=sys.argv[1],sys.argv[2],int(sys.argv[3]); d=pymupdf.open(f)
for i in (map(int,sys.argv[4].split(",")) if len(sys.argv)>4 else range(1,len(d)+1)):
    p=d[i-1].get_pixmap(dpi=dpi); p.save(f"{out}-p{i}.png"); print(out,i,p.width,p.height)
