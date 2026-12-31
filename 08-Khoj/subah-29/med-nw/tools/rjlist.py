import re,sys
sys.stdout.reconfigure(encoding="utf-8")
seen={}
for part in open(sys.argv[1],encoding='utf-8').read().split('===== ')[1:]:
    body,_,links=part.partition('--- links')
    ids=re.findall(r'order/detail/\d+/0/(\d+)',links)
    ids=list(dict.fromkeys(ids))
    m=body.split('Department	Action')
    if len(m)<2: continue
    rows=re.split(r'View Details',m[1])[:-1]
    for i,r in enumerate(rows):
        r=re.sub(r'\s+',' ',r).strip()
        k=ids[i] if i<len(ids) else '?'+r[:40]
        seen.setdefault(k,r)
print(len(seen))
rx=re.compile(sys.argv[2],re.I) if len(sys.argv)>2 else None
for k,r in seen.items():
    if not rx or rx.search(r): print(k,'|',r[:260])
