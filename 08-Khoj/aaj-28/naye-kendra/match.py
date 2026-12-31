import json,re,sys,datetime
sys.stdout.reconfigure(encoding="utf-8")
L=json.load(open("../list-short.json",encoding="utf-8")); R=json.load(open("leads/fja-rows.json",encoding="utf-8"))
since=datetime.date.fromisoformat(sys.argv[1]); 
def d(s):
    m=re.search(r"(\d\d?)[-/.](\d\d?)[-/.](20\d\d)",s)
    try: return datetime.date(int(m.group(3)),int(m.group(2)),int(m.group(1))) if m else None
    except ValueError: return None
n=lambda s:re.sub(r"[^a-z0-9]","",s.lower())
stop=set("posts post more and the of for recruitment 2026 2027 india senior junior officer assistant walk interview".split())
w=lambda s:{x for x in re.findall(r"[a-z]{3,}|\d+",s.lower())}-stop
seen=set()
for r in R:
    p=d(r[1]);l=d(r[6])
    if not p or p<since or (l and l<datetime.date(2026,12,28)): continue
    k=(r[2],r[3]); 
    if k in seen: continue
    seen.add(k)
    m=re.search(r"– (\d+) Post",r[3]); posts=int(m.group(1)) if m else None
    best=[]
    for x in L:
        s=0; a,b=n(r[5]),n(x[6]); 
        if len(a)>5 and len(b)>5 and (a in b or b in a): s+=6
        W=w(r[2]); X=w(x[1]+" "+x[2]+" "+x[0].replace("-"," ")); s+=2*len(W&X)
        s+=len(w(r[3])&X)
        if l and x[5]==l.isoformat(): s+=2
        if posts and posts==x[3]: s+=2
        best.append((s,x))
    best.sort(key=lambda t:-t[0]); s,x=best[0]
    flag="HAVE" if s>=7 else "maybe" if s>=5 else "NEW"
    print(flag,s,"|",r[1][:5],"|",r[2],"|",r[3][:80],"|",r[5][:30],"|",r[6],"||",x[0],x[3],x[5],"||",r[8] if len(r)>8 else r[-1])
