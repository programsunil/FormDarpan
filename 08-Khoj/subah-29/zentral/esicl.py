import re,sys
sys.stdout.reconfigure(encoding='utf-8')
rows=[]
for i in ['']+list(range(2,10)):
    t=open(f'esic{i}.txt',encoding='utf-8').read(); t=t[t.index('Console Sl. No.'):]
    L=[l.strip() for l in t.split('\n')]
    cur=[]
    for l in L[1:]:
        cur.append(l)
        if re.fullmatch(r'\d+/2026',l):
            rows.append(cur); cur=[]
        if l.startswith('Previous'): break
for r in rows:
    s=' ~ '.join(x for x in r if x)
    if 'Result' in r and not re.search('Last Date|Interview \(',s): continue
    s=re.sub(r'- PDF size:\([^)]*\) ?\. ?','',s); s=re.sub(r'\[(/attachments/recruitmentfile/)([^\]]*)\]',lambda m:'['+m.group(2)[-60:]+']',s)
    print('*',s[:620])
