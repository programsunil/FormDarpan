import sys,re,html
from urllib.parse import urljoin
# usage: links.py file base regex
t=open(sys.argv[1],encoding='utf-8',errors='replace').read()
seen=set()
for m in re.finditer(r'<a\b[^>]*?href\s*=\s*["\']([^"\']+)["\'][^>]*>(.*?)</a>',t,re.S|re.I):
    u=urljoin(sys.argv[2],html.unescape(m[1]));x=' '.join(html.unescape(re.sub('<[^>]+>',' ',m[2])).split())
    ctx=' '.join(html.unescape(re.sub('<[^>]+>',' ',t[max(0,m.start()-250):m.start()])).split())[-110:]
    if re.search(sys.argv[3],x+' '+u+' '+ctx,re.I) and (u,x) not in seen:
        seen.add((u,x));print((ctx+' >> '+x+' | '+u).encode('ascii','replace').decode()[:420])
