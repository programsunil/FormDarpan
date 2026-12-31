# python -X utf8 neu.py <run> ... : prints what readers handed over (finders: rows, changes, unreadable, remarks; second readers: verdicts), short
import json,sys
B="C:/Users/kumar/.claude/projects/D--Research-Website/efbe3899-d559-4eba-b87c-d68934279cdf/subagents/workflows/"
for w in sys.argv[1:]:
    lab={}
    for x in map(json.loads,open(B+w+"/journal.jsonl",encoding="utf-8")):
        if x["type"]=="started": lab[x["agentId"]]=x.get("label","?")
        r=x.get("result")
        if not r: continue
        print("\n######",w[-4:],lab.get(x["agentId"]))
        if "boardsRead" in r:
            print(len(r["boardsRead"]),"sites, open",sum(max(0,b["openRecruitments"]) for b in r["boardsRead"]),"missing",len(r["rows"]))
            for q in r["rows"]: print("\n#",q["id"],q["posts"],q["quals"],q["applyStart"],q["applyEnd"],q["mode"],q["state"],q["place"],"|",q["org"],"|",q["note"],"|",q["notice"])
            for q in r["changes"]: print("CHANGE",q["id"],q["field"],q["from"][:80],"->",q["to"][:200],"|",q["quote"][:200])
            print("DOM",[(d["domain"],d["provenBy"][:80]) for d in r.get("domains",[])]); print("UN",[(u["site"][:50],u["why"][:70]) for u in r["unreadable"]]); print("REM",r["remarks"][:2600])
        else:
            print("REM",r["remarks"][:1800])
            for v in r["rows"]:
                print("\n",v["ok"],v["id"],"WHY",v["why"][:500])
                for f in v["fixed"]: print("  FIX",f["field"],"=",f["value"][:340],"|",f["quote"][:160])
            for v in r["changes"]: print("CH",v["ok"],v["id"],v["field"],v["to"][:200],v["why"][:200])
