import json,os,sys,pymupdf
sys.stdout.reconfigure(encoding="utf-8"); pymupdf.TOOLS.mupdf_display_errors(False)
os.makedirs("pataimg",exist_ok=True); n=0; L=[]
for x in json.load(open("pata.json",encoding="utf-8")):
    if x["k"] not in ("scan","weak") : continue
    pdf=[f for f in x["files"] if f.endswith(".pdf")]; k=0
    for f in pdf:
        try: d=pymupdf.open(f)
        except Exception as e: L.append((x["id"],str(e))); continue
        for p in list(d)[:12]:
            z=min(2550/max(p.rect.width,p.rect.height),200/72); k+=1
            fn=f"pataimg/{x['id']}__{k:02d}.png"
            if not os.path.exists(fn): p.get_pixmap(matrix=pymupdf.Matrix(z,z),colorspace=pymupdf.csGRAY).save(fn); n+=1
    if not pdf: L.append((x["id"],"no pdf",x["files"]))
print(n,"pages",L[:20])
