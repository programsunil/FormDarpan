import sys,pymupdf
# ren.py file pages dpi -> img/<file>-pN.png
f,ps,dpi=sys.argv[1],sys.argv[2],int(sys.argv[3]); d=pymupdf.open(f); import os; os.makedirs("img",exist_ok=True)
a,b=(ps.split("-")+[ps])[:2] if "-" in ps else (ps,ps)
for n in range(int(a),min(int(b),len(d))+1): d[n-1].get_pixmap(dpi=dpi).save(f"img/{f[:-4]}-p{n}.png")
