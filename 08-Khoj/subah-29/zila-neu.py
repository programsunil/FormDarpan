# new district notices: what the round of today holds and the memory of 28 December did not, and which files our list does not know yet
import json,re
S="C:/Users/kumar/AppData/Local/Temp/claude/s/770030618557/scratchpad/zila28/notices.json"
o=json.load(open(S,encoding="utf-8")); n=json.load(open("zila-data/notices.json",encoding="utf-8"))
key=lambda u:re.sub(r"^https?://(www\.)?","",u).lower().split("/")[-1]
old=set(); oi=o["items"] if isinstance(o["items"],list) else list(o["items"].values())
for i in oi:
    for u in i["urls"]: old.add(key(u))
    old.add((i["host"],i["title"].strip().lower()))
L=json.load(open("D:/Research Website/.claude/worktrees/shart/02-Website/content/vacancies.json",encoding="utf-8"))["items"]; have={key(x["notice"]) for x in L}
r=[i for i in n["items"]]; new=[i for i in r if (i["host"],i["title"].strip().lower()) not in old and not any(key(u) in old for u in i["urls"])]
print("old items",len(oi),"today",len(r),"kinds",{k:sum(x["kind"]==k for x in r) for k in {x["kind"] for x in r}},"not in the old memory",len(new))
for i in sorted(new,key=lambda x:(x["kind"],x["down"])):
    f=any(key(u) in have for u in i["urls"]); print("LISTE" if f else "-",i["kind"],i["host"],i["start"],i["down"],"|",i["title"][:170],"|",(i["urls"] or [""])[0][-60:])
json.dump(new,open("zila-data/neu.json","w",encoding="utf-8"),ensure_ascii=False,indent=1)
