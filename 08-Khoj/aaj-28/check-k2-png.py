import sys,fitz
for a in sys.argv[2:]:
    n,ps=a.split(":")
    d=fitz.open(stream=open(f"check-k2-{n}.bin","rb").read(),filetype="pdf")
    for p in ps.split(","):
        d[int(p)-1].get_pixmap(dpi=int(sys.argv[1])).save(f"check-k2-{n}-p{p}.png")
