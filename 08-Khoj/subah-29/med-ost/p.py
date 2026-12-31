# p.py file.pdf [dpi] : text, or pictures when there is no text
import sys,os,warnings; warnings.filterwarnings('ignore')
import pymupdf
sys.stdout.reconfigure(encoding='utf-8')
f=sys.argv[1]; dpi=int(sys.argv[2]) if len(sys.argv)>2 else 100; mx=int(sys.argv[3]) if len(sys.argv)>3 else 6
d=pymupdf.open(f); print(f,'pages',len(d))
for i,p in enumerate(d):
    t=p.get_text().strip()
    if len(t)>150: print(f'--- page {i+1}'); print(t[:6000])
    elif i<mx:
        n=f[:-4]+f'-{i+1}.png'; p.get_pixmap(dpi=dpi).save(n); print(f'--- page {i+1}: scan ->',n)
    else: print(f'--- page {i+1}: scan, not rendered')
