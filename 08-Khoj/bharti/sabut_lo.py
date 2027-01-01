# sabut_lo.py host... : takes hosts that stand in a government directory (looked at with sabut.py first) into hosts/mine.json
import json,re,sys,glob
from sabut import SRC,text
M={x["domain"]:x for x in json.load(open("hosts/mine.json",encoding="utf-8"))}; org={}
for r in json.load(open("merged.json",encoding="utf-8")):
    for u in (r["notice"],r.get("apply") or ""):
        m=re.match(r"https?://(?:www\.)?([^/]+)",u)
        if m: org.setdefault(".".join(m[1].split(".")[-3:]) if re.search(r"\.(ac|res|co|edu|org|net)\.in$",m[1]) else ".".join(m[1].split(".")[-2:]),r["orgHi"])
n=0
for h in sys.argv[1:]:
    for s in SRC:
        if any(re.search(r"(?<![a-z0-9.@-])(?:https?://)?(?:www\.)?"+re.escape(h)+r"(?![a-z0-9-]|\.[a-z])",t,re.I) for t in text(s["file"])):
            if h not in M: M[h]={"domain":h,"note":f"{org.get(h,h)}; its address is recorded in {s['name']}","proof":s["url"],"kind":"body"}; n+=1
            break
json.dump(list(M.values()),open("hosts/mine.json","w",encoding="utf-8"),ensure_ascii=False,indent=1); print(n,"added",[ (h,M[h]["note"][:60]) for h in sys.argv[1:] if h in M][:40])
