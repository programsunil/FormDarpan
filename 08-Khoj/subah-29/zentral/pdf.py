# python -I pdf.py <file> [first-last] [grep regex] : text of a PDF
import sys,pymupdf,re
sys.stdout.reconfigure(encoding='utf-8')
d=pymupdf.open(sys.argv[1]); a,b=1,len(d)
if len(sys.argv)>2 and sys.argv[2]!='-': 
    q=sys.argv[2].split('-'); a=int(q[0]); b=min(len(d),int(q[-1]))
print('PAGES',len(d))
for i in range(a-1,b):
    t=d[i].get_text()
    if len(sys.argv)>3:
        for l in t.split('\n'):
            if re.search(sys.argv[3],l,re.I): print(i+1,':',l.strip())
    else: print(f'--- p{i+1}\n'+t)
