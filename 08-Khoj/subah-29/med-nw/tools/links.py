import sys,re,html
sys.stdout.reconfigure(encoding="utf-8")
from urllib.parse import urljoin
# links.py file base [regex]
f,base=sys.argv[1],sys.argv[2]; rx=re.compile(sys.argv[3],re.I) if len(sys.argv)>3 else None
t=open(f,'rb').read().decode('utf-8','replace')
t=re.sub(r'<!--.*?-->','',t,flags=re.S); t=re.sub(r'<(script|style)\b.*?</\1>','',t,flags=re.S|re.I)
seen=set()
for m in re.finditer(r'<a\b([^>]*)>(.*?)</a>',t,flags=re.S|re.I):
    h=re.search(r'href\s*=\s*(["\'])(.*?)\1',m[1],re.S) or re.search(r'href\s*=\s*()([^\s>]+)',m[1])
    if not h: continue
    x=re.sub(r'\s+',' ',html.unescape(re.sub(r'<[^>]+>',' ',m[2]))).strip(); u=urljoin(base,html.unescape(h[2]).strip())
    if (x,u) in seen: continue
    seen.add((x,u))
    if rx and not rx.search(x+' '+u): continue
    print((x[:170]+" | "+u[:230]).encode("utf-8","replace").decode("utf-8"))
