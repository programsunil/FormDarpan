# takes what the copy finders proved into patch.json (new notice address) and hosts/mine.json (host with its government page)
import json,re,sys
sys.stdout.reconfigure(encoding="utf-8")
L=lambda f,d: json.load(open(f,encoding="utf-8-sig")) if __import__("os").path.exists(f) else d
rows={r["id"]:r for k in (1,2,3,4,5,6,7) for r in L(f"copy/in{k}.json",[])}; P=L("patch.json",{}); M={x["domain"]:x for x in L("hosts/mine.json",[])}
GOV=re.compile(r"https?://[^\s\"'<>()]*\.(?:gov|nic)\.in[^\s\"'<>()]*")
KEEP={"jk-tangmarg-anganwadi-2026"} # one merged notice on the department's own site, now proved; the district lists its two halves
for k in (1,2,3,4,5,6,7):
    for r in L(f"copy/out{k}.json",[]):
        i=r["id"]; row=rows[i]; g=GOV.search(r.get("proof","")); h=(r.get("proofHost") or "").lower()
        if r.get("notice") and i not in KEEP: P[i]={**P.get(i,{}),"notice":r["notice"]}
        if r.get("note"): P[i]={**P.get(i,{}),"note":r["note"][:200]}
        if h and g:
            gh=re.sub(r"^https?://|/.*$","",g[0]); bad=row["badHost"]
            if (h.endswith(bad) or bad.endswith(h)) and h not in M: M[h]={"domain":h,"note":f"{row['org']}; its address was found on {gh}","proof":g[0].rstrip(".,;"),"kind":"body"}
        if not (r.get("notice") or h): print("open:",i,r["proof"][:110])
M["nitp.ac.in"]={"domain":"nitp.ac.in","note":"NIT Patna; its address was found on indiascienceandtechnology.gov.in","proof":"https://www.indiascienceandtechnology.gov.in/nits/national-institute-technology-nit-patna-bihar","kind":"body"}
# opened by hand: these government pages print exactly this host
M["jkicds.com"]={"domain":"jkicds.com","note":"The ICDS (Anganwadi) department of Jammu and Kashmir; its address was found on doda.nic.in","proof":"https://doda.nic.in/service/icds/","kind":"body"}
M["hau.ac.in"]={"domain":"hau.ac.in","note":"Chaudhary Charan Singh Haryana Agricultural University, Hisar; its address was found on hisar.gov.in","proof":"https://hisar.gov.in/ccshau/","kind":"body"}
json.dump(P,open("patch.json","w",encoding="utf-8"),ensure_ascii=False,indent=1); json.dump(list(M.values()),open("hosts/mine.json","w",encoding="utf-8"),ensure_ascii=False,indent=1)
for x in M.values(): print(x["domain"],"|",x["note"],"|",x["proof"][:110])
