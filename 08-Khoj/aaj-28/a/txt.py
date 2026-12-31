import sys,re,html,glob,os
sys.stdout.reconfigure(encoding="utf-8")
def text(f):
    if f.endswith('.pdf'):
        import fitz
        d=fitz.open(f); return '\n'.join(f'[p{i+1}/{len(d)}] '+p.get_text() for i,p in enumerate(d))
    s=open(f,'rb').read().decode('utf-8','replace')
    s=re.sub(r'(?is)<(script|style)\b.*?</\1>',' ',s)
    s=re.sub(r'(?is)<a\b[^>]*?href\s*=\s*["\']?([^"\'>\s]+)[^>]*>(.*?)</a>',lambda m:' '+re.sub(r'<[^>]+>',' ',m[2])+' [['+m[1]+']] ',s)
    s=re.sub(r'(?i)<(br|/p|/div|/tr|/li|/h\d)[^>]*>','\n',s); s=re.sub(r'<[^>]+>',' ',s); s=html.unescape(s)
    s=re.sub(r'[ \t\r\xa0]+',' ',s); return re.sub(r'\n\s*\n+','\n',s)
if __name__=='__main__':
    f=sys.argv[1]; pat=sys.argv[2] if len(sys.argv)>2 else None; w=int(sys.argv[3]) if len(sys.argv)>3 else 0
    t=text(f)
    if not pat: print(t); sys.exit()
    ls=t.split('\n'); hit=set()
    for i,l in enumerate(ls):
        if re.search(pat,l,re.I):
            for k in range(max(0,i-w),min(len(ls),i+w+1)): hit.add(k)
    for k in sorted(hit): print(k,ls[k].strip()[:400])
    print('--',len(ls),'lines',len(t),'chars')
