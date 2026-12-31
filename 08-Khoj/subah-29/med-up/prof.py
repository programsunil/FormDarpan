import glob,pymupdf,re,sys
sys.stdout.reconfigure(encoding="utf-8")
for f in sorted(glob.glob("p/mccp-*.pdf")):
    try: t="".join(p.get_text() for p in pymupdf.open(f))
    except Exception as e: continue
    g=lambda k: (re.search(k+r"\s*:?\s*\n(.*)",t) or [None,"?"])[1]
    print(f[7:],"|",g("Name of the College"),"|",g("Website Address of College"))
