# python -I text.py <file> [regex] : text and links of a page or PDF
import sys,re,html,os
sys.stdout.reconfigure(encoding="utf-8")
f=sys.argv[1]; b=open(f,'rb').read()
if b[:5]==b'%PDF-':
    import pymupdf
    d=pymupdf.open(f); t='\n'.join(f'[page {i+1}]\n'+p.get_text() for i,p in enumerate(d))
else:
    s=b.decode('utf-8','replace')
    s=re.sub(r'(?is)<(script|style)\b.*?</\1>',' ',s)
    s=re.sub(r'(?is)<a\b[^>]*?href\s*=\s*(?:"([^"]*)"|\'([^\']*)\'|([^\s>]+))[^>]*>(.*?)</a>',lambda m:' '+m.group(4)+' ['+(m.group(1) or m.group(2) or m.group(3) or '')+'] ',s)
    s=re.sub(r'(?i)<(br|/p|/tr|/li|/div|/h\d)[^>]*>','\n',s)
    t=html.unescape(re.sub(r'(?s)<[^>]+>',' ',s))
t=re.sub(r'[ \t\xa0]+',' ',t); t=re.sub(r'\n\s*\n+','\n',t)
if len(sys.argv)>2:
    L=t.split('\n'); r=re.compile(sys.argv[2],re.I); n=int(sys.argv[3]) if len(sys.argv)>3 else 0; last=-1
    for i,l in enumerate(L):
        if r.search(l):
            for j in range(max(last+1,i-n),min(len(L),i+n+1)): print(L[j].strip()[:400]); last=j
else: print(t)
