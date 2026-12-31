import sys,re,html
from html.parser import HTMLParser
sys.stdout.reconfigure(encoding='utf-8')
class P(HTMLParser):
    def __init__(s): super().__init__(); s.o=[]; s.skip=0; s.href=None
    def handle_starttag(s,t,a):
        a=dict(a)
        if t in('script','style'): s.skip+=1
        if t in('p','div','tr','li','br','h1','h2','h3','h4','table'): s.o.append('\n')
        if t in('td','th'): s.o.append(' | ')
        if t=='a': s.href=a.get('href')
    def handle_endtag(s,t):
        if t in('script','style') and s.skip: s.skip-=1
        if t=='a' and s.href:
            s.o.append(' {'+s.href+'}'); s.href=None
    def handle_data(s,d):
        if not s.skip: s.o.append(re.sub(r'\s+',' ',d))
b=open(sys.argv[1],'rb').read().decode('utf-8','replace')
p=P(); p.feed(b); t=''.join(p.o)
seen=set()
for l in t.split('\n'):
    l=re.sub(r'\s+',' ',l).strip(' |')
    if len(l)>1 and l not in seen: seen.add(l); print(l[:int(sys.argv[2]) if len(sys.argv)>2 else 400])
