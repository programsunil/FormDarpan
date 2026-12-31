# rows of our list by host or word
import json,sys,re
sys.stdout.reconfigure(encoding='utf-8')
V=json.load(open('D:/Research Website/02-Website/content/vacancies.json',encoding='utf-8'))
V=next(v for v in V.values() if isinstance(v,list) and len(v)>1000)
K=json.load(open('D:/Research Website/08-Khoj/aaj-28/rows-kendra.json',encoding='utf-8'))
for q in sys.argv[1:]:
    ws=q.lower().split('+'); print('##',q)
    for r in V+K:
        s=json.dumps(r,ensure_ascii=False).lower()
        if all(w in s for w in ws): print('   ',r['id'],'|',r['posts'],'|',r['applyEnd'],'|',(r.get('advt') or '')[:45],'|',(r.get('notice') or '').split('/')[-1][:60])
