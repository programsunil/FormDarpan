# For every row: is the last date really printed in the saved notice, and is the number of posts there too?  python -I proof.py
import json,os,re,sys,html
import pymupdf
sys.stdout.reconfigure(encoding="utf-8")
EN="january february march april may june july august september october november december".split()
HI=[("जनवरी",),("फरवरी","फ़रवरी"),("मार्च",),("अप्रैल",),("मई",),("जून",),("जुलाई",),("अगस्त",),("सितंबर","सितम्बर"),("अक्टूबर","अक्तूबर"),("नवंबर","नवम्बर"),("दिसंबर","दिसम्बर")]
def text(p):
    try:
        if p.endswith(".pdf"):
            d=pymupdf.open(p); return " ".join(x.get_text() for x in list(d)[:60]), len(d)
        s=open(p,encoding="utf-8",errors="replace").read(); return html.unescape(re.sub(r"<[^>]+>"," ",re.sub(r"<(script|style)[\s\S]*?</\1>"," ",s))),1
    except Exception: return "",0
def dates(iso):
    y,m,d=iso.split("-"); D,M=int(d),int(m); sep=r"\s*[./\-–]\s*"
    mon="(?:"+"|".join([EN[M-1],EN[M-1][:3]+r"[a-z]*"]+list(HI[M-1]))+")"
    return [rf"(?<!\d)0?{D}{sep}0?{M}{sep}(?:20)?{y[2:]}(?!\d)", rf"(?<!\d)0?{D}\s*(?:st|nd|rd|th)?\s*(?:of)?[\s,.\-–]*{mon}[\s,.\-–'’]*(?:20)?{y[2:]}(?!\d)", rf"{mon}[\s.]*0?{D}\s*(?:st|nd|rd|th)?[\s,.\-–]+(?:20)?{y[2:]}(?!\d)", rf"{y}{sep}0?{M}{sep}0?{D}(?!\d)"]
rows=json.load(open("merged.json",encoding="utf-8")); rows=[r for r in rows if len(sys.argv)<2 or r["g"] in sys.argv[1].split(",")]; c={"date":0,"scan":0,"missing":0,"nofile":0}; out=[]
for r in rows:
    g=r["g"]; own=r.get("from",r["id"]); fs=[f"{g}/{f}" for f in os.listdir(g) if re.match(re.escape(own)+r"([-_.].*)?\.(pdf|html?|txt)$",f)]
    t="";pages=0
    for f in fs:
        a,b=text(f); t+=" "+a; pages+=b
    low=re.sub(r"\s+"," ",t.lower())
    if not fs: k="nofile"
    elif r["applyEnd"] and any(re.search(p,low) for p in dates(r["applyEnd"])): k="date"
    elif len(low)<200*max(1,pages): k="scan"
    else: k="missing"
    n=r["posts"]; r2=dict(id=r["id"],g=g,k=k,posts=(n is None) or bool(re.search(rf"(?<!\d)0?{n}(?!\d)",low.replace(",",""))),files=fs); out.append(r2); c[k]+=1
json.dump(out,open("proof.json","w",encoding="utf-8"),ensure_ascii=False,indent=0)
print(len(rows),c,"posts number not seen",sum(1 for x in out if not x["posts"] and x["k"]=="date"))
