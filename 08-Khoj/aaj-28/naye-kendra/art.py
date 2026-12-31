import json,re,sys,subprocess,html,concurrent.futures as cf
sys.stdout.reconfigure(encoding="utf-8")
R=json.load(open("leads/fja-rows.json",encoding="utf-8")); pats=sys.argv[1:]
UA="Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36"
todo=[]
for p in pats:
    for r in R:
        if re.search(p,r[2]+" # "+r[3]+" # "+r[5],re.I) and r[-1] not in [x[-1] for x in todo] and r[1][3:5]=="12" and int(r[1][:2])>=22: todo.append(r)
def go(r):
    t=subprocess.run(["curl","-sL","-m","28","-A",UA,r[-1]],capture_output=True).stdout.decode("utf-8","replace")
    L=[u for u in re.findall(r'href="(https?://[^"]+)"',t) if not re.search(r"freejobalert|google|facebook|twitter|t\.me|telegram|whatsapp|youtube|instagram|apple\.com|arattai|x\.com|wordpress|gstatic|schema|linkedin|pinterest|w\.org|sharethis",u)]
    m=re.search(r"(?is)last date[^<]{0,80}(<[^>]+>\s*)+[^<]{0,60}",t)
    return r,list(dict.fromkeys(L))[:12]
with cf.ThreadPoolExecutor(3) as ex:
    for r,L in ex.map(go,todo):
        print("##",r[1],"|",r[2],"|",r[3],"|",r[5],"|",r[6]); [print("    ",html.unescape(u)) for u in L]
