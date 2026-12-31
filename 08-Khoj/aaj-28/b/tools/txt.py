# python -I tools/txt.py file [regex] [context] : text of html/pdf, or only lines that match
import sys,re,html
sys.stdout.reconfigure(encoding='utf-8')
f=sys.argv[1];b=open(f,'rb').read()
if b[:5]==b'%PDF-' or b'%PDF' in b[:1024]:
    import pymupdf as fitz
    d=fitz.open(f);t=''
    for i,p in enumerate(d): t+=f'\n[[page {i+1}/{len(d)}]]\n'+p.get_text()
else:
    t=b.decode('utf-8','replace')
    t=re.sub(r'(?is)<(script|style|noscript)\b.*?</\1>',' ',t)
    t=re.sub(r'(?is)<a\b[^>]*?href\s*=\s*["\']?([^"\'>\s]+)[^>]*>(.*?)</a>',lambda m:' '+re.sub(r'\s+',' ',m[2])+' <<'+m[1]+'>> ',t)
    t=re.sub(r'(?i)<(br|/p|/div|/tr|/li|/h\d|/option)[^>]*>','\n',t)
    t=re.sub(r'<(?!<)[^<>]+>(?!>)',' ',t); t=html.unescape(t)
    t=re.sub(r'[ \t\r\xa0]+',' ',t); t=re.sub(r'\n\s*\n+','\n',t)
if len(sys.argv)>2 and sys.argv[2]:
    c=int(sys.argv[3]) if len(sys.argv)>3 else 0
    L=t.split('\n');keep=set()
    for i,l in enumerate(L):
        if re.search(sys.argv[2],l,re.I): keep|=set(range(max(0,i-c),min(len(L),i+c+1)))
    prev=-2
    for i in sorted(keep):
        if i!=prev+1: print('--')
        print(i,L[i].strip()[:500]); prev=i
    print('matches',len(keep),'of',len(L))
else: print(t)
