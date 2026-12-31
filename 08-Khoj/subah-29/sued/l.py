# l.py file regex : links and text lines matching
import sys,re,html
sys.stdout.reconfigure(encoding="utf-8")
s=open(sys.argv[1],encoding='utf-8',errors='replace').read()
rx=re.compile(sys.argv[2],re.I) if len(sys.argv)>2 else re.compile('.')
lim=int(sys.argv[3]) if len(sys.argv)>3 else 60
n=0;seen=set()
for m in re.finditer(r'<a\b[^>]*?href\s*=\s*["\']?([^"\'>\s]+(?: [^"\'>]*)?)["\']?[^>]*>(.*?)</a>',s,re.S|re.I):
    t=re.sub(r'\s+',' ',re.sub(r'<[^>]+>',' ',html.unescape(m.group(2)))).strip()
    k=(m.group(1),t)
    if k in seen: continue
    seen.add(k)
    if rx.search(m.group(1)+' '+t):
        print(m.group(1)[:120],'|',t[:120]);n+=1
        if n>=lim: print('...');break
