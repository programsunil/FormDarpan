import json,sys,re
sys.stdout.reconfigure(encoding="utf-8")
d=json.load(open("D:/Research Website/02-Website/content/vacancies.json",encoding="utf-8"))
items=d["items"] if isinstance(d,dict) else d
pat=re.compile(sys.argv[1],re.I)
print(len(items))
for i in items:
    s=json.dumps(i,ensure_ascii=False)
    if pat.search(s): print(s[:int(sys.argv[2]) if len(sys.argv)>2 else 500]); print()
