import sys,re,html
from urllib.parse import urljoin
sys.stdout.reconfigure(encoding="utf-8")
f,base=sys.argv[1],sys.argv[2]; pat=sys.argv[3] if len(sys.argv)>3 else ""
s=open(f,encoding="utf-8",errors="replace").read()
seen=set()
for m in re.finditer(r'<a\b[^>]*?href\s*=\s*["\']?([^"\'>\s][^"\'>]*)["\']?[^>]*>(.*?)</a>',s,re.S|re.I):
    u=html.unescape(m.group(1)).strip(); t=re.sub(r"\s+"," ",html.unescape(re.sub(r"<[^>]+>"," ",m.group(2)))).strip()
    if u.startswith(("#","javascript","mailto","tel")): continue
    u=urljoin(base,u); k=(u,t)
    if k in seen: continue
    seen.add(k)
    if pat and not re.search(pat,u+" "+t,re.I): continue
    print(t[:160],"|",u)
