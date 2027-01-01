# Rows whose note says the address of the form is in the notice: is there really an address in the saved notice?   python -I pata.py
import json,os,re,sys,html
import pymupdf
sys.stdout.reconfigure(encoding="utf-8")
live=json.load(open("D:/Research Website/02-Website/content/vacancies.json",encoding="utf-8"))["items"]
G={r["id"]:r["g"] for r in json.load(open("keep.json",encoding="utf-8"))}
dirs={d:os.listdir(d) for d in os.listdir(".") if os.path.isdir(d)}
def read(p):
    links=[]
    try:
        if p.endswith(".pdf"):
            d=pymupdf.open(p); t=""
            for x in list(d)[:60]: t+=" "+x.get_text(); links+=[l.get("uri","") for l in x.get_links() if l.get("uri")]
            return t,links,len(d)
        s=open(p,encoding="utf-8",errors="replace").read()
        links=re.findall(r'href="([^"]+)"',s)
        return html.unescape(re.sub(r"<[^>]+>"," ",re.sub(r"<(script|style)[\s\S]*?</\1>"," ",s))),[],1
    except Exception as e: return "",[],0
MAIL=re.compile(r"[\w.+-]+\s?(?:@|\[at\]|\(at\)|\sat\s)\s?[\w-]+(?:\s?(?:\.|\[dot\]|\(dot\))\s?[\w-]+)+",re.I)
URL=re.compile(r"(?:https?://|www\.)[^\s<>\"')]+|(?:forms\.gle|docs\.google|bit\.ly|tinyurl|surl\.li|shorturl)[^\s<>\"')]*|[\w-]+(?:\.[\w-]+)*\.(?:gov|nic|ac|edu|res|org|co)\.in(?:/[^\s<>\"')]*)?",re.I)
out=[]
for r in live:
    if "in the notice" not in r["note"] or "address" not in r["note"]: continue
    if not re.search(r"address[^.;]{0,25}in the notice|in the notice[^.;]{0,12}address",r["note"]): continue
    own=r["id"]; pat=re.compile(re.escape(own)+r"([-_.].*)?\.(pdf|html?|txt)$"); g=G.get(own)
    fs=[f"{d}/{f}" for d,l in dirs.items() for f in l if pat.match(f)]
    if g and any(f.startswith(g+"/") for f in fs): fs=[f for f in fs if f.startswith(g+"/")]
    t="";ln=[];pg=0
    for f in fs: a,b,c=read(f); t+=" "+a; ln+=b; pg+=c
    m=sorted(set(re.sub(r"\s","",x) for x in MAIL.findall(t))|{l[7:] for l in ln if l.startswith("mailto:")})
    u=sorted({x.rstrip(".,;:)") for x in URL.findall(t)}|{l for l in ln if l.startswith("http")})
    deep=[x for x in u if re.search(r"forms\.gle|google|bit\.ly|tinyurl|samarth|surl|forms\.|apply|recruit|career|job|login|regist|vacan|online|portal|//[^/]+/.{3,}",x,re.I)]
    byMail=bool(re.search(r"e-?mail",r["note"],re.I))
    letters=len(re.sub(r"\s","",t))
    k="nofile" if not fs else "scan" if letters<150*max(1,pg) else ("ok" if (m if byMail else deep) else "weak")
    if k=="scan" and (m if byMail else deep): k="ok"
    out.append(dict(id=own,k=k,mail=byMail,files=fs,m=m[:6],u=u[:12],deep=deep[:6],note=r["note"],notice=r["notice"],mode=r["mode"]))
json.dump(out,open("pata.json","w",encoding="utf-8"),ensure_ascii=False,indent=1)
from collections import Counter
print(len(out),Counter((x["k"],"mail" if x["mail"] else "form") for x in out))
