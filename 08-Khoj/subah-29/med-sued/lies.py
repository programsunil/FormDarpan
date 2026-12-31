# text and links of a saved page: python -I lies.py file [regex]
import sys,re,html
from html.parser import HTMLParser
sys.stdout.reconfigure(encoding="utf-8")
def dec(b):
    for e in ("utf-8","cp1252"):
        try: return b.decode(e)
        except Exception: pass
    return b.decode("latin1")
class P(HTMLParser):
    def __init__(s): super().__init__(); s.o=[]; s.skip=0
    def handle_starttag(s,t,a):
        a=dict(a)
        if t in("script","style"): s.skip+=1
        if t in("br","p","div","tr","li","h1","h2","h3","h4","h5","table","section"): s.o.append("\n")
        if t=="td": s.o.append(" | ")
        if t=="a" and a.get("href"): s.o.append(" [["+a["href"].strip()+"]] ")
        if t in("iframe","embed") and a.get("src"): s.o.append(" [["+a["src"]+"]] ")
    def handle_endtag(s,t):
        if t in("script","style") and s.skip: s.skip-=1
    def handle_data(s,d):
        if not s.skip: s.o.append(d)
f=sys.argv[1]; b=open(f,"rb").read(); p=P(); p.feed(dec(b)); t="".join(p.o)
L=[re.sub(r"\s+"," ",x).strip() for x in t.split("\n")]; L=[x for x in L if x and x!="|"]
rx=re.compile(sys.argv[2],re.I) if len(sys.argv)>2 else None
seen=set()
for x in L:
    if (not rx or rx.search(x)) and x not in seen: seen.add(x); print(x[:600])
