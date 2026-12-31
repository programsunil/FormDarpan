# python -X utf8 waechter.py <minutes> <run> ... : ends (and so wakes the lead) at the first failed reader, at a new result, when a reader is silent for 7 minutes, or after <minutes>
import json,sys,glob,os,time
B="C:/Users/kumar/.claude/projects/D--Research-Website/efbe3899-d559-4eba-b87c-d68934279cdf/subagents/workflows/"; t0=time.time(); end=t0+60*float(sys.argv[1]); R=sys.argv[2:]
def state():
    out={}
    for w in R:
        lab={}; done={}
        for x in map(json.loads,open(B+w+"/journal.jsonl",encoding="utf-8")):
            if x["type"]=="started": lab[x["agentId"]]=x.get("label","?")
            if x["type"] in("failed","result"): done[x["agentId"]]=x["type"]
        for a,l in lab.items():
            f=B+w+"/agent-"+a+".jsonl"; out[l+" "+w[-4:]]=done.get(a) or ("silent" if os.path.exists(f) and time.time()-os.path.getmtime(f)>420 else "running")
    return out
first=state()
while time.time()<end:
    s=state(); new={k:v for k,v in s.items() if v!="running" and first.get(k)!=v}
    if new: print("NEWS",new); break
    time.sleep(10)
print(time.strftime("%H:%M"),state())
