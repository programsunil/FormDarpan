import sys,re,html
sys.stdout.reconfigure(encoding="utf-8")
# txt.py file [from] [len] [grep]: page text with links kept
f=sys.argv[1]; a=int(sys.argv[2]) if len(sys.argv)>2 else 0; n=int(sys.argv[3]) if len(sys.argv)>3 else 3000; g=sys.argv[4] if len(sys.argv)>4 else ''
h=open(f,encoding="utf-8",errors="replace").read()
h=re.sub(r'(?is)<(script|style|svg|noscript)[^>]*>.*?</\1>',' ',h)
h=re.sub(r'(?is)<a\b[^>]*?href\s*=\s*["\']?([^"\'\s>]+[^"\'>]*)["\']?[^>]*>(.*?)</a>',lambda m:m.group(2)+' {'+m.group(1)+'} ',h)
h=re.sub(r'(?i)</(tr|li|p|div|h\d)>|<br[^>]*>','\n',h)
t=html.unescape(re.sub(r'<[^>]+>',' ',h)); t='\n'.join(x for x in (re.sub(r'\s+',' ',l).strip() for l in t.split('\n')) if x)
if g:
    L=t.split('\n'); 
    for i,l in enumerate(L):
        if re.search(g,l,re.I): print(l[:420])
else: print(t[a:a+n])
