import json,re,subprocess,html,concurrent.futures as cf,datetime,os
R=json.load(open("leads/fja-rows.json",encoding="utf-8"))
UA="Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36"
def d(s):
    m=re.search(r"(\d\d?)[-/.](\d\d?)[-/.](20\d\d)",s)
    try: return datetime.date(int(m.group(3)),int(m.group(2)),int(m.group(1))) if m else None
    except ValueError: return None
todo={}
for r in R:
    p,l=d(r[1]),d(r[6])
    if p and p>=datetime.date(2026,12,16) and (not l or l>=datetime.date(2026,12,28)) and "/articles/" in r[-1]: todo[r[-1]]=r
F="allart.json"; done=json.load(open(F,encoding="utf-8")) if os.path.exists(F) else {}
T=[u for u in todo if u not in done]; print(len(todo),len(T),flush=True)
def go(u):
    t=subprocess.run(["curl","-sL","-m","28","-A",UA,u],capture_output=True).stdout.decode("utf-8","replace")
    L=[html.unescape(x) for x in re.findall(r'href="(https?://[^"]+)"',t) if not re.search(r"freejobalert|google\.com/(?!file)|facebook|twitter|t\.me|telegram|whatsapp|youtube|instagram|apple\.com|arattai|//x\.com|wordpress|gstatic|schema|linkedin|pinterest|w\.org|sharethis|gmpg|doubleclick|sarkariresultvac",x)]
    return u,list(dict.fromkeys(L))[:14],len(t)
n=0
with cf.ThreadPoolExecutor(3) as ex:
    for u,L,k in ex.map(go,T):
        done[u]={"r":todo[u],"L":L,"k":k}; n+=1
        if n%60==0: json.dump(done,open(F,"w",encoding="utf-8"),ensure_ascii=False); print(n,flush=True)
json.dump(done,open(F,"w",encoding="utf-8"),ensure_ascii=False); print("done",n)
