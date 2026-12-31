import sys,re,html
from urllib.parse import urljoin
sys.stdout.reconfigure(encoding='utf-8')
f=sys.argv[1]; base=sys.argv[2] if len(sys.argv)>2 else ''; p=re.compile(sys.argv[3] if len(sys.argv)>3 else '.',re.I)
t=open(f,encoding='utf-8',errors='replace').read()
seen=set()
for m in re.finditer(r'<a\b([^>]*)>(.*?)</a>',t,re.S|re.I):
    h=re.search(r'href\s*=\s*["\']?([^"\'>\s]+)',m[1]); 
    u=urljoin(base,html.unescape(h[1])) if h else ''
    ti=re.search(r'title\s*=\s*"([^"]*)"',m[1])
    s=re.sub(r'\s+',' ',html.unescape(re.sub(r'<[^>]+>',' ',m[2]))).strip() or (ti[1] if ti else '')
    k=s+' -> '+u
    if k in seen or not p.search(k): continue
    seen.add(k); print(k[:330])
