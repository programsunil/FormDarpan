# python -I r.py <pdf> [pages like 1,2] [dpi] : text, and png when no text
import sys,fitz,os
sys.stdout.reconfigure(encoding="utf-8")
d=fitz.open(sys.argv[1]); pg=[int(x)-1 for x in sys.argv[2].split(',')] if len(sys.argv)>2 and sys.argv[2]!='all' else range(len(d)); dpi=int(sys.argv[3]) if len(sys.argv)>3 else 0
print('PAGES',len(d))
for i in pg:
    if i>=len(d): continue
    t=d[i].get_text()
    if dpi or len(t.strip())<80:
        o=sys.argv[1].rsplit('.',1)[0].replace('html/','png/')+f'-p{i+1}.png'; os.makedirs('png',exist_ok=True); d[i].get_pixmap(dpi=dpi or 100).save(o); print(f'--- p{i+1} IMG {o} text {len(t.strip())}')
    if len(t.strip())>=80: print(f'--- p{i+1}\n'+'\n'.join(x for x in t.split('\n') if x.strip()))
