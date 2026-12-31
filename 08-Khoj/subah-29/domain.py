# python -X utf8 domain.py <02-Website> <domain|note> ... : adds proven official addresses, sorted, once
import json,sys
p=sys.argv[1]+"/official-domains.json"; d=json.load(open(p,encoding="utf-8")); n=0
for a in sys.argv[2:]:
    h,t=a.split("|",1)
    if any(x["domain"]==h for x in d["domains"]): print("already",h); continue
    d["domains"].append({"domain":h,"note":t,"addedOn":"2026-12-29"}); n+=1
d["domains"].sort(key=lambda x:x["domain"]); open(p,"w",encoding="utf-8",newline="").write(json.dumps(d,ensure_ascii=False,indent=2)+"\n"); print("added",n)
