# t.py file [grep] : text + links of html, or text of pdf
import sys,re,html
sys.stdout.reconfigure(encoding="utf-8")
from html.parser import HTMLParser
f=sys.argv[1]; pat=sys.argv[2] if len(sys.argv)>2 and sys.argv[2] else None; mx=int(sys.argv[3]) if len(sys.argv)>3 else 12000
b=open(f,'rb').read()
if b[:5]==b'%PDF-' or b[:1024].find(b'%PDF-')>=0:
    import pymupdf
    d=pymupdf.open(f); out=f"[{len(d)} pages]\n"+"\n".join(f"--p{i+1}--\n"+p.get_text() for i,p in enumerate(d))
else:
    s=b.decode('utf-8','replace')
    s=re.sub(r'(?is)<(script|style|noscript)\b.*?</\1>','',s); s=re.sub(r'(?s)<!--.*?-->','',s)
    s=re.sub(r'(?is)<a\b[^>]*?href\s*=\s*["\']?([^"\'\s>]*)[^>]*>(.*?)</a>',lambda m:' ['+re.sub(r'<[^>]+>',' ',m.group(2)).strip()+']('+m.group(1)+') ',s)
    s=re.sub(r'(?i)<(br|/p|/tr|/li|/div|/h\d)[^>]*>','\n',s); s=re.sub(r'<[^>]+>',' ',s); s=html.unescape(s)
    out="\n".join(re.sub(r'\s+',' ',l).strip() for l in s.split('\n') if l.strip())
if pat:
    out="\n".join(l for l in out.split('\n') if re.search(pat,l,re.I))
print(out[:mx])
