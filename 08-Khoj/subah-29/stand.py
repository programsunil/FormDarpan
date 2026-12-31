# python -X utf8 stand.py : readers by name, and what they have noted on disk
import json,os,subprocess,sys
D="D:/Research Website/08-Khoj/"; print(subprocess.run([sys.executable,"-X","utf8",D+"waechter.py","0.01","wf_c0ea32a4-3d1","wf_2b5c0e25-71f"],capture_output=True,text=True,encoding="utf-8").stdout.strip().splitlines()[-1])
for d in ("sued","nord","ost","zentral"):
    f=D+"subah-29/"+d+"/state.jsonl"; n=0
    if not os.path.exists(f): print(d,"no state file"); continue
    for l in open(f,encoding="utf-8"):
        if not l.strip(): continue
        n+=1
        try: x=json.loads(l)
        except Exception: print(d,"?",l[:160]); continue
        m=x.get("rows") or []; c=x.get("changes") or []
        if m or c or x.get("missing"): print("  ",d,x.get("board"),"| open",x.get("open"),"missing",x.get("missing"),[ ((r.get("title") or r.get("id") or "")+" "+str(r.get("applyEnd",""))) if isinstance(r,dict) else str(r)[:110] for r in m][:8],"changes",[str(q)[:140] for q in c][:4])
    print(d,n,"boards")
