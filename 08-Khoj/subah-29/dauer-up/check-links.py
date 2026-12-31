import sys,re,html
sys.stdout.reconfigure(encoding="utf-8")
from html.parser import HTMLParser
class P(HTMLParser):
    def __init__(s): super().__init__(); s.a=None; s.t=''; s.o=[]
    def handle_starttag(s,t,a):
        if t=='a': s.a=dict(a).get('href') or ''; s.t=''
    def handle_data(s,d):
        s.t+=' '+d
    def handle_endtag(s,t):
        if t=='a' and s.a is not None: s.o.append((s.a,re.sub(r'\s+',' ',s.t).strip())); s.a=None
rx=re.compile(sys.argv[2],re.I); n=int(sys.argv[3])
p=P(); p.feed(open(sys.argv[1],encoding='utf-8',errors='replace').read()); seen=set(); k=0
for h,t in p.o:
    if (h,t) in seen: continue
    seen.add((h,t))
    if rx.search(h+' '+t): print('-',t[:170],'|',h[-120:]); k+=1
    if k>=n: break
