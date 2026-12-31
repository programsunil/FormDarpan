# naye-host.py group ... : hosts of the named groups that are neither government nor proved yet
import json,sys,re
from urllib.parse import urlparse
sys.stdout.reconfigure(encoding="utf-8")
def hosts(x):
    s=json.dumps(x,ensure_ascii=False); return set(re.findall(r'"([a-z0-9-]+(?:\.[a-z0-9-]+)+)"',s))
known=hosts(json.load(open("D:/Research Website/02-Website/official-domains.json",encoding="utf-8")))|hosts(json.load(open("hosts/mine.json",encoding="utf-8")))
print("known",len(known))
def ok(h):
    b=h.split("."); return any(".".join(b[i:]) in known for i in range(len(b)-1))
for g in sys.argv[1:]:
    try: rows=json.load(open(g+"/found.json",encoding="utf-8"))
    except FileNotFoundError: print(g,"-"); continue
    rows=rows if isinstance(rows,list) else rows.get("items",[]); out={}
    for r in rows:
        for k,v in r.items():
            if isinstance(v,str) and v.startswith("http"):
                h=urlparse(v).hostname or ""
                if h and not h.endswith((".gov.in",".nic.in")) and not ok(h): out.setdefault(h,[]).append(r["id"])
    print(g,len(rows),out)
