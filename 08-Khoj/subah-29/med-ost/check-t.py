import sys,fitz
sys.stdout.reconfigure(encoding="utf-8")
f=sys.argv[1]; d=fitz.open(f)
print(f,len(d),d.metadata)
for i,p in enumerate(d):
    t=p.get_text()
    print('--- p',i+1,len(t)); print(t)
    if len(sys.argv)>2: p.get_pixmap(dpi=int(sys.argv[2])).save(f"{f[:-4]}-{i+1}.png")
