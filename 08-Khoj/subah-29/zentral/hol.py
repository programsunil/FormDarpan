# python -I hol.py <list.txt> : each line "name address"; different sites side by side, one request at a time per site with a pause; saves <name>.bin and prints status
import sys,subprocess,time,re,os,html
from urllib.parse import urlparse
from concurrent.futures import ThreadPoolExecutor
sys.stdout.reconfigure(encoding='utf-8')
UA='Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36'
D=os.path.dirname(os.path.abspath(__file__))
jobs={}
for l in open(sys.argv[1],encoding='utf-8'):
    p=l.split()
    if len(p)>=2 and not l.startswith('#'): jobs.setdefault(urlparse(p[1]).netloc.replace('www.',''),[]).append(p)
def totext(b):
    s=b.decode('utf-8','replace')
    s=re.sub(r'(?is)<(script|style)\b.*?</\1>',' ',s)
    base=[]
    def a(m):
        h=re.search(r'''(?is)href\s*=\s*["']?([^"'\s>]+)''',m.group(1)); t=re.sub(r'(?s)<[^>]+>',' ',m.group(2))
        return ' '+t+' ['+(html.unescape(h.group(1)) if h else '')+'] '
    s=re.sub(r'(?is)<a\b([^>]*)>(.*?)</a>',a,s)
    s=re.sub(r'(?i)<(br|/p|/tr|/li|/div|/h\d)[^>]*>','\n',s); s=re.sub(r'(?s)<[^>]+>',' ',s); s=html.unescape(s)
    s=re.sub(r'[ \t\r\xa0]+',' ',s); s=re.sub(r'\n\s*\n+','\n',s); return s
def site(ps):
    out=[]
    for i,p in enumerate(ps):
        if i: time.sleep(2)
        f=os.path.join(D,p[0]+'.bin')
        r=subprocess.run(['curl','-sL','--max-time','28','--compressed','-A',UA,'-H','Accept-Language: en-IN,en;q=0.9','-H','Accept: text/html,application/xhtml+xml,application/pdf,*/*;q=0.8','-o',f,'-w','%{http_code} %{size_download} %{content_type} %{url_effective}',p[1]],capture_output=True,text=True)
        o=f'{p[0]}: {r.stdout.strip()}'+(f' EXIT {r.returncode} {r.stderr.strip()}' if r.returncode else '')
        if os.path.exists(f):
            b=open(f,'rb').read()
            if b[:5]!=b'%PDF-' and b[:4]!=b'PK\x03\x04':
                t=totext(b); open(f[:-4]+'.txt','w',encoding='utf-8').write(t); o+=f' text {len(t)}'
            else: o+=' PDF'
        out.append(o)
    return out
with ThreadPoolExecutor(10) as ex:
    for o in ex.map(site,jobs.values()):
        print('\n'.join(o),flush=True)
