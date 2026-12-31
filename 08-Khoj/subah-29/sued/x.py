# x.py file regex [lim] : full links
import sys,re,html
from urllib.parse import urljoin
sys.stdout.reconfigure(encoding="utf-8")
s=open(sys.argv[1],encoding='utf-8',errors='replace').read();rx=re.compile(sys.argv[2],re.I);lim=int(sys.argv[3]) if len(sys.argv)>3 else 60;seen=set();n=0
for m in re.finditer(r'<a\b[^>]*?href\s*=\s*(?:"([^"]*)"|\'([^\']*)\'|([^\s>]+))[^>]*>(.*?)</a>',s,re.S|re.I):
    h=html.unescape(m.group(1) or m.group(2) or m.group(3) or '');t=re.sub(r'\s+',' ',re.sub(r'<[^>]+>',' ',html.unescape(m.group(4)))).strip()
    if (h,t) in seen: continue
    seen.add((h,t))
    if rx.search(h+' '+t): print(h,'|',t[:150]);n+=1
    if n>=lim: break
