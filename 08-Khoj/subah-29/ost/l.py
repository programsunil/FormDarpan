# l.py file [regex] [max] : text and links of a saved page, in order
import sys,re,html
sys.stdout.reconfigure(encoding="utf-8")
from html.parser import HTMLParser
class P(HTMLParser):
    def __init__(s):
        super().__init__(convert_charrefs=True); s.o=[]; s.skip=0; s.h=[]
    def handle_starttag(s,t,a):
        a=dict(a)
        if t in('script','style','noscript'): s.skip+=1
        if t=='a': s.h.append(a.get('href') or '')
        if t in('tr','li','p','div','h1','h2','h3','h4','br','option','table'): s.o.append('\n')
        if t in('td','th'): s.o.append(' | ')
        if t=='iframe': s.o.append(' [FRAME '+(a.get('src') or '')+'] ')
    def handle_endtag(s,t):
        if t in('script','style','noscript') and s.skip: s.skip-=1
        if t=='a' and s.h:
            h=s.h.pop()
            if h and not h.startswith('#') and not h.startswith('javascript:void'): s.o.append(' ['+h+'] ')
    def handle_data(s,d):
        if not s.skip: s.o.append(d)
b=open(sys.argv[1],'rb').read()
t=b.decode('utf-8',errors='replace')
p=P(); p.feed(t)
x=''.join(p.o)
L=[re.sub(r'\s+',' ',l).strip() for l in x.split('\n')]
L=[l for l in L if l and l!='|']
rx=re.compile(sys.argv[2],re.I) if len(sys.argv)>2 and sys.argv[2] else None
m=int(sys.argv[3]) if len(sys.argv)>3 else 120
n=0;last=None
for l in L:
    if rx and not rx.search(l): continue
    if l==last: continue
    last=l; print(l[:420]); n+=1
    if n>=m: break
