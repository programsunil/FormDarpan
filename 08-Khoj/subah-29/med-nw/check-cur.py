import json,sys,re
sys.stdout.reconfigure(encoding="utf-8")
d=json.load(open("D:/Research Website/02-Website/content/vacancies.json",encoding="utf-8"))
rows=d if isinstance(d,list) else max((v for v in d.values() if isinstance(v,list)),key=len)
print(len(rows))
ids=["bhilwara","churu","khanpur","sri-ganganagar","sms-","sms ","lhmc","hardinge","1556295","forms.gle/qJn"]
for r in rows:
    s=json.dumps(r,ensure_ascii=False)
    if any(i in s.lower() for i in ids): print(json.dumps(r,ensure_ascii=False,indent=0)[:1700]); print("----")
# same posts/dates in state
