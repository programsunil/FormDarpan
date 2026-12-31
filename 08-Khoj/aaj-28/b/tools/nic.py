# table rows of an S3WaaS notice page: date-ish text and pdf links
import sys,re,html
sys.stdout.reconfigure(encoding='utf-8')
for f in sys.argv[1:]:
    t=open('raw/'+f,encoding='utf-8',errors='replace').read()
    print('=====',f, re.search(r'<title>(.*?)</title>',t,re.S).group(1).strip()[:120] if '<title>' in t else '')
    n=0
    for m in re.finditer(r'(?is)<tr\b.*?</tr>',t):
        r=m[0]; links=re.findall(r'href="([^"]+\.(?:pdf|PDF)[^"]*)"',r)
        x=html.unescape(re.sub(r'\s+',' ',re.sub(r'<[^>]+>',' ',r))).strip()
        print('-',x[:330],'|',' '.join(l.split('/uploads/')[-1] for l in links)); n+=1
    if not n: print('no table')
