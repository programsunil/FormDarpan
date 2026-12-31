# python -X utf8 pakka.py <run> <finder key> <out.json> [-id ...] : rows a second reader has confirmed, with the corrections; <out> also gets a fix file for the changes
import json,sys
B="C:/Users/kumar/.claude/projects/D--Research-Website/efbe3899-d559-4eba-b87c-d68934279cdf/subagents/workflows/"
w,k,out=sys.argv[1:4]; leave={a[1:] for a in sys.argv[4:]}; lab={}; R=V=None
for x in map(json.loads,open(B+w+"/journal.jsonl",encoding="utf-8")):
    if x["type"]=="started": lab[x["agentId"]]=x.get("label","?")
    r=x.get("result")
    if r and lab[x["agentId"]].startswith("boards:"+k): R=r
    if r and lab[x["agentId"]].startswith("check:"+k): V=r
if not V: sys.exit("no second reader yet")
v={q["id"]:q for q in V["rows"]}; ok=[]
for q in R["rows"]:
    i=q["id"]
    if i in leave: print("left out",i); continue
    if i not in v or not v[i]["ok"]: print("NOT CONFIRMED",i,(v.get(i) or {}).get("why","no verdict")[:300]); continue
    for f in v[i]["fixed"]:
        a=f["value"]
        if f["field"]=="quals": a=[t for t in a.replace("[","").replace("]","").replace('"',"").replace(",", " ").split()]
        if f["field"]=="posts": a=int(a) if a.strip().isdigit() else None
        if f["field"] not in q: print("UNKNOWN FIELD",i,f["field"]); continue
        q[f["field"]]=a
    q.pop("savedAs",None); q["checkedOn"]="2026-12-29"
    if len(q["proof"])>400: print("PROOF TOO LONG",i,len(q["proof"])); q["proof"]=q["proof"][:397].rsplit(" ",1)[0]+"..."
    for n,m in (("note",220),("noteEn",330)):
        if len(q[n])>m: print("TOO LONG",i,n,len(q[n]))
    ok.append(q)
fix={}
for c in V["changes"]:
    if c["ok"] and c["field"]!="cancelled": fix.setdefault(c["id"],{})[c["field"]]=c["to"]
json.dump(ok,open(out,"w",encoding="utf-8"),ensure_ascii=False,indent=1); json.dump(fix,open(out.replace(".json","-fix.json"),"w",encoding="utf-8"),ensure_ascii=False,indent=1); print("rows",[(q["id"],q["posts"],q["applyEnd"]) for q in ok],"changes",list(fix))
