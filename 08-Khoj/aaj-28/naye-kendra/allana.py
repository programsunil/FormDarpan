import json,re,sys
from urllib.parse import unquote,urlparse
sys.stdout.reconfigure(encoding="utf-8")
A=json.load(open("allart.json",encoding="utf-8")); V=json.load(open("../../../02-Website/content/vacancies.json",encoding="utf-8")); V=V if isinstance(V,list) else next(x for x in V.values() if isinstance(x,list))
def b(u):
    u=unquote(unquote(u or "")); q=u.split("#")[0]; p=q.split("?")[0].rstrip("/").split("/")[-1]; s=p if len(p)>9 and not p.lower().endswith((".aspx",".php",".html",".htm",".jsp")) else q; return re.sub(r"[^a-z0-9]","",s.lower())
kb={b(r["notice"]) for r in V}
adv=[re.sub(r"[^a-z0-9]","",(r["advt"] or "").lower()) for r in V]; adv={a for a in adv if len(a)>=9}
def dt(s):
    m=re.search(r"(\d\d?)[-/.](\d\d?)[-/.](20\d\d)",s); return f"{m.group(3)}-{int(m.group(2)):02d}-{int(m.group(1)):02d}" if m else ""
n=0; byd={}
for r in V: byd.setdefault((r["applyEnd"],r["posts"]),[]).append(r)
for u,a in A.items():
    r=a["r"]; L=[x for x in a["L"] if re.search(r"\.pdf|\.docx?|download|view|upload|file|storage|assets|get",x,re.I)]
    if any(b(x) in kb for x in a["L"] if len(b(x))>9): continue
    q=re.sub(r"[^a-z0-9]","",r[5].lower())
    if len(q)>=9 and any(q in x or x in q for x in adv): continue
    m=re.search(r"– (\d+) Post",r[3]); same=byd.get((dt(r[6]),int(m.group(1)) if m else None),[])
    n+=1; print(r[1][:5],"|",r[2],"|",r[3][:75],"|",r[5][:28],"|",r[6],"||",(L or a["L"] or [""])[0][:150],"||",len(same))
print(n,len(A))
