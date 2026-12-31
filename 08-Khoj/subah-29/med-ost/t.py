# text and links of a saved html page: python -I t.py file [base] [regex]
import sys,re,html
from urllib.parse import urljoin
sys.stdout.reconfigure(encoding='utf-8')
f=sys.argv[1]; base=sys.argv[2] if len(sys.argv)>2 else ''; rx=sys.argv[3] if len(sys.argv)>3 else ''
s=open(f,encoding='utf-8',errors='replace').read()
s=re.sub(r'(?is)<(script|style)\b.*?</\1>',' ',s)
def a(m):
    h=re.search(r'''href\s*=\s*["']?([^"'\s>]+)''',m.group(1))
    return ' '+m.group(2)+(' ['+urljoin(base,html.unescape(h.group(1)))+'] ' if h else ' ')
s=re.sub(r'(?is)<a\b([^>]*)>(.*?)</a>',a,s)
s=re.sub(r'(?i)<(br|/p|/div|/li|/tr|/h\d|/option)[^>]*>','\n',s); s=re.sub(r'<[^>]+>',' ',s); s=html.unescape(s)
out=[re.sub(r'\s+',' ',l).strip() for l in s.split('\n')]
seen=set()
for l in out:
    if not l or l in seen: continue
    seen.add(l)
    if rx and not re.search(rx,l,re.I): continue
    print(l[:400])
