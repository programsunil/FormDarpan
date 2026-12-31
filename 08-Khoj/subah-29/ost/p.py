import sys,fitz,re
sys.stdout.reconfigure(encoding="utf-8")
d=fitz.open(sys.argv[1]); a=int(sys.argv[2]) if len(sys.argv)>2 else 1; b=int(sys.argv[3]) if len(sys.argv)>3 else len(d)
rx=re.compile(sys.argv[4],re.I) if len(sys.argv)>4 else None
print('pages',len(d))
for i in range(a-1,min(b,len(d))):
    t=d[i].get_text()
    if rx:
        L=[x for x in t.split('\n')]
        for k,x in enumerate(L):
            if rx.search(x): print(f'p{i+1}:',' / '.join(y.strip() for y in L[max(0,k-1):k+3])[:400])
    else: print(f'--- p{i+1}', len(t)); print(re.sub(r'\n\s*\n+','\n',t))
