import json,sys,re
from urllib.parse import unquote
sys.stdout.reconfigure(encoding='utf-8')
out=[]
seen=set()
for f in ('wide-out.json','wide27-out.json'):
    x=json.load(open('D:/Research Website/08-Khoj/aaj-28/naye-rajya/'+f,encoding='utf-8'))
    it=x['links'].items() if isinstance(x['links'],dict) else x['links']
    for pg,ls in it:
        for t,u in ls:
            if u in seen: continue
            seen.add(u); out.append((pg,t,u))
for q in sys.argv[1:]:
    for pg,t,u in out:
        if all(w.lower() in (unquote(u)+' '+t).lower() for w in q.split('+')): print(q,'|',t[:90],'|',u)
