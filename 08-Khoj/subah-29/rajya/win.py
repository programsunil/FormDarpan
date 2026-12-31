# win.py file regex before after max : plain text, windows of lines around matches
import sys,re,html
sys.stdout.reconfigure(encoding='utf-8')
t=open(sys.argv[1],encoding='utf-8',errors='replace').read()
if not sys.argv[1].endswith('.txt'):
    t=re.sub(r'<(script|style)\b.*?</\1>',' ',t,flags=re.S|re.I); t=re.sub(r'<!--.*?-->',' ',t,flags=re.S)
    t=re.sub(r'<a\b[^>]*href\s*=\s*["\']([^"\']+)["\'][^>]*>',lambda m:' ['+m[1]+'] ',t,flags=re.I)
    t=re.sub(r'</(tr|p|div|li|h\d)>|<br[^>]*>','\n',t,flags=re.I); t=html.unescape(re.sub(r'<[^>]+>',' ',t))
o=[re.sub(r'\s+',' ',x).strip() for x in t.split('\n')]; o=[x for x in o if x]
p=re.compile(sys.argv[2],re.I); b=int(sys.argv[3]); a=int(sys.argv[4]); mx=int(sys.argv[5]) if len(sys.argv)>5 else 3500
keep=set()
for i,x in enumerate(o):
    if p.search(x): keep|=set(range(max(0,i-b),min(len(o),i+a+1)))
s='\n'.join(o[i][:420] for i in sorted(keep)); print(s[:mx]); print('...',len(s))
