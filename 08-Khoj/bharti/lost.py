# lost.py : rows of finished groups that the merge threw away. Real doubles (same notice, same words or same place) stay out, all others are written to lost.json for the second reading.
import json,sys,glob,os,re
sys.stdout.reconfigure(encoding="utf-8")
RUN=set(sys.argv[1].split(",")) if len(sys.argv)>1 else set()
load=lambda f: json.load(open(f,encoding="utf-8-sig"))
key=lambda u: re.sub(r"/+$","",re.sub(r"^https?://(www\.)?","",(u or "").lower())).replace("%20"," ")
STOP=set("the of for and in at to a an on post posts recruitment 2026 2027 2025 various walk interview walkin contract contractual vacancy vacancies engagement district tahsil taluka kotwal mahsul sevak revenue servant bharti office".split())
LOCAL=re.compile("kotwal|police-patil|anganwadi")
place=lambda r: next((w for w in r["id"].lower().split("-") if w not in STOP and w not in("police","patil","anganwadi","cg","jk") and not w.isdigit()),"")
other=lambda a,b: bool(LOCAL.search(a["id"]) and LOCAL.search(b["id"]) and place(a)!=place(b)) # the same post in another village or tahsil is another vacancy
tok=lambda r: {w for w in re.findall(r"[a-z0-9]+",(r.get("title","")+" "+r.get("org","")+" "+r.get("place","")+" "+r["id"].replace("-"," ")).lower()) if w not in STOP}
inn={}
for f in glob.glob("p/in*.json"):
    for r in load(f): inn[(r.get("g"),r.get("from") or r["id"])]=r
known=list(inn.values()); known+= [dict(r,g=g) for g in ("g02","g03","z07") for r in load(g+"/final.json")]
handed=set(load("handed.json"))
today="2026-12-27"; lost=[]; dbl=[]
for f in sorted(glob.glob("[ghz][0-9][0-9]/found.json")):
    g=f[:3]
    if os.path.exists(g+"/final.json") or g in RUN: continue
    for r in load(f):
        if (g,r["id"]) in inn or g+"/"+r["id"] in handed or (r.get("applyEnd") and r["applyEnd"]<today): continue
        t=tok(r); best=None
        for k in known+[x for _,x in lost]:
            if k.get("applyEnd")!=r.get("applyEnd") and key(k["notice"])!=key(r["notice"]): continue
            if other(k,r): continue
            u=tok(k); same=len(t&u)/max(1,min(len(t),len(u))); sf=key(k["notice"])==key(r["notice"])
            s=(sf and same>=0.45) or (len(t&u)/max(1,len(t),len(u))>=0.6 and k.get("state")==r.get("state") and k.get("posts")==r.get("posts"))
            if s and (best is None or same>best[0]): best=(same,k,sf)
        if best: dbl.append((g,r,best))
        else: lost.append((g,dict(r,g=g)))
print(len(lost),"lost,",len(dbl),"real doubles")
for g,r,(s,k,sf) in dbl: print("DBL",g,r["id"],"=",k.get("g"),k["id"],round(s,2),"same file" if sf else "")
for g,r in lost: print("LOST",g,r["id"],r["applyEnd"])
json.dump([r for _,r in lost],open("lost.json","w",encoding="utf-8"),ensure_ascii=False,indent=1)
