import sys,re
sys.stdout.reconfigure(encoding='utf-8')
t=open(sys.argv[1],encoding='utf-8',errors='replace').read()
a=int(sys.argv[2]) if len(sys.argv)>2 else 0; b=int(sys.argv[3]) if len(sys.argv)>3 else 120; w=int(sys.argv[4]) if len(sys.argv)>4 else 220
rx=re.compile(sys.argv[5],re.I) if len(sys.argv)>5 else None
seen=set(); o=[]
for l in t.split('\n'):
    l=re.sub(r'\s+',' ',l).strip()
    if len(l)>1 and l not in seen and (not rx or rx.search(l)): seen.add(l); o.append(l[:w])
print('\n'.join(o[a:b])); print('--',len(o))
