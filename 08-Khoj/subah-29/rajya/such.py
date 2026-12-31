import json,sys,re
sys.stdout.reconfigure(encoding='utf-8')
l=json.load(open('D:/Research Website/08-Khoj/subah-29/list-short-2.json',encoding='utf-8'))
p=re.compile(sys.argv[1],re.I); st=sys.argv[2] if len(sys.argv)>2 else None
for x in l:
    if st and x['state'] not in st.split(','): continue
    if p.search(json.dumps(x,ensure_ascii=False)): print(x['id'],'|',x['office'],'|',x['title'],'|',x['posts'],'|',x['last'],'|',x['no'],'|',x['notice'][:150])
