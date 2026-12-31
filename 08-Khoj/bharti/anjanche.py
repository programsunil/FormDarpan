# anjanche.py : rows of the teams that stand nowhere in the finished list and that nobody has judged; says why each is missing
import json,sys,re,os
from urllib.parse import urlparse
sys.stdout.reconfigure(encoding="utf-8")
keep=json.load(open("keep.json",encoding="utf-8")); K={r["id"] for r in keep}; url=lambda u:re.sub(r"^https?://(www\.)?","",(u or "").lower()).rstrip("/"); N={url(r["notice"]) for r in keep}
s=json.load(open("say.json",encoding="utf-8")); D=json.load(open("drop.json",encoding="utf-8")); T=[]
W=lambda t:set(re.findall(r"[a-z0-9]+",t.lower()))-set("the of for and in at to a an on post posts recruitment 2026 2027 various walk interview contract vacancy".split())
for k in s.get("not checked a second time",[]):
    g,i=k.split("/",1); f=f"{g}/final.json" if os.path.exists(f"{g}/final.json") else f"{g}/found.json"; j=json.load(open(f,encoding="utf-8-sig")); r=next((x for x in (j if isinstance(j,list) else j.get("rows",[])) if x["id"]==i),None)
    if not r or i in K or i in D or url(r["notice"]) in N or (r.get("applyEnd") and r["applyEnd"]<"2026-12-28"): continue
    a=W(r["title"]+" "+r["org"]+" "+i); like=[x["id"] for x in keep if x["applyEnd"]==r.get("applyEnd") and x["state"]==r["state"] and len(a&W(x["title"]+" "+x["org"]+" "+x["id"]))/max(1,min(len(a),len(W(x["title"]+" "+x["org"]+" "+x["id"]))))>=0.5][:3]
    T.append((k,r["title"][:60],r.get("posts"),r.get("applyEnd"),r["notice"][:90],like))
print(len(T)); [print(*t,sep=" | ") for t in T]
