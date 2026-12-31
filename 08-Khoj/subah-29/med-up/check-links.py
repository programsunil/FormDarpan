import sys,re,html
sys.stdout.reconfigure(encoding="utf-8")
f,pat=sys.argv[1:3]; t=open(f,encoding='utf-8',errors='replace').read(); s=set()
for m in re.finditer(r'(?s)<a\b[^>]*href=["\']([^"\']*)["\'][^>]*>(.*?)</a>',t):
    x=re.sub(r'\s+',' ',re.sub('<[^>]+>',' ',html.unescape(m[2]))).strip(); l=x[:220]+' -> '+m[1][:220]
    if re.search(pat,l,re.I) and l not in s: s.add(l); print(l)
