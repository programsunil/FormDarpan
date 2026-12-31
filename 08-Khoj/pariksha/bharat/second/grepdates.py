import sys,re,pymupdf
sys.stdout.reconfigure(encoding="utf-8")
d=pymupdf.open(sys.argv[1]); rx=re.compile(sys.argv[2],re.I)
for i,p in enumerate(d):
    L=p.get_text(sort=True).split('\n')
    for j,l in enumerate(L):
        if rx.search(l): print(f'p{i+1}:',' '.join((L[j-1] if j else '').split()),'|',' '.join(l.split()),'|',' '.join((L[j+1] if j+1<len(L) else '').split()))
