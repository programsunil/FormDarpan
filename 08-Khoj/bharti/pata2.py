import json,re,sys,glob
sys.stdout.reconfigure(encoding="utf-8")
o=json.load(open("pata.json",encoding="utf-8"))
MAIL=re.compile(r"[\w.+-]{2,}\s?[@©]\s?[\w-]+\s?[.,]\s?[\w.-]+|[\w.+-]{3,}(?:gmail|yahoo|nic|gov)\s?\.\s?(?:com|in)",re.I)
URL=re.compile(r"(?:https?\s?:?\s?/?/?|www\s?\.)[^\s]{4,}|[\w-]+\.(?:gov|nic|ac|edu|res|org|co)\.in\S*|\S*(?:forms\.gle|docs\.google|bhart\w+\.\w+|kotwal\w*\.\w+|recruitonline)\S*|google\s+form|QR\s*code",re.I)
from collections import Counter
c=Counter(); L=[]
for x in o:
    if x["k"] not in("scan","weak"): continue
    t="\n".join(open(f,encoding="utf-8").read() for f in sorted(glob.glob("pataimg/"+glob.escape(x["id"])+"__*.txt")))
    m=sorted(set(MAIL.findall(t))); u=sorted(set(URL.findall(t)))
    x["ocr"]=len(t); x["om"]=m[:8]; x["ou"]=u[:12]
    good=[z for z in u if re.search(r"gle|docs|bhart|kotwal|recruitonline|/.{3,}|google\s+form|qr",re.sub(r"^https?://?","",z),re.I)]
    v="seen" if (m if x["mail"] else good) else "look"
    x["v"]=v; c[x["k"],"mail" if x["mail"] else "form",v]+=1
print(c)
json.dump(o,open("pata.json","w",encoding="utf-8"),ensure_ascii=False,indent=1)
for x in o:
    if x.get("v")=="seen": print("S","M" if x["mail"] else "F",x["src"][0],x["id"][:58],"|",(x["om"] if x["mail"] else x["ou"])[:4])
