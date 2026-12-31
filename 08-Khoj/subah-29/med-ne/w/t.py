# python -I t.py <html> [regex] [--links] : text with links
import sys,re,html
from html.parser import HTMLParser
from urllib.parse import urljoin
sys.stdout.reconfigure(encoding="utf-8")
class P(HTMLParser):
    def __init__(s): super().__init__(); s.o=[]; s.skip=0; s.h=None
    def handle_starttag(s,t,a):
        a=dict(a)
        if t in('script','style','noscript'): s.skip+=1
        if t in('p','div','li','tr','br','h1','h2','h3','h4','h5','section','table','option'): s.o.append('\n')
        if t in('td','th'): s.o.append(' | ')
        if t=='a': s.h=a.get('href')
        if t in('iframe','embed','object'): s.o.append(' [FRAME '+str(a.get('src') or a.get('data'))+']')
    def handle_endtag(s,t):
        if t in('script','style','noscript') and s.skip: s.skip-=1
        if t=='a' and s.h: s.o.append(' ['+s.h+']'); s.h=None
    def handle_data(s,d):
        if not s.skip: s.o.append(re.sub(r'\s+',' ',d))
p=P(); p.feed(open(sys.argv[1],encoding='utf-8',errors='replace').read())
L=[re.sub(r'[ |]*\|[ |]*',' | ',re.sub(r'\s+',' ',x)).strip() for x in ''.join(p.o).split('\n')]
L=[x for x in L if x and x!='|']; seen=set(); out=[]
for x in L:
    if x in seen: continue
    seen.add(x); out.append(x)
if len(sys.argv)>2: out=[x for x in out if re.search(sys.argv[2],x,re.I)]
print('\n'.join(x[:420] for x in out))
