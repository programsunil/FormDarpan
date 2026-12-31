import sys,re,html,os
sys.stdout.reconfigure(encoding='utf-8')
d='D:/Research Website/08-Khoj/aaj-28/rajya-uttar/t/'
def h(p,links=True):
    s=open(p,'rb').read().decode('utf-8','replace')
    s=re.sub(r'(?is)<(script|style|noscript).*?</\1>','',s)
    if links: s=re.sub(r'(?is)<a\b[^>]*?href\s*=\s*["\']?([^"\'\s>]+)[^>]*>(.*?)</a>',lambda m:' '+re.sub(r'<[^>]+>|\s+',' ',m[2])+' {'+m[1]+'} ',s)
    s=re.sub(r'(?i)<(br|/p|/div|/tr|/li|/h\d)[^>]*>','\n',s)
    s=html.unescape(re.sub(r'<[^>]+>',' ',s))
    return '\n'.join(x for x in (re.sub(r'[ \t\r\xa0]+',' ',l).strip() for l in s.split('\n')) if x)
def pdf(p,a=0,b=99):
    import pymupdf as fitz; fitz.TOOLS.mupdf_display_errors(False)
    o=[]
    D=fitz.open(p)
    for i,pg in enumerate(D):
        if a<=i<b: o.append(f'--- page {i+1}/{len(D)}\n'+pg.get_text())
    return '\n'.join(o)
n=sys.argv[1]; start=int(sys.argv[2]) if len(sys.argv)>2 else 0; ln=int(sys.argv[3]) if len(sys.argv)>3 else 4000
p=d+n if os.path.exists(d+n) else (d+n+'.html' if os.path.exists(d+n+'.html') and not os.path.exists(d+n+'.pdf') else d+n+'.pdf')
t=pdf(p) if p.endswith('.pdf') else h(p)
print(f'== {n} len {len(t)}'); print(t[start:start+ln])
