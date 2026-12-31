# band-jodo.py out.json result... : the rows two readers agreed on, out of the results of the workflows, and what still needs a look
import json,sys,re
from urllib.parse import urlparse
sys.stdout.reconfigure(encoding="utf-8")
W="D:/Research Website/02-Website/"
have=json.load(open(W+"content/vacancies.json",encoding="utf-8"))["items"]
dom=json.load(open(W+"official-domains.json",encoding="utf-8"))
known={d["domain"] for d in dom["domains"]}
def host(u): return (urlparse(u or "").hostname or "").lower()
def ok(h):
    b=h.split("."); return h.endswith((".gov.in",".nic.in")) or any(".".join(b[i:]) in known for i in range(len(b)-1))
rows=[]
for f in sys.argv[2:]:
    raw=json.load(open(f,encoding="utf-8")); d=raw.get("result",raw) if isinstance(raw,dict) else raw
    for g in d:
        R={r["id"]:r for r in g["rows"]}
        seen=set()
        for v in g["verdicts"] or []:
            seen.add(v["id"])
            if v["verdict"]=="reject": continue
            r=dict(R.get(v["id"],{}));
            if v["verdict"]=="corrected":
                if not v.get("row"): print("CORRECTED WITHOUT A ROW",g["key"],v["id"]); continue
                r.update(v["row"])
            r["g"]=g["key"]; rows.append(r)
        for i in set(R)-seen: print("NO VERDICT",g["key"],i)
ids={r["id"] for r in have}; notes={r["notice"]:r["id"] for r in have}
num=lambda x: re.sub(r"[^0-9a-z]","",str(x or "").lower())
adv={}
for r in have:
    if len(num(r.get("advt")))>5: adv.setdefault((num(r["advt"]),r["state"]),[]).append(r["id"])
bad={}
for r in rows:
    if r["id"] in ids: print("ID EXISTS",r["id"])
    if r["notice"] in notes: print("SAME NOTICE",r["id"],"=",notes[r["notice"]])
    for x in adv.get((num(r.get("advt")),r["state"]),[]): print("SAME NUMBER",r["id"],"=",x)
    for k in("notice","apply"):
        h=host(r.get(k))
        if h and not ok(h): bad.setdefault(h,[]).append((r["id"],k,r.get("hostProof","")))
        if r.get(k) and not r[k].startswith("https://"): print("NOT HTTPS",r["id"],k,r[k])
print(len(rows),"rows"); 
for h,l in sorted(bad.items()): print("HOST",h,len(l),"|",l[0][0],"|",l[0][2])
json.dump(rows,open(sys.argv[1],"w",encoding="utf-8"),ensure_ascii=False,indent=1)
