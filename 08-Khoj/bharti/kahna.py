# kahna.py group ... : what the named teams reported
import json,sys
sys.stdout.reconfigure(encoding="utf-8")
B="C:/Users/kumar/.claude/projects/D--Research-Website/efbe3899-d559-4eba-b87c-d68934279cdf/subagents/workflows/"
for w in ("wf_39a93141-d21","wf_e5e15dd8-0c2","wf_20c75047-d50"):
    lab={}
    for l in open(B+w+"/journal.jsonl",encoding="utf-8"):
        j=json.loads(l); k=j.get("key") or j.get("agentId")
        if j.get("type")=="started": lab[k]=j.get("label")
        if j.get("type")=="result" and j.get("result") and any(g in (lab.get(k) or "") for g in sys.argv[1:]):
            x=j["result"]; print("#####",lab[k],x["count"])
            for q in ("notCovered","unreadable","leads","remarks"): print("##",q); [print(" -",y[:360]) for y in x[q][:16]]
