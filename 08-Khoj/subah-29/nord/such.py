import json,sys,re
sys.stdout.reconfigure(encoding='utf-8')
d=json.load(open('D:/Research Website/08-Khoj/subah-29/list-short.json',encoding='utf-8'))
p=re.compile(sys.argv[1],re.I)
for x in d:
    s=' | '.join(str(x[k]) for k in('id','office','title','posts','state','last','no'))
    if p.search(s): print(s[:230])
