import json,re,sys,collections
from urllib.parse import unquote,urlparse
sys.stdout.reconfigure(encoding="utf-8")
S=json.load(open(sys.argv[1],encoding="utf-8")); V=json.load(open("../../../02-Website/content/vacancies.json",encoding="utf-8")); V=V if isinstance(V,list) else next(x for x in V.values() if isinstance(x,list))
nk=lambda u:re.sub(r"^www\.","",re.sub(r"^https?://","",unquote(u or "")).split("#")[0]).rstrip("/").lower().replace(" ","").replace("+","")
base=lambda u:nk(u).split("?")[0].split("/")[-1]
known={nk(r["notice"]) for r in V}|{nk(r["apply"]) for r in V if len(nk(r["apply"]))>45}; kb={base(r["notice"]) for r in V if len(base(r["notice"]))>9}
advs=[re.sub(r"[^a-z0-9]","",(r["advt"] or "").lower()) for r in V]; advs={a for a in advs if len(a)>=8}
ok=lambda s:sum(1 for p in s["pages"] if p[1]==200)
if len(sys.argv)<3:
    c=collections.Counter(); 
    for s in S: c["ok" if ok(s) else "none"]+=1
    print(c, sum(len(s["items"]) for s in S))
    for s in S:
        if not ok(s): print(s["h"],s["pages"][0][1:] if s["pages"] else "",str(s["pages"][0][-1])[:110] if s["pages"] else "")
    sys.exit()
# Escaped letters: words for recruitment, appointment, vacancy, interview, advertisement, post and contract in Hindi and other Indian languages
J=re.compile(r"recruit|vacan|engage|walk.?in|interview|application|advert|advt|post of|posts? |position|apprent|fellow|associate|assistant|consultant|scientist|officer|resident|professor|faculty|\u092d\u0930\u094d\u0924\u0940|\u092a\u0926|hiring|appoint|JRF|SRF|project|trainee|engineer|manager|nurse|technic",re.I)
N=re.compile(r"\btender|bid |quotation|e-?auction|admission|result|answer key|admit card|shortlist|short-list|short list|provisional|syllabus|convocation|workshop|seminar|conference|symposium|webinar|last updated|page last|website last|copyright|scholarship|lecture|semester|timetable|time table|exam(ination)? (schedule|form|date)|holiday|selected candidate|select list|call letter|list of eligible|eligible candidates list|training program|summer|colloquium|calendar",re.I)
seen=set();out=[]
for s in S:
    for it in s["items"]:
        x=it["x"]; ls=it["ls"]
        fut=[d for d in it["ds"] if d>="2026-12-28"]; rec=[d for d in it["ds"] if "2026-12-26"<=d<="2026-12-28"]
        hd=any(re.search(r"(?<!\d)(2[678])[-_.]?12[-_.]?(20)?26(?!\d)|2026[-_/]?12[-_/]?(2[678])(?!\d)",u) for u in ls)
        if not J.search(x+" ".join(unquote(u) for u in ls)) or N.search(x): continue
        if any(nk(u) in known or (base(u) in kb) for u in ls): continue
        k=re.sub(r"\W+","",x)[:120]
        if k in seen: continue
        if any(a in re.sub(r"[^a-z0-9]","",x.lower()) for a in advs): continue
        seen.add(k); out.append((s["h"],"R" if rec or hd else "F",x,ls,it["ds"]))
print(len(out))
a=int(sys.argv[2]);b=int(sys.argv[3])
for h,f,x,ls,ds in out[a:b]: print(f"{f} {h} | {x[:330]} | {(ls or [''])[0][:170]}")
