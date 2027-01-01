import json,sys,re,collections
from datetime import date
sys.stdout.reconfigure(encoding='utf-8')
y=json.load(open('courts-out.json',encoding='utf-8'))
V=json.load(open('D:/Research Website/02-Website/content/vacancies.json',encoding='utf-8'))
V=next(v for v in V.values() if isinstance(v,list) and len(v)>1000)
urls=' '.join(json.dumps(r) for r in V)
def D(s):
    m=re.match(r'(\d\d)/(\d\d)/(\d{4})',s.strip()); return date(int(m[3]),int(m[2]),int(m[1])) if m else None
# Escaped Marathi: temporary, final, selection, eligible, list
BAD=re.compile(r'result|selected|selection list|seniority|merit|select list|marks|answer key|postpon|orders of|eligible (candidates|list)|list of|shortlist|\u0924\u093e\u0924\u094d\u092a\u0941\u0930\u0924\u0940|\u0905\u0902\u0924\u093f\u092e|\u0928\u093f\u0935\u0921|\u092a\u093e\u0924\u094d\u0930|\u092f\u093e\u0926\u0940|appointment order|syllabus|attendance|interview schedule|provisional|rejected',re.I)
for r in y['out']:
    if r['st'] in ('BR','UP','UK','UA','JH','MP','RJ','HR','PB','HP','CG','CH','DL','JK','LA','CT'): continue
    ds=[D(x) for x in r['cells'] if D(x)]
    if ds and (max(ds)<date(2026,12,28) or min(ds)<date(2026,11,20)): continue
    if any(u in urls for u in r['urls']): continue
    if BAD.search(r['cells'][0]): continue
    t=[re.sub(r'^View.*','',x)[:170] for x in r['cells']]
    if len(t)>1 and t[1]==t[0]: t[1]='='
    print(r['st'],r['host'].replace('.dcourts.gov.in',''),t,(r['urls'] or [''])[0].split('/uploads/')[-1])
print('bad:',[str(x)[:60] for x in y['bad']][:60])
