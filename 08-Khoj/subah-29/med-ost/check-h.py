import sys,re,html
sys.stdout.reconfigure(encoding="utf-8")
s=open(sys.argv[1],encoding="utf-8",errors="replace").read()
pat=re.compile(sys.argv[2],re.I)
s2=re.sub(r'(?is)<(script|style).*?</\1>','',s)
s2=re.sub(r'(?i)<a [^>]*href="([^"]*)"[^>]*>',r' [\1] ',s2)
t=html.unescape(re.sub(r'<[^>]+>','\n',s2)); t=re.sub(r'[ \t]+',' ',t); L=[x.strip() for x in t.split('\n') if x.strip()]
for i,x in enumerate(L):
    if pat.search(x): print(i,' | '.join(L[max(0,i-3):i+4])[:600])
