import sys,pymupdf,os
sys.stdout.reconfigure(encoding='utf-8')
png='--png' in sys.argv
for f in [a for a in sys.argv[1:] if a!='--png']:
    d=pymupdf.open(f); print('#####',os.path.basename(f),len(d),'pages')
    for i,p in enumerate(d):
        t=p.get_text().strip()
        if len(t)>80: print(f'--- p{i+1}\n'+t[:6000])
        elif i<6:
            o=f[:-4]+f'-p{i+1}.png'; p.get_pixmap(dpi=100).save(o); print(f'--- p{i+1} SCAN ->',o)
