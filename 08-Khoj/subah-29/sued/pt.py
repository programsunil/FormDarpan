import sys,pymupdf,re
sys.stdout.reconfigure(encoding="utf-8")
d=pymupdf.open(sys.argv[1]);n=int(sys.argv[2]) if len(sys.argv)>2 else 3000;rx=sys.argv[3] if len(sys.argv)>3 else None
print('pages',len(d))
out=''
for i,p in enumerate(d):
    t=re.sub(r'[ \t]+',' ',p.get_text())
    if rx:
        L=t.split('\n')
        for k,l in enumerate(L):
            if re.search(rx,l,re.I): out+=f'[p{i+1}] '+' '.join(L[max(0,k-1):k+2])[:300]+'\n'
    else: out+=f'\n[p{i+1}]\n'+t
print(out[:n])
