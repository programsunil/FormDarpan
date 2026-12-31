import json,re,collections
d=json.load(open("zila-data/adalat.json",encoding="utf-8")); key=lambda u:re.sub(r"^https?://(www\.)?","",u).lower().split("/")[-1]
L=json.load(open("D:/Research Website/.claude/worktrees/shart/02-Website/content/vacancies.json",encoding="utf-8"))["items"]; have={key(x["notice"]) for x in L}
old=set()
for f in ("court_0","court_350"):
    for c in json.load(open(f"../zila/{f}.json",encoding="utf-8")):
        for r in c.get("rows",[]):
            for u in re.findall(r"https?://[^\s\"'\\]+",json.dumps(r)): old.add(key(u))
print("courts",d["courts"],"not read",len(d["bad"]),collections.Counter(str(b[1]) for b in d["bad"]).most_common(6),"entries",len(d["items"]),"old links",len(old))
no=re.compile(r"(?i)result|shortlist|short list|list of (eligible|rejected|candidates|selected|provision)|admit card|hall ticket|answer key|merit|select(ion|ed) list|tender|quotation|roll no|interview schedule|schedule of|call letter|marks|waiting list|typing test|skill test|written (test|exam)|provisional|eligible|rejected|syllabus|परिणाम|निविदा|प्रवेश पत्र|चयन सूची|पात्र|postpone|corrigendum")
seen=set(); n=0
for i in sorted(d["items"],key=lambda x:(x["end"] or "9",x["host"])):
    k=(i["host"],i["title"][:80])
    if k in seen: continue
    seen.add(k)
    if any(key(u) in have for u in i["urls"]): continue
    o=any(key(u) in old for u in i["urls"]); 
    if o and i["start"]<"2026-12-26": continue
    if no.search(i["title"]): continue
    n+=1; print(i["st"],i["host"].split(".")[0],i["start"],i["end"],"OLD" if o else "","|",i["title"][:150],"|",i["more"][:70])
print(n)
