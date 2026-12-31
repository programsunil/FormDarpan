import sys, fitz
sys.stdout.reconfigure(encoding="utf-8")
for f in sys.argv[1:]:
    d = fitz.open(f); print("=====", f, len(d), "pages")
    for i, p in enumerate(d):
        t = " ".join(p.get_text().split())
        print(f"[p{i+1}] {len(t)}:", t[:2600])
        if len(t) < 100:
            p.get_pixmap(dpi=100).save(f"{f[:-4]}-p{i+1}.png")
