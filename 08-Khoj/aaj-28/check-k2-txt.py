import sys,glob,fitz,os
sys.stdout.reconfigure(encoding="utf-8")
for f in sorted(glob.glob("check-k2-*.bin")):
    b=open(f,"rb").read()
    if b[:5]!=b"%PDF-": continue
    d=fitz.open(stream=b,filetype="pdf")
    t=[p.get_text() for p in d]
    open(f[:-4]+".txt","w",encoding="utf-8").write("".join(f"\n=== p{i+1}\n{x}" for i,x in enumerate(t)))
    print(f,len(d),[len(x) for x in t])
