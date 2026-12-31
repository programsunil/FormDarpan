import sys,re,html
from urllib.parse import urljoin
sys.stdout.reconfigure(encoding="utf-8")
f,base=sys.argv[1],sys.argv[2]
pat=re.compile(sys.argv[3],re.I) if len(sys.argv)>3 else None
t=open(f,"rb").read().decode("utf-8","replace")
seen=set()
for m in re.finditer(r'<a\b([^>]*)>(.*?)</a>',t,re.S|re.I):
    h=re.search(r'href\s*=\s*["\']?([^"\'>]+)',m[1],re.I)
    if not h: continue
    x=re.sub(r'\s+',' ',html.unescape(re.sub('<[^>]+>',' ',m[2]))).strip()
    ti=re.search(r'title\s*=\s*"([^"]*)"',m[1])
    if not x and ti: x=ti[1]
    u=urljoin(base,html.unescape(h[1].strip()))
    s=x[:200]+" -> "+u
    if s in seen: continue
    seen.add(s)
    if pat is None or pat.search(s): print(s)
