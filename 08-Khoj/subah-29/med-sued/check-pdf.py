import sys,fitz
sys.stdout.reconfigure(encoding="utf-8")
for f in ["check-apnmc.pdf","check-simet.pdf"]:
    d=fitz.open(f); print("#####",f,len(d))
    for i,p in enumerate(d):
        print("--- p",i+1); print(p.get_text())
        p.get_pixmap(dpi=100).save(f"{f[:-4]}-p{i+1}.png")
