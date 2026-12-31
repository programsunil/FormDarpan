import json,re,sys,collections,os
from urllib.parse import urlparse
sys.stdout.reconfigure(encoding="utf-8")
rows=json.load(open("merged.json",encoding="utf-8")); P={x["id"]:x for x in json.load(open("proof.json",encoding="utf-8"))}
STOP=set("the of for and in at to a an on post posts recruitment 2026 2027 2025 various walk interview walkin contract contractual vacancy vacancies engagement district".split())
tok=lambda s:{w for w in re.findall(r"[a-z0-9]+",s.lower()) if w not in STOP}
host=lambda u:(urlparse(u).hostname or "").replace("www.","")
par=list(range(len(rows)))
def f(i):
    while par[i]!=i: i=par[i]
    return i
by=collections.defaultdict(list)
for i,r in enumerate(rows): by[r["applyEnd"]].append(i)
why={}
for e,l in by.items():
    for a in range(len(l)):
        for b in range(a+1,len(l)):
            x,y=rows[l[a]],rows[l[b]]
            sn=x["notice"].split("?")[0].lower().rstrip("/")==y["notice"].split("?")[0].lower().rstrip("/") and x["notice"].lower().endswith(".pdf")
            t1,t2=tok(x["title"]+" "+x["org"]),tok(y["title"]+" "+y["org"]); j=len(t1&t2)/max(1,min(len(t1),len(t2)))
            adv=x["advt"] and re.sub(r"\W","",x["advt"].lower())==re.sub(r"\W","",y["advt"].lower()) and len(x["advt"])>4
            if (x["state"]==y["state"] or "all-india" in (x["state"],y["state"])) and (sn or (adv and j>=.4) or (j>=.6 and x["posts"]==y["posts"]) or (j>=.75 and x["g"]!=y["g"])):
                par[f(l[a])]=f(l[b])
C=collections.defaultdict(list)
for i in range(len(rows)): C[f(i)].append(i)
C=[c for c in C.values() if len(c)>1]
json.dump([[rows[i]["id"] for i in c] for c in C],open("twins.json","w"))
print(len(C),"groups,",sum(map(len,C)),"rows")
cross=[c for c in C if len({rows[i]["g"] for i in c})>1]; print("across groups",len(cross))
for c in cross[:200]:
    print("#",rows[c[0]]["applyEnd"],rows[c[0]]["state"])
    for i in c: r=rows[i]; print("  ",r["g"]+("*" if r.get("final") else ""),P[r["id"]]["k"][0],r["id"][:52],"|",r["title"][:62],"|",r["posts"],"|",host(r["notice"])[:28])
