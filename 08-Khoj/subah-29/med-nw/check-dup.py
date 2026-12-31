import json,sys,re
sys.stdout.reconfigure(encoding="utf-8")
d=json.load(open("list-short-2.json",encoding="utf-8"))
print(type(d),len(d)); 
rows=d if isinstance(d,list) else list(d.values())[0]
print(json.dumps(rows[0],ensure_ascii=False)[:900])
pat=re.compile(r"ganganagar|sriganga|khanpur|bps |BPS|SMS |sawai man|bhilwara|vijaya ?raje|churu|hardinge|lhmc|DMER|punjab.*medical|medical.*punjab|hospital administration|SGNR|rvrs",re.I)
for r in rows:
    s=json.dumps(r,ensure_ascii=False)
    if pat.search(s): print("-",s[:700])
print("http:",sum('"http://' in json.dumps(r) for r in rows))
