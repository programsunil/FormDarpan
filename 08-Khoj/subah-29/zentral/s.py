import json,sys,re
sys.stdout.reconfigure(encoding='utf-8')
d=json.load(open('D:/Research Website/08-Khoj/subah-29/list-short.json',encoding='utf-8'))
for q in sys.argv[1:]:
    print('##',q)
    for x in d:
        if re.search(q,' '.join([x['office'],x['title'],x['no'],x['id']]),re.I): print('  ',x['last'],'|',x['office'][:45],'|',x['title'][:90],'|',x['posts'],'|',x['state'],'|',x['no'][:45],'|',x['id'])
